import { getEvidenceForSkill, evaluateChoice, evaluateTextAnswer } from "./learning-engine.js";
import { curriculum } from "./curriculum.js";
import { initDiagnostic, getDiagnosticProfile } from "./diagnostic.js";
import { adaptiveExercises } from "./adaptive-content.js";
import { getDailyQuest, getQuestProgress, getCompanionStage } from "./game-systems.js";
import { initWorld3D } from "./world3d.js";
const renderDiagnostic = initDiagnostic();
// Motor adaptativo local inspirado en prácticas abiertas de repetición espaciada.
const exercises = [
{id:"r1",topic:"Remember",skillId:"remember-exp",skill:"Remember · experiencia pasada",mode:"choice",instruction:"Recuerdas una experiencia que viviste.",question:"¿Qué significa «Recuerdo haber conocido a Sarah»?",options:["I remember to meet Sarah.","I remember meeting Sarah.","I remembered to meet Sarah."],answer:1,explain:"Remember + -ing presenta una acción pasada que recuerdas como experiencia.",contrast:"Remember + to + verbo significa acordarse de realizar una tarea: «Remember to call Sarah»."},
{id:"r2",topic:"Remember",skillId:"remember-task",skill:"Remember · tarea pendiente",mode:"text",instruction:"Tenías que cerrar la puerta y no olvidaste hacerlo.",question:"Traduce: «Me acordé de cerrar la puerta».",accepted:["I remembered to close the door","I remembered to shut the door"],answerText:"I remembered to close the door",explain:"Remember + to + verbo indica que recordaste una tarea pendiente y la realizaste.",contrast:"«I remembered closing the door» significa que recuerdas haberla cerrado."},
{id:"r3",topic:"Remember",skillId:"remember-exp",skill:"Remember · experiencia pasada",mode:"choice",instruction:"Hablas de una reunión pasada.",question:"Completa: «I remember ___ him at the conference».",options:["to see","seeing","see"],answer:1,explain:"La reunión pertenece al pasado y es el recuerdo mismo: remember + -ing.",contrast:"«I remembered to see him» sería acordarme de ir a verlo."},
{id:"s1",topic:"Stop",skillId:"stop-quit",skill:"Stop · abandonar una actividad",mode:"choice",instruction:"Abandonaste el hábito de fumar.",question:"¿Cómo dices «Dejé de fumar»?",options:["I stopped to smoke.","I stopped smoking.","I stopped smoke."],answer:1,explain:"Stop + -ing significa abandonar la actividad.",contrast:"Stop + to + verbo significa interrumpir otra actividad para fumar."},
{id:"s2",topic:"Stop",skillId:"stop-purpose",skill:"Stop · detenerse para hacer algo",mode:"text",instruction:"Ibas caminando y te detuviste para beber agua.",question:"Traduce: «Me detuve para beber agua».",accepted:["I stopped to drink water","I stopped to have some water"],answerText:"I stopped to drink water",explain:"Stop + to + infinitivo expresa la finalidad de la pausa.",contrast:"«I stopped drinking water» significa que dejaste de beber agua."},
{id:"s3",topic:"Stop",skillId:"stop-quit",skill:"Stop · abandonar una actividad",mode:"choice",instruction:"Abandonaste la rutina de trabajar por las noches.",question:"¿Qué frase expresa que ya no trabajas por las noches?",options:["I stopped working at night.","I stopped to work at night.","I stop work at night."],answer:0,explain:"Stop + -ing presenta la actividad que abandonas.",contrast:"«I stopped to work» significaría que interrumpiste otra actividad para trabajar."},
{id:"w1",topic:"Want",skillId:"want-person",skill:"Want · otra persona realiza la acción",mode:"choice",instruction:"Quieres que otra persona aprenda inglés.",question:"¿Qué significa «Quiero que tú aprendas inglés»?",options:["I want to learn English.","I want you to learn English.","I want you learn English."],answer:1,explain:"Want + persona + to + verbo: la persona que realiza la acción aparece entre want y to.",contrast:"«I want to learn English» significa que yo quiero aprender inglés."},
{id:"w2",topic:"Want",skillId:"want-person",skill:"Want · otra persona realiza la acción",mode:"text",instruction:"Tu hermana quiere que la ayudes.",question:"Traduce: «Mi hermana quiere que la ayude».",accepted:["My sister wants me to help her"],answerText:"My sister wants me to help her",explain:"La estructura es want + persona + to + verbo. «Me» indica quién realiza la acción.",contrast:"No se dice «wants that I help her» en esta estructura básica."},
{id:"f1",topic:"Forget",skillId:"forget-task",skill:"Forget · olvidar una tarea",mode:"choice",instruction:"Tenías que cerrar la puerta, pero se te olvidó.",question:"¿Qué frase significa «Me olvidé de cerrar la puerta»?",options:["I forgot closing the door.","I forgot to close the door.","I forget close the door."],answer:1,explain:"Forget + to + verbo indica que olvidaste realizar una tarea pendiente.",contrast:"Forget + -ing se refiere a olvidar un hecho o experiencia pasada."},
{id:"f2",topic:"Forget",skillId:"forget-exp",skill:"Forget · olvidar una experiencia",mode:"text",instruction:"Hablas de una experiencia que nunca borrarás de tu memoria.",question:"Traduce: «Nunca olvidaré haberla conocido».",accepted:["I'll never forget meeting her","I will never forget meeting her"],answerText:"I'll never forget meeting her",explain:"Forget + -ing se refiere aquí a una experiencia: no olvidarás haberla conocido.",contrast:"«I'll never forget to meet her» cambia el sentido y habla de una tarea."},
{id:"f3",topic:"Forget",skillId:"forget-task",skill:"Forget · olvidar una tarea",mode:"choice",instruction:"Olvidaste enviar un correo que tenías pendiente.",question:"Completa: «I forgot ___ the email».",options:["sending","to send","send"],answer:1,explain:"La tarea era enviar el correo. Forget + to + verbo indica que olvidaste realizarla.",contrast:"«I forgot sending the email» significa que lo enviaste, pero después olvidaste ese hecho."}
,
{id:"r4",topic:"Remember",skillId:"remember-task",skill:"Remember · tarea pendiente",mode:"wordbank",instruction:"Ordena las palabras para expresar que te acordaste de llevar las llaves.",question:"«Se acordó de llevar las llaves»",wordBank:["remembered","She","to","her","bring","keys."],accepted:["She remembered to bring her keys"],explain:"Remember + to + verbo expresa que recordó una tarea y la realizó.",contrast:"Remember + -ing describiría el recuerdo de haber vivido la experiencia de llevarlas."},
{id:"s4",topic:"Stop",skillId:"stop-purpose",skill:"Stop · detenerse para hacer algo",mode:"wordbank",instruction:"Construye la frase que explica por qué hizo una pausa.",question:"«Él paró para contestar el teléfono»",wordBank:["stopped","He","answer","to","the","phone."],accepted:["He stopped to answer the phone"],explain:"Stop + to + infinitivo expresa la finalidad de la pausa.",contrast:"Stop + -ing significaría que abandonó la actividad."},
{id:"w3",topic:"Want",skillId:"want-person",skill:"Want · otra persona realiza la acción",mode:"wordbank",instruction:"Ordena la frase: quieren que nosotros lleguemos pronto.",question:"«Ellos quieren que lleguemos pronto»",wordBank:["want","They","us","to","arrive","early."],accepted:["They want us to arrive early"],explain:"Want + persona + to + verbo coloca a quien realiza la acción antes de to.",contrast:"They want to arrive early significa que ellos mismos quieren llegar pronto."},
{id:"f4",topic:"Forget",skillId:"forget-task",skill:"Forget · olvidar una tarea",mode:"wordbank",instruction:"Construye la frase: olvidé comprar leche.",question:"«Olvidé comprar leche»",wordBank:["forgot","I","to","milk.","buy"],accepted:["I forgot to buy milk"],explain:"Forget + to + verbo indica que olvidaste realizar una tarea.",contrast:"Forget + -ing se refiere a olvidar un hecho o experiencia que sí ocurrió."}

];
const KEY="englishAdaptive.v1",DAY=86400000,$=id=>document.getElementById(id);
exercises.push(...adaptiveExercises);
const reasoningSelect=$("ruleSelect");
if(reasoningSelect){const known=new Set([...reasoningSelect.options].map(option=>option.value));adaptiveExercises.forEach(item=>{if(!known.has(item.skillId)){const option=document.createElement("option");option.value=item.skillId;option.textContent=item.skill;reasoningSelect.append(option);known.add(item.skillId)}})}
let data;try{data=JSON.parse(localStorage.getItem(KEY)||"null")||{attempts:[],index:0,streak:0}}catch{data={attempts:[],index:0,streak:0}}
if(!Array.isArray(data.attempts))data.attempts=[];if(!Array.isArray(data.completedLessons))data.completedLessons=[];data.xp=Number(data.xp)||0;data.unlockedBadges=Array.isArray(data.unlockedBadges)?data.unlockedBadges:[];data.bestStreak=Number(data.bestStreak)||0;let current,answered=false,attempt=null,lessonSession=data.activeLesson||null,adaptivePractice=false,wordBankSelection=[];
function save(){localStorage.setItem(KEY,JSON.stringify(data))}
const BADGES=[
{id:"first",icon:"🌱",name:"Primer paso",desc:"Completa tu primer ejercicio",test:d=>d.attempts.length>=1},
{id:"ten",icon:"🧭",name:"En marcha",desc:"Completa 10 ejercicios",test:d=>d.attempts.length>=10},
{id:"streak5",icon:"🔥",name:"En racha",desc:"Consigue 5 aciertos seguidos",test:d=>(d.bestStreak||0)>=5},
{id:"perfect",icon:"🎯",name:"Precisión",desc:"Consigue 10 respuestas correctas",test:d=>d.attempts.filter(x=>x.correct).length>=10},
{id:"explorer",icon:"🗺️",name:"Explorador",desc:"Practica 4 habilidades distintas",test:d=>new Set(d.attempts.map(x=>sid(x))).size>=4},
{id:"master",icon:"🏆",name:"Consolidación",desc:"Alcanza 80% en una habilidad con 5 intentos",test:d=>[...new Set(exercises.map(x=>x.skillId))].some(id=>{let s=stats(id);return s.n>=5&&s.rate>=.8})}
];
function dayKey(t=Date.now()){let d=new Date(t);return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate()}
function todayCount(){return data.attempts.filter(a=>dayKey(Date.parse(a.at))===dayKey()).length}
function grantXP(n){data.xp=(Number(data.xp)||0)+n}
function gameLevel(){return Math.floor((Number(data.xp)||0)/100)+1}
function renderHomeWorld(){
 const host=$("homeWorldNodes"),avatar=$("homeWorldAvatar");
 if(!host)return;
 host.replaceChildren();
 const profile=getDiagnosticProfile(),rank={A1:1,A2:2,B1:3,B2:4,C1:5};
 let currentRank=rank[profile?.level]||1;
 WORLD_LEVELS.forEach(level=>{if(worldZoneSnapshot(level).mastered)currentRank=Math.max(currentRank,rank[level])});
 const unlockedMax=Math.min(5,currentRank+1),currentLevel=WORLD_LEVELS[currentRank-1];
 const titles=["Campamento base","Valle verde","Ciudad de retos","Cumbre experta","Horizonte"];
 const icons=["🌱","🌿","🧭","🏔️","🌌"];
 const coords=[["12%","64%"],["42%","43%"],["78%","61%"],["27%","19%"],["72%","20%"]];
 WORLD_LEVELS.forEach((level,index)=>{
  const snapshot=worldZoneSnapshot(level),unlocked=rank[level]<=unlockedMax,isCurrent=rank[level]===currentRank;
  const node=document.createElement("button");
  node.type="button";node.className="home-world-node"+(isCurrent?" current":"")+(snapshot.mastered?" mastered":"")+(unlocked?"":" locked");
  node.style.left=coords[index][0];node.style.top=coords[index][1];
  node.disabled=!unlocked;
  node.setAttribute("aria-label",level+" "+titles[index]+(unlocked?" · Entrenar":" · Bloqueada"));
  const emblem=document.createElement("span");emblem.className="home-world-emblem";emblem.textContent=snapshot.mastered?"🏆":icons[index];
  const code=document.createElement("small");code.textContent=level;
  const name=document.createElement("b");name.textContent=titles[index];
  const state=document.createElement("i");state.textContent=snapshot.mastered?"DOMINADA":isCurrent?"TU ZONA":unlocked?"DISPONIBLE":"🔒";
  node.append(emblem,code,name,state);
  if(unlocked)node.onclick=()=>{data.worldFocusLevel=level;lessonSession=null;adaptivePractice=true;delete data.activeLesson;save();activateTab("train");render()};
  host.append(node);
 });
 if(avatar){
  const companion=getCompanionStage(data.attempts),position=coords[currentRank-1];
  avatar.textContent=companion.icon;avatar.style.left=position[0];avatar.style.top=position[1];
  avatar.setAttribute("aria-label","Tu compañero "+companion.name+" te acompaña por "+currentLevel);
 }
 const label=$("homeWorldCurrent");if(label)label.textContent="REGIÓN ACTUAL · "+currentLevel;
}
function renderDashboard(){
 const today=data.attempts.filter(a=>dayKey(Date.parse(a.at))===dayKey());
 const done=Math.min(today.length,5),hits=today.filter(a=>a.correct).length;
 if($("dashboardToday"))$("dashboardToday").textContent=done+"/5";
 if($("dashboardTodayFill"))$("dashboardTodayFill").style.width=(done/5*100)+"%";
 if($("dashboardMission"))$("dashboardMission").textContent=done>=5?"Objetivo completado. Has cumplido por hoy.":(5-done)+" ejercicios para completar tu objetivo";
 if($("dashboardXP"))$("dashboardXP").textContent=done>=5?"MISIÓN COMPLETADA":"BONUS +20 XP";
 if($("dashboardStreak"))$("dashboardStreak").textContent=data.streak||0;
 if($("dashboardAccuracy"))$("dashboardAccuracy").textContent=today.length?Math.round(hits/today.length*100)+"%":"—";
 if($("dashboardLevel"))$("dashboardLevel").textContent=gameLevel();
 if($("dashboardFocus")){const profile=getDiagnosticProfile();$("dashboardFocus").textContent=profile?"Nivel "+profile.level+" · ruta adaptada":current?current.skill:"Haz el diagnóstico para ajustar tu ruta";const action=$("openCourse");if(action)action.firstChild.textContent=profile?"Empezar mi ruta personalizada ":"Continuar mi curso ";const worldTitle=$("dashboardWorldTitle"),worldNext=$("dashboardWorldNext");if(worldTitle)worldTitle.textContent=profile?"Tu aventura · "+profile.level:"Descubre tu punto de partida";if(worldNext){const ranks={A1:1,A2:2,B1:3,B2:4,C1:5},r=ranks[profile?.level]||1;worldNext.textContent=profile?(r<5?"Tu próxima frontera: "+["","A2","B1","B2","C1"][r]+". Demuestra que estás preparado.":"Has llegado a la última región. Sigue perfeccionando tu inglés."):"Haz el diagnóstico y abre tu primera región."}}
 const host=$("weeklyActivity");if(host){host.replaceChildren();const names=["D","L","M","X","J","V","S"],now=new Date();for(let i=6;i>=0;i--){const d=new Date(now);d.setDate(now.getDate()-i);const key=dayKey(d.getTime()),count=data.attempts.filter(a=>dayKey(Date.parse(a.at))===key).length,el=document.createElement("div");el.className="week-day"+(count?" active":"")+(i===0?" today":"");const n=document.createElement("b");n.textContent=names[d.getDay()];const bar=document.createElement("i");bar.style.height=Math.max(5,Math.min(count,5)/5*48)+"px";bar.title=count+" ejercicios";el.append(n,bar);host.append(el)}}
 renderHomeWorld();
}
function renderDailyQuest(){
 const quest=getDailyQuest(),progress=getQuestProgress(data.attempts,new Date(),quest),done=data.dailyQuestDay===dayKey();
 const title=$("dailyQuestTitle"),detail=$("dailyQuestDetail"),count=$("dailyQuestCount"),fill=$("dailyQuestFill"),icon=$("dailyQuestIcon"),reward=$("dailyQuestReward");
 if(title)title.textContent=done?"¡Reto completado!":quest.title;
 if(detail)detail.textContent=done?"Has demostrado esta habilidad con dos actividades diferentes.":quest.detail;
 if(count)count.textContent=done?quest.target+"/"+quest.target:progress+"/"+quest.target;
 if(fill)fill.style.width=(done?100:progress/quest.target*100)+"%";
 if(icon)icon.textContent=done?"🏅":quest.icon;
 if(reward)reward.textContent=done?"RECOMPENSA OBTENIDA":"+"+quest.reward+" XP";
}
function renderCompanion(){
 const companion=getCompanionStage(data.attempts);
 if($("companionIcon")){$("companionIcon").textContent=companion.icon;$("companionIcon").dataset.stage=companion.name.toLowerCase()}if($("dashboardMascot"))$("dashboardMascot").textContent=companion.icon;
 if($("companionName"))$("companionName").textContent=companion.name;
 if($("companionTitle"))$("companionTitle").textContent=companion.title;
 if($("companionDetail"))$("companionDetail").textContent=companion.detail;
 if($("companionProgress"))$("companionProgress").style.width=companion.progress+"%";
 if($("companionProgressText"))$("companionProgressText").textContent=companion.next===null?companion.learned+" ejercicios correctos distintos · evolución máxima":companion.learned+" ejercicios correctos distintos · "+companion.remaining+" para evolucionar";
}
function refreshGame(){
 renderDashboard();
 let xp=Number(data.xp)||0,level=gameLevel(),inLevel=xp%100,count=todayCount();
 if($("levelPill"))$("levelPill").textContent="NIVEL "+level;
 if($("xpFill"))$("xpFill").style.width=inLevel+"%";
 if($("xpText"))$("xpText").textContent=inLevel+" / 100 XP";
 if($("xpTotal"))$("xpTotal").textContent=xp+" XP acumulados";
 if($("missionText"))$("missionText").textContent=count>=5?"¡Misión diaria completada! +20 XP conseguidos": "Misión diaria: completa 5 ejercicios · "+Math.min(count,5)+"/5";
 if($("rewardXP"))$("rewardXP").textContent=xp+" XP";
 if($("rewardLevel"))$("rewardLevel").textContent="Nivel "+level;
 if($("rewardDaily"))$("rewardDaily").textContent=Math.min(count,5)+"/5";
 renderDailyQuest();renderCompanion();
}
function unlockBadges(){
 data.unlockedBadges=data.unlockedBadges||[];let newly=[];
 BADGES.forEach(b=>{if(!data.unlockedBadges.includes(b.id)&&b.test(data)){data.unlockedBadges.push(b.id);grantXP(20);newly.push(b)} });return newly;
}
function renderAchievements(){
 if(!$("achievements"))return;
 $("achievements").innerHTML="";
 BADGES.forEach(b=>{let unlocked=(data.unlockedBadges||[]).includes(b.id),el=document.createElement("div");el.className="achievement"+(unlocked?"":" locked");let medal=document.createElement("span");medal.className="medal";medal.textContent=b.icon;let body=document.createElement("div"),name=document.createElement("b"),desc=document.createElement("small");name.textContent=b.name;desc.textContent=unlocked?"Desbloqueado · "+b.desc:b.desc;body.append(name,desc);el.append(medal,body);$("achievements").append(el)});
 if($("rewardBadges"))$("rewardBadges").textContent=(data.unlockedBadges||[]).length+"/"+BADGES.length;
}

