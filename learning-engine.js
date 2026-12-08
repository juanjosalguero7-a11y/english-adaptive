const EVIDENCE = {
  "remember-exp": {
    why: [
      { text: "La acción se presenta como una experiencia que ya ocurrió y recuerdas.", correct: true },
      { text: "La acción es una tarea que todavía tienes que realizar.", correct: false },
      { text: "Quieres que otra persona realice la acción.", correct: false }
    ],
    transfer: { prompt: "Ayer conociste a Leo en una conferencia. Hoy recuerdas ese momento. Completa: I remember ___ Leo yesterday.", accepted: ["meeting"] }
  },
  "remember-task": {
    why: [
      { text: "Recuerdas realizar una tarea pendiente y la llevaste a cabo.", correct: true },
      { text: "Describes una experiencia que recuerdas del pasado.", correct: false },
      { text: "Interrumpes una actividad para hacer otra.", correct: false }
    ],
    transfer: { prompt: "Antes de salir, te acordaste de apagar las luces. Completa: I remembered ___ the lights before leaving.", accepted: ["to turn off", "to switch off"] }
  },
  "stop-quit": {
    why: [
      { text: "Stop indica que abandonas la actividad expresada por el verbo en -ing.", correct: true },
      { text: "Stop indica que haces una pausa para realizar otra acción.", correct: false },
      { text: "La estructura expresa que otra persona debe actuar.", correct: false }
    ],
    transfer: { prompt: "Ya no comes azúcar. Completa: I stopped ___ sugar.", accepted: ["eating"] }
  },
  "stop-purpose": {
    why: [
      { text: "Te detienes y el infinitivo expresa la finalidad de esa pausa.", correct: true },
      { text: "Abandonas definitivamente la actividad expresada por el verbo.", correct: false },
      { text: "Recuerdas una tarea que tenías pendiente.", correct: false }
    ],
    transfer: { prompt: "Ibas conduciendo y paraste para llamar a Ana. Completa: I stopped ___ Ana.", accepted: ["to call"] }
  },
  "want-person": {
    why: [
      { text: "Want va seguido de la persona que realizará la acción y después de to + verbo.", correct: true },
      { text: "La persona que habla quiere realizar ella misma la acción.", correct: false },
      { text: "Se describe una experiencia pasada que se recuerda.", correct: false }
    ],
    transfer: { prompt: "Tu jefe quiere que tú llegues temprano. Completa: My boss wants me ___ early.", accepted: ["to arrive", "to get there"] }
  },
  "forget-task": {
    why: [
      { text: "Olvidas realizar una tarea que estaba pendiente.", correct: true },
      { text: "Olvidas una experiencia que sí ocurrió.", correct: false },
      { text: "Abandonas una actividad que estabas realizando.", correct: false }
    ],
    transfer: { prompt: "No enviaste el informe porque se te olvidó. Completa: I forgot ___ the report.", accepted: ["to send"] }
  },
  "forget-exp": {
    why: [
      { text: "Hablas de una experiencia o hecho que ocurrió y que no olvidarás.", correct: true },
      { text: "Hablas de una tarea futura que no debes olvidar realizar.", correct: false },
      { text: "Te detienes para realizar una acción distinta.", correct: false }
    ],
    transfer: { prompt: "Siempre recordarás el viaje. Completa: I'll never forget ___ to Rome.", accepted: ["travelling", "traveling"] }
  },
  "adaptive-grammar": {
    why: [
      { text: "La respuesta debe respetar el tiempo y la estructura que exige el contexto.", correct: true },
      { text: "La opción correcta siempre es la frase más larga.", correct: false },
      { text: "El significado en español determina por sí solo la forma inglesa.", correct: false }
    ],
    transfer: { prompt: "El tren se fue antes de que llegáramos. Completa: By the time we arrived, the train ___.", accepted: ["had left"] }
  },
  "adaptive-vocabulary": {
    why: [
      { text: "El significado de una expresión se deduce por el contexto y su uso habitual.", correct: true },
      { text: "Cada palabra conserva siempre su traducción literal.", correct: false },
      { text: "Los phrasal verbs no pueden tener un significado propio.", correct: false }
    ],
    transfer: { prompt: "Could you ___ my dog while I'm away? (cuidar de)", accepted: ["look after"] }
  },
  "adaptive-reading": {
    why: [
      { text: "La respuesta debe estar respaldada por el texto, distinguiendo hechos e inferencias.", correct: true },
      { text: "Debes elegir lo que probablemente ocurriría en la vida real, aunque el texto no lo diga.", correct: false },
      { text: "Una palabra conocida basta para decidir sin leer el resto.", correct: false }
    ],
    transfer: { prompt: "Si un autor presenta una evidencia como prometedora pero insuficiente, su postura es: (cautious / certain)", accepted: ["cautious"] }
  },
  "adaptive-listening": {
    why: [
      { text: "La comprensión oral exige captar detalles, relaciones y matices de lo que realmente se oye.", correct: true },
      { text: "Basta con reconocer una palabra aislada sin atender al resto de la frase.", correct: false },
      { text: "La primera interpretación siempre es la correcta aunque contradiga el final.", correct: false }
    ],
    transfer: { prompt: "If someone says “I haven't got round to it yet”, have they done it? (yes / no)", accepted: ["no"] }
  },
  "adaptive-production": {
    why: [
      { text: "La respuesta debe construir una frase propia con la estructura y el significado adecuados.", correct: true },
      { text: "Basta con traducir cada palabra española en el mismo orden.", correct: false },
      { text: "La producción escrita se demuestra solo reconociendo una opción correcta.", correct: false }
    ],
    transfer: { prompt: "Escribe la forma correcta: “If I ___ (have) more time, I would practise every day.”", accepted: ["had"] }
  },
  "adaptive-pragmatics": {
    why: [
      { text: "La intención, la relación entre interlocutores y el registro determinan la respuesta natural.", correct: true },
      { text: "La respuesta más literal siempre es la más adecuada.", correct: false },
      { text: "La cortesía solo depende de usar please.", correct: false }
    ],
    transfer: { prompt: "“Would you mind closing the door?” is a: (request / warning / promise)", accepted: ["request", "a request", "polite request", "a polite request"] }
  }
};

const LEVEL_TRANSFER = {
  "adaptive-grammar": {
    A1: { prompt: "Tom ___ (work) in a shop every day.", accepted: ["works"] },
    A2: { prompt: "We ___ (not / see) Tom last night.", accepted: ["didn't see", "did not see"] },
    B1: { prompt: "I ___ (live) here since 2022.", accepted: ["have lived"] },
    B2: { prompt: "If I had known, I ___ (tell) you.", accepted: ["would have told"] },
    C1: { prompt: "Only after the meeting ___ (we / understand) the problem.", accepted: ["did we understand"] }
  }
};

export function getEvidenceForSkill(skillId, level) {
  const evidence = EVIDENCE[skillId];
  if (!evidence) return null;
  const transfer = LEVEL_TRANSFER[skillId]?.[level];
  return transfer ? { ...evidence, transfer } : evidence;
}

export function evaluateChoice(selected, options) {
  if (selected === "" || selected === null || selected === undefined) return null;
  const option = options[Number(selected)];
  return option ? option.correct === true : null;
}

export function normalizeAnswer(value) {
  return String(value || "").trim().toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[.!?]+$/g, "")
    .replace(/\s+/g, " ");
}

export function evaluateTextAnswer(value, accepted) {
  const answer = normalizeAnswer(value);
  if (!answer) return null;
  return accepted.some(item => normalizeAnswer(item) === answer);
}
