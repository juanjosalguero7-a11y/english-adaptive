import test from "node:test";
import assert from "node:assert/strict";
import { adaptiveExercises } from "../adaptive-content.js";
import { getEvidenceForSkill } from "../learning-engine.js";

test("the adaptive bank has a validated and intentionally expanded A2 path", () => {
  const expectedCounts = { A1:7, A2:14, B1:7, B2:7, C1:7 };
  assert.equal(adaptiveExercises.length,42);
  assert.equal(new Set(adaptiveExercises.map(item=>item.id)).size,adaptiveExercises.length);
  for (const [level, expectedCount] of Object.entries(expectedCounts)) {
    const items=adaptiveExercises.filter(item=>item.level===level);
    assert.equal(items.length,expectedCount,level);
    for (const item of items) {
      if(item.mode==="choice"){
        assert.ok(item.options.length>=2,item.id);
        assert.ok(Number.isInteger(item.answer),item.id);
        assert.ok(item.answer>=0&&item.answer<item.options.length,item.id);
      } else {
        assert.ok(item.mode==="text",item.id);
        assert.ok(item.accepted.length>0,item.id);
        assert.ok(item.answerText,item.id);
      }
      assert.ok(item.explain.length>15,item.id);
      assert.ok(item.domain&&item.skillId,item.id);
      assert.ok(getEvidenceForSkill(item.skillId),item.skillId);
    }
  }
});

test("adaptive content covers the four diagnostic skill domains", () => {
  const domains=new Set(adaptiveExercises.map(item=>item.domain));
  for (const domain of ["Gramática","Vocabulario","Comprensión","Uso contextual","Comprensión oral"]) assert.ok(domains.has(domain),domain);
});

test("grammar transfer checks match the learner's CEFR band", () => {
  assert.match(getEvidenceForSkill("adaptive-grammar","A2").transfer.prompt,/last night/);
  assert.match(getEvidenceForSkill("adaptive-grammar","B2").transfer.prompt,/If I had known/);
  assert.deepEqual(getEvidenceForSkill("adaptive-grammar","A2").transfer.accepted,["didn't see","did not see"]);
});
