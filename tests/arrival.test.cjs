const {test}=require('node:test');
const assert=require('node:assert/strict');
const {estimateArrival,projectToRoute,nearbyArrivals,etaLabel}=require('../.test-build/services/arrival');
const {routeLengthKm,pointAtDistance}=require('../.test-build/utils/routeGeometry');
const {DEMO_ROUTES}=require('../.test-build/data/routes');
const {PICKUP_STOPS}=require('../.test-build/data/stops');
const {simulateFleet}=require('../.test-build/services/simulation');
const path=[{latitude:0,longitude:0},{latitude:0,longitude:.01},{latitude:.01,longitude:.01},{latitude:.01,longitude:0}];
const route={id:'R',code:'R',name:'Test',origin:'A',destination:'B',coordinates:path,returnCoordinates:[...path].reverse(),vehicleCount:1,isDemo:true,color:'#245BEB'};
const stop={...path[3],id:'S',name:'Pickup',directionLabel:'Toward B',services:[{routeId:'R',direction:'outbound'}]};
const now=100000;
const vehicle={...path[0],id:'V',routeId:'R',direction:'outbound',speed:30,status:'Operating',capacity:'Full',lastUpdated:now};

test('ETA follows road distance around bends, uses physical speed and decreases with progress',()=>{
 const initial=estimateArrival(vehicle,route,stop,now);
 assert.ok(initial.available);
 assert.ok(Math.abs(initial.routeDistanceKm-routeLengthKm(path))<.00001);
 assert.ok(Math.abs(initial.minutes-routeLengthKm(path)/30*60)<.00001);
 const later=estimateArrival({...vehicle,...pointAtDistance(path,.5)},route,stop,now);
 assert.ok(later.available);
 assert.ok(Math.abs(initial.minutes-later.minutes-1)<.00001);
});
test('wrong direction and already-passed pickups never get a short ETA',()=>{
 assert.equal(estimateArrival({...vehicle,direction:'inbound'},route,stop,now).reason,'Opposite direction');
 const middle={...stop,...path[1]};
 assert.equal(estimateArrival({...vehicle,...path[2]},route,middle,now).reason,'Already passed pickup');
 const atStop=estimateArrival({...vehicle,...path[3]},route,stop,now);
 assert.equal(atStop.available,true); assert.equal(atStop.minutes,0); assert.equal(etaLabel(atStop),'<1 min');
});
test('stale, stopped, off-route and invalid GPS return explicit unavailability',()=>{
 assert.equal(estimateArrival({...vehicle,lastUpdated:0},route,stop,now).reason,'GPS is stale');
 assert.equal(estimateArrival({...vehicle,lastUpdated:now+10000},route,stop,now).reason,'GPS is stale');
 assert.equal(estimateArrival({...vehicle,speed:0},route,stop,now).reason,'Stopped');
 assert.equal(estimateArrival({...vehicle,status:'Out of service'},route,stop,now).reason,'Out of service');
 assert.equal(estimateArrival({...vehicle,latitude:NaN},route,stop,now).reason,'GPS unavailable');
 assert.equal(estimateArrival({...vehicle,latitude:5},route,stop,now).reason,'GPS unavailable');
 assert.equal(estimateArrival(vehicle,route,{...stop,services:[]},now).reason,'Not serving this pickup');
 assert.equal(projectToRoute(vehicle,[]),null);
});
test('nearby sorts by ETA, filters radius from chosen anchor and retains full vehicles',()=>{
 const fast={...vehicle,id:'fast',speed:60};
 const slow={...vehicle,...pointAtDistance(path,1),id:'slow',speed:5};
 const list=nearbyArrivals([slow,fast], [route],stop,path[0],now,5);
 assert.deepEqual(list.map(row=>row.vehicle.id),['fast','slow']);
 assert.equal(list[0].vehicle.capacity,'Full');
 assert.deepEqual(nearbyArrivals([fast], [route],stop,{latitude:1,longitude:1},now,5),[]);
 assert.equal(nearbyArrivals([fast], [route],stop,{latitude:1,longitude:1},now,Infinity).length,1);
});
test('every declared demo stop service is close to its directional route',()=>{
 for(const stop of PICKUP_STOPS) for(const service of stop.services){
   const route=DEMO_ROUTES.find(r=>r.id===service.routeId);
   const projection=projectToRoute(stop,service.direction==='outbound'?route.coordinates:route.returnCoordinates);
   assert.ok(projection&&projection.offsetKm<.15,stop.id+' '+service.routeId+' offset '+projection?.offsetKm);
 }
});
test('live demo arrivals are finite, sorted and never grow while approaching on the same leg',()=>{
 const first=simulateFleet(0,now).vehicles, next=simulateFleet(2000,now+2000).vehicles;
 for(const stop of PICKUP_STOPS){
  const list=nearbyArrivals(first,DEMO_ROUTES,stop,stop,now,Infinity);
  list.forEach((row,i)=>{assert.ok(Number.isFinite(row.arrival.minutes));if(i)assert.ok(row.arrival.minutes>=list[i-1].arrival.minutes);});
  for(const a of first){
   const route=DEMO_ROUTES.find(r=>r.id===a.routeId), b=next.find(v=>v.id===a.id);
   const old=estimateArrival(a,route,stop,now), current=estimateArrival(b,route,stop,now+2000);
   if(old.available&&current.available&&a.direction===b.direction) assert.ok(current.minutes<=old.minutes+.001);
  }
 }
});
