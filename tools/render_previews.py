"""Reproduce the original static preview artwork with a small CPU 3D rasterizer.
Optional developer dependencies: numpy, Pillow, Node. No runtime dependencies."""
import json, subprocess, math
from pathlib import Path
import numpy as np
from PIL import Image
ROOT=Path(__file__).resolve().parents[1]
S=800
def unit(v):
    return v / np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-8)
def soft(r,l,p):
    return np.maximum(np.sum(r*unit(np.array(l)),axis=-1),0)**p
def render(name,base,rough):
    script=f"""const g=require('./docs/geometry.js');let m=g.mesh('{name}',156,38); console.log(JSON.stringify({{p:Array.from(m.positions),n:Array.from(m.normals),i:Array.from(m.indices),rx:g.models.{name}.rx,ry:g.models.{name}.ry}}))"""
    data=json.loads(subprocess.check_output(['node','-e',script],cwd=ROOT))
    p=np.array(data['p']).reshape(-1,3);n=np.array(data['n']).reshape(-1,3);ind=np.array(data['i']).reshape(-1,3)
    x,y=data['rx'],data['ry'];mx=np.array([[1,0,0],[0,math.cos(x),-math.sin(x)],[0,math.sin(x),math.cos(x)]]);my=np.array([[math.cos(y),0,math.sin(y)],[0,1,0],[-math.sin(y),0,math.cos(y)]])
    p=p@(my@mx).T;n=n@(my@mx).T
    depth=6.4-p[:,2];screen=np.stack([S/2+(p[:,0]*2.85/depth)*S/2,S/2-(p[:,1]*2.85/depth)*S/2],axis=-1)
    z=np.full((S,S),np.inf);normals=np.zeros((S,S,3));points=np.zeros_like(normals)
    for ids in ind:
        q=screen[ids];x0=max(0,int(np.floor(q[:,0].min())));x1=min(S-1,int(np.ceil(q[:,0].max())));y0=max(0,int(np.floor(q[:,1].min())));y1=min(S-1,int(np.ceil(q[:,1].max())))
        if x0>x1 or y0>y1:continue
        yy,xx=np.mgrid[y0:y1+1,x0:x1+1];a,b,c=q
        den=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1])
        if abs(den)<1e-9:continue
        wa=((b[1]-c[1])*(xx+.5-c[0])+(c[0]-b[0])*(yy+.5-c[1]))/den
        wb=((c[1]-a[1])*(xx+.5-c[0])+(a[0]-c[0])*(yy+.5-c[1]))/den;wc=1-wa-wb
        w=np.stack([wa,wb,wc],axis=-1);inside=(w>=-1e-7).all(axis=-1)
        dep=w@depth[ids];zslice=z[y0:y1+1,x0:x1+1];mask=inside&(dep<zslice)
        if not mask.any():continue
        zslice[mask]=dep[mask]
        normals[y0:y1+1,x0:x1+1][mask]=(w@n[ids])[mask];points[y0:y1+1,x0:x1+1][mask]=(w@p[ids])[mask]
    mask=np.isfinite(z);nn=unit(normals[mask]);pp=points[mask];vv=unit(np.array([0,0,6.4])-pp);ndv=np.maximum((nn*vv).sum(axis=-1),0);r=2*ndv[:,None]*nn-vv
    diffuse=.09+.27*np.maximum(nn@unit(np.array([-.7,1.4,1.])),0)+.10*np.maximum(nn@unit(np.array([.9,.4,.8])),0)
    top=soft(r,[-.7,1.25,.55],10);ss=np.clip((r[:,0]+.5)/1.3,0,1);ss=ss*ss*(3-2*ss)
    strip=np.exp(-((r[:,1]-.37)/(.075+rough*.12))**2)*(.30+.70*ss);panel=soft(r,[.9,.3,.55],90+(26-90)*rough);edge=soft(r,[-.8,-.09,-.63],24);ground=soft(r,[.1,-1,.3],6);fres=(1-ndv)**3.4
    col=np.array(base)*(diffuse+top*1.5+strip*.85+ground*.26)[:,None]+np.array([1,.94,.83])*(panel*1.5+top*.24+edge*.43)[:,None]+np.array([.35,.51,.66])*fres[:,None]*.65+np.array(base)*np.maximum(nn@unit(np.array([.1,-.4,-1.])),0)[:,None]*.2
    rgb=np.uint8(np.clip((1-np.exp(-col*1.43))**.72,0,1)*255);im=np.zeros((S,S,4),np.uint8);im[mask,:3]=rgb;im[mask,3]=255
    image=Image.fromarray(im).resize((680,680),Image.Resampling.LANCZOS)
    image.save(ROOT/'docs/assets'/f'{name}.png',optimize=True)
    print(name, int(mask.sum()), flush=True)
for args in [('entangle',[.91,.50,.24],.22),('threshold',[.73,.83,.92],.18),('resonance',[.57,.33,.95],.24)]:render(*args)
