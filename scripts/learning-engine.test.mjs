import test from "node:test";
import assert from "node:assert/strict";
import { getEvidenceForSkill, evaluateChoice, normalizeAnswer, evaluateTextAnswer } from "../learning-engine.js";

const skills = ["remember-exp", "remember-task", "stop-quit", "stop-purpose", "want-person", "forget-task", "forget-exp", "adaptive-grammar", "adaptive-vocabulary", "adaptive-reading", "adaptive-pragmatics", "adaptive-production", "adaptive-listening"];

test("every learning skill has a rationale and a transfer task", () => {
  for (const skill of skills) {
    const evidence = getEvidenceForSkill(skill);
    assert.ok(evidence, skill);
    assert.equal(evidence.why.filter(option => option.correct).length, 1, skill);
    assert.ok(evidence.transfer.prompt.length > 20, skill);
    assert.ok(evidence.transfer.accepted.length > 0, skill);
  }
});

test("rationale evaluation distinguishes correct, incorrect and skipped answers", () => {
  const options = getEvidenceForSkill("remember-exp").why;
  assert.equal(evaluateChoice("0", options), true);
  assert.equal(evaluateChoice("1", options), false);
  assert.equal(evaluateChoice("", options), null);
  assert.equal(evaluateChoice("99", options), null);
});

test("answer normalization handles case, whitespace and punctuation", () => {
  assert.equal(normalizeAnswer("  MEETING.  "), "meeting");
  assert.equal(normalizeAnswer("I’ll   never forget"), "i'll never forget");
});

test("transfer accepts valid variants but rejects wrong structures", () => {
  const task = getEvidenceForSkill("remember-task").transfer;
  assert.equal(evaluateTextAnswer(" TO TURN OFF ", task.accepted), true);
  assert.equal(evaluateTextAnswer("turning off", task.accepted), false);
  assert.equal(evaluateTextAnswer("", task.accepted), null);
});

test("transfer supports spelling variants where both are valid", () => {
  const task = getEvidenceForSkill("forget-exp").transfer;
  assert.equal(evaluateTextAnswer("traveling", task.accepted), true);
  assert.equal(evaluateTextAnswer("travelling", task.accepted), true);
});
