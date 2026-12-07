import test from "node:test";
import assert from "node:assert/strict";
import { adaptiveExercises } from "../adaptive-content.js";
import { getEvidenceForSkill } from "../learning-engine.js";

test("the adaptive bank has seven valid exercises at each CEFR band", () => {
  const levels = ["A1","A2","B1","B2","C1"];
  assert.equal(adaptiveExercises.length,35);
  assert.equal(new Set(adaptiveExercises.map(item=>item.id)).size,adaptiveExercises.length);
  for (const level of levels) {
    const items=adaptiveExercises.filter(item=>item.level===level);
    assert.equal(items.length,7,level);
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