function norm(s){return String(s||"").trim().toLowerCase().replace(/[’‘]/g,"'").replace(/[.!?]+$/g,"").replace(/\s+/g," ")}
function sid(a){if(a.skillId)return a.skillId;let s=String(a.skill||a.topic||"").toLowerCase();if(s.includes("remember"))return s.includes("pendiente")||s.includes("tarea")?"remember-task":"remember-exp";if(s.includes("stop"))return s.includes("finalidad")||s.includes("pausa")?"stop-purpose":"stop-quit";if(s.includes("want"))return s.includes("persona")?"want-person":"want-self";if(s.includes("forget"))return s.includes("experiencia")?"forget-exp":"forget-task";return null}
function stats(id){let a=data.attempts.filter(x=>sid(x)===id);let last=a[a.length-1],streak=0;for(let i=a.length-1;i>=0&&a[i].correct;i--)streak++;return{n:a.length,rate:a.length?a.filter(x=>x.correct).length/a.length:.5,wrong:a.slice(-3).filter(x=>!x.correct).length,reasonWrong:a.slice(-5).filter(x=>x.reasoningCorrect===false).length,whyWrong:a.slice(-5).filter(x=>x.reasoningExplanationCorrect===false).length,transferWrong:a.slice(-5).filter(x=>x.transferCorrect===false).length,last,streak}}
function priority(id){let s=stats(id),due=!s.last||!s.last.nextReview||Date.parse(s.last.nextReview)<=Date.now();return(due?2:0)+(1-s.rate)+(s.n<3?.35:0)+s.wrong*2+s.reasonWrong*1.5+s.whyWrong*1+s.transferWrong*1.5}
function choose(){const profile=getDiagnosticProfile(),rank={A1:1,A2:2,B1:3,B2:4,C1:5};let available=exercises;if(data.worldFocusLevel){const focused=exercises.filter(x=>x.level===data.worldFocusLevel);if(focused.length)available=focused}else if(profile){const target=rank[profile.level]||3;const filtered=exercises.filter(x=>x.level&&Math.abs(rank[x.level]-target)<=1);if(filtered.length)available=filtered}const attempted=new Set(data.attempts.map(x=>x.exerciseId).filter(Boolean));const unseen=available.filter(x=>x.level&&!attempted.has(x.id));if(unseen.length)available=unseen;const score=id=>{const base=priority(id),item=available.find(x=>x.skillId===id),domain=item&&profile&&profile.domains[item.domain];return base+(domain?(1-domain.rate)*2:0)};let ids=[...new Set(available.map(x=>x.skillId))].sort((a,b)=>score(b)-score(a));let best=ids.slice(0,3);let pool=available.filter(x=>best.includes(x.skillId)&&x.id!==data.lastExerciseId);let p=pool.filter(x=>x.skillId===best[0]);if(p.length)pool=p;return pool[Math.floor(Math.random()*pool.length)]||available[0]||exercises[0]}

