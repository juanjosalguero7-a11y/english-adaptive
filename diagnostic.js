const KEY="englishAdaptive.diagnostic.v1";
const QUESTIONS=[
{id:"a1-1",level:"A1",domain:"Gramática",prompt:"Choose the correct sentence.",options:["She are my sister.","She is my sister.","She be my sister."],answer:1,why:"Con she usamos is en presente del verbo be.",skill:"be"},
{id:"a1-2",level:"A1",domain:"Vocabulario",prompt:"You are in a café. What does “I'd like a coffee, please” mean?",options:["Quiero un café, por favor.","Me gusta el café de ayer.","Puedo preparar café."],answer:0,why:"I'd like es una forma cortés de pedir algo.",skill:"requests"},
{id:"a1-3",level:"A1",domain:"Gramática",prompt:"Complete: “They ___ from Spain.”",options:["is","am","are"],answer:2,why:"They se combina con are.",skill:"be"},
{id:"a1-4",level:"A1",domain:"Comprensión",prompt:"“Tom gets up at seven and takes the bus to work.” How does Tom travel to work?",options:["By car.","By bus.","On foot."],answer:1,why:"El texto dice takes the bus.",skill:"reading"},
{id:"a2-1",level:"A2",domain:"Gramática",prompt:"Yesterday, we ___ a film at home.",options:["watch","watched","have watched"],answer:1,why:"Yesterday sitúa la acción en un pasado terminado: past simple.",skill:"past"},
{id:"a2-2",level:"A2",domain:"Gramática",prompt:"There ___ many people at the station when I arrived.",options:["was","were","is"],answer:1,why:"People es plural y la situación está en pasado: there were.",skill:"there-be"},
{id:"a2-3",level:"A2",domain:"Vocabulario",prompt:"If a shop is “closed”, what does it mean?",options:["Está lleno.","Está cerrado.","Está barato."],answer:1,why:"Closed significa que el establecimiento no está abierto.",skill:"vocabulary"},
{id:"a2-4",level:"A2",domain:"Uso contextual",prompt:"Your friend says: “I'm looking for the train station.” What is the most useful reply?",options:["It's next to the bank.","I looked yesterday.","I don't train here."],answer:0,why:"La respuesta ofrece una indicación de ubicación.",skill:"functional"},
{id:"b1-1",level:"B1",domain:"Gramática",prompt:"I've lived here ___ 2021.",options:["for","since","during"],answer:1,why:"Since introduce el punto de inicio; for introduce una duración.",skill:"present-perfect"},
{id:"b1-2",level:"B1",domain:"Gramática",prompt:"If I had more free time, I ___ learn another language.",options:["will","would","would have"],answer:1,why:"Second conditional: if + past simple, would + infinitive.",skill:"conditionals"},
{id:"b1-3",level:"B1",domain:"Comprensión",prompt:"“Maya missed the meeting because her train was cancelled. She emailed the team before it started.” What can we infer?",options:["Maya chose not to attend.","Maya informed the team in advance.","The meeting was cancelled."],answer:1,why:"El correo se envió antes de que empezara la reunión; no se dice que la reunión se cancelara.",skill:"inference"},
{id:"b1-4",level:"B1",domain:"Uso contextual",prompt:"Someone says: “Would you mind opening the window?” What are they doing?",options:["Giving an order in the past.","Making a polite request.","Asking whether you own a window."],answer:1,why:"Would you mind + -ing es una petición cortés.",skill:"pragmatics"},
{id:"b2-1",level:"B2",domain:"Gramática",prompt:"By the time we arrived, the film ___.",options:["already started","had already started","has already started"],answer:1,why:"Past perfect marca la acción anterior a otro momento pasado.",skill:"past-perfect"},
{id:"b2-2",level:"B2",domain:"Gramática",prompt:"The proposal ___ by the committee next week.",options:["will review","will be reviewed","has reviewing"],answer:1,why:"La propuesta recibe la acción: futuro pasivo, will be + participio.",skill:"passive"},
{id:"b2-3",level:"B2",domain:"Vocabulario",prompt:"In this context, “The evidence is compelling” means the evidence is…",options:["convincing and persuasive.","confusing and incomplete.","ordinary and predictable."],answer:0,why:"Compelling significa convincente o muy persuasivo.",skill:"lexical-nuance"},
{id:"b2-4",level:"B2",domain:"Uso contextual",prompt:"A colleague says: “I see where you're coming from, but I still disagree.” What does this express?",options:["They understand your perspective but hold a different view.","They have changed their mind completely.","They do not understand what you said."],answer:0,why:"La expresión reconoce la perspectiva ajena sin aceptar necesariamente la conclusión.",skill:"discourse"},
{id:"c1-1",level:"C1",domain:"Gramática",prompt:"“Had I known about the delay, I would have left later.” Choose the closest equivalent.",options:["If I knew about the delay, I leave later.","If I had known about the delay, I would have left later.","I knew about the delay, so I left later."],answer:1,why:"Had I known es una inversión formal equivalente a if I had known.",skill:"inversion"},
{id:"c1-2",level:"C1",domain:"Vocabulario",prompt:"“Her explanation was somewhat tenuous.” What does “tenuous” suggest?",options:["Strongly supported.","Weak or not very convincing.","Extremely detailed."],answer:1,why:"Tenuous describe un argumento o una conexión débil o poco sólida.",skill:"lexical-nuance"},
{id:"c1-3",level:"C1",domain:"Comprensión",prompt:"“The findings are suggestive rather than conclusive; further trials are warranted.” What is the writer's position?",options:["The findings prove the claim beyond doubt.","The findings offer a clue, but more evidence is needed.","The findings should be ignored."],answer:1,why:"Suggestive no equivale a conclusive; se justifican más pruebas.",skill:"academic-reading"},
{id:"c1-4",level:"C1",domain:"Uso contextual",prompt:"Which sentence most clearly signals a cautious, qualified claim?",options:["This proves that the policy always works.","The policy may contribute to improved outcomes in some contexts.","The policy is definitely perfect."],answer:1,why:"May contribute e in some contexts limitan el alcance de la afirmación.",skill:"hedging"}
];
const LEVELS=["A1","A2","B1","B2","C1"];
const $=id=>document.getElementById(id);
const el=(tag,cls,value)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value!==undefined)n.textContent=value;return n};
function read(){try{const v=JSON.parse(localStorage.getItem(KEY)||"null");return v&&Array.isArray(v.answers)?v:{answers:[],finished:false}}catch{return{answers:[],finished:false}}}
export function initDiagnostic(){
 const root=$("diagnosticRoot");if(!root)return()=>{};
 let state=read();
 const save=()=>localStorage.setItem(KEY,JSON.stringify(state));
 function start(){state={answers:[],finished:false,startedAt:new Date().toISOString()};save();render()}
 function calculate(){
  const levels={},domains={};
  QUESTIONS.forEach(q=>{const a=state.answers.find(x=>x.id===q.id);if(!a)return;levels[q.level]||={correct:0,total:0};domains[q.domain]||={correct:0,total:0};levels[q.level].total++;domains[q.domain].total++;if(a.correct){levels[q.level].correct++;domains[q.domain].correct++}});
  let ceiling="A1";for(const level of LEVELS){const s=levels[level];if(!s||s.total<4)break;if(s.correct>=3)ceiling=level;else break}
  return{levels,domains,ceiling,uncertain:Object.values(levels).some(s=>s.correct===2)};
 }
 function results(){
  const r=calculate();root.replaceChildren();root.append(el("span","section-kicker","DIAGNÓSTICO INICIAL"),el("h2","diagnostic-title","Tu mapa de conocimientos"));
  root.append(el("p","muted small","Estimación orientativa basada en 20 preguntas. No es una certificación oficial ni mide por sí sola tu capacidad para hablar o escribir."));
  const hero=el("div","diagnostic-result");hero.append(el("span","diagnostic-result-label","PUNTO DE PARTIDA PROVISIONAL"),el("strong","diagnostic-level",r.ceiling),el("p","small","Has completado "+state.answers.length+" de "+QUESTIONS.length+" preguntas. La ruta debe ajustar cada habilidad por separado."));root.append(hero);
  root.append(el("h3","","Resultado por nivel"));
  LEVELS.forEach(level=>{const s=r.levels[level];if(!s)return;const row=el("div","diagnostic-score-row");row.append(el("b","",level),el("span","",s.correct+"/"+s.total+" · "+Math.round(s.correct/s.total*100)+"%"));const bar=el("div","diagnostic-track");const fill=el("i");fill.style.width=(s.correct/s.total*100)+"%";bar.append(fill);root.append(row,bar)});
  root.append(el("h3","","Perfil por habilidad"));
  Object.entries(r.domains).forEach(([name,s])=>{const row=el("div","diagnostic-score-row");row.append(el("b","",name),el("span","",s.correct+"/"+s.total));root.append(row)});
  root.append(el("p","muted small","Los aciertos no demuestran dominio completo. Tus explicaciones quedan guardadas, pero esta versión no las corrige con IA. Contrastaremos el resultado con producción y transferencia antes de dar por dominada una habilidad."));
  const actions=el("div","actions"),again=el("button","secondary","Repetir diagnóstico");again.type="button";again.onclick=start;actions.append(again);root.append(actions);
 }
 function render(){
  if(state.finished){results();return}
  const index=state.answers.length;if(index>=QUESTIONS.length){state.finished=true;save();results();return}
  const q=QUESTIONS[index];root.replaceChildren();
  root.append(el("span","section-kicker","DIAGNÓSTICO · "+q.level+" · "+q.domain.toUpperCase()),el("h2","diagnostic-title","Vamos a localizar tu punto de partida."),el("p","muted small","Responde sin buscar la solución. Si no lo sabes, elige la opción más probable."));
  const bar=el("div","diagnostic-track"),fill=el("i");fill.style.width=(index/QUESTIONS.length*100)+"%";bar.append(fill);root.append(bar,el("p","diagnostic-counter","Pregunta "+(index+1)+" de "+QUESTIONS.length),el("p","prompt diagnostic-prompt",q.prompt));
  const choices=el("div","options");let selected=null;
  q.options.forEach((value,i)=>{const b=el("button","option",String.fromCharCode(65+i)+". "+value);b.type="button";b.onclick=()=>{selected=i;[...choices.children].forEach((x,j)=>{x.style.borderColor=j===i?"var(--accent)":"#31445f";x.setAttribute("aria-pressed",String(j===i))});check.disabled=false};choices.append(b)});root.append(choices);
  const confidenceLabel=el("label","small muted","¿Cómo has llegado a la respuesta?"),confidence=el("select","diagnostic-select");
  [["known","Lo sabía y estaba seguro"],["reasoned","He razonado entre las opciones"],["guessed","He respondido por intuición"]].forEach(([v,t])=>{const o=el("option","",t);o.value=v;confidence.append(o)});
  const reasoningLabel=el("label","small muted","¿Por qué has elegido esa respuesta? (opcional)"),reasoning=el("textarea","diagnostic-reasoning");reasoning.rows=2;reasoning.placeholder="Explica brevemente tu razonamiento…";root.append(confidenceLabel,confidence,reasoningLabel,reasoning);
  const check=el("button","primary","Comprobar respuesta");check.type="button";check.disabled=true;check.onclick=()=>{if(selected===null)return;const correct=selected===q.answer;state.answers.push({id:q.id,level:q.level,domain:q.domain,skill:q.skill,selected,correct,confidence:confidence.value,reasoning:reasoning.value.trim(),answeredAt:new Date().toISOString()});save();const feedback=el("div","feedback "+(correct?"good":"bad"));feedback.append(el("strong","",correct?"Correcto.":"No es la opción adecuada."),el("p","",q.why));if(confidence.value==="guessed")feedback.append(el("p","small muted","La intuición queda registrada, pero no se considera por sí sola evidencia de dominio estable."));root.append(feedback);check.remove();const next=el("button","primary","Siguiente pregunta →");next.type="button";next.onclick=render;root.append(next);[...choices.children].forEach(b=>b.disabled=true);confidence.disabled=true;reasoning.disabled=true};root.append(check);
 }
 render();return render;
}

export function getDiagnosticProfile() {
  const state = read();
  if (!state.finished || state.answers.length < QUESTIONS.length) return null;
  const byLevel = {}, domains = {};
  QUESTIONS.forEach(q => {
    const answer = state.answers.find(item => item.id === q.id);
    if (!answer) return;
    byLevel[q.level] ||= {correct:0,total:0};
    domains[q.domain] ||= {correct:0,total:0,rate:0};
    byLevel[q.level].total++;
    domains[q.domain].total++;
    if (answer.correct) { byLevel[q.level].correct++; domains[q.domain].correct++; }
  });
  let level = "A1";
  for (const candidate of LEVELS) {
    const score = byLevel[candidate];
    if (!score || score.total < 4 || score.correct < 3) break;
    level = candidate;
  }
  Object.values(domains).forEach(score => { score.rate = score.total ? score.correct / score.total : 0; });
  return {level,domains,completedAt:state.startedAt || null};
}
