(function(root){"use strict";
const TAU=Math.PI*2;
const add=(a,b)=>a.map((n,i)=>n+b[i]),sub=(a,b)=>a.map((n,i)=>n-b[i]),mul=(a,s)=>a.map(n=>n*s),dot=(a,b)=>a.reduce((s,n,i)=>s+n*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>mul(a,1/(Math.hypot(...a)||1));
const models={
 entangle:{title:"Entangle",subtitle:"Continuous curvature · Study 01",number:"01 / 03",material:"copper",rx:.45,ry:.3,center:t=>{let r=1.16+.46*Math.cos(3*t);return[r*Math.cos(2*t),.55*Math.sin(3*t),r*Math.sin(2*t)]},radii:t=>[.285,.285],twist:t=>0},
 threshold:{title:"Threshold",subtitle:"Twisted ribbon · Study 02",number:"02 / 03",material:"chrome",rx:.12,ry:.3,center:t=>{let r=1.23+.19*Math.cos(4*t);return[r*Math.cos(t),r*Math.sin(t)*1.15,.26*Math.sin(3*t)]},radii:t=>[.48,.145],twist:t=>2*t},
 resonance:{title:"Resonance",subtitle:"Harmonic geometry · Study 03",number:"03 / 03",material:"violet",rx:.38,ry:.18,center:t=>{let r=1.13+.40*Math.cos(5*t);return[r*Math.cos(t),r*Math.sin(t),.48*Math.sin(5*t)]},radii:t=>[.245+.045*Math.cos(5*t),.245],twist:t=>t}
};
function surface(model,t,v){
 const d=models[model]||models.entangle,c=d.center(t);
 const tangent=norm(sub(d.center(t+0.0005),d.center(t-0.0005)));
 // Use model-specific constant axis to avoid unstable frames; each curve has
 // a nonzero projection of its tangent onto the principal plane.
 const axis=model==="entangle"?[0,1,0]:[0,0,1];
 const u=norm(cross(axis,tangent)),w=norm(cross(tangent,u));
 const angle=d.twist(t),u2=add(mul(u,Math.cos(angle)),mul(w,Math.sin(angle))),w2=add(mul(u,-Math.sin(angle)),mul(w,Math.cos(angle)));
 const [a,b]=d.radii(t);
 return add(c,add(mul(u2,a*Math.cos(v)),mul(w2,b*Math.sin(v))));
}
function mesh(model,segments=176,sides=36){
 if(!models[model])throw new Error("Unknown form");
 if(!Number.isInteger(segments)||!Number.isInteger(sides)||segments<8||sides<6||(segments+1)*(sides+1)>65535)throw new Error("Invalid mesh resolution");
 const positions=[],normals=[],indices=[];
 for(let i=0;i<=segments;i++){const t=TAU*i/segments;
  for(let k=0;k<=sides;k++){const v=TAU*k/sides,p=surface(model,t,v);const du=sub(surface(model,t+.001,v),surface(model,t-.001,v)),dv=sub(surface(model,t,v+.001),surface(model,t,v-.001));let n=norm(cross(dv,du));const radial=sub(p,models[model].center(t));if(dot(n,radial)<0)n=mul(n,-1);positions.push(...p);normals.push(...n);}
 }
 for(let i=0;i<segments;i++)for(let k=0;k<sides;k++){const a=i*(sides+1)+k,b=a+sides+1;indices.push(a,b,a+1,a+1,b,b+1)}
 return {positions:new Float32Array(positions),normals:new Float32Array(normals),indices:new Uint16Array(indices)};
}
const api={models,mesh,surface};if(typeof module!=="undefined")module.exports=api;else root.AurelGeometry=api;
})(typeof window!=="undefined"?window:globalThis);