function findLesson(id){for(const unit of curriculum){const lesson=unit.lessons.find(x=>x.id===id);if(lesson)return {...lesson,unitId:unit.id,unitTitle:unit.title}}return null}
function allLessons(){return curriculum.flatMap(unit=>unit.lessons.map(lesson=>({...lesson,unitId:unit.id,unitTitle:unit.title})))}
function lessonUnlocked(lesson){
 const all=allLessons(),index=all.findIndex(x=>x.id===lesson.id);
 return index===0||data.completedLessons.includes(all[index-1].id);
}
function renderLessonIntro(){
 const lesson=findLesson(lessonSession.lessonId);
 $("lessonIntroTitle").textContent=lesson.title;
 $("lessonConcept").textContent=lesson.concept||lesson.goal;
 const host=$("lessonExamples");host.replaceChildren();
 (lesson.examples||[]).forEach(example=>{
   const item=document.createElement("div");item.className="lesson-example";
   const parts=example.split("→");
   if(parts.length>1){const strong=document.createElement("b");strong.textContent=parts[0].trim();const desc=document.createElement("span");desc.textContent="→ "+parts.slice(1).join("→").trim();item.append(strong,desc)}
   else item.textContent=example;
   host.append(item);
 });
}
function updateLessonBanner(){
 const lesson=findLesson(lessonSession.lessonId),unitIndex=curriculum.findIndex(x=>x.id===lesson.unitId);
 $("lessonUnitLabel").textContent="UNIDAD "+(unitIndex+1)+" · "+lesson.unitTitle.toUpperCase();
 $("lessonTitle").textContent=lesson.title;
 $("lessonProgress").textContent="Ejercicio "+(lessonSession.index+1)+" de "+lesson.exerciseIds.length+" · "+lesson.goal;
 $("lessonProgressFill").style.width=((lessonSession.index)/lesson.exerciseIds.length*100)+"%";
}
function startLesson(id){
 const lesson=findLesson(id);if(!lesson||!lessonUnlocked(lesson))return;
 lessonSession={unitId:lesson.unitId,lessonId:id,index:0,intro:true};adaptivePractice=false;data.lastLessonCompleted=null;data.activeLesson=lessonSession;save();
 activateTab("train");render();
}

