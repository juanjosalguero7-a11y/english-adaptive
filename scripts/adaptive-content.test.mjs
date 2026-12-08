import test from "node:test";
import assert from "node:assert/strict";
import { adaptiveExercises } from "../adaptive-content.js";
import { getEvidenceForSkill } from "../learning-engine.js";
import { getDailyQuest, getQuestProgress, getCompanionStage } from "../game-systems.js";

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

test("daily quest rotates deterministically and rewards only distinct correct activities", () => {
  const date = new Date(2026, 11, 8, 12);
  const quest = getDailyQuest(date);
  assert.equal(quest.target, 2);
  assert.equal(quest.reward, 25);
  const attempts = [
    { at: date.toISOString(), domain: quest.id, exerciseId: "one", correct: true },
    { at: date.toISOString(), domain: quest.id, exerciseId: "one", correct: true },
    { at: date.toISOString(), domain: quest.id, exerciseId: "two", correct: false },
    { at: date.toISOString(), domain: quest.id, exerciseId: "three", correct: true }
  ];
  assert.equal(getQuestProgress(attempts, date, quest), 2);
  assert.notEqual(getDailyQuest(new Date(2026, 11, 9, 12)).id, quest.id);
});

test("companion evolves only from distinct correct exercise evidence", () => {
  const attempts = Array.from({ length: 10 }, (_, index) => ({ exerciseId: "exercise-" + index, correct: true }));
  attempts.push({ exerciseId: "exercise-0", correct: true }, { exerciseId: "wrong", correct: false });
  const stage = getCompanionStage(attempts);
  assert.equal(stage.name, "Cría");
  assert.equal(stage.learned, 10);
  assert.equal(stage.remaining, 20);
  assert.equal(getCompanionStage([{ exerciseId: "x", correct: false }]).name, "Semilla");
});
