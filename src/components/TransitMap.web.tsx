import { useEffect, useRef, useState } from 'react';
import type * as Leaflet from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { TransitMapProps } from '../types/transit';
import type { Coordinate } from '../types/location';
import { USC_TALAMBAN } from '../data/landmarks';
import { ROUTE_TERMINALS } from '../data/terminals';

const position = (point: Coordinate): [number, number] => [point.latitude, point.longitude];

/** Web-only street tiles; all route geometry and GPS remain in the shared data layer. */
export function TransitMap(props: TransitMapProps) {
  const container = useRef<HTMLDivElement>(null);
  const latest = useRef(props);
  latest.current = props;
  const [engine, setEngine] = useState<{ L: typeof Leaflet; map: Leaflet.Map }>();
  const [message, setMessage] = useState('Opening Cebu street map…');
  const markers = useRef(new Map<string, Leaflet.Marker>());

  useEffect(() => {
    let disposed = false;
    let map: Leaflet.Map | undefined;
    let observer: ResizeObserver | undefined;
    void import('leaflet').then(L => {
      if (disposed || !container.current) return;
      map = L.map(container.current, { zoomControl: true }).setView(position(USC_TALAMBAN), 14);
      const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      });
      tiles.on('tileload', () => { if (!disposed) setMessage(''); });
      tiles.on('tileerror', () => { if (!disposed) setMessage('Street tiles could not load. Check your internet connection and reload.'); });
      tiles.addTo(map);
      observer = new ResizeObserver(() => map?.invalidateSize({ pan: false }));
      observer.observe(container.current);
      setEngine({ L, map });
    }).catch(() => { if (!disposed) setMessage('Street map could not start. Please reload.'); });
    return () => { disposed = true; observer?.disconnect(); map?.remove(); markers.current.clear(); };
  }, []);

  useEffect(() => {
    if (!engine) return;
    const { L, map } = engine;
    const layer = L.layerGroup().addTo(map);
    props.routes.filter(r => !props.hiddenRouteIds.includes(r.id)).forEach(route => {
      const active = !props.selectedRouteId || props.selectedRouteId === route.id;
      L.polyline(route.coordinates.map(position), { color: route.color, weight: active ? 5 : 3, opacity: active ? 0.9 : 0.2 }).addTo(layer);
      L.polyline(route.returnCoordinates.map(position), { color: route.color, weight: active ? 4 : 2, opacity: active ? 0.65 : 0.15, dashArray: '8 5' }).addTo(layer);
    });
    ROUTE_TERMINALS.forEach(terminal => {
      const ids = terminal.routeIds.filter(id => !props.hiddenRouteIds.includes(id));
      if (!ids.length) return;
      const active = !props.selectedRouteId || ids.includes(props.selectedRouteId);
      const pin = document.createElement('span'); pin.textContent = '⚑';
      pin.style.cssText = 'display:block;background:#102545;color:white;border:2px solid white;border-radius:16px 16px 16px 0;text-align:center;font:bold 22px sans-serif;box-shadow:0 2px 5px #777';
      const label = document.createElement('span'); label.textContent = terminal.name;
      L.marker(position(terminal), {icon:L.divIcon({html:pin,className:'',iconSize:[30,32],iconAnchor:[15,30]}),title:terminal.name,opacity:active?1:0.35,zIndexOffset:300})
        .bindTooltip(label,{permanent:active,direction:'auto',offset:[0,-16]}).addTo(layer);
    });
    const landmark = (point: Coordinate, title: string, color: string, permanent = false) => {
      const label = document.createElement('span'); label.textContent = title;
      L.circleMarker(position(point), { radius: 7, color, fillColor: 'white', fillOpacity: 1, weight: 3 })
        .bindTooltip(label, { permanent, direction: 'top' }).addTo(layer);
    };
    landmark(USC_TALAMBAN, 'USC Talamban Campus', '#17805C', true);
    landmark(props.pickupStop, 'Pickup · ' + props.pickupStop.name, '#946000');
    if (props.destination) landmark(props.destination, 'Destination · ' + props.destination.name, '#B33544', true);
    if (props.coordinate) landmark(props.coordinate, 'Your location', '#245BEB');
    return () => { layer.remove(); };
  }, [engine, props.routes, props.hiddenRouteIds, props.selectedRouteId, props.pickupStop, props.destination, props.coordinate]);

  useEffect(() => {
    if (!engine) return;
    const { L, map } = engine;
    const visible = props.vehicles.filter(v => !props.hiddenRouteIds.includes(v.routeId));
    const ids = new Set(visible.map(v => v.id));
    markers.current.forEach((marker, id) => { if (!ids.has(id)) { marker.remove(); markers.current.delete(id); } });
    visible.forEach(vehicle => {
      const route = props.routes.find(r => r.id === vehicle.routeId);
      if (!route) return;
      let marker = markers.current.get(vehicle.id);
      const label = document.createElement('span');
      label.textContent = vehicle.id;
      label.style.cssText = 'display:block;padding:4px 6px;border:2px solid white;border-radius:12px;color:white;font:bold 11px sans-serif;white-space:nowrap;box-shadow:0 1px 4px #555;background:' + (vehicle.status === 'Operating' ? route.color : '#68778A');
      const icon = L.divIcon({ html: label, className: '', iconSize: [64, 26], iconAnchor: [32, 13] });
      if (!marker) {
        marker = L.marker(position(vehicle), { icon, title: vehicle.id, keyboard: true }).addTo(map);
        marker.on('click', () => latest.current.onSelectVehicle(vehicle.id));
        markers.current.set(vehicle.id, marker);
      }
      marker.setLatLng(position(vehicle)).setIcon(icon).setOpacity(!props.selectedRouteId || props.selectedRouteId === route.id ? 1 : 0.35);
      marker.setZIndexOffset(props.selectedVehicleId === vehicle.id ? 1000 : 0);
    });
  }, [engine, props.vehicles, props.routes, props.hiddenRouteIds, props.selectedRouteId, props.selectedVehicleId]);

  useEffect(() => { if (engine && props.recenterRequest) engine.map.setView(position(USC_TALAMBAN), 14); }, [engine, props.recenterRequest]);
  useEffect(() => { if (engine && props.coordinate) engine.map.setView(position(props.coordinate), 15); }, [engine, props.coordinate]);
  useEffect(() => { if (engine) engine.map.panTo(position(props.pickupStop)); }, [engine, props.pickupStop]);
  useEffect(() => {
    if (!engine || !props.overviewRequest) return;
    const points = props.routes.filter(r => !props.hiddenRouteIds.includes(r.id) && (!props.selectedRouteId || r.id === props.selectedRouteId))
      .flatMap(r => [...r.coordinates, ...r.returnCoordinates]);
    engine.map.fitBounds(engine.L.latLngBounds([...points, USC_TALAMBAN].map(position)), { padding: [40, 40], maxZoom: 15 });
  }, [engine, props.overviewRequest, props.routes, props.hiddenRouteIds, props.selectedRouteId]);
  useEffect(() => {
    const vehicle = latest.current.vehicles.find(v => v.id === props.selectedVehicleId);
    if (engine && vehicle) engine.map.fitBounds(engine.L.latLngBounds([position(vehicle), position(props.pickupStop)]), { padding: [45, 45], maxZoom: 16 });
  }, [engine, props.selectedVehicleId, props.pickupStop]);

  return <div style={{ position: 'absolute', inset: 0, isolation: 'isolate' }}>
    <div ref={container} aria-label="Interactive Cebu street map" style={{ position: 'absolute', inset: 0, zIndex: 0 }} />
    {message && <div role="status" style={{ position: 'absolute', bottom: 30, left: 12, right: 12, zIndex: 1, padding: 12, background: 'white', borderRadius: 10, color: '#102545', fontSize: 13 }}>{message}</div>}
  </div>;
}
