import test from "node:test";
import assert from "node:assert/strict";
import { getDailyRoute, getDailyRouteProgress, getCompanionStage, getAchievementState } from "../quest-engine.js";
const tracks=[{id:"learning",missions:[["l1"],["l2"],["l3"]]},{id:"communication",missions:[["c1"],["c2"],["c3"]]},{id:"wellbeing",missions:[["w1"],["w2"],["w3"]]},{id:"creation",missions:[["p1"],["p2"],["p3"]]}];
test("daily route selects three distinct territories and valid missions",()=>{const route=getDailyRoute(tracks,"2026-12-09");assert.equal(route.length,3);assert.equal(new Set(route.map(x=>x.track)).size,3);for(const item of route)assert.ok(tracks.find(t=>t.id===item.track).missions.some(m=>m[0]===item.mission));});
test("daily route progress counts only today's exact mission proofs",()=>{const route=getDailyRoute(tracks,"2026-12-09"),logs=[{day:"2026-12-09",...route[0]},{day:"2026-12-08",...route[1]}];assert.equal(getDailyRouteProgress(logs,route,"2026-12-09").done,1);});
test("companion evolves with completed mission evidence",()=>{assert.equal(getCompanionStage([]).name,"Semilla");assert.equal(getCompanionStage([{},{},{}]).name,"Aventurero");});
test("achievements unlock only from matching evidence",()=>{const date="2026-12-09",route=getDailyRoute(tracks,date),logs=route.map(x=>({...x,day:date}));const state=getAchievementState(logs,tracks,route,date,[]);assert.ok(state.find(x=>x.id==="first-proof").unlocked);assert.ok(state.find(x=>x.id==="daily-route").unlocked);assert.ok(!state.find(x=>x.id==="four-realms").unlocked);});
