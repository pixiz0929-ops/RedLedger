// E 级模拟设定。引文与原著数字只来自 classic.json。每期为一段经营窗口。
import db from './classic.json' with {type:'json'}
export const {s:source,n:N,r:relations}=db
// 原文月例只取银项，赵姨娘已含贾环。每期取一个月的支出样本为模拟口径。
export const salaries=N.zhou+N.zhaoHuan+N.wangPay+N.liwanBase+N.liwanExtra
export const gardenLimit=Math.floor(N.gardenYear/12)
const gardenNet=gardenLimit-N.powderPay, supervisedGain=4
export const E={
 start:{cash:390,reserve:60,loan:120,pawn:0,due:100,asset:6,heart:56,order:43,safe:55,self:52,rank:1},
 activity:3, auditSaving:8, overduePenalty:6, income:188, otherFixed:108, get fixed(){return salaries+N.powderPay+this.otherFixed}, living:60, min:30,max:100, step:10,
 emergencyLots:2,sale:110,collateral:80, fee:0.04,interest:0.05,lot:50,limit:450, collecting:50,
 ranks:['退居听议','临时协理','分掌内务','总理内务'], tiers:[65,75], goodwill:0,
 reforms:{check:[24,10],buy:[32,13],rotate:[22,6]}, win:{safe:58,order:64,heart:48,self:40,wealth:240},
 // 消息、办事成本、选择结果与结局阈值均为可调的模拟参数
 officeFee:12,relief:24,buffer:20, rent:240, drought:95, seize:180,
 budgetLow:50,budgetHigh:80,recallOrder:26,recallHeart:23,raidOrder:58,
 reactions:[
  [2,g=>g.flags.shared&&g.friends.bao>=2,'宝钗代拟分例','宝钗请各处守门人一同画押。两家原要争地界的，也肯各让一步。',{heart:3,order:2}],
  [3,g=>g.friends.lin<=-2,'管事告假','林家的称病，底下人一时调派不齐。李纨只得另雇人来。',{pay:18,order:-3}],
  [4,g=>g.flags.stop&&g.friends.ping>1,'平儿的回护','平儿在凤姐面前替你说情，说你只查账目，未曾向外人提一个字。',{feng:1,safe:3}],
  [6,g=>g.flags.help&&g.friends.you>0&&g.due>0,'东府送来谢帖','尤氏差人来，问旧欠可都销了。若仍有欠账，拿原券到议事厅催收便是。',{heart:3}],
  [7,g=>g.flags.rotate,'更夫密报','轮班的婆子悄悄抄来一份夜班名册。今夜可省下亲查的工夫。',{order:2,clue:'dice'}],
  [8,g=>g.flags.spared&&g.friends.wang>0,'上房回话','太太听说角门几夜都静，叫人把查夜一事也交给你。',{wang:1,safe:4}]
 ],
 calendar:['季春 · 领事','暮春 · 园事','初夏 · 厨下','盛夏 · 治丧','秋日 · 交权','次春至孟秋 · 寿筵','八月 · 节前','中秋 · 风声','岁暮 · 婚书','后日 · 风雨']
}
export const rooms={hall:'议事厅',study:'秋爽斋',garden:'大观园',feng:'凤姐院',wang:'王夫人处'}
export const people={
 liwan:['李纨','hall','长嫂 · 共掌家务','一府上下都看着呢。守住成例，便少一层口舌。','order'],
 ping:['平儿','feng','凤姐心腹 · 经手银钱','有些账，须等问过人，再看纸上是怎么写的。','order'],
 feng:['王熙凤','feng','琏二奶奶 · 旧日掌家','眼前若过不去，哪还有往后？姑娘也给我留一步。','safe'],
 wang:['王夫人','wang','嫡母 · 总裁大事','你办得明白，遇着大事也得先回我一声。','safe'],
 bao:['薛宝钗','garden','姨表姐 · 受托照看','只给承办的人好处，旁人肯替他看着么？','heart'],
 zhao:['赵姨娘','study','生母 · 房中利益','我也知道规矩，难道就不能替我们想想？','self'],
 wu:['吴新登家的','hall','管事媳妇 · 掌旧账','姑娘要问哪一年的账？旧日的事，谁还一件件记得。','order'],
 lin:['林之孝家的','hall','内管事 · 调派差役','上头说一句容易，底下十来家子等着吃饭呢。','order'],
 liu:['柳家的','garden','厨役 · 管小厨房','一份例菜有一份的定量，谁都添一点儿，叫我从哪儿变出来？','heart'],
 lian:['贾琏','feng','二哥哥 · 外务周转','过了这一关，等地租一到，自然都赎得回来。','safe'],
 yuan:['鸳鸯','wang','贾母心腹 · 掌私物','老太太的物件，没她老人家一句话，我可不敢开匣子。','order'],
 you:['尤氏','garden','宁府主母 · 兼理两府','东府也有东府的难处，帮着料理已经是极大的情了。','heart'],
 mother:['贾母','wang','祖母 · 家族尊长','你们姊妹和和气气，比给我办几日的席都强。','heart'],
 zheng:['贾政','wang','父亲 · 家政与仕途','家里行事若失了分寸，外头便要落人口实。','safe'],
 tan:['贾探春','study','三姑娘 · 你','我但凡是个男人，可以出得去，我必早走了，立一番事业。','self']
}
export const notes={
 old:['旧例簿','hall','wu','两页赏银',`家里的两例各赏 ${N.inside} 两，外头的各 ${N.outside} 两。另有迁柩、买地加赏，不能混在一起。这是旧案，今日赏数还等你裁。`,'old'],
 school:['月例单','study','liwan','两处支领','环儿、兰儿各房另有月钱，学里还按人头再领。纸笔点心并未逐笔开单。','school'],
 powder:['采办票','feng','ping','重买头油','官中买回的货往往使不得，姑娘们又托人拿自己的月钱买。','powder'],
 garden:['园圃册','garden','bao','谁来守园','草木各有时令。先足家用，再让承办与看守的人都沾些余利。宝钗愿帮着说项，但须面谈分例或先立双签。','share'],
 food:['交割单','garden','liu','短少何来','粳米短了两担，常用米却预支过一月。账上的缺与偷盗不是一回事。','food'],
 gift:['门上礼单','hall','lin','炭米去向','一篓炭、一担米，送进林家。人情来往可疑，尚不能断言为此换差。','gift'],
 ning:['东府回帖','garden','you','两处催讨','银已交俞禄经手，不曾见两处商人的收条。不可另拿荣府的银子再垫一回。','ning'],
 wage:['月钱底簿','feng','ping','支而未发','平儿压低声音，说奶奶拿了月钱去放给人使，账上领讫，众人却还没到手。','wage'],
 rent:['庄租回单','feng','lian','九月方收','地租尚在路上，庄上又说旱涝不均。眼前不能当作现银。','rent'],
 pawn:['匣中当票','wang','yuan','谁的物件',`金项圈是凤姐自己的，须她亲允。小太监还说，上两回的 ${N.debt} 两尚未送来。旧款归属未明，不能指着它付节钱。`,'pawn'],
 dice:['值夜名册','garden','lin','谁作头家','半月前就有人为赌争斗。查夜班与领钱的名字，比翻遍丫头的箱子更有用。','dice'],
 case:['借票副本','study','zheng','朱印与私押','你请人抄了几张旧票，公私落款混杂，有的还带着重利。若有人查问，最好先把各房的印记分开。','case']
}
// 事件格式：原著参照、出场人、标题、对白、可查线索、选择、原著结果。选择可附证据、权限、金额限制。
const c=(label,result,e={},need='',amount=null)=>({label,result,e,need,amount})
const v=(min,max,start,step=10)=>({min,max,start,step})
function story(g){
 const f=g.flags,k=g.known
 const page=(ref,who,title,text,clue,choices,book)=>({ref,who,title,text,clue,choices,book})
 const p=g.turn*2+g.step
 switch(p){
 case 0:return page('funeral','wu','赵家丧赏','赵姨娘的兄弟赵国基昨日出了事，已回过老太太、太太，说知道了，叫回姑娘来。银子该赏多少，还请三姑娘示下。','old',[
 c('依大嫂子所议给赏','李纨拿袭人母丧的四十两作比。对牌刚递出去，满屋媳妇都看向你。你点了头，赵家得了脸面，旧例却再难说清。',{pay:N.proposal,heart:6,order:-6,zhao:2,liwan:1}),
 c('照家里旧账给赏','你照旧账给了二十四两。赵姨娘嫌少，管事的倒不敢再拿两样话搪塞你。',{pay:N.inside,order:7,zhao:-1,wu:1},'old'),
 c('亲自裁定赏银','平儿事后来传凤姐的话，照常例只得二十两。你把裁定与旧账一并留下。',{custom:'award'},'',v(10,60,30,1))],
 '李纨拟四十两，探春查账后裁二十两。小说没有写领讫。')
 case 1:return page('waive','liwan','家学里的公费',`环儿和兰儿来支这一年的公费，点心纸笔，每人${N.school}两。你才理事便动家学，怕姨娘又说你薄待了兄弟。`,'school',[
 c('仍给两人全年公费','孩子们照旧支领。李纨谢过你，账房却再没问过哪笔该从月钱里出。',{pay:N.two,heart:4,liwan:1}),
 c('查明重领，停这项年支','两份请领一并划去。账上没有凭空多出银子，各房还要来争。落印前若能说动李纨，或拜会赵姨娘，或有转圜。',{order:8,heart:-4,flag:'waive',zhao:-1},'school'),
 c('改用凭票公领纸笔','你留下一半做实物采办，大嫂子愿替你按季点验。',{pay:N.school,order:4,liwan:1,heart:1})],
 '探春从当日蠲免这项支领，不能据此确认当年已省十六两。')
 case 2:return page('powder','ping','脂粉钱，两头开','头油脂粉每月照例送进来，可姑娘们偏又自己买。若把这宗事停了，买办的头一个不依。','powder',[
 c('让各房自买，裁去重项','你撤了这一宗采办，账房答应从本期起少领。旧买办背地里记了一笔。',{save:N.powderPay,order:6,heart:-4,flag:'cut'},'powder'),
 c('换买办，按样验收','花了些试样费，平儿挑出两家铺子轮流送货。',{pay:12,save:Math.floor(N.powderPay/2),ping:1,order:3}),
 c('照旧采买，免伤和气','众人说姑娘宽厚，账本上的两处花用都还在。',{heart:6,order:-3})],
 '探春指出官办质次与私人重买，主张蠲减。')
 case 3:return page('garden','bao','园子也能养人','花木竹笋，任人作践可惜了。只拣几家承办，余下的人难道白守一年的园子？','garden',[
 c('分片包供，余利分润','定例先留，余利分给婆子与守园人。宝钗提醒，三期末前得办双签或轮巡，否则少不得短交。',{pay:30,save:gardenNet-supervisedGain,flag:'shared',order:5,heart:6,bao:2},'garden'),
 c('只向承办人收定额','肯应承的寥寥几家。省下的钱可观，落空的人却不肯白看园门。三期末前若不轮巡，节余未必守得住。',{save:gardenNet,flag:'hard',heart:-9,bao:-1}),
 c('只修园圃，不改旧例','你请人补了花木，领用仍从公中支钱。',{pay:18,heart:5,flag:'idle'})],
 '探春主张专人管业，宝钗提议包供并给未承办者分润。')
 case 4:return page('food','liu',f.shared?'园圃有账，厨房无账':'小厨房的亏空',`秦显家的接差，才半日便报粳米少了${N.missing}担。姑娘只问一句，这缺数也该我一个人赔么？`,'food',[
 c('先对交割，再留柳家','预支与实缺分开，柳家的复管，厨房从此双人点数。',{order:9,liu:2,save:6,flag:'cook'},'food'),
 c('换秦显家的掌勺','你准了换人。旧人不肯移交底册，厨房连着几日要添钱。',{pay:24,order:-5,lin:1,liu:-2,flag:'newCook'}),
 c('从公中补足，暂不问人','你稳住了饭菜供应，米从何处少的仍无人能答。',{pay:20,heart:4,order:-3})],
 '秦显家的接收时称短缺，柳家的恢复差使。')
 case 5:return page('gift','lin',f.newCook?'新管事的见面礼':'后门送来一篓炭','说是寻常走动，怎么偏赶在厨房换人的时候？送去的礼原有好几处，姑娘打算追到谁头上？','gift',[
 c('登记退礼，不先定罪','礼物逐件退回，交接须留签名。林家的嘴上应着，脸上却没了笑意。',{order:9,safe:4,lin:-1,flag:'receipt'},'gift'),
 c('当众革差，杀一儆百','新旧两边互攀，人心散了。有人带着不平往上房走。',{order:3,heart:-10,safe:-5,lin:-2}),
 c('让管事自行了结','林家的记下了情。下次再有送礼，没人肯作证。',{lin:2,heart:3,order:-6})],
 '原文写送礼与换差，未明言两者有因果。')
 case 6:return page('ning','you','东府的白幡',`敬老爷的丧事还没办完，两处商人催着${N.ning}两。东府的库一时动不得，能不能借几个人使？`,'ning',[
 c('借人核票，两府分账','尤氏见你只借人手，倒放了心。俞禄的经手银等收条再销。',{order:7,you:2,safe:3},'ning'),
 c('奉准借给东府一百两','太太点头，东府写下借据。款出荣府，留作应收。',{lend:100,heart:8,you:2,flag:'help'},'wang'),
 c('婉辞，不接东府的账','你守住了界限，尤氏一个人周旋，难免心寒。',{heart:-5,you:-1,order:2})],
 '宁府报欠六百一十两，银后交俞禄，商户收讫未明。')
 case 7:return page('wage','ping','未到手的月钱','支领簿上的押字齐了，底下人却说钱没见着。姑娘若真要问，还请别当着我们奶奶的面。','wage',[
 c('封存底簿，私下追补','支而未发的根脚留在手里。凤姐肯抽回银子，却恼你越过她查账。若未有人调解，她复出时怕要追究。',{order:10,safe:7,feng:-2,ping:1,flag:'stop'},'wage'),
 c('转入月钱专匣四十两，暂缓追查','你把现银挪入月钱专匣，结算先用匣中款。旧账等人来补。',{transfer:40,heart:6,flag:'cover',feng:1}),
 c('不揭短，等经手人自补','风声压下去，谁也不敢保证下回哪一天领钱。',{feng:2,safe:-7,order:-6,flag:'hide'})],
 '第39回平儿向袭人私述放贷。此处改为旧事重现，不是探春原已知情。')
 case 8:return page('return','feng','凤姐重理旧事',f.stop?'平儿的簿子你都见过了。既然怕我使坏，你倒说说这家该怎么管？':'我不过病了一场，回来竟有好些旧规矩认不得了。你要管哪一份，咱们先说清楚。','',[
 c('请太太明定分权','你持手谕理内账，凤姐仍管迎送。有人撑腰，也有人等着你失手。',{rank:2,order:6,self:5,feng:-1},'wang'),
 c('与凤姐共署账簿','凤姐应了，两人的印少一个都支不出大钱。',{rank:2,heart:7,feng:2,safe:2},'ally'),
 c('交还差事，只留议事之权','你不争名分，遇事须请李纨代行。能否复掌，且看太太的意思。',{rank:0,self:7,heart:5,order:-4,feng:1})],
 '凤姐此前渐复，此时明写已出来理事，未见撤去探春权限的命令。')
 case 9:return page('risk','feng',f.stop?'账簿里的旧人情':'谁来认这笔耗损','祖宗手里的规矩，一样不能少。如今进的产业不及先时多，不肯得罪人，哪里省得下钱？','case',[
 c('清查浮借，封住私押','几张旧券另封。得罪了外头的经手人，倒留住可自证的底册。',{order:7,safe:12,heart:-6,flag:'clean'},'case'),
 c('裁去闲差，留安置银','你把两份闲差并了，开销轻了，旧人却要另谋生路。',{pay:32,save:14,heart:-7,order:4}),
 c('先保旧人，留待秋租','一时宾主尽欢。贾琏说下半年事多，还得往外借。',{heart:6,order:-5,safe:-4})],
 '凤姐向平儿细数进少出多与省俭的两难。')
 case 10:return page('birthday','mother','八旬寿筵','两府要从七月二十八摆到八月初五。我的生日倒小，别教远来的亲友冷了心。你说内院拨多少银子？','rent',[
 c('按所定银数办寿筵','你将宴单送上。桌数、戏班和给下人的赏钱，都从这笔里排遣。',{custom:'feast'},'',v(60,260,140,20)),
 c('请老太太首肯，分房共办','各房各备一日，公中只领八十。你替老人家省了钱，也分散了人情。',{pay:80,heart:4,order:4,mother:1},'mother')],
 '两府同庆八旬。模拟数额仅为荣府内院承担的份额。')
 case 11:return page('rent','lian','九月才有租',`${g.arrears?'寿事办完，还有欠项未清。':g.cash<100?'寿事一过，手里只剩'+g.cash+'两，节下拿什么支应？':'眼下还有'+g.cash+'两，可中秋在前，庄租在后，得留些周转。'}庄头要咱们把来年的租一并取了，你说可使得？`,'rent',[
 c('验庄减征，另修水渠','你把旱涝田分列，情愿先出钱修渠。九月再见分晓。',{pay:30,flag:'water',heart:6,safe:5},'rent'),
 c('预收来租一百两','银子先到了。账房在下一季的租单上划去相同数目，庄户也被催得紧。',{advance:100,heart:-6,safe:-4}),
 c('依旧催收，不预支','你只等庄头九月交租，不知今年米色如何。',{order:2})],
 '贾琏自述房地租九月方得。后文亦写旱涝与预支。')
 case 12:return page('eunuch','feng','宫里又来人了',`夏爷爷新看中了一所房，差人来借一二百两。借，还是不借？这可比应付一家子人还难。`,'pawn',[
 c('请凤姐以私物典借','凤姐本人同意。她的项圈由她赎，所得一半借出，一半支中秋。公中只接节务，不经手银子。',{flag:'private',feng:-2,heart:4,safe:-3},'pledge'),
 c('按所定银数借出，立券为凭','小太监收了银。名义上是借款，宫里的账却不是寻常人能催的。',{custom:'palace'},'wang',v(N.requestMin,N.requestMax,N.requestMin,20)),
 c('婉辞，以薄礼送客','人走时冷着脸，凤姐说外头的门路又窄了一分。',{pay:20,safe:-9,order:6,feng:-1})],
 '凤姐命押自有项圈四百两，一半借出，一半交办中秋。')
 case 13:return page('split','lian','中秋银从何出',f.private?`凤姐那${N.pawn}两已分两路，节下${N.half}两有人办了。账房却还留着一张领帖。`:'太太催着办节。老太太屋里那一箱家伙，只消鸳鸯肯点头，便能周转过去。','pawn',f.private?[
 c('销去重复领帖','私人与公中分清了，节下同一宗钱没有再支。',{order:10,safe:5}),
 c('另办下人节礼','正席不重支，给下人另办节礼，园中人人道好。',{pay:48,heart:10})]:[
 c('裁去排场，从公中办','省得了台面，省不了一府人的口粮。',{pay:100,heart:-3,order:3}),
 c('请老太太准以私礼代席','老太太肯亲自赏下节物，公中只办饭食。鸳鸯收好了匣钥匙。',{pay:48,mother:-1,order:6},'mother'),
 c('动用足额节费','各房体面保全。贾琏又去向账房问还剩多少。',{pay:N.half,heart:9,safe:4})],
 '交办同一笔典款的余半，不能再加算四百。')
 case 14:return page('dice','lin',f.hard?'看园人也开起局来':'夜牌下的赌局','头家把值夜当了幌子。老太太一问，怕有人连姑娘先前知道多少也要拿来说事。','dice',[
 c('持名册密报首犯','老太太命人核赌具与押注，未牵连其他房。',{safe:9,order:8,flag:'target',lin:-1},'dice'),
 c('一律罚月钱','一夜之间园里静了，背地里的怨声却比先前大。',{order:5,heart:-12,safe:-3}),
 c('只告诫各房管事','你想留些余地，风声却先走漏了。',{heart:3,safe:-10,order:-6})],
 '探春报告夜赌，贾母下令查禁并惩处。')
 case 15:{const alt=f.target&&g.order>=E.raidOrder
 return page('raid','wang',alt?'一纸名册，免搜园？':'绣囊掀起的风波',alt?'已有值夜实据，倒未必要翻遍姑娘们的箱笼。你若敢担保，今夜就依你的办法。':'园里拾到不该有的东西。明查是丢脸，暗访又怕漏了人。今夜凤丫头带人去，你怎么说？','dice',[
 c('以签押代抄检','角门照常落锁。没有人翻开姑娘们的箱笼，次日由各房自报。',{flag:'spared',heart:10,safe:8,self:10},'watch'),
 c('保住本房，拒搜丫鬟','你亲自开箱，挡在丫鬟前头。别处的灯却一直亮到夜深。',{heart:6,self:9,safe:-4,wang:-1,flag:'resist'}),
 c('依命逐房搜检','箱笼翻了一夜。凤姐病又发，司棋的东西只好搁着。',{order:6,heart:-13,self:-9,flag:'searched'}),
 c('请宝钗协同，先访后查','只核可疑处，不公开姓名。太太肯暂缓，姑娘们也松了口气。',{order:6,heart:4,flag:'narrow'},'bao')],
 '原著抄检发生，探春抗辩。替代处理属于玩家改写。')}
 case 16:return page('sun','mother','迎春的婚书','大老爷相中了孙家，姑娘出门是终身的事。你二姐姐自己又是个不肯说话的，可听见外头什么？','case',[
 c('查往来借票，请长辈缓议','你把孙家与大房的往来交给老太太，劝她再问迎春一句。婚期暂缓。',{pay:22,self:9,heart:5,safe:-2,flag:'sister'},'case'),
 c('另备随嫁用银，留联络人','你托陪房有难先来报信。这一程你能送她，往后只能等回音。',{pay:50,self:4,heart:6,flag:'letter'}),
 c('听凭大房作主','你没有越房插手。送嫁那日，迎春在门前站了很久。',{safe:4,self:-9})],
 '贾赦择孙绍祖。迎春婚后诉苦，抵债说为人物指控。')
 case 17:return page('marry','wang','海疆来的亲事','你父亲任上来信，镇海人家重提旧议。老太太虽舍不得，也许了你父亲作主。若真要走，这屋里的账交给谁？','',[
 c('请命暂留，清完积账','太太允你留下整顿，亲家的脸色却不好看。',{flag:'stay',self:12,order:6,safe:-7},'authority'),
 c('托李纨接手，依命远嫁','你把钥匙交给大嫂子。入海疆后音信渐稀，往后只能凭行前付托。',{flag:'trust',heart:8,order:5,self:4},'liwan'),
 c('依命出阁，交还对牌','你踏上远路。府里再有消息，已经隔了许多日子。',{flag:'away',safe:8,heart:-5,self:-6})],
 '父亲作主，探春离京，后文有阻信与实际返京的叙述。')
 case 18:return page('case','zheng',f.clean?'旧券复核':'朝中索查借券',f.stay?'外头有人拿重利借票参了我们一本。各房的旧账拿得出来么？':'海疆阻信。回想动身前，父亲曾问若朝中查验借票，该如何应对。你留给父亲的意见是……',f.stay?'case':'',[
 c('据已存的底册分房自陈','逐张验印，各房各负其责。该认的过失也如实呈明。',{safe:15,order:6,flag:'proof'},'proof'),
 c('劝父亲交出有疑契券','家里先认了错，付出一笔整顿银。能否免祸，仍待上意。',{pay:90,safe:9,order:3,flag:'submit'}),
 c('请亲族奔走求情','旧交肯走一程。借票还在，口说却未见得有人信。',{pay:50,heart:5,safe:-15,order:-5})],
 '原著锦衣府查抄，在东跨所搜出房地契与借票。这里允许提前应对。')
 case 19:{const ok=avoids(g)
 return page(ok?'end':'loss',f.stay?'feng':'liwan',!f.stay?'行前留书':ok?'风声渐息':'封条下的家计',!f.stay?'你记起与大嫂子临别时，曾为大难之后写下几句持家之道。留在信尾的，是哪一句？':ok?'复核的文书下来了，荣府免去这一番查封。人还在，往后这家要怎么过？':'查抄的人进了门，几处家产已封。荣府内库也受了波及。剩下的人都等一句话。','',[
 c('守住各房生计，分别理账','各房领回自家的簿册。你记下最后一笔，再没有替谁遮掩。',{order:8,heart:2,safe:3}),
 c('出银安顿被裁的人','门外候着的人领了安家银，有人回头向你郑重地行了一礼。',{pay:80,heart:15,self:9}),
 c('独揽内务，急裁冗费','你压下各房异议，临时裁掉排场，纸上的数目终于好看些了。',{save:30,heart:-14,self:-6,order:4},'authority')],
 '原著先分房查办，后有赦还消息。贾政归家重申各房自理。')}
 }
}
export function avoids(g){return g.safe>=E.win.safe && g.order>=E.win.order && !!(g.flags.proof||g.flags.submit)}


