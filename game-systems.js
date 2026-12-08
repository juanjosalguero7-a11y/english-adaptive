// Sistemas de juego basados en evidencias reales de aprendizaje.
export const QUEST_DOMAINS = [
  { id: "Gramática", title: "Arquitecto de frases", detail: "Resuelve dos retos distintos de gramática.", icon: "🧩" },
  { id: "Vocabulario", title: "Cazador de palabras", detail: "Usa correctamente dos palabras en contexto.", icon: "🔎" },
  { id: "Comprensión", title: "Lector de pistas", detail: "Interpreta dos textos o situaciones distintas.", icon: "📖" },
  { id: "Uso contextual", title: "Explorador social", detail: "Resuelve dos situaciones de comunicación.", icon: "🗣️" },
  { id: "Comprensión oral", title: "Oído atento", detail: "Completa dos retos de comprensión oral.", icon: "🎧" }
];

export function getDailyQuest(date = new Date()) {
  const day = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
  return { ...QUEST_DOMAINS[((day % QUEST_DOMAINS.length) + QUEST_DOMAINS.length) % QUEST_DOMAINS.length], target: 2, reward: 25 };
}

export function getQuestProgress(attempts = [], date = new Date(), quest = getDailyQuest(date)) {
  const today = attempts.filter(item => {
    const at = new Date(item.at);
    return Number.isFinite(at.getTime()) &&
      at.getFullYear() === date.getFullYear() &&
      at.getMonth() === date.getMonth() &&
      at.getDate() === date.getDate() &&
      item.domain === quest.id && item.correct && item.exerciseId;
  });
  const unique = new Set(today.map(item => item.exerciseId));
  return Math.min(quest.target, unique.size);
}

const COMPANION_STAGES = [
  { threshold: 0, icon: "🥚", name: "Semilla", title: "Tu compañero está despertando", detail: "Cada ejercicio correcto le ayuda a crecer." },
  { threshold: 10, icon: "🐣", name: "Cría", title: "¡Ha nacido tu compañero!", detail: "Ya reconoce tus primeros logros." },
  { threshold: 30, icon: "🦊", name: "Explorador", title: "Tu compañero explora contigo", detail: "Habéis demostrado constancia en distintos retos." },
  { threshold: 60, icon: "🦁", name: "Guardián", title: "Un guardián del conocimiento", detail: "Tu práctica empieza a ser sólida y variada." },
  { threshold: 100, icon: "🐉", name: "Sabio", title: "Compañero sabio", detail: "Has construido una base amplia de aprendizaje." }
];

export function getCompanionStage(attempts = []) {
  const learned = new Set(attempts.filter(item => item.correct && item.exerciseId).map(item => item.exerciseId)).size;
  let index = 0;
  for (let i = 0; i < COMPANION_STAGES.length; i++) if (learned >= COMPANION_STAGES[i].threshold) index = i;
  const current = COMPANION_STAGES[index];
  const next = COMPANION_STAGES[index + 1];
  return { ...current, learned, next: next?.threshold ?? null, remaining: next ? Math.max(0, next.threshold - learned) : 0, progress: next ? Math.min(100, ((learned - current.threshold) / (next.threshold - current.threshold)) * 100) : 100 };
}
