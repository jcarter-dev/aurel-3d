"use strict";
(function(){
const $=id=>document.getElementById(id),G=window.AurelGeometry,canvas=$("sculpture"),stage=$("stage");
const materials={
 copper:{base:[.91,.50,.24],rough:.22,glow:"#754422"},
 chrome:{base:[.73,.83,.92],rough:.18,glow:"#344e64"},
 obsidian:{base:[.15,.18,.23],rough:.29,glow:"#28323a"},
 violet:{base:[.57,.33,.95],rough:.24,glow:"#56306b"}
};
const reduce=matchMedia("(prefers-reduced-motion: reduce)");
let model="entangle",material="copper",quality="auto",motion=!reduce.matches,angleX=G.models[model].rx,angleY=G.models[model].ry,zoom=1,dragging=false,lastX=0,lastY=0,lastTime=0,raf=0,visible=true,gl=null,renderer=null,dirty=true,frameCount=0,lastStatus=0;
const VERTEX=`attribute vec3 aPosition;attribute vec3 aNormal;uniform float uX,uY,uScale,uAspect;varying vec3 vPosition,vNormal;vec3 turn(vec3 v){float cx=cos(uX),sx=sin(uX),cy=cos(uY),sy=sin(uY);v=vec3(v.x,cx*v.y-sx*v.z,sx*v.y+cx*v.z);return vec3(cy*v.x+sy*v.z,v.y,-sy*v.x+cy*v.z);}void main(){vec3 p=turn(aPosition)*uScale;vPosition=p;vNormal=turn(aNormal);float d=6.4-p.z;float f=2.65;gl_Position=vec4(p.x*f/uAspect,p.y*f,(50.1/49.9)*d-10.0/49.9,d);}`;
const FRAGMENT=`precision mediump float;varying vec3 vPosition,vNormal;uniform vec3 uBase;uniform float uRough,uTime;
float soft(vec3 r,vec3 l,float p){return pow(max(dot(r,normalize(l)),0.0),p);}
void main(){
 vec3 n=normalize(vNormal),v=normalize(vec3(0.,0.,6.4)-vPosition),r=reflect(-v,n);
 vec3 key=normalize(vec3(-.7,1.4,1.0)),fill=normalize(vec3(.9,.4,.8)),rim=normalize(vec3(.1,-.4,-1.));
 float ndv=max(dot(n,v),0.);
 float diffuse=.09+.27*max(dot(n,key),0.)+.10*max(dot(n,fill),0.);
 float p=mix(90.,26.,uRough);
 // Curved reflection bands imitate a studio environment: broad softboxes,
 // thin bright panels and a warm floor reflected in the metallic surface.
 float top=soft(r,vec3(-.7,1.25,.55),10.);
 float band=(r.y-.37)/(.075+uRough*.12);float strip=exp(-band*band)*(.30+.70*smoothstep(-.5,.8,r.x));
 float panel=soft(r,vec3(.90,.3,.55),p);
 float edge=soft(r,vec3(-.8,-.09,-.63),24.);
 float ground=soft(r,vec3(.1,-1.,.3),6.);
 float fresnel=pow(1.-ndv,3.4);
 float grain=.97+.03*sin(160.*vPosition.y+12.*sin(vPosition.x*13.));
 vec3 color=uBase*(diffuse+top*1.50+strip*.85+ground*.26)+vec3(1.,.94,.83)*(panel*1.5+top*.24+edge*.43)+vec3(.35,.51,.66)*fresnel*.65+uBase*max(dot(n,rim),0.)*.20;
 color*=grain;
 color=vec3(1.)-exp(-color*1.43);
 color=pow(max(color,vec3(.001)),vec3(.72));
 gl_FragColor=vec4(color,1.0);
}`;
function compile(type,source){const sh=gl.createShader(type);gl.shaderSource(sh,source);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS)){const msg=gl.getShaderInfoLog(sh);gl.deleteShader(sh);throw new Error(msg)}return sh}
function init(){gl=canvas.getContext("webgl",{alpha:true,antialias:true,premultipliedAlpha:false,preserveDrawingBuffer:false,powerPreference:"low-power"});if(!gl)throw new Error("WebGL unavailable");const program=gl.createProgram(),vs=compile(gl.VERTEX_SHADER,VERTEX),fs=compile(gl.FRAGMENT_SHADER,FRAGMENT);gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);gl.deleteShader(vs);gl.deleteShader(fs);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program));gl.useProgram(program);const attr={p:gl.getAttribLocation(program,"aPosition"),n:gl.getAttribLocation(program,"aNormal")};const uniforms={};for(const k of ["X","Y","Scale","Aspect","Base","Rough","Time"])uniforms[k]=gl.getUniformLocation(program,"u"+k);renderer={program,attr,uniforms,p:gl.createBuffer(),n:gl.createBuffer(),i:gl.createBuffer(),count:0};gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);upload();document.body.classList.add("gl-ready");document.body.classList.remove("static-mode");$("renderState").textContent="LIVE 3D";["zoomOut","zoomIn","resetView","quality","motion"].forEach(id=>$(id).disabled=false);canvas.hidden=false;dirty=true;resize();schedule()}
function upload(){if(!renderer)return;const low=quality==="eco"||(quality==="auto"&&innerWidth<760),m=G.mesh(model,low?112:192,low?24:44);const r=renderer;gl.bindBuffer(gl.ARRAY_BUFFER,r.p);gl.bufferData(gl.ARRAY_BUFFER,m.positions,gl.STATIC_DRAW);gl.enableVertexAttribArray(r.attr.p);gl.vertexAttribPointer(r.attr.p,3,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ARRAY_BUFFER,r.n);gl.bufferData(gl.ARRAY_BUFFER,m.normals,gl.STATIC_DRAW);gl.enableVertexAttribArray(r.attr.n);gl.vertexAttribPointer(r.attr.n,3,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,r.i);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,m.indices,gl.STATIC_DRAW);r.count=m.indices.length;dirty=true;}
function resize(){if(!renderer)return;let dpr=Math.min(devicePixelRatio||1,quality==="eco"?1:quality==="high"?1.8:innerWidth<760?1.15:1.5);const w=Math.max(1,Math.round(stage.clientWidth*dpr)),h=Math.max(1,Math.round(stage.clientHeight*dpr));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h);dirty=true}schedule()}
function draw(now){raf=0;if(!renderer||!visible||document.hidden)return;let dt=lastTime?Math.min(50,now-lastTime):0;lastTime=now;
 if(motion&&!dragging){angleY+=dt*.00014;dirty=true;}
 if(dirty){const r=renderer,u=r.uniforms,mat=materials[material];gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(r.program);gl.uniform1f(u.X,angleX);gl.uniform1f(u.Y,angleY);gl.uniform1f(u.Scale,zoom*(stage.clientWidth<640?.91:1));gl.uniform1f(u.Aspect,canvas.width/canvas.height);gl.uniform3fv(u.Base,mat.base);gl.uniform1f(u.Rough,mat.rough);gl.uniform1f(u.Time,now/1000);gl.drawElements(gl.TRIANGLES,r.count,gl.UNSIGNED_SHORT,0);dirty=false;frameCount++;}
 if(motion||dragging) schedule();
}
function schedule(){if(!raf&&renderer&&visible&&!document.hidden)raf=requestAnimationFrame(draw)}
function invalidate(){dirty=true;schedule()}
function setMaterial(m){if(!materials[m])return;material=m;$("materialLabel").textContent="MATERIAL / "+m.toUpperCase();document.documentElement.style.setProperty("--stage-glow",materials[m].glow);document.querySelectorAll(".swatch").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.material===m)));invalidate()}
function reset(){angleX=G.models[model].rx;angleY=G.models[model].ry;zoom=1;invalidate()}
function selectModel(m,scroll=false){if(!G.models[m])return;model=m;const d=G.models[m];$("objectTitle").textContent=d.title;$("objectSubtitle").textContent=d.subtitle;$("objectNumber").textContent=d.number;$("fallback").src="assets/"+m+".png";$("fallback").alt="Rendered preview of "+d.title;document.querySelectorAll(".art").forEach(b=>{b.classList.toggle("active",b.dataset.model===m);b.setAttribute("aria-pressed",String(b.dataset.model===m))});reset();if(renderer)upload();setMaterial(d.material);if(scroll)$("exhibit").scrollIntoView({behavior:reduce.matches||!motion?"auto":"smooth",block:"start"})}
function setMotion(v){motion=v;$("motion").setAttribute("aria-pressed",String(v));$("motionLabel").textContent=v?"Motion on":"Motion off";lastTime=0;invalidate()}
function zoomBy(d){zoom=Math.max(.7,Math.min(1.45,zoom+d));invalidate()}
function rotate(dx,dy){angleY+=dx*.008;angleX=Math.max(-1.35,Math.min(1.35,angleX+dy*.008));invalidate()}
function fallback(){renderer=null;document.body.classList.remove("gl-ready");document.body.classList.add("static-mode");canvas.hidden=true;$("renderState").textContent="STATIC ART";["zoomOut","zoomIn","resetView","quality","motion"].forEach(id=>$(id).disabled=true);document.querySelectorAll(".swatch").forEach(b=>b.disabled=true);$("dragHelp").textContent="Static artwork · WebGL unavailable";}
canvas.addEventListener("pointerdown",e=>{if(!renderer)return;dragging=true;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(e.pointerId);invalidate()});
canvas.addEventListener("pointermove",e=>{if(!dragging)return;rotate(e.clientX-lastX,e.clientY-lastY);lastX=e.clientX;lastY=e.clientY});
function endDrag(){dragging=false;invalidate()}canvas.addEventListener("pointerup",endDrag);canvas.addEventListener("pointercancel",endDrag);canvas.addEventListener("lostpointercapture",endDrag);
canvas.addEventListener("keydown",e=>{let handled=true;switch(e.key){case"ArrowLeft":rotate(-18,0);break;case"ArrowRight":rotate(18,0);break;case"ArrowUp":rotate(0,-18);break;case"ArrowDown":rotate(0,18);break;case"+":case"=":zoomBy(.1);break;case"-":zoomBy(-.1);break;case"Home":reset();break;default:handled=false}if(handled)e.preventDefault()});
canvas.addEventListener("webglcontextlost",e=>{e.preventDefault();fallback()});canvas.addEventListener("webglcontextrestored",()=>{try{document.querySelectorAll(".swatch").forEach(b=>b.disabled=false);init()}catch{fallback()}});
$("motion").onclick=()=>setMotion(!motion);$("zoomIn").onclick=()=>zoomBy(.12);$("zoomOut").onclick=()=>zoomBy(-.12);$("resetView").onclick=reset;$("quality").onchange=e=>{quality=e.target.value;upload();resize()};
document.querySelectorAll(".swatch").forEach(b=>b.onclick=()=>setMaterial(b.dataset.material));document.querySelectorAll(".art").forEach(b=>b.onclick=()=>selectModel(b.dataset.model,true));
if(reduce.addEventListener)reduce.addEventListener("change",e=>setMotion(!e.matches));
if("IntersectionObserver" in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;lastTime=0;invalidate()},{threshold:0.05}).observe(stage);
document.addEventListener("visibilitychange",()=>{lastTime=0;invalidate()});if("ResizeObserver" in window)new ResizeObserver(resize).observe(stage);else window.addEventListener("resize",resize);
setMotion(motion);try{if(new URLSearchParams(location.search).get("static")==="1"){fallback()}else{init()}}catch(e){console.warn("AUREL static fallback:",e.message);fallback()}
})();
