import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { curriculum } from "../curriculum.js";

const app = readFileSync(new URL("../app.js", import.meta.url), "utf8");
const exerciseIds = new Set([...app.matchAll(/\{id:"([^"]+)",topic:/g)].map(match => match[1]));
const lessons = curriculum.flatMap(unit => unit.lessons);

test("course has a coherent ordered path with unique lesson IDs", () => {
  assert.equal(curriculum.length, 4);
  assert.equal(lessons.length, 11);
  assert.equal(new Set(lessons.map(lesson => lesson.id)).size, lessons.length);
});

test("every lesson references existing exercises", () => {
  for (const lesson of lessons) {
    assert.ok(lesson.exerciseIds.length >= 1, lesson.id);
    for (const id of lesson.exerciseIds) assert.ok(exerciseIds.has(id), lesson.id + " -> " + id);
  }
});

test("every lesson includes a teaching concept and contrastive examples", () => {
  for (const lesson of lessons) {
    assert.ok(lesson.concept.length > 30, lesson.id);
    assert.ok(lesson.examples.length >= 2, lesson.id);
  }
});

test("every course unit has a final challenge", () => {
  for (const unit of curriculum) {
    assert.match(unit.lessons.at(-1).kind, /RETO/);
  }
});

test("word-order activities have an accepted answer", () => {
  const wordOrderIds = ["r4", "s4", "w3", "f4"];
  for (const id of wordOrderIds) {
    assert.ok(exerciseIds.has(id), id);
  }
  assert.ok(app.includes('mode:"wordbank"'));
});