// 相近仅指处置方向，游戏中执行和金额均不据此视作收讫。
export const comparison=['2','1','0','0','0','','','2','','','','','0','','0','','2','12','','0']
export const links={funeral:['proposal','old','reply'],waive:['school'],garden:['share','gardenYear'],rent:['crop'],eunuch:['request','oldloan','pawn'],case:['audit']}
export const reaction={
 wu:'先前那几页旧账，姑娘既都翻过，我也不敢瞒了。',liwan:'既托我照管，自会替你看好这些簿子。',wang:'你有凭据，我回老太太时也多一句话。',ping:'姑娘先替我们奶奶留些面子，我便替你从中说合。',feng:'旁人拿账问我也罢了，连你也信不过我？',bao:'园子里刚送来一筐笋。肯让人分些甜头，自然都肯看顾。',zhao:'你一个人守例，叫你娘在屋里怎么抬得起头来？',lin:'退礼容易，往后叫谁肯再出面呢？',liu:'交接清楚了，我守着这口锅也就放心了。',you:'肯替我分说两句，便省了东府许多口舌。',mother:'我的寿日有你照看，大家何苦再去借钱。',lian:'庄上先交了一回，下回该少送了。',yuan:'这匣子哪怕短了一件，将来叫谁去赎？',zheng:'印押查过，外头问起，也有个交代。'
}

// E 级推演。顺序只作用于显示。slot 是原始选项序号，和查证、亲疏、显示位置无关。
const orders=['021','201','120','102','201','120','201','120','210','120','10','021','201','120','201','2130','120','201','120','102']
export function event(g){
 const ev=story(g)
 if(!ev)return
 const n=g.turn*2+g.step
 const order=n===13&&g.flags.private?'10':orders[n]
 ev.choices=Array.from(order,Number).map(slot=>({...ev.choices[slot],slot}))
 return ev
}
export const policy={
 periods:3, required:2, // 末三期至少两期靠常入养得起一府
 supervision:{save:supervisedGain,heart:4},leak:{save:-16,order:-6,heart:-4},
 tuition:{heart:-6,liwan:-1,pay:8}, feud:{safe:-5,wang:-1},
 patrol:{save:-4,heart:2}, neglect:{save:-14,order:-6}
}
