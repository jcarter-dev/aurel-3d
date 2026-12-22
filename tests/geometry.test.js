const test=require('node:test'),assert=require('node:assert/strict'),G=require('../docs/geometry');
for(const model of Object.keys(G.models)){
test(model+' geometry has finite vertices and unit normals',()=>{const m=G.mesh(model,112,24);assert.equal(m.positions.length,113*25*3);assert.equal(m.normals.length,m.positions.length);assert.equal(m.indices.length,112*24*6);for(const v of m.positions)assert(Number.isFinite(v));for(let i=0;i<m.normals.length;i+=3)assert(Math.abs(Math.hypot(...m.normals.slice(i,i+3))-1)<1e-4);for(const i of m.indices)assert(i<m.positions.length/3)});
test(model+' surface closes both parametric seams',()=>{const d=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));for(let i=0;i<13;i++){let a=i/13*Math.PI*2;assert(d(G.surface(model,0,a),G.surface(model,Math.PI*2,a))<1e-4);assert(d(G.surface(model,a,0),G.surface(model,a,Math.PI*2))<1e-4)}});
}
test('mesh indices remain valid for quality limits',()=>{const m=G.mesh('entangle',192,44);assert(m.positions.length/3<65536);assert(m.indices.length===192*44*6);assert.throws(()=>G.mesh('xyz'));assert.throws(()=>G.mesh('entangle',1000,1000))});