const WORLD_LEVELS=["A1","A2","B1","B2","C1"];
function worldZoneSnapshot(level){
 const bank=adaptiveExercises.filter(x=>x.level===level);
 const attempts=data.attempts.filter(x=>x.level===level&&x.exerciseId);
 const latestById=new Map();attempts.forEach(item=>latestById.set(item.exerciseId,item));
 const evidence=[...latestById.values()];
 const unique=new Set(evidence.map(x=>x.exerciseId));
 const accuracy=evidence.length?evidence.filter(x=>x.correct).length/evidence.length:0;
 const why=evidence.filter(x=>x.reasoningExplanationCorrect===true||x.reasoningExplanationCorrect===false);
 const transfer=evidence.filter(x=>x.transferCorrect===true||x.transferCorrect===false);
 const whyRate=why.length?why.filter(x=>x.reasoningExplanationCorrect).length/why.length:0;
 const transferRate=transfer.length?transfer.filter(x=>x.transferCorrect).length/transfer.length:0;
 const mastered=unique.size>=5&&accuracy>=.8&&why.length>=3&&whyRate>=.75&&transfer.length>=3&&transferRate>=.75;
 return {bank,attempts,unique,accuracy,why,transfer,whyRate,transferRate,mastered};
}
function renderWorldMap(){
 const root=$("worldMap");if(!root)return;if(root._world3dCleanup){root._world3dCleanup();root._world3dCleanup=null}root.replaceChildren();
 const profile=getDiagnosticProfile(),rank={A1:1,A2:2,B1:3,B2:4,C1:5};
 let currentRank=rank[profile?.level]||1;
 WORLD_LEVELS.forEach(level=>{if(worldZoneSnapshot(level).mastered)currentRank=Math.max(currentRank,rank[level])});
 const unlockedMax=Math.min(5,currentRank+1),currentLevel=WORLD_LEVELS[currentRank-1];
 const intro=document.createElement("div");intro.className="world-overview";
 const introCopy=document.createElement("div");
 const kicker=document.createElement("span");kicker.className="section-kicker";kicker.textContent="ATLAS DE APRENDIZAJE";
 const heading=document.createElement("h3");heading.textContent="Tu mundo del inglés";
 const description=document.createElement("p");description.textContent=profile?"Punto de partida: "+profile.level+" (estimación provisional). Tu zona actual se ajusta cuando demuestras lo que sabes usar.":"Haz el diagnóstico para localizar tu punto de partida. Mientras tanto, puedes explorar la primera zona.";
 introCopy.append(kicker,heading,description);
 const current=document.createElement("div");current.className="world-current";
 const currentLabel=document.createElement("span");currentLabel.textContent="OBJETIVO ACTUAL";
 const currentValue=document.createElement("b");currentValue.textContent=currentLevel;
 const currentNext=document.createElement("small");currentNext.textContent=currentRank<5?"Siguiente frontera: "+WORLD_LEVELS[currentRank]:"Última región del recorrido";
 current.append(currentLabel,currentValue,currentNext);intro.append(introCopy,current);root.append(intro);
 const domains=[...new Set(adaptiveExercises.map(x=>x.domain))];
 const diagnosticDomains=profile?.domains||{};
 const skillTitle=document.createElement("div");skillTitle.className="world-section-title";
 skillTitle.innerHTML="<span class='section-kicker'>TU PERFIL DE HABILIDADES</span><h3>Lo que sabes y lo que toca reforzar</h3><p>El diagnóstico aporta pistas; la práctica repetida y la transferencia aportan pruebas más sólidas.</p>";
 root.append(skillTitle);
 const skillGrid=document.createElement("div");skillGrid.className="world-skills";
 const domainRows=domains.map(domain=>{
  const rawRows=data.attempts.filter(x=>x.domain===domain&&x.exerciseId);
  const latestById=new Map();rawRows.forEach(item=>latestById.set(item.exerciseId,item));
  const rows=[...latestById.values()];
  const rate=rows.length?rows.filter(x=>x.correct).length/rows.length:(diagnosticDomains[domain]?.rate??null);
  const unique=rows.length;
  const diag=diagnosticDomains[domain];
  let status="Por evaluar",detail="Todavía no hay evidencia suficiente.";
  if(rows.length>=3){if(rate>=.8){status="Punto fuerte en práctica";detail=unique+" actividades distintas · "+Math.round(rate*100)+"% de acierto"}else if(rate<.6){status="Necesita refuerzo";detail=unique+" actividades distintas · "+Math.round(rate*100)+"% de acierto"}else{status="En consolidación";detail=unique+" actividades distintas · "+Math.round(rate*100)+"% de acierto"}}
  else if(diag){status=diag.rate>=.75?"Buena señal inicial":diag.rate<.5?"Posible brecha":"Por confirmar";detail="Diagnóstico: "+diag.correct+"/"+diag.total+" · no equivale a dominio."}
  else if(rows.length){status="Muestra inicial";detail=unique+" actividad(es) · necesitamos más contextos."}
  return {domain,rows,rate,unique,status,detail};
 });
 domainRows.forEach(item=>{
  const card=document.createElement("div");card.className="world-skill";
  const top=document.createElement("div");top.className="world-skill-top";
  const name=document.createElement("b");name.textContent=item.domain;
  const status=document.createElement("span");status.textContent=item.status;top.append(name,status);
  const detail=document.createElement("p");detail.textContent=item.detail;
  const bar=document.createElement("div");bar.className="world-track";const fill=document.createElement("i");fill.style.width=(item.rate===null?0:Math.round(item.rate*100))+"%";bar.append(fill);
  card.append(top,detail,bar);skillGrid.append(card);
 });
 root.append(skillGrid);

 const scene=document.createElement("section");scene.className="world-map-scene";
 const sceneHead=document.createElement("div");sceneHead.className="world-scene-header";
 const sceneCopy=document.createElement("div");
 const sceneKicker=document.createElement("span");sceneKicker.className="section-kicker";sceneKicker.textContent="MAPA DE AVENTURA";
 const sceneTitle=document.createElement("h3");sceneTitle.textContent="Tu camino hacia la fluidez";
 const sceneDesc=document.createElement("p");sceneDesc.textContent="Toca una región disponible para explorarla. Cada reto deja huella en tu mapa.";
 sceneCopy.append(sceneKicker,sceneTitle,sceneDesc);
 const sceneLevel=document.createElement("div");sceneLevel.className="world-scene-level";
 const sceneLevelValue=document.createElement("b");sceneLevelValue.textContent=currentLevel;
 const sceneLevelLabel=document.createElement("small");sceneLevelLabel.textContent="TU NIVEL";
 sceneLevel.append(sceneLevelValue,sceneLevelLabel);sceneHead.append(sceneCopy,sceneLevel);scene.append(sceneHead);

 const stage=document.createElement("div");stage.className="world-3d-stage";stage.setAttribute("aria-label","Mapa tridimensional interactivo de las cinco regiones de inglés");
 stage.innerHTML='<canvas class="world-3d-canvas" id="world3dCanvas"></canvas><div class="world-3d-caption"><div><b>Explora tu mundo</b><small>Islas flotantes · toca una región para viajar</small></div><span class="world-3d-chip">MODO AVENTURA</span></div><span class="world-3d-cloud cloud-a" aria-hidden="true"></span><span class="world-3d-cloud cloud-b" aria-hidden="true"></span><span class="world-3d-mountain mountain-left" aria-hidden="true"></span><span class="world-3d-mountain mountain-right" aria-hidden="true"></span><span class="world-3d-aurora" aria-hidden="true"></span><span class="world-3d-orb" aria-hidden="true"></span><span class="world-3d-waterfall" aria-hidden="true"></span><svg class="world-3d-route" viewBox="0 0 360 365" preserveAspectRatio="none" aria-hidden="true"><path d="M 40 245 C 72 220, 100 118, 157 105 S 268 110, 309 178 S 251 280, 185 286 S 80 265, 40 245"/></svg>';
 const islandPositions=[["12%","64%"],["42%","34%"],["82%","48%"],["26%","78%"],["72%","82%"]];
 WORLD_LEVELS.forEach((level,index)=>{
   const snapshot=worldZoneSnapshot(level),isUnlocked=rank[level]<=unlockedMax,isCurrent=rank[level]===currentRank;
   const island=document.createElement("button");island.type="button";island.className="world-3d-island"+(snapshot.mastered?" mastered":"")+(isCurrent?" current":"")+(isUnlocked?"":" locked");
   island.style.setProperty("--x",islandPositions[index][0]);island.style.setProperty("--y",islandPositions[index][1]);
   island.disabled=!isUnlocked;island.setAttribute("aria-label",level+(isUnlocked?" · Explorar región":" · Región bloqueada"));
   const terrain=document.createElement("span");terrain.className="world-island-rock";
   const icon=document.createElement("span");icon.className="world-island-icon";icon.textContent=snapshot.mastered?"🏆":["🌱","🌿","🧭","🏔️","🌌"][index];
   const label=document.createElement("span");label.className="world-island-label";label.textContent=["BASE","VALLE","CIUDAD","CUMBRE","HORIZONTE"][index];
   const levelTag=document.createElement("small");levelTag.textContent=level;label.append(levelTag);
   island.append(terrain,icon,label);
   if(!isUnlocked){const lock=document.createElement("span");lock.className="world-island-lock";lock.textContent="🔒";island.append(lock)}
   island.onclick=()=>{data.worldFocusLevel=level;lessonSession=null;adaptivePractice=true;delete data.activeLesson;save();activateTab("train");render()};
   stage.append(island);
 });
 stage.addEventListener("pointermove",event=>{const bounds=stage.getBoundingClientRect();stage.style.setProperty("--look-x",(((event.clientX-bounds.left)/bounds.width)-.5).toFixed(2));stage.style.setProperty("--look-y",(((event.clientY-bounds.top)/bounds.height)-.5).toFixed(2))});
 stage.addEventListener("pointerleave",()=>{stage.style.setProperty("--look-x","0");stage.style.setProperty("--look-y","0")});
 scene.append(stage);

 const path=document.createElement("div");path.className="world-journey";
 WORLD_LEVELS.forEach((level,index)=>{
  const snapshot=worldZoneSnapshot(level),isUnlocked=rank[level]<=unlockedMax,isCurrent=rank[level]===currentRank,isFrontier=rank[level]===currentRank+1;
  const title=["Campamento base","Valle de los descubrimientos","Ciudad de la autonomía","Cumbre de la precisión","Horizonte avanzado"][index];
  const sub=["Fundamentos y primeras conexiones","Inglés para la vida cotidiana","Comunicación independiente","Precisión, matices y naturalidad","Dominio avanzado y flexibilidad"][index];
  const node=document.createElement("button");node.type="button";node.className="world-stop"+(snapshot.mastered?" mastered":"")+(isCurrent?" current":"")+(isUnlocked?"":" locked");node.disabled=!isUnlocked;
  node.setAttribute("aria-label",level+" "+title+(isUnlocked?" · Explorar región":" · Región bloqueada"));
  const orb=document.createElement("span");orb.className="world-stop-orb";orb.textContent=snapshot.mastered?"🏆":["🌱","🌿","🧭","🏔️","🌌"][index];
  const copy=document.createElement("span");copy.className="world-stop-copy";
  const tag=document.createElement("small");tag.textContent=level+" · "+(snapshot.mastered?"REGIÓN CONSOLIDADA":isCurrent?"TU ZONA ACTUAL":isFrontier?"SIGUIENTE FRONTERA":isUnlocked?"REGIÓN ABIERTA":"POR DESBLOQUEAR");
  const name=document.createElement("b");name.textContent=title;
  const desc=document.createElement("p");desc.textContent=isCurrent?"Aquí se adapta el entrenamiento a tus conocimientos reales.":isFrontier?"Comprueba si ya puedes afrontar retos de este nivel.":snapshot.mastered?"Has reunido evidencias de dominio en esta región.":sub;
  const meter=document.createElement("span");meter.className="world-stop-meter";const fill=document.createElement("i");const percent=snapshot.bank.length?Math.round(snapshot.unique.size/snapshot.bank.length*100):0;fill.style.width=percent+"%";meter.append(fill);
  const meta=document.createElement("span");meta.className="world-stop-meta";const count=document.createElement("span");count.textContent=snapshot.unique.size+"/"+snapshot.bank.length+" retos";const pct=document.createElement("strong");pct.textContent=percent+"%";meta.append(count,pct);
  copy.append(tag,name,desc,meter,meta);
  const arrow=document.createElement("span");arrow.className="world-stop-arrow";arrow.textContent=isUnlocked?"›":"🔒";
  node.append(orb,copy,arrow);
  node.onclick=()=>{data.worldFocusLevel=level;lessonSession=null;adaptivePractice=true;delete data.activeLesson;save();activateTab("train");render()};
  path.append(node);
 });
 scene.append(path);
 const legend=document.createElement("div");legend.className="world-map-legend";
 [["","Disponible"],["","Consolidada"],["","Bloqueada"]].forEach((item,index)=>{const entry=document.createElement("span"),dot=document.createElement("i");dot.setAttribute("aria-hidden","true");const label=document.createElement("span");label.textContent=item[1];entry.append(dot,label);legend.append(entry)});
 scene.append(legend);root.append(scene);root._world3dCleanup=initWorld3D(stage.querySelector("#world3dCanvas"));
 const note=document.createElement("p");note.className="muted small world-footnote";note.textContent="Criterio de dominio: al menos cinco actividades distintas, buen rendimiento y evidencias suficientes de comprensión y transferencia. Es una señal de progreso de esta app, no una certificación oficial MCER.";root.append(note);
}

