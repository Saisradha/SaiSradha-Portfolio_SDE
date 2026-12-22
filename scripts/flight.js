import * as T from './vendor/three.module.min.js'
export function scene(){
const q=s=>document.querySelector(s),canvas=q('#flight'),film=q('#film'),home=q('#home'),caption=q('#caption'),credit=q('#credit'),next=q('#advance'),dots=[...document.querySelectorAll('.stops button')]
const projects=[
  ['AutoGenesis','A development workspace where specialised AI agents turn a brief into a plan, code and a review.','GENESIS',['AI Agents','React','Supabase']],
  ['AssessFlow','Campus assessment software, from the question bank to the results dashboard.','ASSESS',['Next.js','Prisma','PostgreSQL']],
  ['TrailTab','A trip ledger that tracks expenses, splits and what everyone still owes.','TRAIL',['Express','MongoDB','REST API']],
  ['CleanOS','A cleaner TV launcher that puts favourite apps and inputs a few clicks away.','CLEAN',['webOS','TypeScript','Remote-first']]
]
const total=projects.length
const atmosphere=q('.flight-atmosphere'),palettes=[...atmosphere.querySelectorAll(':scope > i')]
const word=q('.flight-word'),orbit=q('.flight-orbit'),tags=q('.flight-tags'),tag=document.createElement('span')
let inView=true
let gpu
try{if(canvas.getContext('webgl2',{alpha:true,antialias:true}))gpu=new T.WebGLRenderer({canvas,alpha:true,antialias:true})}catch{}
if(gpu)canvas.dataset.renderer='webgl'
else canvas.dataset.renderer='still'
const scene3=new T.Scene(),camera=new T.PerspectiveCamera(33,1,.1,80),rig=new T.Group(),pi=Math.PI
scene3.add(rig);camera.position.z=12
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
function add(group,g,m,x,y,z){const obj=new T.Mesh(g,m);group.add(obj);obj.position.set(x,y,z);return obj}
function panel(g,w,h,map,x,y,z){return add(g,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true}),x,y,z)}
const colors=[0xc79d62,0x9bb9ff,0xf7ad85,0x99d2a5,0xcbbdff]
const projectArt=projects.map(([title])=>'assets/projects/'+title.toLowerCase()+'.webp')
const textures=[null,...projectArt.map(src=>{const t=new T.TextureLoader().load(src,()=>queue());t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t})]
const label=(name,number)=>texture(1024,256,(c,w,h)=>{
  c.beginPath();c.roundRect(4,4,w-8,h-8,32);c.fillStyle='#121b2e';c.fill()
  c.lineWidth=5;c.strokeStyle='#9aafd0';c.stroke()
  c.fillStyle='#adc6ee';c.font='700 42px monospace';c.fillText(number,45,83)
  c.fillStyle='#ffffff';c.font='650 76px sans-serif';c.fillText(name,45,182)
})
const sets=colors.map((color,i)=>{
  const set=new T.Group(),sculpture=new T.Group(),panels=new T.Group()
  rig.add(set);set.add(sculpture,panels)
  const face=metal(color,.63,.25), rim=metal(color,.8,.18), ink=metal(0x152137,.45,.32)
  const shapes=[null,()=>new T.IcosahedronGeometry(1.32,0),()=>new T.OctahedronGeometry(1.28),()=>new T.DodecahedronGeometry(1.27),()=>new T.TorusGeometry(1.04,.35,12,72)]
  const core=i?add(sculpture,shapes[i](),face,0,0,.4):new T.Group();
  if(!i){
    sculpture.add(core);
    // A paired, asymmetrical oval sculpture replaces only the opening knot.
    const silver=metal(0xc9d6e7,.91,.19);
    for(const [j,material] of [face,silver].entries()){
      const ring=add(core,new T.TorusGeometry(1.26,j?.19:.27,24,128),material,j?.26:-.24,j?.07:-.08,j?.14:-.04);
      ring.scale.set(j?.82:.94,j?1.14:.99,1);
      ring.rotation.set(j?-.46:.73,j?.80:-.29,j?.61:-.48);
    }
  }
  core.rotation.x=.35
  const petals=[]
  const stages=i===1?['Plan','Design','Build','Review','Test','Release']:null
  stages?.forEach((name,n)=>{
    const tile=new T.Group();sculpture.add(tile)
    const map=label(name,String(n+1).padStart(2,'0'))
    panel(tile,.97,.26,map,0,0,0)
    petals.push(tile)
  })
  for(let n=0;n<(i===1?2:3);n++){
    const ring=add(sculpture,new T.TorusGeometry(2.08+n*.16,.018,8,88),rim,0,0,0)
    ring.rotation.set(.55+n*.52,-.45+n*.52,.15+n*.47)
  }
  if(i){
    const w=4.54,h=2.62
    add(panels,new T.BoxGeometry(w+.17,h+.17,.08),ink,0,0,0)
    panel(panels,w,h,textures[i],0,0,.043)
    panel(panels,1.52,.38,label(projects[i-1][0],String(i).padStart(2,'0')),1.37,-1.52,.2)
  }
  return {set,sculpture,panels,core,petals}
})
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
aim=total*clamp(-rect.top/(rect.height-h))
document.body.classList.toggle('in-film',rect.bottom>h*.8&&rect.width>0)
still=document.documentElement.dataset.motion==='reduced'
queue()
}
function update(){
frame=0;if(!w||!h||!inView||document.documentElement.hasAttribute('data-recruiter'))return
p+=still?Math.round(aim)-p:(aim-p)*.17
u+=((still?0:mx)-u)*.13;v+=((still?0:my)-v)*.13
const mobile=aspect<=1,open=ease(p),index=Math.round(p),d=p-index,swing=Math.sin(pi*2*d),sweep=Math.sin(pi*d)**2,side=mobile?0:1
const scale0=Math.min(aspect*(mobile?.91:.56),mobile?.78:.716),scale1=Math.min(aspect*(mobile?.95:.565),1.21)
// Each project has a full-bleed colour field, blended over the scroll handoff.
palettes.forEach((layer,i)=>{layer.style.opacity=String(1-ease(Math.abs(p-i)))})
orbit.style.transform='translate3d('+((side?open*11:0)+u*2)+'%, '+(v*3)+'%,0) rotate('+((p*19)+u*6)+'deg)'
word.style.opacity=index?.16*ease((.5-Math.abs(d))*3):0
word.style.transform='translate(-50%,-50%) translateX('+(-d*8)+'%)'
const mirrored=index>0&&index%2===0&&!mobile;
const k=mix(scale0,scale1,open)*(1-.15*sweep)
rig.scale.setScalar(k)
rig.position.set((mirrored?-1:1)*1.35*aspect*open*side,mix(mobile?-.82:-.9,mobile?-1.24:-.17,open)+sweep*.13,0)
sets.forEach(({set,sculpture,core,panels,petals},i)=>{
  set.visible=i===index
  if(!set.visible)return
  const enter=still?1:1-ease(Math.abs(d)*2)
  set.rotation.set(v*.055+sweep*.17,swing*.24+u*.13,-swing*.11)
  sculpture.position.set(i?mix(0,-1.23,enter):0,i?mix(.18,.56,enter):.05,.48)
  sculpture.scale.setScalar(i?mix(1.18,.67,enter):1.35)
  core.rotation.set(.42+d*4,-.28+d*5,.26)
  panels.position.set(.64,-.32,0)
  panels.rotation.set(-.07,-.15+.24*swing,-.03)
  panels.scale.setScalar(mix(.2,1,enter))
  petals.forEach((tile,n)=>{const a=n*pi/3+pi/9;tile.position.set(Math.cos(a)*(2.38+sweep*.38),Math.sin(a)*2.18,.89);tile.rotation.z=Math.sin(a)*.12})
})
floor.position.x=rig.position.x;floor.position.y=rig.position.y-1.86*k-.17;floor.scale.x=k;floor.material.opacity=.65-.3*sweep
if(index!==last){
last=index
film.dataset.chapter=String(index)
film.dataset.side=index>0&&index%2===0?'right':'left'
dots.forEach((b,i)=>{
  b.classList.toggle('active',i===index)
  if(i===index)b.setAttribute('aria-current','step')
  else b.removeAttribute('aria-current')
})
caption.inert=!index
word.textContent=projects[index-1]?.[2]||''
next.querySelector('span').textContent=index===total?'All projects':index?'Next project':'Scroll to explore'
if(index){let [title,desc,,stack]=projects[index-1];tags.replaceChildren(...stack.map(tool=>{const el=tag.cloneNode();el.textContent=tool;return el}));q('#caption small').textContent='SELECTED WORK   /   0'+index+' — '+String(total).padStart(2,'0');q('#caption h2').textContent=title;q('#caption p').textContent=desc;q('#caption a').href='#project/'+title.toLowerCase()}
}
credit.style.opacity=1-ease(p*1.9);credit.style.transform='translateY('+(-open*80)+'%) scale('+(1+.56*open)+')'
caption.style.visibility=index?'visible':'hidden';caption.style.opacity=index?ease((.5-Math.abs(d))*3):0;caption.style.transform='translateY('+(-50-d*50)+'%)'
if(gpu)gpu.render(scene3,camera)
else if(lastFallback!==index){
lastFallback=index;canvas.classList.add('still-screen')
canvas.style.backgroundImage=index?'url("'+projectArt[index-1]+'")':'url("assets/icons/sc.svg")'
canvas.classList.toggle('still-intro',!index)
canvas.style.left=mobile||!index?'50%':mirrored?'30%':'70%'
canvas.style.top=mobile?'63%':index?'50%':'65%'
}
if(!still&&(Math.abs(p-aim)+Math.abs(u-mx)+Math.abs(v-my)>.0005))queue()
}
function go(i){if(i>total){location.hash='projects';return}window.scrollTo({top:scrollY+home.getBoundingClientRect().top+(home.offsetHeight-h)*i/total,behavior:still?'instant':'smooth'})}
dots.forEach((b,i)=>b.onclick=()=>go(i));next.onclick=()=>go(last+1)
film.addEventListener('pointermove',e=>{if(!still&&e.pointerType==='mouse'){mx=e.clientX/w-.5;my=e.clientY/h-.5;queue()}})
film.onpointerleave=()=>{mx=my=0;queue()}
window.addEventListener('scroll',scroll,{passive:true})
document.addEventListener('sc:motion',scroll)
new ResizeObserver(resize).observe(film);resize();p=aim
}
