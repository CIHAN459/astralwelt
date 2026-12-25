(()=>{
const canvas=document.getElementById('sky'), hero=canvas.parentNode, T=window.THREE;
if(!T)return;
const lotus=document.body.classList.contains('lotusEdition');
let renderer;
try{renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'})}catch{return}
const scene=new T.Scene(),cam=new T.PerspectiveCamera(43,1,.1,90);
renderer.setClearColor(0,0);cam.position.z=10;
const cosmos=new T.Group();scene.add(cosmos);
let w,h,visible=true,running=false,last=0,time=4,px=0,py=0,tx=0,ty=0,aspect,elapsed=0;
const span=2*10*Math.tan(43*Math.PI/360);
const stars=document.createElement('canvas');stars.width=stars.height=96;
const ctx=stars.getContext('2d'),rad=ctx.createRadialGradient(48,48,0,48,48,48);
rad.addColorStop(0,'#fff');rad.addColorStop(.09,'#fffe');rad.addColorStop(.2,'#fff5');rad.addColorStop(.5,'#fff2');rad.addColorStop(1,'#fff0');ctx.fillStyle=rad;ctx.fillRect(0,0,96,96);
const spark=new T.CanvasTexture(stars), layers=[];
let seed=1951;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
for(let k=0;k<6;k++){
 const points=[];
 for(let j=0;j<(lotus?280:95);j++)points.push(36*rand()-18,17*rand()-8.5,rand()*10-6);
 const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(points,3));
 const sys=new T.Points(geom,new T.PointsMaterial({size:.048+.032*k,map:spark,transparent:true,depthWrite:false,blending:T.AdditiveBlending,color:[0x90b8ff,0xcbd6ff,0xffd496][k%3]}));
 cosmos.add(sys);layers.push(sys)
}
const orbit=new T.Group();scene.add(orbit);
function halo(radius,angle,tilt,alpha,k){
 const group=new T.Group();orbit.add(group);group.rotation.set(tilt,0,angle,'ZXY');
 const rim=new T.Mesh(new T.TorusGeometry(radius,.0026,6,240),new T.MeshBasicMaterial({color:0xc2c3ff,transparent:true,opacity:alpha,depthWrite:false}));group.add(rim);
 for(let j=0;j<3;j++){
  const mote=new T.Sprite(new T.SpriteMaterial({map:spark,color:j?0xffe1ad:0x87d9ff,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
  mote.scale.setScalar(j?.19:.38);mote.position.set(radius*Math.cos(j*2.25+k),radius*Math.sin(j*2.25+k),0);group.add(mote);
 }
}
if(lotus){halo(3.45,.26,1.12,.52,1);halo(3.48,-.26,1.13,.48,3);halo(2.22,0,.36,.24,0);halo(2.29,0,.36,.19,2)}
const vertices=[],colors=[],index=[],nx=10,ny=18;
for(let i=0;i<=ny;i++){
 const t=i/ny,s=Math.sin(t*Math.PI);
 for(let j=0;j<=nx;j++){
  let d=j/nx*2-1;
  vertices.push(.3*d*(s**.77),t-.5,.20*t*t+.18*d*d*s-.064*s);
  let c=new T.Color(0x5263d9).lerp(new T.Color(0xcdefff),t*.74+Math.abs(d)*.24);
  colors.push(c.r,c.g,c.b);
  if(i<ny&&j<nx){let a=i*(nx+1)+j;index.push(a,a+1,a+nx+1,a+nx+1,a+1,a+nx+2)}
 }
}
const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(index);geo.computeVertexNormals();
const petals=[];
for(let i=0;i<(lotus?19:15);i++){
 const petal=new T.Mesh(geo,new T.MeshPhongMaterial({vertexColors:true,emissive:0x172e77,shininess:29,side:T.DoubleSide,transparent:true,depthWrite:false}));
 petal.userData={a:rand()*6.28,r:rand(),f:.015+rand()*.016,z:rand()*6-2,o:rand()};
 petal.scale.setScalar(rand()*.17+.09);petals.push(petal);cosmos.add(petal)
}
scene.add(new T.HemisphereLight(0xebf5ff,0x888bff,1.64));
let sun=new T.DirectionalLight(0xdfedff,2.3);sun.position.set(4,5,4);scene.add(sun);
function resize(){
 w=hero.clientWidth;h=hero.clientHeight;aspect=w/h;cam.aspect=aspect;cam.updateProjectionMatrix();
 renderer.setPixelRatio(Math.min(1.55,window.devicePixelRatio||1));renderer.setSize(w,h,false);
 if(lotus){
  const box=document.querySelector('.lotusView').getBoundingClientRect(),root=hero.getBoundingClientRect();
  orbit.position.y=span*(.5-(box.top+box.height*.47-root.top)/h);
  orbit.scale.setScalar(span*box.width/h/4.7);
 }
 draw(0)
}
function draw(dt){
 time+=dt;px+=(tx-px)*.035;py+=(ty-py)*.035;
 cosmos.rotation.y=px*.048;cosmos.rotation.x=py*.026;
 orbit.children.forEach((obj,i)=>{obj.rotation.z+=dt*(i%2?-.035:.029);obj.rotation.x+=(i%2?.1:-.1)*dt*.18});
 orbit.rotation.y=px*.23;orbit.rotation.x=py*.15;
 layers.forEach((field,i)=>{field.rotation.z=time*(i%2?.009:-.006);field.position.y=Math.sin(i+time*.16)*.32;field.material.opacity=(lotus?.71:.56)+Math.sin(i+time*1.41)*.26});
 for(const p of petals){
  const {a,r,f,z,o}=p.userData,k=(o+time*f)%1,s=time*.48+a;
  const x=lotus?(r<.5?.14:.86)+Math.sin(s*.61)*.14:((r+.23*k)%1);
  const y=(1.25*k-.13)+.053*Math.sin(s);
  p.position.set((x-.5)*span*aspect*(10-z)/10,(.5-y)*span*(10-z)/10,z);
  p.rotation.set(s*.7+o,s*1.16+r,s+Math.sin(time*.4+o)*.2);
  const edge=!lotus&&w<750&&y>.50?.08:lotus&&w<750?.40:!lotus&&x<.48&&y>.15&&y<.85?.16:.72;
  p.material.opacity=edge*Math.min(1,k*9,(1-k)*9);
 }
 renderer.render(scene,cam)
}
function loop(now){
 if(!running)return;
 if(now-last>31){draw(Math.min((now-last)*.001,.06));last=now}
 requestAnimationFrame(loop)
}
function sync(){let active=visible&&!document.hidden&&!document.body.classList.contains('still');if(active&&!running){last=performance.now();requestAnimationFrame(loop)}running=active}
hero.addEventListener('pointermove',e=>{tx=e.clientX/w-.5;ty=e.clientY/h-.5},{passive:true});
window.addEventListener('cosmosupdate',sync);document.addEventListener('visibilitychange',sync);
if('IntersectionObserver' in window)new IntersectionObserver(([ev])=>{visible=ev.isIntersecting;sync()}).observe(hero);
window.addEventListener('resize',resize);document.fonts.ready.then(resize);resize();sync();
})();