function renderCourse(){
 renderWorldMap();
 const host=$("coursePath");if(!host)return;host.replaceChildren();
 const all=allLessons(),completed=data.completedLessons.length,total=all.length;
 const celebration=$("courseCelebration");
 if(data.lastLessonCompleted&&celebration){celebration.classList.remove("hidden");$("courseCelebrationTitle").textContent="¡"+(data.lastLessonTitle||"Lección")+" completada!";$("courseCelebrationText").textContent="Has ganado 30 XP y tu siguiente lección ya está disponible."}else if(celebration)celebration.classList.add("hidden");
 $("courseCompleted").textContent=completed;$("courseTotal").textContent=total;
 $("coursePercent").textContent=Math.round(completed/total*100)+"%";
 $("courseTotalFill").style.width=(completed/total*100)+"%";
 const next=all.find(x=>!data.completedLessons.includes(x.id));
 if($("homeCourseStatus"))$("homeCourseStatus").textContent=next?"Siguiente: "+next.title:"Has completado todo el recorrido inicial";
 curriculum.forEach((unit,unitIndex)=>{
   const section=document.createElement("section");section.className="course-unit";section.style.setProperty("--unit-color",["#a7f36b","#7fc6ff","#c3a2ff","#ffc66f"][unitIndex%4]);
   const heading=document.createElement("div");heading.className="unit-heading";
   const icon=document.createElement("div");icon.className="unit-icon";icon.textContent=unit.icon;
   const copy=document.createElement("div"),title=document.createElement("h3"),sub=document.createElement("p"),status=document.createElement("span");
   title.textContent="Unidad "+(unitIndex+1)+" · "+unit.title;sub.textContent=unit.subtitle;
   const unitDone=unit.lessons.filter(l=>data.completedLessons.includes(l.id)).length;
   status.className="unit-status";status.textContent=unitDone+"/"+unit.lessons.length;
   copy.append(title,sub);heading.append(icon,copy,status);section.append(heading);
   const list=document.createElement("div");list.className="lesson-list";
   unit.lessons.forEach((lesson)=>{
     const done=data.completedLessons.includes(lesson.id),unlocked=lessonUnlocked({...lesson,unitId:unit.id});
     const btn=document.createElement("button");btn.type="button";btn.className="lesson-node"+(done?" done":!unlocked?" locked":" current");btn.disabled=!unlocked;
     const node=document.createElement("span");node.className="node-icon";node.textContent=done?"✓":!unlocked?"🔒":lesson.kind==="RETO"?"★":"▶";
     const textWrap=document.createElement("span");textWrap.className="node-copy";
     const name=document.createElement("b");name.textContent=lesson.title;
     const goal=document.createElement("small");goal.textContent=lesson.goal;
     textWrap.append(name,goal);
     const kind=document.createElement("span");kind.className="node-kind";kind.textContent=done?"COMPLETADA":lesson.kind;
     btn.append(node,textWrap,kind);
     if(unlocked)btn.onclick=()=>startLesson(lesson.id);
     list.append(btn);
   });
   section.append(list);host.append(section);
 });
}

