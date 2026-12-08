
const VERTEX = `
attribute vec3 aPosition;
attribute vec3 aColor;
attribute float aPhase;
uniform mat4 uMatrix;
uniform float uTime;
varying vec3 vColor;
void main(){
  vec3 p=aPosition;
  p.y += sin(uTime*0.8+aPhase)*0.035;
  gl_Position=uMatrix*vec4(p,1.0);
  vColor=aColor*(0.82+clamp((p.y+2.0)*0.04,0.0,0.16));
}`;
const FRAGMENT = `
precision mediump float;
varying vec3 vColor;
void main(){ gl_FragColor=vec4(vColor,1.0); }`;

const COLORS = {
  deep:[0.10,0.28,0.34], green:[0.22,0.55,0.39], light:[0.48,0.76,0.49],
  blue:[0.30,0.48,0.68], snow:[0.72,0.82,0.91], gold:[0.76,0.48,0.24],
  purple:[0.43,0.42,0.68], white:[0.82,0.91,0.88], dark:[0.07,0.17,0.26],
  teal:[0.24,0.68,0.67], pink:[0.79,0.57,0.63]
};
function compile(gl,type,source){
  const shader=gl.createShader(type);gl.shaderSource(shader,source);gl.compileShader(shader);
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)){const message=gl.getShaderInfoLog(shader);gl.deleteShader(shader);throw new Error(message)}
  return shader;
}
function makeProgram(gl){
  const program=gl.createProgram();gl.attachShader(program,compile(gl,gl.VERTEX_SHADER,VERTEX));gl.attachShader(program,compile(gl,gl.FRAGMENT_SHADER,FRAGMENT));gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program));
  return program;
}
function geometry(){
  const data=[];let phase=0;
  const tri=(a,b,c,color,offset=0)=>{
    for(const p of [a,b,c])data.push(p[0],p[1],p[2],color[0],color[1],color[2],offset);
  };
  const sphere=(cx,cy,cz,rx,ry,rz,color,segments=12,rings=7)=>{
    const point=(u,v)=>[cx+rx*Math.cos(v)*Math.cos(u),cy+ry*Math.sin(v),cz+rz*Math.cos(v)*Math.sin(u)];
    for(let r=0;r<rings;r++)for(let s=0;s<segments;s++){
      const u=s/segments*Math.PI*2,v=(r/rings-.5)*Math.PI;
      const u2=(s+1)/segments*Math.PI*2,v2=((r+1)/rings-.5)*Math.PI;
      const a=point(u,v),b=point(u2,v),c=point(u2,v2),d=point(u,v2);
      tri(a,b,c,color,phase);tri(a,c,d,color,phase);
    }
    phase+=.31;
  };
  const cone=(x,y,z,r,h,color,segments=8)=>{
    const tip=[x,y+h,z];
    for(let i=0;i<segments;i++){
      const a=i/segments*Math.PI*2,b=(i+1)/segments*Math.PI*2;
      tri([x+Math.cos(a)*r,y,z+Math.sin(a)*r],[x+Math.cos(b)*r,y,z+Math.sin(b)*r],tip,color,phase);
      tri([x,y,z],[x+Math.cos(b)*r,y,z+Math.sin(b)*r],[x+Math.cos(a)*r,y,z+Math.sin(a)*r],COLORS.deep,phase);
    }phase+=.4;
  };
  const cylinder=(x,y,z,r,h,color,segments=7)=>{
    for(let i=0;i<segments;i++){
      const a=i/segments*Math.PI*2,b=(i+1)/segments*Math.PI*2;
      const p1=[x+Math.cos(a)*r,y,z+Math.sin(a)*r],p2=[x+Math.cos(b)*r,y,z+Math.sin(b)*r];
      const p3=[p2[0],y+h,p2[2]],p4=[p1[0],y+h,p1[2]];
      tri(p1,p2,p3,color,phase);tri(p1,p3,p4,color,phase);
    }phase+=.2;
  };
  const tree=(x,y,z,scale=1)=>{
    cylinder(x,y,z,.035*scale,.27*scale,COLORS.gold,6);
    cone(x,y+.13*scale,z,.22*scale,.39*scale,COLORS.green,7);
    cone(x,y+.31*scale,z,.15*scale,.3*scale,COLORS.light,7);
  };
  const island=(x,y,z,scale,top,accent)=>{
    sphere(x,y-.18*scale,z,.82*scale,.29*scale,.69*scale,COLORS.deep,12,6);
    sphere(x,y-.04*scale,z,.87*scale,.18*scale,.72*scale,top,12,5);
    sphere(x-.18*scale,y+.035*scale,z+.08*scale,.29*scale,.07*scale,.22*scale,accent,9,4);
    tree(x-.29*scale,y+.08*scale,z+.1*scale,.78*scale);
    tree(x+.3*scale,y+.07*scale,z-.18*scale,.57*scale);
    cone(x+.14*scale,y+.08*scale,z+.31*scale,.11*scale,.28*scale,COLORS.snow,6);
    sphere(x+.5*scale,y-.35*scale,z,.15*scale,.1*scale,.15*scale,COLORS.blue,7,4);
  };
  // Distant mountain silhouettes.
  const mountain=(x,z,width,height,color)=>{
    tri([x-width,-1.8,z],[x,-1.8+height,z],[x+width,-1.8,z],color);
    tri([x-width,-1.8,z],[x+width,-1.8,z],[x,-1.8,z-.18],color);
  };
  mountain(-2.7,-1.8,1.8,2.2,[.13,.29,.39]);mountain(2.6,-2,2,2.7,[.16,.33,.43]);mountain(.1,-2.5,2.4,1.8,[.18,.37,.45]);
  island(-2.05,.72,.15,.82,COLORS.green,COLORS.light);
  island(-.62,1.22,-.75,.72,COLORS.blue,COLORS.snow);
  island(1.38,.66,-.25,.9,COLORS.purple,COLORS.pink);
  island(-1.35,-.73,.15,.75,COLORS.gold,COLORS.light);
  island(1.32,-.86,.28,.84,COLORS.green,COLORS.teal);
  // A small floating companion with ears and bright eyes.
  sphere(.05,.05,1.12,.24,.28,.2,COLORS.teal,12,8);
  sphere(.05,.27,1.13,.18,.18,.17,COLORS.white,12,8);
  cone(-.08,.38,1.13,.07,.17,COLORS.gold,6);cone(.17,.38,1.13,.07,.17,COLORS.gold,6);
  sphere(-.02,.29,1.285,.025,.035,.018,COLORS.dark,7,5);sphere(.12,.29,1.285,.025,.035,.018,COLORS.dark,7,5);
  sphere(-.04,-.2,1.13,.09,.08,.09,COLORS.gold,8,5);sphere(.14,-.2,1.13,.09,.08,.09,COLORS.gold,8,5);
  // Soft floating clouds and star-like crystals.
  for(const [x,y,z,s] of [[-2.7,1.9,-1.2,.42],[2.55,1.8,-1.5,.5],[-.1,2.25,-2,.35]]){
    sphere(x,y,z,s,.12,s*.65,COLORS.white,9,5);
    sphere(x+s*.55,y+.04,z,s*.55,.1,s*.5,COLORS.white,9,5);
    sphere(x-s*.52,y+.02,z,s*.48,.09,s*.45,COLORS.white,9,5);
  }
  for(const [x,y,z] of [[-2.5,2.1,-.8],[.9,2.35,-1.6],[2.8,.7,-.8],[-.4,-.1,-.9]]){
    cone(x,y,z,.055,.18,COLORS.white,5);
  }
  return new Float32Array(data);
}
function perspective(fovy,aspect,near,far){
  const f=1/Math.tan(fovy/2),nf=1/(near-far);
  return new Float32Array([f/aspect,0,0,0,0,f,0,0,0,0,(far+near)*nf,-1,0,0,2*far*near*nf,0]);
}
function normalize(v){const l=Math.hypot(v[0],v[1],v[2])||1;return [v[0]/l,v[1]/l,v[2]/l]}
function cross(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]}
function dot(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]}
function lookAt(eye,center,up){
  const z=normalize([eye[0]-center[0],eye[1]-center[1],eye[2]-center[2]]),x=normalize(cross(up,z)),y=cross(z,x);
  return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,eye),-dot(y,eye),-dot(z,eye),1]);
}
function multiply(a,b){
  const out=new Float32Array(16);
  for(let c=0;c<4;c++)for(let r=0;r<4;r++)out[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];
  return out;
}
export function initWorld3D(canvas){
  if(!canvas||canvas.dataset.world3dReady==="true")return;
  canvas.dataset.world3dReady="true";
  let gl;
  try{gl=canvas.getContext("webgl",{alpha:true,antialias:true,powerPreference:"low-power"})}catch{}
  if(!gl){canvas.classList.add("world3d-fallback");return}
  let program,buffer;
  try{program=makeProgram(gl);buffer=gl.createBuffer()}catch(error){canvas.classList.add("world3d-fallback");console.warn("3D renderer unavailable:",error);return}
  const vertices=geometry();
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW);
  gl.useProgram(program);
  const position=gl.getAttribLocation(program,"aPosition"),color=gl.getAttribLocation(program,"aColor"),phase=gl.getAttribLocation(program,"aPhase");
  const stride=7*4;
  gl.enableVertexAttribArray(position);gl.vertexAttribPointer(position,3,gl.FLOAT,false,stride,0);
  gl.enableVertexAttribArray(color);gl.vertexAttribPointer(color,3,gl.FLOAT,false,stride,12);
  gl.enableVertexAttribArray(phase);gl.vertexAttribPointer(phase,1,gl.FLOAT,false,stride,24);
  const matrixLocation=gl.getUniformLocation(program,"uMatrix"),timeLocation=gl.getUniformLocation(program,"uTime");
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.CULL_FACE);
  let frame=0,last=0,lookX=0,lookY=0,disposed=false;
  const reduced=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const parent=canvas.parentElement;
  const pointer=event=>{
    const rect=parent.getBoundingClientRect();
    lookX=((event.clientX-rect.left)/rect.width-.5)*2;
    lookY=((event.clientY-rect.top)/rect.height-.5)*2;
  };
  const leave=()=>{lookX=0;lookY=0};
  parent?.addEventListener("pointermove",pointer,{passive:true});
  parent?.addEventListener("pointerleave",leave,{passive:true});
  const resize=()=>{
    const rect=canvas.getBoundingClientRect(),ratio=Math.min(window.devicePixelRatio||1,1.5);
    const width=Math.max(1,Math.round(rect.width*ratio)),height=Math.max(1,Math.round(rect.height*ratio));
    if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;gl.viewport(0,0,width,height)}
    draw(0);
  };
  const draw=(time)=>{
    if(disposed||!canvas.isConnected)return;
    const width=canvas.width||1,height=canvas.height||1;
    gl.viewport(0,0,width,height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    const projection=perspective(0.82,width/height,.1,40);
    const eye=[Math.sin(lookX*.22)*.42,1.05+lookY*.2,7.4];
    const view=lookAt(eye,[0,.1,0],[0,1,0]);
    gl.useProgram(program);gl.uniformMatrix4fv(matrixLocation,false,multiply(projection,view));gl.uniform1f(timeLocation,time/1000);
    gl.drawArrays(gl.TRIANGLES,0,vertices.length/7);
  };
  const tick=time=>{
    if(disposed)return;
    if(!canvas.isConnected){disposed=true;cancelAnimationFrame(frame);parent?.removeEventListener("pointermove",pointer);parent?.removeEventListener("pointerleave",leave);return}
    if(!document.hidden&&(time-last>32||!last)){draw(time);last=time}
    if(!reduced)frame=requestAnimationFrame(tick);
  };
  const observer=typeof ResizeObserver!=="undefined"?new ResizeObserver(resize):null;
  observer?.observe(canvas);
  window.addEventListener("resize",resize,{passive:true});
  resize();
  if(!reduced)frame=requestAnimationFrame(tick);
  const visibility=()=>{if(!document.hidden&&!reduced){last=0;frame=requestAnimationFrame(tick)}};
  document.addEventListener("visibilitychange",visibility);
  return ()=>{disposed=true;cancelAnimationFrame(frame);observer?.disconnect();window.removeEventListener("resize",resize);document.removeEventListener("visibilitychange",visibility);parent?.removeEventListener("pointermove",pointer);parent?.removeEventListener("pointerleave",leave);gl.getExtension("WEBGL_lose_context")?.loseContext()};
}
