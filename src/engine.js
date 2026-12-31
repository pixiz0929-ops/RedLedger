import {E,notes,people,event,avoids,N,relations,reaction,comparison,policy} from './rules.js'
export const clamp=(v,a=0,b=100)=>Math.max(a,Math.min(b,v))
export function start(){
 let g={version:2,periods:[],...E.start,turn:0,step:0,ap:E.activity,place:'hall',budget:E.living,flags:{},known:{},friends:{},save:0,used:[],history:[],entries:[],pending:[],messages:[],palace:0,advance:0,arrears:0,done:false}
 for(let k in people)g.friends[k]=E.goodwill
 for(let i of [25,26,27]){const [who,,person]=relations[i];if(who===people.wang[0]&&[people.liwan[0],people.bao[0]].includes(person))g.friends[person===people.liwan[0]?'liwan':'bao']=1}
 return g
}
export const remote=g=>!!(g.flags.away||g.flags.trust)
export const role=g=>remote(g)?g.flags.trust?'远嫁 · 留托':'远嫁 · 通信':E.ranks[g.rank]
export const total=g=>g.cash+g.reserve
export const owed=g=>g.loan+g.pawn+g.arrears
export const worth=g=>total(g)+g.due-owed(g)-g.advance
export const mood=n=>n>=2?'相知':n>0?'亲善':n< -1?'疏远':n<0?'有隙':'平常'
function record(g,kind,why,d=0,r=0){g.cash+=d;g.reserve+=r;g.entries.unshift({turn:g.turn,kind,why,d,r,cash:g.cash,reserve:g.reserve})}
function expense(g,why,cost,kind='支出',budget=false){
 const from=budget?Math.min(cost,g.reserve):0, paid=Math.min(g.cash,cost-from),gap=cost-from-paid
 if(cost)record(g,kind,why,-paid,-from)
 if(gap){g.arrears+=gap;record(g,'挂欠',why+' 尚欠 '+gap+' 两');shift(g,{heart:-6,safe:-4})}
}
function shift(g,e){for(let k of ['order','heart','safe','self'])if(e[k])g[k]=clamp(g[k]+e[k])
 for(let k in g.friends)if(e[k])g.friends[k]=clamp(g.friends[k]+e[k],-3,3)
}
export function need(g,k){
 if(!k)return ''
 if(k==='watch')return !g.flags.target?'须先密报夜赌首犯':g.order<E.raidOrder?'尚需整顿内务':''
 if(notes[k])return g.known[k]?'':'须查'+notes[k][0]
 if(k==='ally')return g.friends.feng>=0?'':'须与凤姐修好'
 if(k==='wang')return g.flags.warrant||g.rank>=2?'':'须到王夫人处请示'
 if(k==='pledge')return !g.known.pawn?'须查匣中当票':g.friends.feng<1?'须与凤姐亲善':''
 if(k==='authority')return g.rank>=2&&!remote(g)?'':'须在府分掌内务'
 if(k==='proof')return (g.flags.clean||g.known.case&&(g.flags.check||g.flags.receipt))&&(!remote(g)||g.flags.trust)?'':'须清查浮借，或有借票副本和复核制度。离府需有托付'
 return g.friends[k]>=1?'':'须与'+people[k][0]+'亲善'
}
function summary(before,g){
 const x=[['cash','现银'],['reserve','专匣'],['order','治事'],['heart','人心'],['safe','安稳'],['self','志向'],['save','每期省'],['due','应收'],['palace','外借'],['loan','借款'],['arrears','挂欠']]
 const changes=x.filter(([key])=>g[key]!==before[key]).map(([k,l])=>l+(g[k]>before[k]?' +':' ')+(g[k]-before[k]))
 for(const k in g.friends)if(mood(g.friends[k])!==mood(before.friends[k]))changes.push(people[k][0]+' · '+mood(g.friends[k]))
 if(role(g)!==role(before))changes.push(role(g))
 return changes.join('　')||'此事已记入册中'
}
function message(g,title,text,prev){
 const m={turn:g.turn,title,text,delta:summary(prev,g)}
 g.messages.unshift(m);return m
}
function defer(g,delay,title,text,e){g.pending.push({at:g.turn+delay,title,text,e})}
function apply(g,e,why){
 shift(g,e)
 if(e.clue)g.known[e.clue]=true
 if(e.flag)g.flags[e.flag]=true
 if(e.rank!==undefined)g.rank=e.rank
 if(e.save)g.save+=e.save
 if(e.pay)expense(g,why,e.pay)
 if(e.lend){record(g,'借出',why,-e.lend);g.due+=e.lend}
 if(e.advance){record(g,'预收',why,e.advance);g.advance+=e.advance}
 if(e.transfer){const n=Math.min(g.cash,e.transfer);record(g,'调拨',why,-n,n)}
 if(e.receive)record(g,'收入',why,e.receive)
}
export function blocked(g,c){
 const missing=need(g,c.need)
 if(missing)return missing
 if(c.e.flag==='shared'&&!g.flags.check&&g.friends.bao<2)return '须先拜会宝钗或立双签'
 if(c.e.flag==='stop'&&!g.flags.check&&g.friends.ping<1&&g.rank<2)return '须平儿相助、双签或分掌内务'
 if(c.e.flag==='clean'&&g.rank<2&&!g.flags.warrant&&!g.flags.check)return '须有手谕、分掌内务或双签'
 return (g.cash<(c.e.lend||c.e.transfer||(c.e.custom==='palace'?c.amount.min:0))?'现银不足，请先周转':'')
}
export function choose(g,index,val){
 if(g.done||g.step>=2)return
 const ev=event(g),c=ev.choices[index]
 if(!c||blocked(g,c))return
 const b=structuredClone(g),e={...c.e}
 let note=c.result,extra=''
 if(c.amount){
 const {min,max,start,step}=c.amount
 const a=clamp(min+Math.round(((Number.isFinite(val)?val:start)-min)/step)*step,min,max)
 extra=' · '+a+'两'
 if(e.custom==='award')Object.assign(e,{pay:a,order:a===N.funeral?8:a===N.inside?5:-6,zhao:a>=N.proposal?2:-1,heart:a<N.funeral?-6:a>=N.proposal?5:0,self:a===N.funeral?4:0})
 if(e.custom==='feast')Object.assign(e,{pay:a,heart:a>=180?10:a<100?-10:3,safe:a<100?-8:4,mother:a<100?-1:1})
 if(e.custom==='palace'){if(g.cash<a)return;record(g,'借出',ev.title,-a);g.palace+=a;Object.assign(e,{safe:a===N.eunuch?9:4,order:-4,flag:'court'})}
 }
 if(g.step===0&&g.turn===0){
   const a=e.pay
   if(!e.custom)note+=' 平儿随后才说，照常例只得二十两。'
   if(a<N.proposal)g.flags.grief=true
 }
 if(e.flag==='cut')defer(g,1,'买办的回话','原来的铺子不肯再赊账。'+(g.flags.check?'有双签旧单在，平儿替你另找了货源。':'平儿临时另寻货源，添了一笔脚钱。'),g.flags.check?{ping:1}:{pay:14,ping:-1})
 
 
 if(e.flag==='hide'||e.flag==='cover')defer(g,2,'迟发的月钱','几房人为迟发的月钱吵上门来。旧事无人说明，王夫人迁怒经手人。',{order:-6,heart:-5})
 if(e.flag==='searched')defer(g,1,'箱笼里的旧伤','丫头被逐，几处差事落空。重新雇人补缺，又是一笔开支。',{pay:35,self:-5})
 if(e.flag==='court')defer(g,2,'空回的催帖','宫中回话只说改日再议。借据仍在，却不能拿它发月钱。',{safe:-4})
 if(!b.rank&&!remote(b)){note='李纨替你递话，担下这桩差事。'+note;shift(g,{liwan:-1,self:-2})}
 if(e.flag==='away'||e.flag==='trust'){g.place='study';g.ap=0}
 apply(g,e,ev.title)
 if(g.turn===9&&g.step===0&&!avoids(g)){
   expense(g,'查封损失',E.seize,'损失');g.flags.seized=true;note+=' 查封波及内库，损失 '+E.seize+' 两。'
 }
 const like=(g.turn===0&&!g.step?e.pay===N.funeral:g.turn===7&&g.step===1?e.flag==='resist':comparison[g.turn*2+g.step].includes(String(c.slot)))
 g.history.push({like,slot:c.slot,turn:g.turn,title:ev.title,who:ev.who,choice:c.label+extra,ref:ev.ref,book:ev.book,result:note})
 g.step++
 const m=message(g,c.label+extra,note,b)
 if(remote(b)){m.text='你将这份嘱托写入行前的家书。府里如何照办，待返京时才知。';m.delta='嘱托已记下'}
 return m
}
function respond(g,k){
 const f=g.flags
 return ({wu:g.known.old,liwan:g.friends.liwan>1,wang:f.warrant,ping:g.known.wage,feng:f.stop,bao:f.shared,zhao:g.turn&&g.friends.zhao<=0,lin:f.receipt,liu:f.cook,you:g.known.ning,mother:g.turn>=6,lian:g.advance,yuan:g.known.pawn,zheng:f.clean})[k]
}
export function actions(g){
 const list=[]
 const add=(key,name,text,place,reason,run,cost=1)=>list.push({key,name,text,place,cost,reason:remote(g)?'远行中，无法亲办':g.used.includes(key)?'本期已办':!g.ap?'本期精力已尽':g.ap<cost?'精力不足':reason,run})
 const clue=g.step<2?event(g).clue:''
 if(clue&&!g.known[clue]){
 const [name,room,friend,title,text]=notes[clue]
 add('look'+clue,'查'+name,'向'+people[friend][0]+'问明来由',room,'',()=>{g.known[clue]=true;return people[friend][0]+' · '+title+'。'+text})
 }
 for(const k in people){
 const [name,room,,line,stat]=people[k]
 if(k==='tan')continue
 const available=!['zheng','you','mother','lian','liu'].includes(k)||g.turn>=({zheng:4,you:2,mother:3,lian:2,liu:1})[k]
 if(!available)continue
 add('meet'+k,'拜会'+name,'听取意见，增进交情',room,'',()=>{shift(g,{[k]:1,[stat]:g.friends[k]<2?2:0});return '「'+(respond(g,k)?reaction[k]:line)+'」　'+name+'与你'+mood(g.friends[k])+'。'})
 }
 add('order','向王夫人请示','申请本期跨房用款与外务权限','wang',g.flags.warrant?'已有手谕':g.friends.wang<0||g.order<30?'先拜会太太，治事须达三十':'',()=>{g.flags.warrant=true;shift(g,{wang:1});return '太太准许本期大项代办。事后仍要拿凭据回话。'})
 add('petition','请掌内务','争取常设理事权，须治事达标并获太太信任','wang',g.rank>=3?'已总理内务':g.order<E.tiers[g.rank===2?1:0]||g.friends.wang<1?'须与太太亲善，治事达'+E.tiers[g.rank===2?1:0]:'',()=>{g.rank=g.rank===2?3:2;return '从今日起，太太允你'+role(g)+'。'})
 const permit=need(g,'wang')
 for(const [id,title,room,req]of [['check','双签验账','study',''],['buy','合并采办','hall',permit],['rotate','轮班巡夜','garden',g.turn<1?'园务未开':need(g,'bao')]]){
 const [cost,save]=E.reforms[id]
 add(id,title,`先支 ${cost} 两，每期节省 ${save} 两`,room,g.flags[id]?'已施行':req||(!g.rank?'须复掌内务':g.cash<cost?'现银不足':''),()=>{apply(g,{pay:cost,save,flag:id,order:4},title);return '新例已发各房。本期结算起按新例少支。'})
 }
 if(g.flags.stop&&g.turn===3)add('mediate','托平儿向凤姐解释','留下底簿，私下议还，缓和查账后的嫌隙','feng',need(g,'ping'),()=>{shift(g,{feng:2,ping:-1});g.flags.mediated=true;return '平儿点头答允。凤姐肯听你解释，仍要两家分清人情。'})
 add('give','安恤下人','用 '+E.relief+' 两补贴困顿人家','garden',g.cash<E.relief?'现银不足':'',()=>{apply(g,{pay:E.relief,heart:7},'安恤');return '领了补贴的婆子们都来谢恩。'})
 add('read','独处理笺','写下志向，收拾心绪','study','',()=>{shift(g,{self:6});return '窗外竹影落在纸上。你记下今日的是非，心中已有分寸。'})
 add('receipt','催收旧欠','据券收回至多 '+E.collecting+' 两','hall',!g.due?'无可收欠款':'',()=>{const a=Math.min(g.due,E.collecting);record(g,'收回','催旧欠',a);g.due-=a;shift(g,{heart:-2});return '原有债权收回，未作新进项。'})
 add('care','托平儿疏通','请平儿代为调解，安稳回升','feng',need(g,'ping')||(g.cash<E.officeFee?'现银不足':''),()=>{apply(g,{pay:E.officeFee,safe:5,ping:-1},'往来费用');return '平儿替你递了话，用去十二两。她说这份人情记下了。'})
 // E 级主动经营。逐房复核与双签分开，催收不创造收入。
 if(g.turn>=2&&!g.flags.trim)add('trim','逐房核减虚领','须双签或分掌内务，省下每期 '+E.auditSaving+' 两，部分旧人会不满','study',!g.rank||(!g.flags.check&&g.rank<2)?'须有双签或分掌内务':'',()=>{
  apply(g,{flag:'trim',save:E.auditSaving,heart:-7,lin:-1},'核减虚领')
  return '你与李纨逐房核实名册，撤去几份无人的差额。林家的不敢再争，领惯了补贴的人却有怨言。'
 },2)
 if(g.turn>=4&&g.due)add('collect','托贾琏集中催欠','一次催回可收旧欠，得罪往来人家。只收旧券，不催宫中款。','feng',!g.rank?'须复掌内务':g.friends.lian<0?'先与贾琏修好':'',()=>{
  const amount=g.due
  record(g,'收回','贾琏催回旧欠',amount);g.due=0
  shift(g,{heart:-E.overduePenalty,lian:-1})
  return '收回旧欠 '+amount+' 两，眼前有了周转。往来的人家颇有怨言，贾琏也不大高兴。'
 },2)
 if(!g.rank)for(const item of list)if(['give','care','receipt'].includes(item.key))item.reason='须复掌内务'
 if(remote(g))return []
 return list
}
export function act(g,key){
 const a=actions(g).find(x=>x.key===key)
 if(!a||a.reason||g.place!==a.place||g.done)return
 const b=structuredClone(g);g.ap-=a.cost;g.used.push(key)
 return message(g,a.name,a.run(),b)
}
export function finance(g,kind,v){
 if(g.done||remote(g)||!g.rank)return
 const b=structuredClone(g),a=Math.floor(v)
 if(kind==='budget'&&a>=E.min&&a<=E.max&&a%E.step===0&&g.rank){g.budget=a;return true}
 const o=E.collateral,lot=E.lot
 let title=''
 if(kind==='reserve'&&g.cash>=E.buffer){record(g,'调拨','存入月钱匣',-E.buffer,E.buffer);title='拨入专匣'}
 else if(kind==='draw'&&g.reserve>0){const x=Math.min(g.reserve,E.buffer);record(g,'调拨','从专匣提回',x,-x);title='提回公中'}
 else if(kind==='borrow'&&g.loan+lot<=E.limit&&g.rank){g.loan+=lot;record(g,'融资','短借',lot);title='短借入库'}
 else if(kind==='repay'&&g.cash>=Math.min(lot,g.loan)&&g.loan){const x=Math.min(lot,g.loan);g.loan-=x;record(g,'还本','偿还短借',-x);title='归还借款'}
 else if(kind==='pawn'&&g.asset&&g.rank){g.asset--;g.pawn+=o;record(g,'融资','典公中器物',o);title='入当得银'}
 else if(kind==='redeem'&&g.cash>=o&&g.pawn){g.asset++;g.pawn-=o;record(g,'还本','赎回器物',-o);title='赎回器物'}
 else if(kind==='sell'&&g.asset&&!need(g,'wang')){g.asset--;record(g,'变卖','售公中器物',E.sale);shift(g,{heart:-4});title='割爱变现'}
 else if(kind==='settle'&&g.arrears&&g.cash){const x=Math.min(g.cash,g.arrears);g.arrears-=x;record(g,'清欠','归还挂欠',-x);title='补清欠款'}
 else return
 return message(g,title,'已入公中流水。',b)
}
export function rentLine(g){
 if(g.turn!==8)return ''
 return '庄租 '+(g.flags.water?E.rent:E.drought)+' 两，扣预收 '+g.advance+' 两。'
}
export function forecast(g){
 const interest=Math.ceil(g.loan*E.interest+g.pawn*E.fee)
 const cost=Math.max(0,E.fixed-g.save)+g.budget
 const income=E.income+(g.turn===8?(g.flags.water?E.rent:E.drought)-g.advance:0)
 const shortage=Math.max(0,Math.max(0,cost-g.reserve)+interest-g.cash-income)
 return {interest,cost,income,net:income-cost-interest,regular:E.income-cost-interest,shortage}
}
// 常入覆盖、制度落实、当期清欠分别记录。典卖、庄租、融资都不算常入。
export function stable(g){
 return g.periods.slice(-policy.periods).filter(p=>p.sound).length>=policy.required
}
export function outlook(g){
 const f=g.flags, recent=g.periods.slice(-policy.periods)
 const line=recent.map(p=>'第'+p.no+'期 '+(p.net>=0?'+':'')+p.net+(p.debt?' 有欠':!p.control?' 无人复核':'')).join('　')
 const tips=[]
 if(!f.check&&!f.rotate&&!f.buy)tips.push('尚未立长例。可在秋爽斋双签、园中轮巡或议事厅合并采办。')
 if(f.shared&&g.turn<3&&!f.check&&!f.rotate)tips.push('园中分了利，还得有人核账或巡看。')
 if(f.hard&&g.turn<3&&!f.rotate)tips.push('守园人未分利，须另派人轮巡。')
 if(g.flags.stop&&g.turn===3&&!f.mediated)tips.push('凤姐心存芥蒂。可去凤姐院托平儿解释。')
 if(f.waive&&!g.turn)tips.push('家学减支，各房谁来解释？可拜会李纨或赵姨娘。')
 if(forecast(g).regular<0)tips.push('寻常进项尚养不起家用与息钱，莫把庄租和典款当长久之计。')
 return (line||'尚未封册')+'。'+tips.join('')
}
function review(g){
 const f=g.flags, tips=[]
 const tell=(text,e)=>{tips.push(text);apply(g,e,'新例回报')}
 if(g.turn===1){
  if(f.grief)tell(g.used.includes('meetzhao')?'赵姨娘仍怨丧赏薄，好在你亲去解释，未曾闹大。':'赵姨娘拿袭人作比，哭诉没了体面。',{heart:g.used.includes('meetzhao')?-1:-5,self:-3})
  if(f.waive){
   if(g.friends.liwan>=2||g.used.includes('meetzhao'))tell('你事先说过原委，各房自备纸笔，未再争执。',{heart:3})
   else tell('各房为家学争闹，李纨只得先垫话，公中补买八两纸笔。',policy.tuition)
  }
 }
 if(g.turn===3){
  if(f.shared){
   if(f.check||f.rotate)tell('园圃按册交割，新笋送到厨房，此后每期再省四两。',policy.supervision)
   else tell('分润没有人复核，公中收到的果蔬还得补买，每期少省十六两。',policy.leak)
  }
  if(f.hard)f.rotate?tell('轮班补了守园空缺，每期另拨四两。',policy.patrol):tell('果木无人照看，只得另雇人手，每期少省十四两。',policy.neglect)
 }
 if(g.turn===4&&f.stop&&!f.mediated&&g.friends.feng<0)tell('凤姐向太太诉说你越权追账，暂不愿与你共署。',policy.feud)
 return tips.map(t=>'\n【府中回话】'+t).join('')
}
export function closeTurn(g){
 if(g.step!==2||g.done)return
 const b=structuredClone(g),{income,cost,interest,net}=forecast(g)
 record(g,'收入','常入',E.income)
 if(g.turn===8){
 const a=income-E.income
 if(a>=0)record(g,'租结','庄租扣预收',a)
 else expense(g,'先收多退',-a,'退预收')
 g.advance=0
 }
 expense(g,'家用及例支',cost,'支出',true);expense(g,'息钱与当费',interest,'息费')
 // 第九期租结和末期封册，账房用余下现银冲还旧欠。不重记费用。
 const cleared=g.turn>=8?Math.min(g.arrears,g.cash):0
 if(cleared){g.arrears-=cleared;record(g,'清欠','结余现银补旧欠',-cleared)}
 if(g.budget<E.budgetLow)shift(g,{heart:-6,order:-2})
 if(g.budget>=E.budgetHigh)shift(g,{heart:4})
 if(g.arrears)shift(g,{safe:-5,heart:-3})
 let text=rentLine(b)+'本期常入及租结 '+income+' 两，家用 '+b.budget+' 两，例支 '+(cost-b.budget)+' 两，息费 '+interest+' 两。经常收支及租结净额 '+(net>0?'+':'')+net+' 两。'
 if(cleared)text+=' 另以余银补旧欠 '+cleared+' 两。'
 if(g.arrears)text+=' 未付挂欠共 '+g.arrears+' 两，须在账房另行清偿。'
 if(!remote(g)&&g.rank&& (g.order<E.recallOrder||g.heart<E.recallHeart)){g.rank=0;text+=' 太太收回对牌，只许你从旁进言。'}
 const regular=E.income-cost-interest
 const control=!!(g.flags.check||g.flags.buy||g.flags.rotate)
 g.periods.push({no:g.turn+1,net:regular,debt:g.arrears,control,sound:control&&!g.arrears&&regular>=0&&g.budget>=E.budgetLow})
 if(g.turn>=6)text+=' 常入扣去家用、例支与息钱后'+(regular>=0?'余 '+regular:'缺 '+(-regular))+' 两。'+(!control?'新例未立，仍难久守。':g.budget<E.budgetLow?'家用挤得太紧，不能长久。':'')
 if(g.turn===9)g.done=true
 else{
  g.turn++;g.step=0;g.ap=remote(g)?0:E.activity;text+=review(g);g.used=[];g.place=remote(g)?'study':'hall';delete g.flags.warrant
  for(let d of g.pending.filter(x=>x.at===g.turn)){apply(g,d.e,d.title);text+='\n【'+d.title+'】'+d.text}
  g.pending=g.pending.filter(x=>x.at>g.turn)
  for(const [turn,test,title,detail,change] of E.reactions)if(turn===g.turn&&test(g)){
   apply(g,change,title);text+='\n【'+title+'】'+detail
  }
 }
 const m=message(g,'第'+(b.turn+1)+'期结账',text,b)
 m.turn=b.turn
 if(remote(g)&&!g.done){m.text='一封家书迟迟未到。你反复想起离京前交待的事。';m.delta='远行在外，无法查阅新账'}
 return m
}
// 最多两件未典器物按急售参考价估算最后缓冲，只区分断供与周转，绝不记账或计入挽救条件。
export const bufferValue=g=>Math.min(E.emergencyLots,g.asset)*E.collateral
export function ending(g){
 const w=E.win
 const personal=g.flags.stay?'你暂缓婚事，在府中亲见自己的新例经受考验。':g.flags.trust?'海疆阻信三载，李纨依托付守着内账。返京那天，你先问起旧册。':'你远嫁海疆，京中音问少。返京时，熟悉的人与事已不复当年。'
 const kin=g.flags.sister?'迎春的婚事得以重议。':g.flags.letter?'迎春仍能借陪房与你相通。':'迎春嫁往孙家，后来的苦处，你知道得太晚。'
 const result=worth(g)+bufferValue(g)<0?['典尽春衣','旧债与欠支压断了周转。即使拿能急售的器物抵补，仍填不上窟窿。家人各谋出路。']:
 g.flags.seized?['一树秋声','朝中的风波终究牵连了家门。封条落下，内库也折损了，各房只得分头自保。']:
 g.arrears||worth(g)<0?['风雨持家','旧账还压在肩头，所幸手里尚有周转的余地。离清偿旧债、安稳度日，还隔着好几道关。']:
 g.heart<w.heart?['独守空庭','库房守住了，肯替你守园门的人却散了。族中各房从此分炊。']:
 g.self<w.self||!g.flags.sister&&!g.flags.letter?['金笼深锁','家业暂安，姊妹的命运却被长辈安排。你留住的体面，有人用一生来还。']:
 stable(g)&&worth(g)>=w.wealth&&g.order>=w.order&&g.safe>=w.safe&&g.asset>=2?['海棠再开','旧券清，园事兴，荣府避过查封，公中有余力赡养族人。你们真正挽回了家运。']:
 ['风雨持家',!stable(g)?'眼前的关过了。翻开近几期账本，难得有几次既立了长例，又能靠常入足额供养众人。':g.asset<2?'为周转几乎典卖尽了器物，往后再有急用，已无多少退路。':'大难暂过，家底与治事尚难兼顾。各房按册分理，园子还得靠下一年收成。']
 return [...result,personal+kin]
}