function render(){
 wordBankSelection=[];
 if(lessonSession){
   const lesson=findLesson(lessonSession.lessonId);
   if(!lesson){lessonSession=null;delete data.activeLesson;save()}
   else current=exercises.find(x=>x.id===lesson.exerciseIds[lessonSession.index])||exercises[0];
 }else current=choose();
 answered=false;attempt=null;
 if($("homeDashboard"))$("homeDashboard").classList.toggle("hidden",!!lessonSession||adaptivePractice);
 if($("lessonPlayer"))$("lessonPlayer").classList.toggle("hidden",!lessonSession&&!adaptivePractice);
 if(lessonSession){
   updateLessonBanner();
   $("lessonIntro").classList.toggle("hidden",!lessonSession.intro);
   $("lessonExercise").classList.toggle("hidden",!!lessonSession.intro);
   if(lessonSession.intro)renderLessonIntro();
 }else if(adaptivePractice){
   $("lessonIntro").classList.add("hidden");$("lessonExercise").classList.remove("hidden");
   $("lessonUnitLabel").textContent="ENTRENAMIENTO PERSONALIZADO";$("lessonTitle").textContent=data.worldFocusLevel?"Explorando "+data.worldFocusLevel:"Práctica adaptativa";$("lessonProgress").textContent=data.worldFocusLevel?"Retos de esta región · se priorizan actividades que aún no has hecho":"La siguiente pregunta se elige según tus resultados";$("lessonProgressFill").style.width="0%";
 }
 refreshGame();if($("evidenceBox")){$("evidenceBox").classList.add("hidden");$("evidenceBox").replaceChildren()}$("submitTyped").disabled=false;$("confidence").disabled=false;$("confidence").value="unsure";if($("ruleSelect")){$("ruleSelect").disabled=false;$("ruleSelect").value=""}let e=current;$("topic").textContent=e.topic.toUpperCase()+" · USO";$("skill").textContent=e.skill;$("instruction").textContent=e.instruction;$("question").textContent=e.question;const audioHost=$("audioPrompt");if(audioHost){audioHost.replaceChildren();if(e.speakText){const audioButton=document.createElement("button");audioButton.type="button";audioButton.className="secondary audio-button";audioButton.textContent="▶ Escuchar audio";const audioStatus=document.createElement("span");audioStatus.className="muted small";audioStatus.style.marginLeft="9px";audioButton.onclick=()=>{if(!("speechSynthesis"in window)||typeof SpeechSynthesisUtterance==="undefined"){audioStatus.textContent="La voz del dispositivo no está disponible en este navegador.";return}window.speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(e.speakText);utterance.lang="en-GB";utterance.rate=.9;window.speechSynthesis.speak(utterance);audioStatus.textContent="Puedes volver a escucharlo.";};audioHost.append(audioButton,audioStatus)}};$("counter").textContent=lessonSession?"Lección · "+(lessonSession.index+1)+"/"+findLesson(lessonSession.lessonId).exerciseIds.length:"Práctica adaptativa";$("options").innerHTML="";$("typedBox").classList.toggle("hidden",e.mode!=="text");$("wordBankBox").classList.toggle("hidden",e.mode!=="wordbank");$("typedAnswer").value="";if(e.mode==="choice")e.options.forEach((v,i)=>{let b=document.createElement("button");b.className="option";b.textContent=String.fromCharCode(65+i)+". "+v;b.onclick=()=>answer(i,"");$("options").append(b)});if(e.mode==="wordbank")renderWordBank(e);$("feedback").className="feedback hidden";$("reasonBox").classList.add("hidden");$("reason").value="";if($("confidence"))$("confidence").value="unsure"}

function evidenceButton(label,handler,primary=false){let b=document.createElement("button");b.className=primary?"primary":"secondary";b.textContent=label;b.type="button";b.onclick=handler;return b}
function startEvidence(exercise){
 const box=$("evidenceBox"),config=getEvidenceForSkill(exercise.skillId,exercise.level);
 box.replaceChildren();box.classList.remove("hidden");
 let heading=document.createElement("h3");heading.textContent="Nivel 2 · Comprueba si entiendes la regla";
 let prompt=document.createElement("p");prompt.className="small muted";prompt.textContent="No basta con reconocer la estructura: elige la explicación que justifica su uso.";
 box.append(heading,prompt);
 if(!config){finishEvidence();return}
 let select=document.createElement("select");select.style.cssText="width:100%;padding:11px;margin:6px 0 12px;background:#111722;color:var(--text);border:1px solid var(--line);border-radius:10px;font:inherit";
 let placeholder=document.createElement("option");placeholder.value="";placeholder.textContent="Selecciona la explicación…";select.append(placeholder);
 config.why.forEach((item,index)=>{let o=document.createElement("option");o.value=String(index);o.textContent=item.text;select.append(o)});
 box.append(select);
 let actions=document.createElement("div");actions.className="actions";
 actions.append(evidenceButton("Comprobar comprensión",()=>{
   attempt.reasoningExplanationCorrect=evaluateChoice(select.value,config.why);save();
   showTransfer(config);
 },true),evidenceButton("Omitir",()=>{attempt.reasoningExplanationCorrect=null;save();showTransfer(config)}));
 box.append(actions);
}
function showTransfer(config){
 const box=$("evidenceBox");box.replaceChildren();
 let heading=document.createElement("h3");heading.textContent="Nivel 3 · Transfiere lo aprendido";
 let prompt=document.createElement("p");prompt.className="small";prompt.textContent=config.transfer.prompt;
 let input=document.createElement("input");input.type="text";input.autocomplete="off";input.autocapitalize="off";input.spellcheck=false;input.placeholder="Escribe solo la parte que falta";input.style.cssText="width:100%;padding:12px;margin:6px 0 10px;background:#111722;color:var(--text);border:1px solid var(--line);border-radius:12px;font:inherit";
 let actions=document.createElement("div");actions.className="actions";
 actions.append(evidenceButton("Comprobar transferencia",()=>{
   attempt.transferResponse=input.value;attempt.transferCorrect=evaluateTextAnswer(input.value,config.transfer.accepted);save();finishEvidence();
 },true),evidenceButton("Omitir",()=>{attempt.transferResponse="";attempt.transferCorrect=null;save();finishEvidence()}));
 box.append(heading,prompt,input,actions);
}
function finishEvidence(){
 const box=$("evidenceBox");box.replaceChildren();
 let heading=document.createElement("h3");heading.textContent="Resultado de comprensión y transferencia";
 let p=document.createElement("p");p.className="small";
 const why=attempt.reasoningExplanationCorrect,transfer=attempt.transferCorrect;
 p.textContent="Comprensión: "+(why===null?"sin evaluar":why?"correcta":"necesita refuerzo")+". Transferencia: "+(transfer===null?"sin evaluar":transfer?"correcta":"necesita refuerzo")+".";
 let note=document.createElement("p");note.className="small muted";note.textContent="Estos resultados se guardan y ayudan a priorizar los próximos ejercicios. La corrección es estructurada, no una interpretación automática de texto libre.";
 box.append(heading,p,note);$("reasonBox").classList.remove("hidden");
}

