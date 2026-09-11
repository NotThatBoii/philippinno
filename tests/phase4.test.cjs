const {test}=require('node:test');
const assert=require('node:assert/strict');
const {decodePreferences,createPreferenceRepository,DEFAULT_PREFERENCES}=require('../.test-build/services/preferences');
const {planDirectTrips,searchMatches}=require('../.test-build/services/tripPlanning');
const {PICKUP_STOPS}=require('../.test-build/data/stops');
const {DESTINATIONS}=require('../.test-build/data/destinations');
const {DEMO_ROUTES}=require('../.test-build/data/routes');
const {simulateFleet}=require('../.test-build/services/simulation');
test('saved preferences survive repository recreation and sanitize obsolete routes',async()=>{
 let raw=null;const storage={getItem:async()=>raw,setItem:async(key,value)=>{raw=value;}};
 const repository=createPreferenceRepository(storage,['13C','13H','24G']);
 assert.deepEqual(await repository.load(),DEFAULT_PREFERENCES);
 await repository.save({version:1,favorites:['13C','13C','old'],nearbyRadiusKm:10,hideFull:true});
 assert.deepEqual(await createPreferenceRepository(storage,['13C','13H','24G']).load(),{version:1,favorites:['13C'],nearbyRadiusKm:10,hideFull:true});
 await repository.save({...DEFAULT_PREFERENCES,favorites:[]});assert.deepEqual(await repository.load(),DEFAULT_PREFERENCES);
});
test('storage failures propagate instead of reporting a saved change',async()=>{
 const repo=createPreferenceRepository({getItem:async()=>{throw Error('read');},setItem:async()=>{throw Error('write');}},['13C']);
 await assert.rejects(repo.load());await assert.rejects(repo.save(DEFAULT_PREFERENCES));
 assert.throws(()=>decodePreferences('{bad',['13C']));
 assert.throws(()=>decodePreferences('{"version":9}',['13C']));
 assert.deepEqual(decodePreferences('{"version":1,"favorites":[42,"13H"],"nearbyRadiusKm":-1,"hideFull":"yes"}',['13H']),{version:1,favorites:['13H'],nearbyRadiusKm:5,hideFull:false});
});
test('search handles case, punctuation and combined terms',()=>{
 assert.ok(searchMatches('pit os','Pit-os terminal'));
 assert.ok(searchMatches('13c colon','13C Talamban ⇄ Colon'));
 assert.ok(!searchMatches('13h colon','13C Talamban ⇄ Colon'));
});
test('destination plans follow the selected pickup direction, excluding same-stop and unsupported trips',()=>{
 const now=100000,vehicles=simulateFleet(0,now).vehicles;
 const south=PICKUP_STOPS.find(s=>s.id==='usc-south'),north=PICKUP_STOPS.find(s=>s.id==='usc-north');
 const colon=DESTINATIONS.find(d=>d.id==='colon-north'),mandaue=DESTINATIONS.find(d=>d.id==='mandaue-return');
 const plans=planDirectTrips(DEMO_ROUTES,south,colon,vehicles,now);
 assert.deepEqual(plans.map(p=>p.route.code),['13C']);
 assert.ok(plans[0].rideMinutes>0);assert.ok(plans[0].distanceKm>5);
 assert.ok(plans[0].arrivals.every(a=>a.vehicle.routeId==='13C'&&a.vehicle.direction==='outbound'));
 assert.deepEqual(planDirectTrips(DEMO_ROUTES,north,colon,vehicles,now),[]);
 assert.deepEqual(planDirectTrips(DEMO_ROUTES,south,DESTINATIONS[0],vehicles,now),[]);
 assert.deepEqual(planDirectTrips(DEMO_ROUTES,south,{id:'far',name:'Unsupported',latitude:0,longitude:0},vehicles,now),[]);
 assert.deepEqual(planDirectTrips(DEMO_ROUTES,south,mandaue,vehicles,now).map(p=>p.route.code),['13H']);
});
test('Country Mall to Consolacion finds inbound 24G without inventing transfers',()=>{
 const stop=PICKUP_STOPS.find(s=>s.id==='country-north');
 const destination=DESTINATIONS.find(d=>d.id==='consolacion-south');
 const plans=planDirectTrips(DEMO_ROUTES,stop,destination,[],100000);
 assert.deepEqual(plans.map(p=>[p.route.code,p.direction]),[['24G','inbound']]);
 assert.deepEqual(plans[0].arrivals,[]);assert.ok(plans[0].rideMinutes>0);
});
