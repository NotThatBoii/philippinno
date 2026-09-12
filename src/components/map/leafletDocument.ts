import assets from './leaflet-assets.json';

// Only the map renderer lives here. Route coordinates, GPS and ETA stay in shared data/services.
const runtime = String.raw`
const send = (message) => window.ReactNativeWebView.postMessage(JSON.stringify(message));
window.onerror = () => send({type:'error',message:'The street map could not render. Please retry.'});
const map = L.map('map', {zoomControl:true, attributionControl:true});
const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom:19, attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
});
tiles.on('tileload', () => send({type:'tilesLoaded'}));
tiles.on('tileerror', () => send({type:'tileError'}));
tiles.addTo(map);
const lines = L.layerGroup().addTo(map), landmarks = L.layerGroup().addTo(map);
const markers = new Map();
const position = p => [p.latitude,p.longitude];
let config, previous, routesKey;
const text = value => { const el = document.createElement('span'); el.textContent = value; return el; };
function landmark(point,label,color,permanent) {
  L.circleMarker(position(point),{radius:7,color,fillColor:'white',fillOpacity:1,weight:3})
    .bindTooltip(text(label),{permanent:!!permanent,direction:'top'}).addTo(landmarks);
}
window.transitMap = {
  configure(value) {
    config = value;
    map.setView(position(config.campus),14);
    routesKey = undefined; previous = undefined;
  },
  update(state) {
    if (!config) return;
    const active = id => !state.selectedRouteId || state.selectedRouteId === id;
    const hidden = id => state.hiddenRouteIds.includes(id);
    const key = JSON.stringify([state.selectedRouteId,state.hiddenRouteIds]);
    if (key !== routesKey) {
      lines.clearLayers();
      config.routes.filter(r => !hidden(r.id)).forEach(r => {
        L.polyline(r.coordinates.map(position),{color:r.color,weight:active(r.id)?5:3,opacity:active(r.id)?0.9:0.2}).addTo(lines);
        L.polyline(r.returnCoordinates.map(position),{color:r.color,weight:active(r.id)?4:2,opacity:active(r.id)?0.65:0.15,dashArray:'8 5'}).addTo(lines);
      });
      config.terminals.forEach(t => {
        const visibleIds = t.routeIds.filter(id => !hidden(id));
        if(!visibleIds.length) return;
        const highlighted = visibleIds.some(active);
        const pin = text('⚑');
        pin.style.cssText = 'background:#102545;color:white;border:2px solid white;border-radius:16px 16px 16px 0;text-align:center;font:bold 22px sans-serif;box-shadow:0 2px 5px #777';
        L.marker(position(t),{icon:L.divIcon({html:pin,className:'',iconSize:[30,32],iconAnchor:[15,30]}),title:t.name,opacity:highlighted?1:0.35,zIndexOffset:300})
          .bindTooltip(text(t.name),{permanent:highlighted,direction:'auto',offset:[0,-16]}).addTo(lines);
      });
      routesKey = key;
    }
    const landmarkKey = JSON.stringify([state.pickupStop,state.destination,state.coordinate]);
    if (!previous || previous.landmarkKey !== landmarkKey) {
      landmarks.clearLayers();
      landmark(config.campus,'USC Talamban Campus','#17805C',true);
      landmark(state.pickupStop,'Pickup · '+state.pickupStop.name,'#946000');
      if(state.destination) landmark(state.destination,'Destination · '+state.destination.name,'#B33544',true);
      if(state.coordinate) landmark(state.coordinate,'Your location','#245BEB');
    }
    const vehicles = state.vehicles.filter(v => !hidden(v.routeId));
    const visible = new Set(vehicles.map(v => v.id));
    markers.forEach((marker,id) => {if(!visible.has(id)){marker.remove();markers.delete(id);}});
    vehicles.forEach(v => {
      const route = config.routes.find(r => r.id === v.routeId);
      if(!route) return;
      let marker = markers.get(v.id);
      const iconLabel = text(v.id);
      iconLabel.className = 'jeepney';
      iconLabel.style.background = v.status === 'Operating' ? route.color : '#68778A';
      const icon = L.divIcon({html:iconLabel,className:'',iconSize:[64,26],iconAnchor:[32,13]});
      if(!marker) {
        marker = L.marker(position(v),{icon,title:v.id,keyboard:true}).addTo(map);
        marker.on('click',() => send({type:'selectVehicle',id:v.id}));
        markers.set(v.id,marker);
      }
      marker.setLatLng(position(v)).setIcon(icon).setOpacity(active(v.routeId)?1:0.35);
      marker.setZIndexOffset(state.selectedVehicleId === v.id ? 1000 : 0);
      marker.unbindTooltip().bindTooltip(text(v.id+' · '+v.capacityText+' · '+v.status));
    });
    // Camera commands are edge-triggered: ordinary GPS updates never reset a user's pan/zoom.
    if(state.overviewRequest && (!previous || state.overviewRequest !== previous.overviewRequest || key !== previous.key)) {
      const points = config.routes.filter(r => !hidden(r.id) && active(r.id)).flatMap(r => r.coordinates.concat(r.returnCoordinates));
      map.fitBounds(L.latLngBounds(points.concat([config.campus]).map(position)),{padding:[35,35],maxZoom:15});
    }
    if(previous && state.pickupStop.id !== previous.stopId) map.setView(position(state.pickupStop),15);
    const userKey = JSON.stringify(state.coordinate);
    if(state.coordinate && (!previous || userKey !== previous.userKey)) map.setView(position(state.coordinate),15);
    if(state.selectedVehicleId && (!previous || state.selectedVehicleId !== previous.selectedVehicleId || state.pickupStop.id !== previous.stopId)) {
      const selected = vehicles.find(v => v.id === state.selectedVehicleId);
      if(selected) map.fitBounds(L.latLngBounds([position(selected),position(state.pickupStop)]),{padding:[45,45],maxZoom:16});
    }
    if(state.recenterRequest && (!previous || state.recenterRequest !== previous.recenterRequest)) map.setView(position(config.campus),14);
    previous = {key,landmarkKey,userKey,stopId:state.pickupStop.id,selectedVehicleId:state.selectedVehicleId,
      overviewRequest:state.overviewRequest,recenterRequest:state.recenterRequest};
  }
};
new ResizeObserver(() => map.invalidateSize({pan:false})).observe(document.getElementById('map'));
send({type:'ready'});
`;

// HTML is static so vehicle updates do not reload the WebView.
export const MAP_HTML = `<!doctype html><html><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<style>${assets.css}\nhtml,body,#map{height:100%;width:100%;margin:0;background:#edf2f5}
.jeepney{display:block;padding:4px 6px;border:2px solid white;border-radius:12px;color:white;font:bold 11px sans-serif;white-space:nowrap;box-shadow:0 1px 4px #555}
.leaflet-control-attribution{font-size:10px}.leaflet-tooltip{font-family:sans-serif}</style></head>
<body><div id="map" aria-label="Interactive Cebu street map"></div>
<script>${assets.script.replace(/<\/script/gi, '<\\/script')}</script><script>${runtime}</script></body></html>`;