function answer(choice,typed){if(answered)return;let e=current,ok=e.mode==="choice"?choice===e.answer:e.accepted.some(x=>norm(x)===norm(typed));answered=true;let now=Date.now(),confidence=$("confidence")?$("confidence").value:"unsure",reasoningCode=$("ruleSelect")?$("ruleSelect").value:"",reasoningCorrect=reasoningCode?reasoningCode===e.skillId:null;let prev=stats(e.skillId),n=prev.streak+1;let interval;if(!ok)interval=10/1440;else{let seq=confidence==="sure"?[1,3,7,14,30,60]:confidence==="unsure"?[.5,1,3,7,14]:[.25,.5,1,3];interval=seq[Math.min(n-1,seq.length-1)]}let record={exerciseId:e.id,skillId:e.skillId,skill:e.skill,topic:e.topic,level:e.level||null,domain:e.domain||null,correct:ok,response:e.mode==="choice"?e.options[choice]:typed,expected:e.mode==="choice"?e.options[e.answer]:e.answerText,confidence,reason:"",reasoningCode,reasoningCorrect,at:new Date(now).toISOString(),nextReview:new Date(now+interval*DAY).toISOString()};attempt=record;$("confidence").disabled=true;if($("ruleSelect"))$("ruleSelect").disabled=true;data.attempts.push(record);data.streak=ok?(data.streak||0)+1:0;data.bestStreak=Math.max(data.bestStreak,data.streak);let xpBefore=Number(data.xp)||0,levelBefore=gameLevel();grantXP(ok?10:2);if(data.streak>0&&data.streak%5===0)grantXP(15);let todayBefore=data.attempts.filter(x=>dayKey(Date.parse(x.at))===dayKey()).length,missionCompleted=todayBefore===5&&data.dailyBonusDay!==dayKey();if(missionCompleted){grantXP(20);data.dailyBonusDay=dayKey()}const dailyQuest=getDailyQuest(),questCompleted=getQuestProgress(data.attempts,new Date(),dailyQuest)>=dailyQuest.target&&data.dailyQuestDay!==dayKey();if(questCompleted){grantXP(dailyQuest.reward);data.dailyQuestDay=dayKey()}let newBadges=unlockBadges();let xpEarned=(Number(data.xp)||0)-xpBefore,levelAfter=gameLevel(),levelUp=levelAfter>levelBefore;record.xpEarned=xpEarned;record.questCompleted=questCompleted;record.badgesUnlocked=newBadges.map(b=>b.id);data.lastExerciseId=e.id;save();refreshGame();[...$("options").children].forEach((b,i)=>{b.disabled=true;if(i===e.answer)b.style.borderColor="var(--good)";if(i===choice&&!ok)b.style.borderColor="var(--bad)"});$("submitTyped").disabled=true;let f=$("feedback");f.className="feedback "+(ok?"good":"bad");let strong=document.createElement("strong");strong.textContent=ok?"Correcto.":"Vamos a corregirlo.";let p=document.createElement("p");p.textContent=e.explain;let c=document.createElement("p");c.className="small";c.textContent=e.contrast;let d=document.createElement("p");d.className="small muted";d.textContent=ok?"Próxima revisión: "+new Date(record.nextReview).toLocaleString("es-ES"):"La habilidad queda marcada para refuerzo y volverá a priorizarse.";let r=document.createElement("p");r.className="small";r.textContent=reasoningCorrect===null?"Criterio no evaluado: la próxima vez puedes indicar qué regla has aplicado.":reasoningCorrect?"Buen razonamiento: la regla que has identificado coincide con el objetivo.":"Desajuste conceptual: has elegido otra regla. Esta habilidad tendrá más prioridad en próximos ejercicios.";let reward=document.createElement("div");reward.className="reward-moment"+(levelUp||missionCompleted||newBadges.length?" reward-milestone":"");let rewardIcon=document.createElement("span");rewardIcon.className="reward-moment-icon";rewardIcon.textContent=levelUp?"🚀":questCompleted?"🏅":missionCompleted?"🎯":newBadges.length?newBadges[0].icon:ok?"✨":"🧩";let rewardCopy=document.createElement("span");rewardCopy.className="reward-moment-copy";let rewardTitle=document.createElement("b");rewardTitle.textContent=levelUp?"¡Has subido al nivel "+levelAfter+"!":questCompleted?"¡Reto especial completado!":missionCompleted?"¡Misión diaria completada!":newBadges.length?"¡Nueva medalla desbloqueada!":"Recompensa de sesión";let rewardDetail=document.createElement("small");rewardDetail.textContent="+"+xpEarned+" XP · "+data.xp+" XP acumulados"+(questCompleted?" · reto especial +"+dailyQuest.reward+" XP":"")+(newBadges.length?" · "+newBadges.map(b=>b.name).join(", "):"");rewardCopy.append(rewardTitle,rewardDetail);reward.append(rewardIcon,rewardCopy);if(levelUp||questCompleted||missionCompleted||newBadges.length){let action=document.createElement("button");action.type="button";action.className="reward-moment-action";action.textContent="Ver recompensas";action.onclick=()=>activateTab("progress");reward.append(action)}f.replaceChildren(strong,p,c,d,r,reward);startEvidence(e)}
$("submitTyped").onclick=()=>{let v=$("typedAnswer").value.trim();if(v)answer(null,v);else $("typedAnswer").focus()};
$("submitWordBank").onclick=()=>{const v=wordBankSelection.join(" ");if(v)answer(null,v)};
$("clearWordBank").onclick=()=>{wordBankSelection=[];renderWordBank(current)};
function renderWordBank(exercise){
 const selected=$("wordBankSelected"),choices=$("wordBankChoices");selected.replaceChildren();choices.replaceChildren();
 const used={};wordBankSelection.forEach((word,index)=>{used[word]=(used[word]||0)+1;const b=document.createElement("button");b.type="button";b.className="word-chip selected";b.textContent=word;b.onclick=()=>{wordBankSelection.splice(index,1);renderWordBank(exercise)};selected.append(b)});
 const available={};exercise.wordBank.forEach(word=>available[word]=(available[word]||0)+1);
 Object.entries(used).forEach(([word,count])=>available[word]-=count);
 exercise.wordBank.forEach(word=>{if(available[word]<=0)return;available[word]--;const b=document.createElement("button");b.type="button";b.className="word-chip";b.textContent=word;b.onclick=()=>{wordBankSelection.push(word);renderWordBank(exercise)};choices.append(b)});
 $("submitWordBank").disabled=wordBankSelection.length===0;
}
$("typedAnswer").addEventListener("keydown",e=>{if(e.key==="Enter")$("submitTyped").click()});
$("reason").addEventListener("input",()=>{if(attempt){attempt.reason=$("reason").value;save()}});$("confidence").addEventListener("change",()=>{if(attempt){attempt.confidence=$("confidence").value;save()}});
$("next").onclick=()=>{
 if(adaptivePractice){render();return}
 if(lessonSession){
   const lesson=findLesson(lessonSession.lessonId);
   if(lessonSession.index+1<lesson.exerciseIds.length){
     lessonSession.index++;data.activeLesson=lessonSession;save();render();return;
   }
   if(!data.completedLessons.includes(lesson.id)){
     data.completedLessons.push(lesson.id);grantXP(30);data.lastLessonCompleted=lesson.id;data.lastLessonTitle=lesson.title;
   }
   lessonSession=null;adaptivePractice=false;delete data.activeLesson;save();renderCourse();renderAchievements();refreshGame();
   activateTab("course");
   $("homeCourseStatus").textContent="Lección completada · +30 XP. Ya puedes continuar.";
   return;
 }
 data.index=(data.index||0)+1;save();render();
};
function activateTab(tab){
 document.querySelectorAll("nav button").forEach(b=>b.classList.toggle("active",b.dataset.tab===tab));
 ["train","evolve","course","diagnostic","progress","profile"].forEach(id=>$(id).classList.toggle("hidden",id!==tab));
 if(tab==="course")renderCourse();
 if(tab==="diagnostic")renderDiagnostic();
 if(tab==="train"&&!lessonSession&&!adaptivePractice)render();
 if(tab==="progress"){progress();refreshGame();renderAchievements()}
}
document.querySelectorAll("nav button").forEach(b=>b.addEventListener("click",()=>activateTab(b.dataset.tab)));
$("openCourse").onclick=()=>{
 if(getDiagnosticProfile()){data.worldFocusLevel=null;lessonSession=null;adaptivePractice=true;delete data.activeLesson;save();activateTab("train");render();return}
 const next=allLessons().find(lesson=>!data.completedLessons.includes(lesson.id)&&lessonUnlocked(lesson));
 if(next)startLesson(next.id);else activateTab("course");
};
$("openWorldMap").onclick=()=>activateTab("course");
$("backToCourse").onclick=()=>{lessonSession=null;adaptivePractice=false;delete data.activeLesson;save();activateTab("course");render()};
$("startAdaptivePractice").onclick=()=>{data.worldFocusLevel=null;lessonSession=null;adaptivePractice=true;delete data.activeLesson;save();activateTab("train");render()};
$("courseAdaptivePractice").onclick=()=>{data.worldFocusLevel=null;lessonSession=null;adaptivePractice=true;delete data.activeLesson;save();activateTab("train");render()};
$("startLessonExercise").onclick=()=>{if(!lessonSession)return;lessonSession.intro=false;data.activeLesson=lessonSession;save();render()};

