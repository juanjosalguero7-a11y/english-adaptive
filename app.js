const exercises = [
 {topic:"Remember",skill:"Remember: recordar o acordarse",instruction:"Quieres decir que recuerdas una experiencia que viviste.",question:"¿Qué frase expresa «Recuerdo haber conocido a Sarah»?",options:["I remember to meet Sarah.","I remember meeting Sarah.","I remembered to meet Sarah."],answer:1,explain:"Remember + -ing se usa para recordar una acción o experiencia pasada. «I remember meeting Sarah» = recuerdo el momento en que conocí a Sarah.",contrast:"Remember + to + verbo significa acordarse de hacer algo pendiente: «Remember to call Sarah»."},
 {topic:"Remember",skill:"Remember: una tarea pendiente",instruction:"Tenías que llamar a un amigo y no olvidaste hacerlo.",question:"¿Qué frase significa «Me acordé de llamar a mi amigo»?",options:["I remembered calling my friend.","I remembered to call my friend.","I remember call my friend."],answer:1,explain:"Remember + to + verbo se usa cuando recuerdas una tarea y la haces. La llamada es la acción que tenías pendiente.",contrast:"«I remembered calling my friend» significa que recuerdo haberlo llamado; no expresa que me acordé de hacerlo."},
 {topic:"Stop",skill:"Stop: dejar de hacer o detenerse para",instruction:"Estabas fumando y abandonaste ese hábito.",question:"¿Cómo dices «Dejé de fumar»?",options:["I stopped to smoke.","I stopped smoking.","I stop to smoking."],answer:1,explain:"Stop + -ing significa abandonar una actividad: «I stopped smoking» = dejé de fumar.",contrast:"Stop + to + verbo significa detener otra actividad para hacer algo: «I stopped to smoke» = me detuve para fumar."},
 {topic:"Stop",skill:"Stop: finalidad de la pausa",instruction:"Ibas caminando y te detuviste porque querías fumar.",question:"¿Qué frase expresa «Me detuve para fumar»?",options:["I stopped smoking.","I stopped to smoke.","I stopped smoke."],answer:1,explain:"Stop + to + verbo expresa la finalidad de detenerse: paras lo que estabas haciendo para fumar.",contrast:"«I stopped smoking» significa que dejaste de fumar como hábito."},
 {topic:"Want",skill:"Want: quién realiza la acción",instruction:"Quieres que otra persona aprenda inglés.",question:"¿Qué frase expresa «Quiero que tú aprendas inglés»?",options:["I want to learn English.","I want you to learn English.","I want you learn English."],answer:1,explain:"Want + persona + to + verbo: la persona que realiza la acción aparece después de want. «I want you to learn» = quiero que tú aprendas.",contrast:"«I want to learn English» significa que yo quiero aprender inglés."},
 {topic:"Forget",skill:"Forget: olvidar una tarea",instruction:"Tenías que cerrar la puerta, pero se te olvidó hacerlo.",question:"¿Qué frase expresa «Me olvidé de cerrar la puerta»?",options:["I forgot closing the door.","I forgot to close the door.","I forget close the door."],answer:1,explain:"Forget + to + verbo se usa cuando olvidas realizar una tarea. «I forgot to close the door» = olvidé cerrar la puerta.",contrast:"Forget + -ing suele referirse a olvidar un hecho o experiencia pasada."}
];
const KEY="englishAdaptive.v1";
let data=JSON.parse(localStorage.getItem(KEY)||'{"attempts":[],"index":0,"streak":0}');
let current=0,answered=false,currentAttempt=null;
const $=id=>document.getElementById(id);
function save(){localStorage.setItem(KEY,JSON.stringify(data));}
function render(){
 current=data.index%exercises.length;const e=exercises[current];answered=false;
 $("topic").textContent=e.topic.toUpperCase()+" · USO";$("skill").textContent=e.skill;$("instruction").textContent=e.instruction;$("question").textContent=e.question;$("counter").textContent="Ejercicio "+(data.attempts.length+1);
 $("options").innerHTML="";e.options.forEach((v,i)=>{const b=document.createElement("button");b.className="option";b.textContent=String.fromCharCode(65+i)+". "+v;b.addEventListener("click",()=>answer(i));$("options").appendChild(b);});
 $("feedback").className="feedback hidden";$("feedback").textContent="";$("reasonBox").classList.add("hidden");$("reason").value="";
}
function answer(choice){
 if(answered)return;answered=true;const e=exercises[current],ok=choice===e.answer;
 currentAttempt={topic:e.topic,skill:e.skill,correct:ok,choice,selected:e.options[choice],expected:e.options[e.answer],reason:"",at:new Date().toISOString()};data.attempts.push(currentAttempt);data.streak=ok?data.streak+1:0;save();
 [...$("options").children].forEach((b,i)=>{b.disabled=true;if(i===e.answer)b.style.borderColor="var(--good)";if(i===choice&&!ok)b.style.borderColor="var(--bad)";});
 const f=$("feedback");f.className="feedback "+(ok?"good":"bad");f.innerHTML="<strong>"+(ok?"Correcto.":"No exactamente.")+"</strong><span></span><p class='small'></p>";
 f.querySelector("span").textContent=e.explain;f.querySelector("p").textContent=e.contrast;
 $("reasonBox").classList.remove("hidden");
}
$("reason").addEventListener("input",()=>{if(currentAttempt){currentAttempt.reason=$("reason").value;save();}});\n$("next").addEventListener("click",()=>{data.index++;save();render();});
document.querySelectorAll("nav button").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll("nav button").forEach(x=>x.classList.toggle("active",x===b));["train","progress","profile"].forEach(id=>$(id).classList.toggle("hidden",id!==b.dataset.tab));if(b.dataset.tab==="progress")renderProgress();}));
function renderProgress(){
 const a=data.attempts,n=a.length,c=a.filter(x=>x.correct).length;
 $("attempts").textContent=n;$("correct").textContent=n?Math.round(c/n*100)+"%":"0%";$("streak").textContent=data.streak;
 const topics=[...new Set(exercises.map(x=>x.topic))];$("breakdown").innerHTML="";
 topics.forEach(t=>{const rows=a.filter(x=>x.topic===t),rate=rows.length?Math.round(rows.filter(x=>x.correct).length/rows.length*100):0;const div=document.createElement("div");div.style.margin="13px 0";const label=document.createElement("div");label.className="row";const name=document.createElement("b");name.textContent=t;const val=document.createElement("span");val.textContent=rows.length?rate+"% · "+rows.length+" intentos":"Sin datos";label.append(name,val);const bar=document.createElement("div");bar.className="bar";const fill=document.createElement("i");fill.style.width=rate+"%";bar.append(fill);div.append(label,bar);$("breakdown").append(div);});
 if(!n)$("breakdown").textContent="Aún no hay datos. Completa algunos ejercicios.";
 const skills=[...new Set(a.filter(x=>x.skill).map(x=>x.skill))];$("skillsBreakdown").innerHTML="";
 skills.forEach(skill=>{const rows=a.filter(x=>x.skill===skill),rate=Math.round(rows.filter(x=>x.correct).length/rows.length*100);const div=document.createElement("div");div.style.margin="13px 0";const label=document.createElement("div");label.className="row";const name=document.createElement("b");name.textContent=skill;const val=document.createElement("span");val.textContent=rate+"% · "+rows.length+" intentos";label.append(name,val);const bar=document.createElement("div");bar.className="bar";const fill=document.createElement("i");fill.style.width=rate+"%";bar.append(fill);div.append(label,bar);$("skillsBreakdown").append(div);});
 if(!skills.length)$("skillsBreakdown").textContent="Los intentos anteriores no incluyen este nivel de detalle. Los nuevos ejercicios empezarán a registrarlo.";
 const mistakes=a.filter(x=>!x.correct&&x.skill),counts={};mistakes.forEach(x=>counts[x.skill]=(counts[x.skill]||0)+1);const repeated=Object.entries(counts).filter(([,count])=>count>=2).sort((x,y)=>y[1]-x[1]);$("review").innerHTML="";
 if(!mistakes.length)$("review").textContent="Todavía no hay errores registrados con detalle.";
 else if(!repeated.length)$("review").textContent="Aún no hay errores repetidos. Sigue practicando para detectar patrones.";
 else repeated.forEach(([skill,count])=>{const p=document.createElement("p");p.textContent=skill+" · "+count+" errores. Conviene volver a practicar esta distinción.";$("review").append(p);});
}
$("export").addEventListener("click",()=>{const blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="english-adaptive-progreso.json";a.click();URL.revokeObjectURL(url);});
$("reset").addEventListener("click",()=>{if(confirm("¿Borrar todo el progreso guardado en este dispositivo?")){data={attempts:[],index:0,streak:0};save();renderProgress();}});
if("serviceWorker" in navigator && location.protocol.startsWith("http"))window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
render();