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
  }
};

export function getEvidenceForSkill(skillId) {
  return EVIDENCE[skillId] || null;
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