function progress(){let a=data.attempts,n=a.length,c=a.filter(x=>x.correct).length;refreshGame();renderAchievements();$("attempts").textContent=n;$("correct").textContent=n?Math.round(c/n*100)+"%":"0%";$("streak").textContent=data.streak||0;$("breakdown").innerHTML="";[...new Set(exercises.map(x=>x.topic))].forEach(topic=>{let rows=a.filter(x=>x.topic===topic),rate=rows.length?Math.round(rows.filter(x=>x.correct).length/rows.length*100):0;let div=document.createElement("div");div.style.margin="12px 0";let row=document.createElement("div");row.className="row";let name=document.createElement("b");name.textContent=topic;let value=document.createElement("span");value.textContent=rows.length?rate+"% · "+rows.length+" intentos":"Sin datos";row.append(name,value);let bar=document.createElement("div");bar.className="bar";let fill=document.createElement("i");fill.style.width=rate+"%";bar.append(fill);div.append(row,bar);$("breakdown").append(div)});let ids=[...new Set(exercises.map(x=>x.skillId))],due=ids.filter(id=>{let s=stats(id);return s.last&&Date.parse(s.last.nextReview)<=Date.now()}).length;$("dueSummary").textContent=due?due+" habilidades tienen una revisión pendiente. Se priorizarán en la sesión.":"No hay revisiones vencidas; el motor seguirá reforzando las habilidades menos asentadas.";$("skillsBreakdown").innerHTML="";ids.forEach(id=>{let e=exercises.find(x=>x.skillId===id),s=stats(id),rate=Math.round(s.rate*100),status=s.n<3?(s.n?"Muestra inicial":"Sin datos"):rate<60?"Necesita refuerzo":rate<85?"En consolidación":s.n>=5?"Dominio provisional":"Buen progreso";let div=document.createElement("div");div.style.margin="13px 0";let row=document.createElement("div");row.className="row";let name=document.createElement("b");name.textContent=e.skill;let val=document.createElement("span");val.textContent=s.n?rate+"% · "+s.n+" intentos":"Sin datos";row.append(name,val);let bar=document.createElement("div");bar.className="bar";let fill=document.createElement("i");fill.style.width=rate+"%";bar.append(fill);let meta=document.createElement("p");meta.className="muted small";meta.textContent=status+(s.last?" · repaso "+new Date(s.last.nextReview).toLocaleString("es-ES"):"");div.append(row,bar,meta);$("skillsBreakdown").append(div)});let errors={};a.filter(x=>!x.correct).forEach(x=>{let id=sid(x);if(id)errors[id]=(errors[id]||0)+1});let repeated=Object.entries(errors).filter(x=>x[1]>=2).sort((x,y)=>y[1]-x[1]);$("review").innerHTML="";if(!n)$("review").textContent="Completa ejercicios para detectar patrones.";else if(!repeated.length)$("review").textContent="Aún no hay una confusión repetida; el motor seguirá observando.";else repeated.forEach(([id,count])=>{let e=exercises.find(x=>x.skillId===id),p=document.createElement("p");p.textContent=(e?e.skill:id)+" · "+count+" errores acumulados. Se priorizará esta habilidad.";$("review").append(p)});let reasoned=data.attempts.filter(x=>x.reasoningCorrect===true||x.reasoningCorrect===false),reasoningHits=reasoned.filter(x=>x.reasoningCorrect).length;if($("reasoningSummary"))$("reasoningSummary").textContent=reasoned.length?"Criterio identificado correctamente en "+reasoningHits+" de "+reasoned.length+" respuestas evaluadas ("+Math.round(reasoningHits/reasoned.length*100)+"%). Los desajustes influyen en la prioridad de repaso.":"Aún no hay respuestas con regla declarada. Selecciona una regla antes de responder para evaluar tu razonamiento.";let whyRows=a.filter(x=>x.reasoningExplanationCorrect===true||x.reasoningExplanationCorrect===false),whyHits=whyRows.filter(x=>x.reasoningExplanationCorrect).length,transferRows=a.filter(x=>x.transferCorrect===true||x.transferCorrect===false),transferHits=transferRows.filter(x=>x.transferCorrect).length;if($("evidenceSummary"))$("evidenceSummary").textContent="Comprensión: "+(whyRows.length?Math.round(whyHits/whyRows.length*100)+"% ("+whyHits+"/"+whyRows.length+")":"sin datos")+" · Transferencia: "+(transferRows.length?Math.round(transferHits/transferRows.length*100)+"% ("+transferHits+"/"+transferRows.length+")":"sin datos")+". Las omisiones no cuentan como fallos.";let best=ids.sort((x,y)=>priority(y)-priority(x))[0],target=exercises.find(x=>x.skillId===best);$("recommendation").textContent=n?"Prioridad actual: "+target.skill+". La selección cambia después de cada respuesta.":"Completa algunos ejercicios para iniciar tu diagnóstico."}
$("export").onclick=()=>{let diagnostic=null;try{diagnostic=JSON.parse(localStorage.getItem("englishAdaptive.diagnostic.v1")||"null")}catch{}let backup={version:2,app:data,diagnostic};let blob=new Blob([JSON.stringify(backup,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="english-adaptive-progreso.json";a.click();URL.revokeObjectURL(url)};
$("reset").onclick=()=>{if(confirm("¿Borrar todo el progreso guardado en este dispositivo?")){data={attempts:[],index:0,streak:0,xp:0,unlockedBadges:[],bestStreak:0};localStorage.removeItem("englishAdaptive.diagnostic.v1");save();progress();render()}};
if("serviceWorker"in navigator&&location.protocol.startsWith("http"))window.addEventListener("load",async()=>{let reloading=false;navigator.serviceWorker.addEventListener("controllerchange",()=>{if(!reloading){reloading=true;location.reload()}});try{const registration=await navigator.serviceWorker.register("./sw.js",{updateViaCache:"none"});await registration.update()}catch(error){console.warn("No se pudo actualizar el modo sin conexión:",error)}});
render();refreshGame();renderCourse();initWorld3D(document.getElementById("home3dCanvas"));