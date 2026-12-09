import { readFileSync } from "node:fs";

const html = readFileSync("index.html", "utf8");
const app = readFileSync("app.js", "utf8");
const sw = readFileSync("sw.js", "utf8");
const engine = readFileSync("learning-engine.js", "utf8");
const diagnostic = readFileSync("diagnostic.js", "utf8");
const adaptiveContent = readFileSync("adaptive-content.js", "utf8");
const curriculum = readFileSync("curriculum.js", "utf8");
const gameSystems = readFileSync("game-systems.js", "utf8");
const world3d = readFileSync("world3d.js", "utf8");
const css = readFileSync("immersive.css", "utf8");
const evolve = readFileSync("evolve.js", "utf8");
const evolveCss = readFileSync("evolve-system.css", "utf8");
const localAI = readFileSync("local-ai.js", "utf8");
const questEngine = readFileSync("quest-engine.js", "utf8");
const reviewEngine = readFileSync("review-engine.js", "utf8");
const domainEngine = readFileSync("domain-engine.js", "utf8");

const allHtmlIds = [...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
const htmlIds = new Set(allHtmlIds);
const duplicateIds = allHtmlIds.filter((id, index) => allHtmlIds.indexOf(id) !== index);
if (duplicateIds.length) {
  console.error("Duplicate HTML IDs:", [...new Set(duplicateIds)].join(", "));
  process.exitCode = 1;
}
const referencedIds = [...app.matchAll(/\$\("([^"]+)"\)/g)].map((m) => m[1]);
const missing = [...new Set(referencedIds.filter((id) => !htmlIds.has(id)))];

const ruleSelect = html.match(/<select id="ruleSelect"[^>]*>([\s\S]*?)<\/select>/);
const ruleValues = ruleSelect
  ? [...ruleSelect[1].matchAll(/<option value="([^"]+)"/g)].map((m) => m[1]).filter(Boolean)
  : [];
const skillIds = [...new Set([...app.matchAll(/skillId:"([^"]+)"/g)].map((m) => m[1]))];
const missingRules = skillIds.filter((id) => !ruleValues.includes(id));

if (missingRules.length) {
  console.error("Exercise skills without a matching reasoning rule:", missingRules.join(", "));
  process.exitCode = 1;
}

if (missing.length) {
  console.error("IDs referenced in app.js but missing from index.html:", missing.join(", "));
  process.exitCode = 1;
} else {
  console.log("DOM smoke check passed:", referencedIds.length, "static ID references found.");
}

for (const required of ["ruleSelect", "reasoningSummary", "evidenceSummary", "evidenceBox", "feedback", "submitTyped"]) {
  if (!htmlIds.has(required)) {
    console.error("Required interface element is missing:", required);
    process.exitCode = 1;
  }
}

const cacheVersion = sw.match(/const CACHE="(evolve-v[0-9]+)"/)?.[1];
if (!cacheVersion) {
  console.error("Service worker cache version was not updated.");
  process.exitCode = 1;
}

if (!html.includes('<script type="module" src="./app.js"></script>')) {
  console.error("The application script is not linked from index.html.");
  process.exitCode = 1;
}

if (!curriculum.includes("remember-1") || !curriculum.includes("stop-check") || !curriculum.includes("forget-check") || (curriculum.match(/concept:/g) || []).length < 10) {
  console.error("Structured course curriculum is incomplete.");
  process.exitCode = 1;
}

if (!html.includes('id="coursePath"') || !html.includes('id="lessonPlayer"') || !html.includes('id="lessonIntro"') || !html.includes('id="startLessonExercise"') || !html.includes('id="courseCelebration"')) {
  console.error("Course path or lesson player is missing.");
  process.exitCode = 1;
}

if (!app.includes("reward-moment") || !app.includes("missionCompleted") || !html.includes(".reward-moment")) {
  console.error("Milestone reward feedback is missing.");
  process.exitCode = 1;
}

if (!app.includes("function renderWorldMap()") || !app.includes("world-map-scene") || !app.includes("world-stop") || !app.includes("worldFocusLevel") || !app.includes("exerciseId:e.id") || !html.includes('id="worldMap"') || !html.includes('id="openWorldMap"')) {
  console.error("World map or evidence tracking is missing.");
  process.exitCode = 1;
}

if (!app.includes("function renderCourse()") || !app.includes("function startLesson(") || !app.includes("function renderLessonIntro()") || !app.includes("function renderWordBank(") || !app.includes('mode:"wordbank"') || !app.includes("adaptivePractice") || !app.includes('tab==="train"&&!lessonSession&&!adaptivePractice') || !app.includes("allLessons().find(lesson=>!data.completedLessons.includes(lesson.id)&&lessonUnlocked(lesson))") || !app.includes("data.completedLessons")) {
  console.error("Course progression logic is missing.");
  process.exitCode = 1;
}

if (!diagnostic.includes("initDiagnostic") || !diagnostic.includes("C1") || !html.includes('id="diagnosticRoot"') || !html.includes('id="audioPrompt"') || !html.includes('data-tab="diagnostic"')) {
  console.error("Placement diagnostic is missing or incomplete.");
  process.exitCode = 1;
}

if (!adaptiveContent.includes("adaptiveExercises") || (adaptiveContent.match(/level:"/g) || []).length < 42 || !app.includes("getDiagnosticProfile")) {
  console.error("Level-based adaptive practice is missing or incomplete.");
  process.exitCode = 1;
}

const coreExerciseIds = [...app.matchAll(/\{id:"([^"]+)",topic:/g)].map((match) => match[1]);
if (new Set(coreExerciseIds).size !== coreExerciseIds.length) {
  console.error("Duplicate core exercise IDs detected.");
  process.exitCode = 1;
}
if (!engine.includes("LEVEL_TRANSFER") || !engine.includes("getEvidenceForSkill(skillId, level)") || !app.includes("getEvidenceForSkill(exercise.skillId,exercise.level)")) {
  console.error("Level-appropriate transfer checks are missing.");
  process.exitCode = 1;
}

if (!engine.includes("evaluateChoice") || !engine.includes("evaluateTextAnswer")) {
  console.error("Learning engine exports are missing.");
  process.exitCode = 1;
}

if (!process.exitCode) console.log("Application smoke checks passed.");
if (!gameSystems.includes("getDailyQuest") || !gameSystems.includes("getQuestProgress") || !gameSystems.includes("getCompanionStage") ||
    !app.includes("renderDailyQuest") || !app.includes("renderCompanion") ||
    !html.includes('id="dailyQuestTitle"') || !html.includes('id="companionIcon"') ||
    !sw.includes('"./game-systems.js"')) {
  console.error("Daily challenge or evolving companion system is missing.");
  process.exitCode = 1;
}

if (!html.includes("./immersive.css") || !html.includes("teaser-cloud") || !html.includes("teaser-crystal") || !app.includes("pointermove") || !app.includes("dashboardMascot") || !sw.includes("./immersive.css")) {
  console.error("Immersive world scene or companion integration is missing.");
  process.exitCode = 1;
}

if (!world3d.includes("getContext(\"webgl\"") || !world3d.includes("requestAnimationFrame") || !app.includes("initWorld3D") || !sw.includes("./world3d.js") || !html.includes("home3dCanvas")) {
  console.error("Native WebGL world renderer is missing or not integrated.");
  process.exitCode = 1;
}

if (!html.includes('id="homeWorldNodes"') || !html.includes('id="homeWorldAvatar"') ||
    !app.includes("function renderHomeWorld()") || !app.includes("homeWorldCurrent") ||
    !css.includes(".home-world-node.current") || !cacheVersion) {
  console.error("Interactive EVOLVE home world is missing or cache is stale.");
  process.exitCode = 1;
}

if (!html.includes("./evolve-system.css") || !sw.includes("./evolve-system.css") || !evolve.includes("evolve.progress.v2") || !evolve.includes("function submitMission") || !evolve.includes("function exportData") || !evolve.includes("initWorld3D") || !evolve.includes("ev-world-canvas") || !evolve.includes("englishAdaptive.v1") || !evolveCss.includes(".ev-world")) {
  console.error("EVOLVE mission system, evidence capture, or offline styles are missing.");
  process.exitCode = 1;
}

if (!evolve.includes("allXP") || !evolve.includes("englishSkillStats") || !evolve.includes("data-track") || !evolveCss.includes(".ev-island") || !cacheVersion) { console.error("EVOLVE shared progression, adaptive skill evidence, or 3D territory interactions are missing."); process.exitCode = 1; }

if (!evolve.includes("ENTRENADOR ADAPTATIVO") || !evolve.includes("function answerChallenge") || !evolve.includes("function challengeFor") || !evolve.includes("data-answer")) {
  console.error("Interactive adaptive coach is missing.");
  process.exitCode = 1;
}
if (!evolveCss.includes(".ev-coach-option") || !evolveCss.includes(".ev-coach-feedback")) {
  console.error("Interactive coach styles are missing.");
  process.exitCode = 1;
}

if (!evolve.includes("createLocalTutor") || !evolve.includes("ev-ai-form") || !localAI.includes("CreateMLCEngine") || !localAI.includes("Llama-3.2-1B-Instruct-q4f32_1-MLC") || !localAI.includes("navigator.gpu")) { console.error("Optional on-device AI mentor is missing or not capability-gated."); process.exitCode = 1; }
if (!evolve.includes("state.challenge.progress") || !evolve.includes("if(data.complete)return") || !evolve.includes("state.challenge.xp=(state.challenge.xp||0)+10")) { console.error("Coach progression and anti-repeat XP guard are missing."); process.exitCode = 1; }

if (!evolve.includes("getDailyRoute") || !evolve.includes("data-route-start") || !evolve.includes("getAchievementState") || !evolve.includes("getCompanionStage") || !evolveCss.includes(".ev-daily-route") || !evolveCss.includes(".ev-achievement-grid") || !questEngine.includes("export function getDailyRoute") || !questEngine.includes("export function getAchievementState")) { console.error("Daily quest board, companion, or achievement collection is missing."); process.exitCode = 1; }

if (!evolve.includes("getDueReviews") || !evolve.includes("data-review-start") || !evolve.includes("data-review-rating") || !evolve.includes('id="ev-review-ratings"') || !evolve.includes('id="ev-modal-reward"') || !evolve.includes("createReview(log") || !reviewEngine.includes("export function rateReview") || !reviewEngine.includes("export function getDueReviews") || !evolveCss.includes(".ev-review-due")) { console.error("Spaced active-recall review loop is missing."); process.exitCode = 1; }

if (!evolve.includes("TU CENTRO DE MANDO") || !evolve.includes("function getSmartSuggestion") || !evolve.includes("data-drive") || !evolve.includes("data-smart-action") || !evolve.includes("function speakGuide") || !evolve.includes("function startDictation") || !evolve.includes('minlength="20"') || !evolve.includes("¿Qué resultado concreto has conseguido?") || !evolveCss.includes(".ev-inner-console") || !evolveCss.includes(".ev-drive-orb") || !evolveCss.includes(".ev-smart-guide")) {
  console.error("Proactive emotion-inspired guide or low-typing interaction controls are missing.");
  process.exitCode = 1;
}

if (!html.includes('<button class="active" data-tab="evolve">Mi mundo</button>') || !html.includes('<section id="train" class="hidden">') || !html.includes('<section id="evolve">')) {
  console.error("The integrated EVOLVE world is not configured as the landing experience.");
  process.exitCode = 1;
}

if (!evolve.includes("getAdaptiveChallenge") || !evolve.includes("data-jump-missions") || !domainEngine.includes("weakest") || !sw.includes("./domain-engine.js")) { console.error("Adaptive domain learning engine is missing."); process.exitCode = 1; }
