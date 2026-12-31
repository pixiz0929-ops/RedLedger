import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {forecast,bufferValue,start,act,actions,choose,blocked,finance,total,worth,closeTurn,ending,remote,stable} from './src/engine.js'
import {salaries,gardenLimit,policy,event,E,comparison,N} from './src/rules.js'
function work(g,k){
 const a=actions(g).find(a=>a.key===k)
 assert(a&&!a.reason,[k,a?.reason,g.turn].join('/'))
 const was=g.order
 g.place=a.place
 assert(act(g,k))
 if(k.startsWith('look'))assert.equal(was,g.order)
}
const fixtures={}
function audit(g){
 assert.equal(g.history.length,20)
 assert(g.done)
 let cash=E.start.cash,reserve=E.start.reserve
 for(const t of g.entries.slice().reverse()){
  cash+=t.d;reserve+=t.r
  assert(cash>=0&&reserve>=0&&cash===t.cash&&reserve===t.reserve)
  if(t.kind==='调拨')assert.equal(t.d+t.r,0)
 }
 assert.equal(total(g),cash+reserve)
 const result=ending(g)[0]
 fixtures[result]??=g
 return result
}
const a=start(),w=worth(a)
for(let key of ['reserve','draw','borrow','repay','pawn','redeem']){
 assert(finance(a,key));assert.equal(worth(a),w)
}
assert.equal(N.inside,24);assert.equal(N.funeral,20)
const slots=g=>event(g).choices.map(c=>c.label)
function pick(g,i,val,mediate=false){
 const e=event(g),c=e.choices[i]
 assert(c&&c.label&&!blocked(g,c),[g.turn,g.step,c?.label,c&&blocked(g,c)].join('/'))
 assert(choose(g,i,val))
 const h=g.history.at(-1)
 assert.equal(h.slot,c.slot)
 if(g.history.length!==1&&g.history.length!==16)assert.equal(h.like,comparison[g.history.length-1].includes(String(c.slot)))
 if(mediate)work(g,"mediate")
 if(g.step===2)assert(closeTurn(g))
}
function fixed(n,investigate){
 const g=start()
 while(!g.done){
  const first=slots(g),clue=event(g).clue
  if(investigate&&clue&&!g.known[clue]&&g.ap)work(g,'look'+clue)
  assert.deepEqual(slots(g),first)
  assert.deepEqual(slots(JSON.parse(JSON.stringify(g))),first)
  const ix=event(g).choices.map((c,i)=>blocked(g,c)?-1:i).filter(i=>i>=0)
  pick(g,ix[Math.min(n-1,ix.length-1)])
 }
 const result=audit(g)
 console.log(investigate?'查后':'直选',n,result,worth(g))
 assert.notEqual(result,'海棠再开')
}
for(const b of [false,true])for(const n of [1,2,3])fixed(n,b)
// Each digit before colon is a stable slot, not a screen coordinate.
const routes=[
 ['2:lookold','1:lookschool,check','0:lookpowder,order','0:lookgarden','0:lookfood,petition','0:lookgift','0:lookning','0:lookwage','0','0:lookcase,buy','1:meetmother','0:lookrent','2:lookpawn','1','0:lookdice','0','0','0','0','0'],
 ['1:lookold','2:meetwang,receipt','1:meetbao','0:lookgarden,rotate','0:lookfood','0:lookgift,receipt','0:lookning','1:meetfeng','1','1:buy','0','0:lookrent','0:lookpawn','0','0','1','1','1','1','1']
]
// Same prudent account management, leaving the marriage entirely to the elders.
const third=routes[0].slice();third[16]='2'
routes.push(third)
for(const [n,route] of routes.entries()){
 const g=start()
 for(const [p,s] of route.entries()){
  const [slot,tasks]=s.split(':')
  if(n===1&&p===4){finance(g,'repay');finance(g,'repay');finance(g,'repay')}
  if(tasks)for(const key of tasks.split(','))work(g,key)
  const pos=event(g).choices.findIndex(c=>c.slot===+slot)
  pick(g,pos,p===0?20:p===10?120:undefined,n!==1&&p===7)
 }
 const result=audit(g)
 console.log('路线',n+1,result,total(g),worth(g),g.heart,g.order,g.safe,g.self)
 if(n===2){assert.equal(result,'金笼深锁');continue}
 assert.equal(result,'海棠再开')
 assert(stable(g))
 const h=structuredClone(g)
 h.periods.forEach(p=>p.sound=false);h.cash+=10000
 assert.notEqual(ending(h)[0],'海棠再开')
}
let seed=37
const rand=n=>(seed=seed*16807%2147483647)%n
for(let i=0;i<300;i++){
 const g=start()
 while(!g.done){
  if(remote(g)){assert(!finance(g,'borrow'));assert(!actions(g).length)}
  if(!g.step)finance(g,'budget',30+10*rand(8))
  const e=event(g)
  if(g.ap&&e.clue&&!g.known[e.clue]&&rand(4))work(g,'look'+e.clue)
  if(g.ap&&rand(2)){
   const options=actions(g).filter(a=>!a.reason)
   if(options.length)work(g,options[rand(options.length)].key)
  }
  const ix=event(g).choices.map((c,i)=>blocked(g,c)?-1:i).filter(i=>i>=0)
  pick(g,ix[rand(ix.length)])
 }
 audit(g)
}
console.log('300局抽测，合计覆盖',Object.keys(fixtures))
assert.equal(Object.keys(fixtures).length,6)
if(process.env.RL_FIXTURES)writeFileSync(process.env.RL_FIXTURES,JSON.stringify(fixtures))

