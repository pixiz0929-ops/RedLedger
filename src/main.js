import './style.css'
import './cinema.css'
import {art,frame,cut,busy,mode,toggle,skip} from './cinema.js'
import {salaries,gardenLimit,source,rooms,people,E,event,notes,N,relations,links} from './rules.js'
import {bufferValue,worth,start,act,actions,choose,closeTurn,total,outlook,owed,rentLine,forecast,role,need,blocked,finance,remote,mood,ending} from './engine.js'
const app=document.querySelector('#app'),modal=document.querySelector('#modal'),KEY='redledger-game-v22'
let g,saved=true,sound=false,screen='home',ledgerPage='plan'
try{let v=JSON.parse(localStorage.getItem(KEY));if(v?.version===2&&v.turn>=0&&v.turn<10&&v.step>=0&&v.step<=2&&v.ap>=0&&v.ap<=3&&rooms[v.place]&&Object.keys(start()).every(k=>typeof start()[k]===typeof v[k]&&v[k]!=null&&Array.isArray(start()[k])===Array.isArray(v[k]))&&v.history.length===v.turn*2+v.step&&v.history.every(h=>source[h.ref]))g=v}catch{saved=false}
function save(){try{localStorage.setItem(KEY,JSON.stringify(g));saved=true}catch{saved=false}}
const cn='一二三四五六七八九十'
const btn=(a,t,cls='',off=false)=>`<button data-a="${a}" class="${cls}" ${off?'disabled':''}>${t}</button>`
const face=(id,large=false)=>`<div aria-hidden="true" class="face who-${id} ${large?'large':''}"></div>`
const icon=(id)=>`<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${({
 book:'M16 8Q10 4 3 6V25Q10 23 16 27Q22 23 29 25V6Q22 4 16 8V27M7 10L7 20M11 11V18M21 11V21M25 10V17',
 map:'M3 7L11 4L21 8L29 5V25L21 28L11 24L3 27ZM11 4V24M21 8V28M5 19L9 13L15 20L20 14L25 19L27 15',
 scroll:'M6 5H26Q30 7 26 10H7M7 5Q3 5 5 9L7 10V26M24 10V27H6Q2 26 5 22H22Q26 22 24 27M11 13H20M11 17H17',
 fan:'M16 26L2 13Q16 -4 30 13L16 26ZM16 26V6M16 26L8 8M16 26L24 8M6 17Q16 6 26 17M14 28L18 24',
 door:'M2 12Q10 11 16 4Q22 11 30 12L26 15H6ZM6 27H26M9 16V26M23 16V26M14 27V19H18V27M16 2V4M6 11H26',
 coin:'M29 16A13 13 0 1 0 3 16A13 13 0 1 0 29 16M12 12H20V20H12ZM16 6V9M16 23V26M6 16H9M23 16H26',
 pen:'M8 20L23 4Q27 1 28 6L13 23ZM8 20Q3 21 5 26L3 29Q13 28 13 23M16 27H29',
 full:'M4 12V4H12M20 4H28V12M28 20V28H20M12 28H4V20',
 audio:'M3 13H9L16 7V25L9 19H3ZM21 11Q26 16 21 21M25 6Q34 16 25 26',
 mute:'M3 13H9L16 7V25L9 19H3ZM22 13L29 20M29 13L22 20',
 back:'M28 16H4M14 6L4 16L14 26',next:'M3 16H29M19 6L29 16L19 26',
 home:'M4 15L16 4L28 15M8 12V27H24V12M14 27V19H18V27'
})[id]}"/></svg>`
const music=document.getElementById('music')
music.volume=.48
function audioLabel(){
 return icon(sound?'audio':'mute')+'<span class="sr">'+(sound?'关闭配乐与音效':'开启配乐与音效')+'</span>'
}
function updateAudio(){
 for(const button of document.querySelectorAll('[data-a="sound"]')){
  button.innerHTML=audioLabel()
  button.title=sound?'关闭配乐与音效':'开启配乐与音效'
  button.setAttribute('aria-pressed',String(sound))
 }
}
function playMusic(){
 music.play().catch(err=>{
  if(err.name==='AbortError'||!sound)return
  sound=false;updateAudio()
  pop('配乐暂未播放','<p>请检查浏览器的声音权限。仍可继续掌家。</p>')
 })
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)music.pause()
 else if(sound)playMusic()
})
function controls(){return `<div class="controls">${btn('about',icon('book')+'卷外考据')}${btn('sound',audioLabel())}${document.fullscreenEnabled?btn('full',icon('full')+'<span class="sr">全屏</span>'):''}</div>`}
function home(){
 screen='home'
 app.innerHTML=`<main class="home">${art('cover')}
 <section class="front"><div class="mast"><div class="imprint"><span>贾府掌家模拟</span><i>掌家</i></div><h1>红楼未烬</h1></div>
 <div class="enter">${g?btn('continue',g.done?'重阅结局':'续上前卷','key')+btn('reset','另启新局','subkey'):btn('new','开卷掌家','key')+btn('continue','续上前卷','subkey',true)}</div>
 </section><div class="tools">${btn('guide',icon('scroll')+(g?'理家指引':'初次掌家？先看理家指引'),g?'':'firstGuide')}${controls()}</div></main>`
}
function pop(title,body,name=''){
 modal.innerHTML=`<div class="sheet ${name}"><div class="mh"><h2>${title}</h2>${btn('x','×','x')}</div><div class="scroll">${body}</div></div>`
 if(!modal.open)modal.showModal()
 modal.querySelector('.scroll').scrollTop=0
}
function info(){
 if(screen!=='about')back=screen
 screen='about';modal.close()
 app.innerHTML=`<main class="about">${art('garden')}<article class="paper">${btn('back',icon('back')+'返回','minor')}<div class="sub">上海交通大学 · 数字人文专题</div><h2>红楼未烬 · 卷外考据</h2><h3>银钱归谁，权力又归谁？</h3><p>在程甲本《红楼梦》的一百二十回故事里，贾府的困局既有收入不继，也有难以拒绝的人情、看不见的借票与不能打破的旧例。试从探春的座位上，重新读一次大观园。</p>
 <h3>从小说到可以游玩的账簿</h3><p>底本为程伟元、高鹗整理刊行的程甲本一百二十回。本项目将全书原字与简体文本对照，按段检索，回读上下文，拆分事件、数项、权属和角色知情时点。《红楼账本》V2.1 研究库留有 561 项经济事项与 270 条资料。本站只取 ${Object.keys(source).length} 条引文、${Object.keys(N).length} 个数值及 ${Object.keys(relations).length} 条人物关系。前八十回构成经营主线，后四十回提供家族危机与人物结局的参照。</p>
 <p>先看谁说的，再看谁知道，最后问银子是否真正交割。旧例、裁定和收讫分开保存。人物所言未必是事实。剧情对白为据原作改写或拟写，通关后可按回、行查阅摘句。</p>
 <h3>读一页原账 · 第五十五回</h3><p>李纨作比、翻检旧例、探春裁示是不同的动作。以下三句决定了游戏的三个选择，账上只按最终选择模拟执行一次。平儿后来转述的常例，在裁定后才会传到玩家耳边。</p>${['proposal','old','funeral'].map((id,i)=>'<blockquote>'+['提议','旧例','裁定'][i]+' · 行'+source[id].line+'　'+source[id].quote+'</blockquote>').join('')}
 <h3>谁能替谁做主</h3><p>从长辈的任命到实际经手，府中每一层权力都有边界。下列关系供对读，含后续情节。</p><details><summary>查阅十四条原著关系</summary><div class="kin">${Object.values(relations).map(a=>'<div>'+a.join(' · ')+'</div>').join('')}</div></details>
 <h3>月例与园务 · 数字怎样入账</h3><p>第三十六、四十五回，王夫人月例 ${N.wangPay} 两，李纨原例加增给 ${N.liwanBase+N.liwanExtra} 两，周姨娘 ${N.zhou} 两，赵姨娘与贾环合领 ${N.zhaoHuan} 两。四组银例合计 ${salaries} 两。贾环与袭人不另加，钱串不折银。这是人物说出的分例，未见全府实付总数。</p>
 <p>第五十六回，平儿估计几宗合省每年 ${N.gardenYear} 两。模拟按月均取整，脂粉和园务两项合计每期最多省 ${gardenLimit} 两，只减支、不增收。第七十二回，内监所求暂按 ${N.requestMin} 至 ${N.requestMax} 两解读，借出多少由你决定。</p>
 <details><summary>对读八条原文</summary>${['zhou','zhaoHuan','wangPay','liwanBase','liwanExtra','powder','gardenYear','request'].map(k=>'<blockquote>第'+source[k].chapter+'回 · 行'+source[k].line+'　'+source[k].quote+'</blockquote>').join('')}</details>
 <h3>贾府掌家模拟 · E 级游戏假设</h3><p>十期压缩叙事，非十个等长月份。开局公中现银 ${E.start.cash} 两，专匣 ${E.start.reserve} 两。每期基础常入 ${E.income} 两，定支 ${E.fixed} 两，家用另计。每期定支取一个月的银例样本 ${salaries} 两、官办脂粉 ${N.powderPay} 两和模拟杂支 ${E.otherFixed} 两。资产、利率、总收支、关系变化与结局门槛均为模拟，调阅本身不增加治事。园产监督、家学争执、月钱调解和连续几期的家用考察均为本作推演，不能视作清代物价或贾府真实总账。游戏假定批准的事项依决定执行，实际付不出的部分挂欠。</p><p>玩家局限于荣府内务。典当带来现金与等额债务，个人财物另算，内部调拨不增收。后期可因婚事失去现场管理权。故事允许偏离原著。</p>
 <h3>制作说明</h3><p>上海交通大学《数字人文专题》个人课程项目。研究选题、游戏方向与关键设计由项目作者确定，文本整理、程序实现与测试由 AI 协助。无需登录，进度仅存于当前浏览器。配乐《灯下理账》由 Sound 生成，点击音效由浏览器合成。</p>${btn('guide','翻看玩法指引','primary')}</article></main>`;window.scrollTo(0,0)
}
function guide(){pop('理家指引',`<h3>一 · 在议事厅裁事</h3><p>你是贾探春。凤姐病中，你与李纨协理荣府。十期，每期两桩要事。先读呈报，再决定是否查证。选择即生效，之后去账房处理欠项，最后结账。每步自动存档。</p><h3>二 · 三次精力，如何分配</h3><p>在府时，探春每期共有三点精力，两案共用。裁事不耗精力。查卷、拜会、日常办事各耗一点，逐房核减、集中催欠各耗两点。落印后余力不累积。点案上的“查”可直接前往，亦可在舆图上择地，点击办事。走动、翻阅已知线索和调账不耗精力。</p><p>结交太太可请掌内务，平儿能代为疏通，宝钗会帮你看园子。账户有亏时可以催收、借银、典当或调拨。与凤姐失和、抄检与否都会影响后局。欠款要到账簿点“补清挂欠”，末两期结账时，余下现银会先补旧欠。若连可急售的器物也填不平缺口，家计便难以为继。</p><h3>三 · 银账之外</h3><p>关注账簿里的安稳、人心、治事与个人志向。保全家计也要保人。要使家运长久，需立下能执行的新例，靠平时进项供得起家用与息钱，给下人留够生活费。查账只能明事，争取人手与授权才能办事。出阁远行后，不可再亲自翻阅府内新账。通关可看原著对照。</p>${btn('x','知道了','primary')}`)}
const tag=(a,b)=>`<span class="tag">${a} <b>${b}</b></span>`
function stats(){return `<div class="stats">${[['heart','人心'],['order','治事'],['safe','安稳'],['self','志向']].map(([k,n])=>`<div>${n} <b>${g[k]}</b><div class="bar"><i style="width:${g[k]}%"></i></div></div>`).join('')}</div>`}
function warning(f){
 if(g.arrears||f.shortage)return '现挂欠 '+g.arrears+' 两，预计新增 '+f.shortage+' 两。请先周转并补欠，末两期结算有余银会补欠。'
 if(!remote(g)&&worth(g)+f.net<0)return '现银与可催债权不足以抵债。再借只能周转，须节流或变卖器物。'
 if(g.cash+f.net+Math.min(g.reserve,f.cost)<100)return '现银吃紧，可催收、典借或调低家用。'
 return ''
}
function render(){
 screen='play'
 if(g.done)return end()
 const ev=g.step<2?event(g):null,f=forecast(g),r=remote(g)
 const npc=ev?ev.who:'tan'
 const locked=ev?.clue&&!g.known[ev.clue]
 app.innerHTML=`<main class="play">${art(g.place)}${frame(g.place)}
 <header>${btn('home',icon('home')+'<span class="sr">首页</span>')}<b>第${cn[g.turn]}期</b><span>${E.calendar[g.turn]}</span><em></em>${btn('ledger',icon('coin')+(r?'旧账':g.cash+' 两'),'cash')}${btn('menu','<svg viewBox="0 0 32 32" stroke="currentColor" stroke-width="1.7"><path d="M4 8H28 M4 16H28 M4 24H28"/></svg><span class="sr">菜单</span>')}</header>
 <section class="stage">
 <div class="portrait">${face(npc,true)}<div class="name">${people[npc][0]}<small>${people[npc][2]}</small></div></div>
 <article class="paper case"><div class="sub">${r?'海疆 · 追忆行前':rooms[g.place]+(!g.rank?' · 李纨代呈':'')}<u></u>${ev?'本期第'+cn[g.step]+'事':'本期收束'}</div>
 <h2>${ev?ev.title:'合账封册'}</h2>
 ${ev?.ref==='funeral'?'<p class="setting">你是探春，暂代理家。此事牵涉生母赵姨娘。裁事不耗精力，点选即生效。每期 3 点精力可查账、拜会或办事。</p>':''}<p class="talk">${ev?ev.text:r?'你在灯下折起家书，等候下一封回信。':`两桩事已经办妥。预计常入及租结 ${f.income} 两，家用 ${g.budget} 两，例支 ${f.cost-g.budget} 两，息费 ${f.interest} 两。净额 ${f.net} 两。${warning(f)}`}</p>
 ${ev&&ev.clue?btn(locked?'seek:'+ev.clue:'read:'+ev.clue,icon('scroll')+(locked?'查'+notes[ev.clue][0]+' · '+rooms[notes[ev.clue][1]]+'　·　'+(g.ap?'耗 1 点精力':'精力不足'):'重阅 · '+notes[ev.clue][3]),'clue',locked&&!g.ap):''}
 ${ev?ev.choices.map((c,i)=>{
 const reason=blocked(g,c),a=c.amount
 const amount=a?Math.min(c.e.custom==="palace"?a.min+Math.floor((g.cash-a.min)/a.step)*a.step:a.max,g.draft??a.start):null
 return `<div class="choice">${a&&!reason?`<label>自定银两 <input aria-label="调整银两" type="range" min="${a.min}" max="${c.e.custom==="palace"?Math.min(a.max,g.cash):a.max}" step="${a.step}" value="${amount}" id="amount" ><output>${amount}</output> 两</label>`:''}${btn('choose:'+i,'<i>'+cn[i]+'</i><span>'+c.label+(c.e.pay&&!reason?' · '+c.e.pay+' 两':'')+'</span>'+(reason?'<small>'+reason+'</small>':icon('next')),'opt',!!reason)}</div>`
 }).join(''):`<div class="summary">${r?'':stats()}${!r&&g.ap?btn('extra','余 '+g.ap+' 点精力 · 选办事务（落印清零）','extra'):''}${!r?btn('ledger','核本期账目','minor'):''}${btn('close',g.turn===9?'落印 · 观结局':'落印 · 至下一期','primary wide')}</div>`}
 </article></section>
 <nav><div class="id">贾探春 <small>${role(g)}</small></div>
 ${btn('map',icon('map')+'舆图','',r)}${btn('actions',icon('fan')+'办事','',r)}
 ${btn('ledger',icon('book')+(r?'旧账':'账簿'))}${btn('people',icon('door')+'人物')}${btn('history',icon('scroll')+'纪事')}
 <div class="ap">${saved?'':'未存档 · '}精力 <b>${'◆'.repeat(g.ap)+'◇'.repeat(3-g.ap)}</b></div></nav></main>`
}
function change(type,text,after){
 const old=app.querySelector('main')
 if(modal.open)modal.close()
 save();render();window.scrollTo(0,0)
 cut(old,type,text,after)
}
function result(m,type='',caption=''){
 if(!m)return
 if(type==='talk'||type==='turn'||type==='final')delete g.draft
 change(type,caption,()=>{
 if(g.done)return
 pop(m.title,`<p class="narrate">${m.text}</p><p class="delta">${m.delta}</p>${btn('x','继续','primary wide')}`,'result')
 })
}
function visit(id,task){
 const moving=g.place!==id
 g.place=id
 if(task)result(act(g,task),moving?'move':'',rooms[id])
 else if(moving)change('move',rooms[id],office)
 else office()
}
function map(){pop('荣国府舆图',`<div class="mapbox">${art('map')}${Object.entries(rooms).map(([id,n],i)=>btn('go:'+id,n+(id===g.place?' · 当前':''),'pin pin'+i)).join('')}</div><p>择一处前往，走动不耗精力。方位为游览示意。</p>`)}
function extra(){
 const list=actions(g).filter(a=>!a.reason&&!a.key.startsWith('meet')).sort((a,b)=>b.cost-a.cost)
 pop('落印前 · 余 '+g.ap+' 点精力','<p>点选即前往办理。也可拜会人物，或留力歇息。余力不带到下一期。</p>'+list.map(a=>btn('todo:'+a.key,'<span>'+a.name+' · '+a.cost+' 点<small>'+rooms[a.place]+'　'+a.text+'</small></span>'+icon('next'),'row')).join('')+btn('people','拜会人物','minor')+btn('x','返回封册','minor'))
}
function office(){
 const list=actions(g)
 pop(rooms[g.place]+' · 办事',`<div class="tabs">${Object.entries(rooms).map(([id,n])=>btn('go:'+id,n,id===g.place?'active':'')).join('')}</div><p>余 ${g.ap} 精力　·　按条目扣点，走动免费</p>`+list.filter(a=>a.place===g.place).map(a=>btn('act:'+a.key,`<span>${a.name} · ${a.cost} 点<small>${a.reason||a.text}</small></span>${icon('next')}`,'row',!!a.reason)).join('')+btn('go:hall','回议事厅','minor'),'office')
}
function ledger(page=ledgerPage){
 ledgerPage=page
 const r=remote(g),f=forecast(g)
 const can=!!g.rank
 const pair=(key,t,reason)=>btn('fin:'+key,t,'chip',!can||!!reason)
 const entries=g.entries.filter(a=>!r||a.turn<8)
 const tabs=r?'<p>海疆阻信，只能查阅行前的流水。</p>':'<div class="tabs folio">'+btn('folio:plan','上卷 · 收支调度',page==='plan'?'active':'')+btn('folio:book','下卷 · 逐笔流水',page==='book'?'active':'')+'</div>'
 pop(r?'行前留存 · 旧账':'荣国府 · 公中账簿',tabs+(r||page==='book'?`
 <h3>公中流水 · 新在前</h3><div class="table"><table><thead><tr><th>期</th><th>类</th><th>事由</th><th>现银变动</th><th>专匣变动</th><th>结余</th></tr></thead><tbody>${entries.map(a=>`<tr><td>${a.turn+1}</td><td>${a.kind}</td><td>${a.why}</td><td>${a.d}</td><td>${a.r}</td><td>${a.cash+a.reserve}</td></tr>`).join('')}</tbody></table></div><p>初始两处合计 ${E.start.cash+E.start.reserve} 两。调拨不增收。</p>${r?'':btn('folio:plan','返回上卷','minor')}`:`
 ${stats()}<div class="money">${tag('可用现银',g.cash)}${tag('月钱专匣',g.reserve)}${tag('短借',g.loan)}${tag('典债',g.pawn)}${tag('挂欠',g.arrears)}${tag('可催债权',g.due)}${tag('宫中难收',g.palace)}${tag('可用器物',g.asset+'件')}${tag('预收未结',g.advance)}</div>
 <h3>本期预算 · 银两${can?'':'　退居听议，只可查阅'}</h3><p>${rentLine(g)}常入及租结 ${f.income}　定支 ${E.fixed}　例省 ${g.save}　息费 ${f.interest}</p>
 <label>家用 <input type="range" min="${E.min}" max="${E.max}" value="${g.budget}" step="${E.step}" id="budget" ${can?'':'disabled'}><output>${g.budget}</output> 两</label>
 <p id="budgetNet">预计结算净额 ${f.net} 两。${warning(f)}</p><small>家用低于${E.budgetLow}伤人心，达到${E.budgetHigh}可安众。落印时先从专匣支付家用与例支，急务只动现银。不足转挂欠。调节立即存档。</small>
 <details><summary>翻看定支底册 · ${E.fixed} 两</summary><p>太太 ${N.wangPay} 两，珠大奶奶 ${N.liwanBase+N.liwanExtra} 两，周姨娘 ${N.zhou} 两，赵姨娘连环哥儿 ${N.zhaoHuan} 两。银例共 ${salaries} 两，另列头油脂粉 ${N.powderPay} 两、其余各项暂估 ${E.otherFixed} 两。新例省下的银子另扣。</p></details>
 <h3>近册 · 常入能否养家</h3><p class="journal">本期扣除家用、例支和息钱，常入余缺 <b id="regular">${f.regular}</b> 两。庄租、典借、变卖另列。<br><span id="outlook">${outlook(g)}</span></p>
 <h3>钱庄与库房</h3>
 <div class="chips">${pair('reserve','拨入专匣20',g.cash<20)}${pair('draw','提回现银'+Math.min(g.reserve||E.buffer,E.buffer),!g.reserve)}${pair('borrow','短借50',!can||g.loan+50>E.limit)}${pair('repay','还借'+Math.min(50,g.loan||50),g.cash<Math.min(50,g.loan)||!g.loan)}${pair('pawn','典一件80',!can||!g.asset)}${pair('redeem','赎一件80',g.cash<80||!g.pawn)}${pair('sell','出售一件110',need(g,'wang')||!g.asset)}${pair('settle','补清挂欠',!g.cash||!g.arrears)}</div>
 <small>短借每期五分，当费四分，息费合计向上取整。出售须手谕或分掌内务，损人心。催收在议事厅办理。灰色为权限、余额或额度不足。</small>
 ${btn('folio:book','翻页 · 逐笔流水 '+entries.length+' 笔','minor')}`),'ledger')
}
function persons(){
 const meetings=actions(g).filter(a=>a.key.startsWith('meet')&&!a.reason).map(a=>a.key.slice(4))
 pop('府中人物',Object.entries(people).map(([id,[name,place,title,line]])=>`<div class="person">${face(id)}<div><b>${name}</b>　${title}<small>${rooms[place]} · ${id==='tan'?role(g):mood(g.friends[id])}</small><p>「${line}」</p>${meetings.includes(id)?btn('meet:'+id,'前往拜会 · 耗 1 点精力','chip'):''}</div></div>`).join('')+'<h3>已知往来</h3>'+[25,26,27,...g.known.old?[31]:[],...g.flags.shared?[39]:[]].map(i=>relations[i].join('　·　')).join('<br>'),'people')
}
function log(){pop('理家纪事',`<h3>手边证据</h3>${Object.keys(g.known).map(k=>btn('read:'+k,notes[k][0],'chip')).join('')||'尚未查账'}<h3>往事</h3>`+g.messages.map(m=>`<p>第${m.turn+1}期 · <b>${m.title}</b><br>${m.text}<small>${m.delta}</small></p>`).join(''))}
function contrast(){
 pop('双卷对读 · 原著与此局',`<p>左为小说内的线索，右为你写下的家史。期次经过压缩。引文行号按本项目程甲本简体文本，含人物陈述。玩家选择与账上执行属于模拟。处置相近仅指主要方向，仍可能有执行差异。</p>`+g.history.map(h=>{
 const a=source[h.ref]
 return `<h3>第${h.turn+1}期　${h.title}</h3><div class="compare"><section><b>原著 · 第${a.chapter}回 · 行${a.line}</b><blockquote>${a.quote}</blockquote>${(links[h.ref]||[]).map(id=>'<details><summary>同案 · 第'+source[id].chapter+'回 · 行'+source[id].line+'</summary>'+source[id].quote+'</details>').join('')}${h.book}</section><section><b>${h.like?'处置相近':'改写或推演'} · ${h.choice}</b><p>${h.result}</p></section></div>`
 }).join('')+'<h3>人物关系 · 原著所见</h3>'+Object.values(relations).map(r=>r.join('　·　')).join('<br>'),'compareSheet')
}
function end(){
 const [title,text,personal]=ending(g)
 app.innerHTML=`<main class="end">${art(title)}<article class="paper"><div class="sub">红楼未烬 · 终卷</div><h2>${title}</h2><p>${text}</p><p>${personal}</p>${stats()}<p>公中两匣 ${total(g)} 两　负债 ${owed(g)} 两　器物余 ${g.asset} 件</p>${btn('review','翻看末期账评','minor')}${btn('compare','双卷对读 · 原著与此局','primary wide')}${btn('history','阅纪事','minor')}${btn('reset','另启新局','minor')}${btn('home','回首页','minor')}</article></main>`
}
function soundFx(){
 if(!sound)return
 try{const ctx=window.ctx??=new AudioContext(),o=ctx.createOscillator(),v=ctx.createGain();o.type='sine';o.frequency.setValueAtTime(470,ctx.currentTime);o.frequency.exponentialRampToValueAtTime(165,ctx.currentTime+.09);v.gain.setValueAtTime(.025,ctx.currentTime);v.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.16);o.connect(v);v.connect(ctx.destination);o.start();o.stop(ctx.currentTime+.18)}catch{}
}
document.addEventListener('input',e=>{
 const el=e.target;if(el.tagName!=='INPUT')return
 el.nextElementSibling.value=el.value
 if(el.id==='amount'){g.draft=+el.value;save()}
 if(el.id==='budget'){finance(g,'budget',+el.value);document.querySelector('#regular').textContent=forecast(g).regular;document.querySelector('#outlook').textContent=outlook(g);document.querySelector('#budgetNet').textContent='预计结算净额 '+forecast(g).net+' 两。'+warning(forecast(g));save()}
})
modal.addEventListener('close',()=>{if(!busy()&&screen==='play'&&modal.querySelector('#budget'))render()})
document.addEventListener('click',e=>{
 if(busy()){skip();return}
 const el=e.target.closest('[data-a]');if(!el||el.disabled)return
 const [a,id]=el.dataset.a.split(':')
 if(a!=='sound')soundFx()
 switch(a){
 case 'x':modal.close();break
 case 'sound':sound=!sound;updateAudio();if(sound)playMusic();else music.pause();break
 case 'full':(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>{});break
 case 'home':modal.close();home();break
 case 'menu':menu();break
 case 'about':location.hash='about';break
 case 'back':location.hash='';break
 case 'guide':guide();break
 case 'new':g=start();change('open','第五十五回 · 探春理家');break
 case 'motion':toggle();menu();break
 case 'reset':pop('另启新局','<p>旧存档将被新的一局覆盖，确定重新开卷？</p>'+btn('x','保留此局','minor')+btn('new','重新开卷','primary'));break
 case 'continue':render();break
 case 'choose':result(choose(g,+id,Number(document.querySelector('#amount')?.value)),'talk');break
 case 'close':{const m=closeTurn(g);result(m,g.done?'final':'turn',g.done?'终卷 · 红楼未烬':E.calendar[g.turn]);break}
 case 'people':persons();break
 case 'extra':extra();break
 case 'todo':{const task=actions(g).find(item=>item.key===id&&!item.reason);if(task)visit(task.place,id);break}
 case 'actions':office();break
 case 'map':map();break
 case 'go':visit(id);break
 case 'seek':visit(notes[id][1],'look'+id);break
 case 'read':pop(notes[id][3],'<p>'+notes[id][4]+'</p>'+btn('x','合卷','primary'));break
 case 'meet':visit(people[id][1],'meet'+id);break
 case 'act':result(act(g,id));break
 case 'ledger':ledger('plan');break
 case 'folio':ledger(id);break
 case 'fin':{const m=finance(g,id);if(m){save();render();const y=modal.querySelector('.scroll').scrollTop;ledger();modal.querySelector('.scroll').scrollTop=y}break}
 case 'history':log();break
 case 'review':pop('末期账评',`<p>${outlook(g)}</p><p>每期常入扣去家用、例支与息钱，才见家计能否维持。家用若一味紧缩，节余便难长久。卖器、典当、借款与庄租另计。</p><p>尚欠短借 ${g.loan} 两，典债 ${g.pawn} 两，挂欠 ${g.arrears} 两。宫中难收 ${g.palace} 两，不作现银。扣除债务，现银、专匣和可催旧券合算，余缺 ${worth(g)} 两。未典器物可急售抵补约 ${bufferValue(g)} 两，尚未入账。</p><p>${g.flags.seized?'朝中风波已牵累内库。':'这回保住了内库。'}${g.flags.sister?'迎春婚事得以缓议。':g.flags.letter?'迎春仍可托陪房递话。':'迎春的婚事未能干预。'}</p>`);break
 case 'compare':contrast();break
 }
})
function menu(){pop('卷中小记',`<p>${saved?'进度已自动保存在本机浏览器。':'浏览器未允许本机存储，请勿刷新。'}</p>${controls()}${btn('motion',mode(),'row')}${btn('guide','玩法指引','row')}${btn('reset','另启新局','row')}${btn('home','回到首页','row')}`)}
let back='home'
function route(){
 skip();modal.close()
 if(location.hash==='#about')info()
 else if(back==='play'&&g)render()
 else home()
}
window.addEventListener('hashchange',route)
route()
