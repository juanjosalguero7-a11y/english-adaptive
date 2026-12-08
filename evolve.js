const STORAGE_KEY="evolve.domains.v1";
const domains=["learning","communication","wellbeing","creation"];
const labels={learning:"Aprendizaje y pensamiento",communication:"Idiomas y expresión",wellbeing:"Bienestar y hábitos",creation:"Trabajo y proyectos"};
let state={};
try{state=JSON.parse(localStorage.getItem(STORAGE_KEY)||"{}")||{}}catch{state={}}
function saveState(){try{localStorage.setItem(STORAGE_KEY,JSON.stringify(state))}catch(error){console.warn("No se pudo guardar EVOLVE:",error)}}
function renderDomain(id){
 const item=state[id],score=document.getElementById("evolveScore-"+id);
 if(!score)return;
 score.textContent=item?("Referencia inicial: "+item.rating+"/5 · Objetivo: "+item.goal):"Sin punto de partida";
 const form=document.getElementById("evolveForm-"+id);
 if(!form)return;
 if(item){form.dataset.selectedRating=String(item.rating);const opener=document.querySelector(`[data-open-domain="${id}"]`);if(opener)opener.textContent="Editar punto de partida";form.querySelectorAll("[data-rating]").forEach(b=>b.classList.toggle("selected",Number(b.dataset.rating)===item.rating));form.querySelector("[data-rating-label]").textContent=item.rating+"/5";form.querySelector("[data-goal]").value=item.goal}
}
function renderSummary(){
 const count=domains.filter(id=>state[id]).length;
 const el=document.getElementById("evolveSummary");
 if(el)el.textContent=count+" de 4 ámbitos definidos";
}
document.addEventListener("click",event=>{
 const open=event.target.closest("[data-open-domain]");
 if(open){const id=open.dataset.openDomain,form=document.getElementById("evolveForm-"+id);form?.classList.toggle("hidden");open.textContent=form?.classList.contains("hidden")?"Definir mi punto de partida":"Cerrar";return}
 const rating=event.target.closest("[data-rating]");
 if(rating){const form=rating.closest(".evolve-form");form.dataset.selectedRating=rating.dataset.rating;form.querySelectorAll("[data-rating]").forEach(b=>b.classList.toggle("selected",b===rating));form.querySelector("[data-rating-label]").textContent=rating.dataset.rating+"/5";return}
 const save=event.target.closest("[data-save-domain]");
 if(save){const id=save.dataset.saveDomain,form=document.getElementById("evolveForm-"+id),rating=Number(form.dataset.selectedRating),goal=form.querySelector("[data-goal]").value.trim();if(!(rating>=1&&rating<=5)){form.querySelector("[data-rating-label]").textContent="Selecciona 1–5";return}if(!goal){form.querySelector("[data-goal]").focus();form.querySelector("[data-goal]").placeholder="Escribe un objetivo observable para poder guardarlo.";return}state[id]={rating,goal,updatedAt:new Date().toISOString()};saveState();renderDomain(id);renderSummary();form.classList.add("hidden");const opener=document.querySelector('[data-open-domain="'+id+'"]');if(opener)opener.textContent="Editar punto de partida";return}
});
domains.forEach(renderDomain);renderSummary();
