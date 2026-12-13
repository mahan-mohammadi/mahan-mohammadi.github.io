"""Generate independent illustrative material and interference studies (not native repo screenshots). Requires NumPy and Pillow, only for regenerating assets."""
from pathlib import Path
import numpy as np
from PIL import Image
ROOT=Path(__file__).resolve().parents[1]/'assets'
ROOT.mkdir(exist_ok=True)
def norm(a): return a/np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1e-8)
def dot(a,b): return np.sum(a*b,axis=-1)
def save(rgb,name): Image.fromarray(np.uint8(np.clip(rgb,0,1)*255)).save(ROOT/name,quality=94)
w,h=1120,710
x,y=np.meshgrid((np.arange(w)+.5-w/2)/h,(h/2-np.arange(h)-.5)/h)
# Simple ray-traced studio, three different surfaces with analytic lighting and soft shadow samples.
O=np.array([5.0,3.0,7.7]); forward=norm(np.array([0.,.78,0.])-O); right=norm(np.cross(forward,[0,1,0])); up=norm(np.cross(right,forward)); D=norm(forward+right*x[...,None]*.55+up*y[...,None]*.55)
spheres=[(np.array([-1.26,.78,.26]),.78,np.array([.64,.66,.63]),.12),(np.array([.43,1.04,-.15]),1.04,np.array([.91,.54,.27]),.9),(np.array([1.66,.47,.70]),.47,np.array([.31,.36,.33]),.18)]
t=np.where(D[...,1]<-1e-6,-O[1]/np.minimum(D[...,1],-1e-6),1e5);idx=np.full((h,w),-1)
for i,(c,r,_,_) in enumerate(spheres):
 oc=O-c;b=dot(D,oc);delta=b*b-dot(oc,oc)+r*r;tt=-b-np.sqrt(np.maximum(delta,0));hit=(delta>=0)&(tt>0)&(tt<t);t=np.where(hit,tt,t);idx[hit]=i
P=O+D*t[...,None];N=np.zeros_like(P);N[...,1]=1;albedo=np.broadcast_to(np.array([.28,.29,.26]),P.shape).copy();metal=np.zeros((h,w))
for i,(c,r,color,m) in enumerate(spheres):
 mask=idx==i;N[mask]=(P[mask]-c)/r;albedo[mask]=color;metal[mask]=m
L=norm(np.array([-3.8,6,3])-P);diff=np.maximum(dot(N,L),0);V=-D;R=D-2*dot(D,N)[...,None]*N
shadow=np.zeros((h,w));rng=np.random.default_rng(42)
for _ in range(25):
 light=np.array([-3.8,6.,3.])+rng.uniform(-1.3,1.3,3);v=light-P;dist=np.linalg.norm(v,axis=-1);d=norm(v);blocked=np.zeros((h,w),bool)
 for i,(c,r,*_) in enumerate(spheres):
  oc=P+N*.002-c;b=dot(oc,d);disc=b*b-dot(oc,oc)+r*r;tt=-b-np.sqrt(np.maximum(disc,0));blocked|=(disc>0)&(tt>.003)&(tt<dist)
 shadow+=~blocked
shadow/=25
ambient=.14+.15*np.clip(N[...,1],0,1);H=norm(L+V);spec=np.maximum(dot(N,H),0)**45
# Broad rectangular reflected softboxes in environment, not arbitrary gradient shading.
softbox=np.exp(-((R[...,0]+.48)/.25)**8-((R[...,1]-.65)/.29)**8);rim=np.exp(-((R[...,0]-.82)/.12)**4-((R[...,1]-.15)/.55)**4);sky=.10+.24*np.maximum(R[...,1],0)+1.4*softbox+.82*rim
rgb=albedo*(ambient+diff*shadow*.83)[...,None]*(1-metal[...,None]*.78)+((.045+spec*.6*shadow)[...,None])+albedo*sky[...,None]*metal[...,None]*1.3
# Floor distance haze, subtle photographic tone curve.
fog=np.clip((t-8)/18,0,.8)[...,None];rgb=rgb*(1-fog)+np.array([.075,.082,.077])*fog
rgb=np.power(np.clip(rgb,0,1),.83);save(rgb,'material-study.webp')
# Monochrome time-averaged two-point-source interference field with distance attenuation.
w,h=1200,680;X,Y=np.meshgrid(np.linspace(-4.3,4.3,w),np.linspace(-2.44,2.44,h));r1=np.hypot(X+1.15,Y);r2=np.hypot(X-1.15,Y);a=1/np.sqrt(r1+.38);b=1/np.sqrt(r2+.38);I=a*a+b*b+2*a*b*np.cos(18*(r1-r2));I=I/(I+1.75);I=I**1.25
rgb=np.array([.055,.065,.060])+I[...,None]*np.array([.86,.85,.77]);save(rgb,'interference-study.webp')