// A copy of the garden register can be read without having the support to implement it.
const trial=start()
pick(trial,1,20)
work(trial,'lookschool')
pick(trial,2)
pick(trial,0)
work(trial,'lookgarden')
const gate=g=>blocked(g,event(g).choices.find(c=>c.e.flag==='shared'))
assert(gate(trial))
const copy=structuredClone(trial)
work(trial,'meetbao');assert(!gate(trial))
work(copy,'check');assert(!gate(copy))
for(const g of [trial,copy]){
 pick(g,1)
 pick(g,0)
 pick(g,0)
}
assert(copy.save>trial.save+E.reforms.check[1])
assert(copy.heart>trial.heart)
console.log('查册、授权、分润与监督分开验证通过')
const apTest=start()
apTest.turn=4;apTest.flags.check=true
const before=worth(apTest)
work(apTest,'collect')
assert.equal(apTest.ap,1)
assert.equal(worth(apTest),before)
apTest.place='study'
assert(!act(apTest,'trim'))
assert.equal(apTest.ap,1)
const crisis=start()
crisis.turn=5;crisis.step=1
assert(event(crisis).text.includes('眼下还有'))
crisis.cash=10
assert(event(crisis).text.includes('手里只剩'))
crisis.arrears=40
assert(event(crisis).text.includes('欠项未清'))
console.log('两点办事、债权收回、三种周转提示通过')

assert.equal(salaries,46)
assert.equal(E.fixed,salaries+N.powderPay+E.otherFixed)
assert.equal(forecast(start()).regular,-34)
const sample=start()
sample.turn=1
const savings=()=>event(sample).choices.map(c=>c.e.save||0)
assert.equal(Math.max(...savings()),2)
sample.step=1
for(const c of event(sample).choices){
 const saving=(c.e.save||0)+(c.e.flag==='shared'?policy.supervision.save:0)
 assert(saving+N.powderPay<=gardenLimit)
}
sample.turn=6;sample.step=0
const range=event(sample).choices.find(c=>c.e.custom==='palace').amount
assert.deepEqual([range.min,range.max],[100,200])
const late=start()
late.turn=8;late.step=2;late.arrears=7
const prior=worth(late),expected=forecast(late).net
closeTurn(late)
assert.equal(late.arrears,0)
assert.equal(late.entries.filter(x=>x.kind==='清欠').length,1)
assert.equal(worth(late),prior+expected)
late.arrears=worth(late)+bufferValue(late)
assert.equal(ending(late)[0],'风雨持家')
late.arrears++
assert.equal(ending(late)[0],'典尽春衣')
late.asset=0
assert.equal(bufferValue(late),0)
console.log('月例、节流去重、借款区间、清欠与断供边界通过')
