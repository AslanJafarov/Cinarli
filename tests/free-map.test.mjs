import test from "node:test";
import assert from "node:assert/strict";
import { approvedMapPlaces, mapOrigin } from "../src/data/approvedMapLocations.js";
import { distanceBetween, moveLocationPoint, savedWalkingRoute, validWalkingRoute } from "../src/lib/walkingRoutes.js";
import { requestWalkingRoute } from "../src/lib/walkingRouteService.js";
import { translateValue, collectTexts } from "../src/lib/translatable.js";
import { validateContent } from "../src/lib/contentValidation.js";
import * as defaults from "../src/data/mock.js";

const metro = approvedMapPlaces.find((place) => place.key === "transit");

test("approved routes bind real pedestrian geometry to the reviewed pins, without changing project estimates", () => {
  for (const place of approvedMapPlaces) {
    const route = savedWalkingRoute(mapOrigin, place);
    assert.equal(!!route, !place.inBuilding);
    if (route) {
      assert.ok(validWalkingRoute(route));
      assert.deepEqual(route.destination, place.location);
      assert.ok(route.geometry.coordinates.length > 10);
    }
  }
  assert.equal(metro.time, "12 dəq");
  assert.deepEqual(mapOrigin, {lat:40.4331399,lng:49.8590438});
  assert.ok(distanceBetween(metro.location, {lat:40.4256878,lng:49.860700794}) < 1);
  assert.equal(savedWalkingRoute({...mapOrigin,lat:mapOrigin.lat+0.001},metro),null);
  assert.equal(savedWalkingRoute(mapOrigin,{...metro,location:{...metro.location,lng:metro.location.lng+0.001}}),null);
  assert.equal(validWalkingRoute({...metro.walkingRoute,geometry:{type:"LineString",coordinates:[[0,0],[1,1]]}}),false);
  assert.equal(validWalkingRoute({...metro.walkingRoute,geometry:{type:"LineString",coordinates:[[NaN,40],[49,40]]}}),false);
});

test("moving pins clears only affected paths; moving the project also moves in-building places", () => {
  const info = structuredClone(defaults.locationInfo);
  assert.equal(moveLocationPoint(info,"origin",{...info.origin}),info);
  const one = moveLocationPoint(info,"transit",{lat:40.426,lng:49.86});
  assert.equal(one.nearby[0].walkingRoute,null);
  assert.equal(one.nearby[1],info.nearby[1]);
  const origin={lat:40.434,lng:49.857};
  const all=moveLocationPoint(info,"origin",origin);
  assert.ok(all.nearby.every((place)=>place.walkingRoute===null));
  assert.deepEqual(all.nearby.find((place)=>place.inBuilding).location,origin);
  assert.deepEqual(info.origin,mapOrigin);
});

test("routing uses the pedestrian service and exact saved endpoints, and rejects bad responses", async () => {
  let request;
  const route=await requestWalkingRoute(mapOrigin,metro.location,async (url,options)=>{
    request={url,options};
    return {ok:true,json:async()=>({code:"Ok",routes:[{geometry:metro.walkingRoute.geometry,distance:1183.5,duration:900}]})};
  });
  assert.match(request.url.href,/routing\.openstreetmap\.de\/routed-foot\/route\/v1\/foot\/49\.8590438,40\.4331399;49\.860700794,40\.4256878/);
  assert.equal(request.url.searchParams.get("geometries"),"geojson");
  assert.equal(request.options.cache,"no-store");
  assert.deepEqual(route.origin,mapOrigin);
  assert.equal("time" in route,false);
  assert.equal(metro.time,"12 dəq");
  let called=false;
  await assert.rejects(requestWalkingRoute(mapOrigin,{lat:91,lng:49},async()=>{called=true;}),/Koordinat/);
  assert.equal(called,false);
  await assert.rejects(requestWalkingRoute(mapOrigin,mapOrigin),/Eyni binadakı/);
  await assert.rejects(requestWalkingRoute(mapOrigin,metro.location,async()=>({ok:false})),/cavab vermir/);
  await assert.rejects(requestWalkingRoute(mapOrigin,metro.location,async()=>({ok:true,json:async()=>({code:"NoRoute"})})),/tapılmadı/);
});

test("route metadata cannot be translated; ordinary names and time labels remain translatable", () => {
  const info=structuredClone(defaults.locationInfo);
  const dictionary={"Dərnəgül metrosu":"Darnagul metro station","12 dəq":"12 min","FOSSGIS / OSRM":"do not translate","LineString":"do not translate"};
  const localized=translateValue({locationInfo:info},dictionary);
  assert.equal(localized.locationInfo.nearby[0].name,"Darnagul metro station");
  assert.equal(localized.locationInfo.nearby[0].time,"12 min");
  assert.deepEqual(localized.locationInfo.nearby[0].walkingRoute,info.nearby[0].walkingRoute);
  const texts=collectTexts({locationInfo:info});
  assert.equal(texts.has("FOSSGIS / OSRM"),false);
  assert.equal(texts.has("LineString"),false);
});

test("content validation accepts old saves without route metadata and rejects unsafe coordinates or corrupt paths", () => {
  const data=structuredClone({...defaults});
  assert.doesNotThrow(()=>validateContent(data));
  for(const place of data.locationInfo.nearby){delete place.walkingRoute;delete place.inBuilding;}
  assert.doesNotThrow(()=>validateContent(data));
  data.locationInfo.nearby[0].key="origin";
  assert.throws(()=>validateContent(data),/açar/);
  data.locationInfo.nearby[0].key="transit";
  data.locationInfo.nearby[0].location.lat=91;
  assert.throws(()=>validateContent(data),/koordinat/);
  data.locationInfo.nearby[0]=structuredClone(metro);
  data.locationInfo.nearby[0].walkingRoute.geometry.coordinates=[[0,0],[1,1]];
  assert.throws(()=>validateContent(data),/marşrut/);
});
