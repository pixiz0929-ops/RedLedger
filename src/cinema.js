// 场景坐标相对于原图。原图与软边近景共用同一容器，裁切随窗口变化。
const lamps={
 cover:[[94.6,44,13],[77,79,23]],hall:[[22,20,14],[50,9,17],[78,20,14],[30,47,9]],
 study:[[76,26,20],[43,37,35]],feng:[[10,60,16],[16,45,13],[81,39,16]],
 wang:[[39,41,16],[59,77,16]],garden:[[42,18,50]],e5:[[76,45,18]],e4:[[60,62,30]]
}
const ends=['典尽春衣','一树秋声','独守空庭','金笼深锁','海棠再开','风雨持家']
const storage='honglou-motion-v2'
let enabled=!matchMedia('(prefers-reduced-motion: reduce)').matches
try{const v=localStorage.getItem(storage);if(v!=null)enabled=v==='on'}catch{}
function motion(){document.documentElement.classList.toggle('quiet',!enabled)}
motion()
export function toggle(){enabled=!enabled;motion();try{localStorage.setItem(storage,enabled?'on':'off')}catch{}}
export const mode=()=>enabled?'关闭动画':'开启动画'
export function art(place){
 if(place==='map')return '<div class="art bg-map"></div>'
 const index=ends.indexOf(place),id=index<0?place:'e'+index
 const lights=(lamps[id]||[]).map(([x,y,d],i)=>'<i class="lamp" style="left:'+x+'%;top:'+y+'%;width:'+d+'%;animation-delay:-'+i*2.23+'s"></i>').join('')
 const type=id==='garden'||index===4?'flowers':index===5||index===0?'rain':index===1||index===2?'autumn':'motes'
 const particles=Array.from({length:type==='rain'?34:type==='motes'?14:8},(_,i)=>'<i style="--x:'+(7+i*37.71)%100+'%;--y:'+(i*61.3)%98+'%;--delay:-'+(i*4.398)+'s;--speed:'+(type==='rain'?0.9+i%4*.18:11+i%6*2)+'s"></i>').join('')
 return '<div aria-hidden="true" class="art vista v-'+id+'"><div class="world"><div class="distance bg-'+id+'"></div><div class="near bg-'+id+'"></div>'+lights+'</div><div class="weather '+type+'">'+particles+'</div></div>'
}
// Exterior foliage or indoor window framing in front of the stage, separate from the painting.
export function frame(place){
 return '<div class="wings '+place+'" aria-hidden="true">'+(place==='garden'?'<b></b>':'<i></i><i></i>')+'</div>'
}
let pointerFrame=0,x=0,y=0
function position(){
 pointerFrame=0
 const root=document.documentElement.style
 root.setProperty('--mx',x.toFixed(3));root.setProperty('--my',y.toFixed(3))
}
window.addEventListener('pointermove',e=>{
 if(!enabled||e.pointerType!=='mouse'||document.querySelector('dialog[open]')||busy())return
 x=e.clientX/innerWidth*2-1;y=e.clientY/innerHeight*2-1
 if(!pointerFrame)pointerFrame=requestAnimationFrame(position)
},{passive:true})
document.documentElement.addEventListener('pointerleave',()=>{x=y=0;position()})
let current=null
export const busy=()=>!!current
export function skip(){current?.finish()}
document.addEventListener('keydown',e=>{
 if(busy()&&['Escape',' ','Enter'].includes(e.key)){e.preventDefault();skip()}
})
// Game state is committed once before entering this function. The overlay never mutates it.
export function cut(old,type,text,after=()=>{}){
 const next=document.querySelector('#app main')
 if(!enabled||!next.animate||!old||!type){after();return}
 if(type==='final')next.classList.add('revealing')
 const overlay=document.createElement('div')
 const duration=({open:2350,move:1040,turn:1240,final:1450,talk:330})[type]
 overlay.className='cut '+type
 overlay.setAttribute('role','button');overlay.setAttribute('aria-label','跳过转场')
 const label=document.createElement('div')
 label.className='intertitle'
 label.textContent=text
 if(type==='talk'){
  // Keep the previous stage in its original geometry during its short exit.
  old.querySelectorAll('header,nav,.case,.wings,.vista').forEach(el=>el.style.visibility='hidden')
  old.style.background='transparent'
  old.classList.add('outgoing','leaving')
  overlay.append(old)
 }
 if(type!=='talk'){
  overlay.append(old)
  overlay.insertAdjacentHTML('beforeend','<div class="shade"></div>'+(type==='turn'||type==='final'?'<div class="leaf"><div>荣國府　内務收支簿</div><i>核<br>訖</i></div>':''))
  overlay.append(label)
  overlay.insertAdjacentHTML('beforeend','<small>点击跳过</small>')
 }
 document.body.append(overlay)
 const app=document.getElementById('app')
 app.inert=true
 const animations=[]
 let timer
 const finish=()=>{
  if(current?.finish!==finish)return
  current=null
  if(type==='final')next.classList.add('arrived')
  next.classList.remove('revealing')
  clearTimeout(timer);animations.forEach(a=>a.cancel());overlay.remove();app.inert=false
  after()
 }
 current={finish}
 overlay.onclick=e=>{e.stopPropagation();finish()}
 timer=setTimeout(finish,duration+15)
 const animate=(el,frames,ms=duration,delay=0)=>{
  if(!el)return
  animations.push(el.animate(frames,{duration:ms,delay,fill:'both',easing:frames.length>2?'linear':'cubic-bezier(.32,.01,.18,1)'}))
 }
 const show=(node,d,delay=0,dx=25)=>animate(node,[{opacity:0,transform:'translateX('+dx+'px)'},{opacity:1,transform:'none'}],d,delay)
 if(type==='talk'){
  animate(old.querySelector('.portrait'),[{opacity:1},{opacity:0,transform:'translate(-32px,3px)'}],120)
  show(next.querySelector('.portrait'),235,90,-22)
  show(next.querySelector('.case'),260,55,14)
  return
 }
 old.classList.add('outgoing')
 old.querySelectorAll('.stage,.front,.tools,header,nav').forEach(node=>animate(node,[{opacity:1},{opacity:0,transform:'translateY(12px)'}],type==='open'?500:245))
 const opening=type==='open', moving=type==='move'
 const scene=old.querySelector('.vista')
 if(scene)scene.style.transformOrigin=opening?'81% 83%':'43% 46%'
 animate(scene,[{transform:'none'},{transform:opening?'scale(2.45) translate(-7%,-7%)':'scale(1.26) translateX(-4%)'}],opening?1850:850)
 animate(old.querySelector('.wings'),[{transform:'none'},{transform:'scale(1.56)',opacity:0}],580)
 animate(old,[{opacity:1},{opacity:0}],moving?490:430,opening?1000:moving?235:410)
 const shade=overlay.querySelector('.shade')
 animate(shade,[{opacity:0},{opacity:moving?.5:1,offset:.44},{opacity:moving?.4:1,offset:.66},{opacity:0}],opening?1750:duration,opening?590:0)
 animate(label,[{opacity:0,letterSpacing:'.42em'},{opacity:1,offset:.23},{opacity:1,offset:.75},{opacity:0,letterSpacing:'.20em'}],opening?1450:moving?900:625,opening?880:moving?75:duration-640)
 if(!opening&&!moving){
  if(type==='final')show(next.querySelector('article'),530,duration-535,-18)

  animate(overlay.querySelector('.leaf'),[{transform:'perspective(1000px) rotateY(62deg)',opacity:0},{opacity:1,transform:'perspective(1000px) rotateY(0)',offset:.25},{opacity:1,transform:'perspective(1000px) rotateY(0)',offset:.65},{opacity:0,transform:'perspective(1000px) rotateY(-115deg)'}],930)
  animate(overlay.querySelector('.leaf i'),[{opacity:0,transform:'scale(2.2) rotate(-16deg)'},{opacity:1,transform:'scale(.94) rotate(-7deg)'},{opacity:1,transform:'scale(1) rotate(-7deg)'}],245,190)
 }
 animate(next.querySelector('.vista'),[{transform:'scale(1.16) translateX(2.4%)'},{transform:'none'}],730,duration-730)
 show(next.querySelector('.portrait'),360,duration-380,-55)
 show(next.querySelector('.case'),335,duration-345)
}

