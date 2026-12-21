import * as T from './vendor/three.module.min.js'
import {RoundedBoxGeometry} from './vendor/RoundedBoxGeometry.js'
export function scene(){
const q=s=>document.querySelector(s),canvas=q('#flight'),film=q('#film'),home=q('#home'),caption=q('#caption'),credit=q('#credit'),next=q('#advance'),dots=[...document.querySelectorAll('.stops button')]
const projects=[
  ['AssessFlow','Campus assessment software, from the question bank to the results dashboard.','ASSESS',['Next.js','Prisma','PostgreSQL']],
  ['TrailTab','A trip ledger that tracks expenses, splits and what everyone still owes.','TRAIL',['Express','MongoDB','REST API']],
  ['CleanOS','A cleaner TV launcher that puts favourite apps and inputs a few clicks away.','CLEAN',['webOS','TypeScript','Remote-first']]
]
const atmosphere=q('.flight-atmosphere'),palettes=[...atmosphere.querySelectorAll(':scope > i')]
const word=q('.flight-word'),orbit=q('.flight-orbit'),tags=q('.flight-tags'),tag=document.createElement('span')
let inView=true
let gpu
try{if(canvas.getContext('webgl2',{alpha:true,antialias:true}))gpu=new T.WebGLRenderer({canvas,alpha:true,antialias:true})}catch{}
if(gpu)canvas.dataset.renderer='webgl'
else canvas.dataset.renderer='still'
const scene3=new T.Scene(),camera=new T.PerspectiveCamera(33,1,.1,80),rig=new T.Group(),lid=new T.Group(),base=new T.Group(),pi=Math.PI
scene3.add(rig);rig.add(base,lid);camera.position.z=12
function texture(w,h,paint){
const el=document.createElement('canvas');el.width=w;el.height=h;paint(el.getContext('2d'),w,h)
let t=new T.CanvasTexture(el);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
const env=texture(1024,512,(c,w,h)=>{
let g=c.createLinearGradient(0,0,0,h)
;['#f1f7ff','#7996db','#ffffff','#465680','#13192b','#eeffff','#6e89bc','#d4e9ff'].forEach((v,i)=>g.addColorStop(i/7,v));c.fillStyle=g;c.fillRect(0,0,w,h)
for(let x of [72,289,567,799]){c.fillStyle='#ffffff';c.fillRect(x,60,64,378);c.fillStyle='#0a102b';c.fillRect(x+71,40,26,440)}
})
env.mapping=T.EquirectangularReflectionMapping;scene3.environment=env
let light=new T.DirectionalLight(0xffffff,2);light.position.set(-3,6,3);scene3.add(light,new T.HemisphereLight(0xddeeff,0x8899ff,1.1))
const metal=(color,m=.8,r=.26)=>new T.MeshStandardMaterial({color,metalness:m,roughness:r})
const alloy=metal(0xbac7dc),edge=metal(0xeffaff,.95,.13),glass=metal(0x05060b,.21,.18),black=metal(0x14141c,.15,.52)
function add(group,g,m,x,y,z){let obj=new T.Mesh(g,m);group.add(obj);obj.position.set(x,y,z);return obj}
function box(group,w,h,d,r,m,x,y,z){return add(group,new RoundedBoxGeometry(w,h,d,3,r),m,x,y,z)}
function panel(g,w,h,map,x,y,z){return add(g,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true}),x,y,z)}
base.rotation.x=-pi/2
base.position.set(0,-1.12,0)
box(base,6,3.78,.152,.076,alloy,0,0,0)
box(base,5.98,3.76,.024,.012,edge,0,0,.065)
box(base,5.96,3.74,.023,.011,alloy,0,0,.071)
box(base,5.35,.13,.095,.04,black,0,1.77,.09)
box(base,2.2,1.2,.018,.008,metal(0x69778f),0,-1.127,.085)
box(base,2.17,1.17,.018,.008,alloy,0,-1.127,.09)
box(base,1,.065,.045,.02,metal(0x748199),0,-1.875,.062)
const keymap=texture(2048,840,(c,w,h)=>{
c.fillStyle='#101221';c.beginPath();c.roundRect(0,0,w,h,24);c.fill()
const rows=['esc F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12 ◯','~ 1 2 3 4 5 6 7 8 9 0 - + delete','tab Q W E R T Y U I O P [ ] |','caps A S D F G H J K L : " return','shift Z X C V B N M , . / shift','fn ⌃ ⌥ ⌘ _ ⌘ ⌥ ◀ ▲ ▶']
rows.forEach((line,i)=>{
let keys=line.split(' '),weights=keys.map(a=>a==='_'?5.6:a.length>=4?1.7:1),unit=(w-12)/weights.reduce((a,b)=>a+b),x=6
keys.forEach((a,j)=>{let width=weights[j]*unit
c.beginPath();c.roundRect(x+6,i*138+12,width-12,124,16);c.fillStyle='#22232d';c.fill();c.lineWidth=3;c.strokeStyle='#545867';c.stroke()
c.fillStyle='white';c.textAlign='center';c.font='500 '+(a.length>1?25:36)+'px Arial';if(a!=='_')c.fillText(a,x+width/2,i*138+81);x+=width})
})})
box(base,5.03,2.02,.046,.022,black,0,.566,.102)
panel(base,5,2,keymap,0,.566,.127)
const vents=texture(96,900,(c,w,h)=>{c.fillStyle='#172338';for(let y=0;y<h;y+=11)for(let x=0;x<w;x+=11)c.fillRect(x,y,5,5)})
for(let x of [-2.72,2.72])panel(base,.216,1.99,vents,x,.56,.09)
lid.position.set(0,-.98,-1.815)
box(lid,6,3.74,.104,.052,edge,0,1.87,0)
box(lid,5.985,3.73,.077,.037,alloy,0,1.87,-.025)
box(lid,5.96,3.701,.043,.02,glass,0,1.87,.047)
const wallpaper=texture(1800,1080,(c,w,h)=>{
let g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#010837');g.addColorStop(.56,'#1039f6');g.addColorStop(1,'#020631');c.fillStyle=g;c.fillRect(0,0,w,h)
for(let i=0;i<7;i++){c.save();c.translate(860,730);c.rotate(-.95+i*.18);let g=c.createLinearGradient(0,-580,0,300)
;['#e3fbff','#68baff','#1547ff','#0616a2','#02072e'].forEach((v,k)=>g.addColorStop([0,.04,.25,.61,1][k],v))
c.fillStyle=g;c.beginPath();c.ellipse(300,-115+i*74,1370,470,0,0,7);c.fill();c.restore()}
c.fillStyle='#fff';c.textAlign='center';c.font='italic 900 320px Arial';c.letterSpacing='-30px';c.fillText('SC',888,652)
c.letterSpacing='0px';c.font='bold 23px Arial';c.fillText('SaiSradha OS',125,41);c.fillText('●   ◕    ▰',1699,41)
for(let j=0;j<9;j++){c.beginPath();c.roundRect(582+72*j,974,60,60,14);c.fillStyle=['#68ceff','#fff','#3679ff','#111528','#ff9d49','#33d581','#876afa','#fff','#727e99'][j];c.fill();c.fillStyle=j===1||j===7?'#2342b7':'white';c.font='bold 34px Arial';c.fillText(['◑','✉','◎','›_','✦','◉','◈','≡','⚙'][j],612+72*j,1016)}
})
const display=panel(lid,5.77,3.46,wallpaper,0,1.911,.071)
box(lid,.61,.084,.01,.004,glass,0,3.617,.076)
add(lid,new T.CircleGeometry(.025,24),metal(0x2d4281),0,3.614,.083)
const emblem=panel(lid,1.5,.9,texture(600,360,c=>{c.fillStyle='#f4f8ff';c.font='italic 900 250px Arial';c.textAlign='center';c.fillText('SC',300,257)}),0,1.87,-.07)
emblem.rotation.y=pi
const textures=[wallpaper,...projects.map(([title])=>{let t=new T.TextureLoader().load('assets/projects/'+title.toLowerCase()+'.webp',()=>queue());t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t})]
let lastFallback=-1;const shadow=texture(512,256,c=>{c.scale(1,.5);let g=c.createRadialGradient(256,256,0,256,256,256);g.addColorStop(0,'#0c235697');g.addColorStop(1,'#15398900');c.fillStyle=g;c.fillRect(0,0,512,512)})
const floor=panel(scene3,7,.64,shadow,0,-2.54,-.1);floor.material.depthWrite=false
let w,h,aspect,frame=0,last=-1,p=0,aim=0,mx=0,my=0,u=0,v=0,still=false
const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>clamp(x)**2*(3-2*clamp(x)),mix=(a,b,t)=>a+(b-a)*t
function queue(){if(!frame)frame=requestAnimationFrame(update)}
function resize(){
w=film.clientWidth;h=film.clientHeight;if(!w||!h){document.body.classList.remove('in-film');return}
aspect=w/h;lastFallback=-1;camera.aspect=aspect;camera.updateProjectionMatrix()
gpu?.setPixelRatio(Math.min(2,devicePixelRatio,1900/w));gpu?.setSize(w,h,false)
scroll()
}
function scroll(){
if(!h||!home.offsetHeight)return
const rect=home.getBoundingClientRect()
inView=rect.bottom>0&&rect.top<h
aim=3*clamp(-rect.top/(rect.height-h))
document.body.classList.toggle('in-film',rect.bottom>h*.8&&rect.width>0)
still=document.documentElement.dataset.motion==='reduced'
queue()
}
function update(){
frame=0;if(!w||!h||!inView||document.documentElement.hasAttribute('data-recruiter'))return
p+=still?Math.round(aim)-p:(aim-p)*.17
u+=((still?0:mx)-u)*.13;v+=((still?0:my)-v)*.13
const mobile=aspect<=1,open=ease(p),index=Math.round(clamp(p/3)*3),d=p-index,swing=Math.sin(pi*2*d),sweep=Math.sin(pi*d)**2,side=mobile?0:1
const scale0=Math.min(aspect*(mobile?.91:.56),mobile?.78:.716),scale1=Math.min(aspect*(mobile?.95:.565),1.21)
// Each project has a full-bleed colour field, blended over the scroll handoff.
palettes.forEach((layer,i)=>{layer.style.opacity=String(1-ease(Math.abs(p-i)))})
orbit.style.transform='translate3d('+((side?open*11:0)+u*2)+'%, '+(v*3)+'%,0) rotate('+((p*19)+u*6)+'deg)'
word.style.opacity=index?.16*ease((.5-Math.abs(d))*3):0
word.style.transform='translate(-50%,-50%) translateX('+(-d*8)+'%)'
const k=mix(scale0,scale1,open)*(1-.17*sweep)
rig.scale.setScalar(k)
rig.position.set(1.35*aspect*open*side,mix(mobile?-.55:-1.08,mobile?-1.35:-.32,open)+sweep*.17,0)
rig.rotation.order='YXZ'
rig.rotation.set(mix(.38,.17,open)+v*.052+sweep*.16,mix(-.49,-.18*side,open)+(p<1?swing*.73:2*pi*ease(p-Math.floor(p)))+u*.105,mix(-.135,.015,open)+swing*.13-u*.034)
lid.rotation.x=mix(.28,-.145,ease(p*1.65))+sweep*(p<1?.4:.12)
floor.position.x=rig.position.x;floor.position.y=rig.position.y-1.86*k-.17;floor.scale.x=k;floor.material.opacity=.65-.3*sweep
if(index!==last){
last=index
film.dataset.chapter=String(index)
dots.forEach((b,i)=>{
  b.classList.toggle('active',i===index)
  if(i===index)b.setAttribute('aria-current','step')
  else b.removeAttribute('aria-current')
})
caption.inert=!index
word.textContent=projects[index-1]?.[2]||''
next.querySelector('span').textContent=index===3?'All projects':index?'Next project':'Scroll to explore'
display.material.map=textures[index]
if(index){let [title,desc,,stack]=projects[index-1];tags.replaceChildren(...stack.map(tool=>{const el=tag.cloneNode();el.textContent=tool;return el}));q('#caption small').textContent='SELECTED WORK   /   0'+index+' — 03';q('#caption h2').textContent=title;q('#caption p').textContent=desc;q('#caption a').href='#project/'+title.toLowerCase()}
}
credit.style.opacity=1-ease(p*1.9);credit.style.transform='translateY('+(-open*80)+'%) scale('+(1+.56*open)+')'
caption.style.visibility=index?'visible':'hidden';caption.style.opacity=index?ease((.5-Math.abs(d))*3):0;caption.style.transform='translateY('+(-50-d*50)+'%)'
if(gpu)gpu.render(scene3,camera)
else if(lastFallback!==index){
lastFallback=index;canvas.classList.add('still-screen')
canvas.style.backgroundImage='url("'+(index?textures[index].image.src:wallpaper.image.toDataURL())+'")'
canvas.style.left=mobile||!index?'50%':'70%'
canvas.style.top=mobile?'63%':index?'50%':'65%'
}
if(!still&&(Math.abs(p-aim)+Math.abs(u-mx)+Math.abs(v-my)>.0005))queue()
}
function go(i){if(i>3){location.hash='projects';return}window.scrollTo({top:scrollY+home.getBoundingClientRect().top+(home.offsetHeight-h)*i/3,behavior:still?'instant':'smooth'})}
dots.forEach((b,i)=>b.onclick=()=>go(i));next.onclick=()=>go(last+1)
film.addEventListener('pointermove',e=>{if(!still&&e.pointerType==='mouse'){mx=e.clientX/w-.5;my=e.clientY/h-.5;queue()}})
film.onpointerleave=()=>{mx=my=0;queue()}
window.addEventListener('scroll',scroll,{passive:true})
document.addEventListener('sc:motion',scroll)
new ResizeObserver(resize).observe(film);resize();p=aim
}
