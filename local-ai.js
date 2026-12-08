const MODEL="Llama-3.2-1B-Instruct-q4f16_1-MLC";
const HISTORY_KEY="evolve.local-ai.history.v1";
export function createLocalTutor(){
 let engine=null,loading=null;
 const supported=()=>typeof navigator!=="undefined"&&!!navigator.gpu;
 const history=()=>{try{const v=JSON.parse(localStorage.getItem(HISTORY_KEY)||"[]");return Array.isArray(v)?v.slice(-8):[]}catch{return []}};
 const save=items=>{try{localStorage.setItem(HISTORY_KEY,JSON.stringify(items.slice(-8)))}catch{}};
 return {
  get supported(){return supported()},get ready(){return !!engine},
  async load(onProgress=()=>{}){if(engine)return engine;if(!supported())throw new Error("WebGPU no está disponible en este navegador");if(loading)return loading;loading=(async()=>{onProgress("Cargando el motor WebLLM…");const webllm=await import("https://esm.run/@mlc-ai/web-llm");const adapter=await navigator.gpu.requestAdapter();if(!adapter)throw new Error("No se detectó una GPU compatible");engine=await webllm.CreateMLCEngine(MODEL,{initProgressCallback:p=>onProgress(p?.text||"Preparando modelo local…")});return engine})();try{return await loading}catch(e){engine=null;throw e}finally{loading=null}},
  async ask(text,context={}){if(!engine)throw new Error("Activa primero el modelo local");const past=history();const system="Eres el mentor de EVOLVE. Tu trabajo es evaluar razonamientos con rigor, no halagar. Responde en español, con claridad y concisión. Distingue hechos, inferencias y supuestos; identifica el punto fuerte, el error o laguna, la objeción más sólida y una prueba de transferencia. Si la evidencia no basta, dilo. No inventes datos personales ni diagnósticos. Contexto del territorio: "+(context.track||"General")+". Objetivo: "+(context.description||"Desarrollar habilidades")." + (context.history?.length?" Evidencias recientes: "+JSON.stringify(context.history):"");const messages=[{role:"system",content:system},...past,{role:"user",content:text}];const result=await engine.chat.completions.create({messages,temperature:0.25,max_tokens:260,top_p:0.85});const answer=result.choices?.[0]?.message?.content?.trim()||"No se ha generado una respuesta.";save([...past,{role:"user",content:text},{role:"assistant",content:answer}]);return answer},
  clear(){try{localStorage.removeItem(HISTORY_KEY)}catch{}},
 };
}
