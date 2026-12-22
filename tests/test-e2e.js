// 端對端測試：選擇旅遊地點 → 帶入航班與飯店 → 自動生成行程與交通 → 輸出範例報告
// 用法：node test-e2e.js travel-journal.html   （會產生 sample-report.md）
const fs=require('fs'),vm=require('vm');
const src=fs.readFileSync(process.argv[2]||'app.js','utf8').replace(/^[\s\S]*?<script>([\s\S]*)<\/script>[\s\S]*$/,'$1');
const el=()=>new Proxy(function(){},{get:(t,k)=>['scrollLeft','offsetLeft','offsetWidth','clientWidth'].includes(k)?0:k=='style'?{setProperty(){}}:k=='elements'?{}:el(),set:()=>true,apply:()=>el()});
const ctx=vm.createContext({document:{documentElement:{style:{setProperty(){}}},querySelector:el,querySelectorAll:()=>[],activeElement:{}},localStorage:{getItem:()=>null,setItem(){}},setInterval(){},setTimeout(){},fetch:()=>Promise.reject(),console,Intl,Date,Math,JSON,Object,Array,String,Number,FormData:function(){}});
vm.runInContext(src,ctx);const run=c=>vm.runInContext(c,ctx);
let shown;ctx.open=(t,b,done)=>{shown={t,b,done}};
let fail=0;const ok=(c,m)=>{if(!c){fail++;console.log('  ✗ '+m)}};
// 範例資料：機場代碼、時區、飛行時數、飯店（皆為虛構的範例飯店，地點為該城市的知名區域）
const J='Asia/Tokyo',F={
 '東京':['HND',J,3.5,'新宿','JR 新宿站'],'大阪':['KIX',J,3,'難波','難波站'],'福岡':['FUK',J,2.8,'博多站前','JR 博多站'],'京都':['KIX',J,3,'京都站前','JR 京都站'],'札幌':['CTS',J,4,'札幌站前','JR 札幌站'],'沖繩':['OKA',J,2.2,'那霸國際通','牧志站'],'名古屋':['NGO',J,3.3,'名古屋站前','名古屋站'],
 '首爾':['ICN','Asia/Seoul',2.5,'明洞','明洞站'],'釜山':['PUS','Asia/Seoul',2.3,'西面','西面站'],'曼谷':['BKK','Asia/Bangkok',3.8,'是隆','Sala Daeng 站'],'香港':['HKG','Asia/Hong_Kong',1.8,'尖沙咀','尖沙咀站'],'新加坡':['SIN','Asia/Singapore',4.6,'烏節路','烏節站'],
 '米蘭':['MXP','Europe/Paris',13.5,'米蘭中央車站','Milano Centrale'],'巴黎':['CDG','Europe/Paris',14,'巴黎北站','Gare du Nord'],'羅馬':['FCO','Europe/Paris',14,'羅馬特米尼站','Roma Termini'],'倫敦':['LHR','Europe/London',14.5,'國王十字','King\'s Cross'],
 '雪梨':['SYD','Australia/Sydney',9,'雪梨 CBD','Town Hall 站'],'墨爾本':['MEL','Australia/Sydney',9.5,'墨爾本 CBD','Southern Cross 站'],'布里斯本':['BNE','Australia/Brisbane',8.5,'布里斯本 CBD','Central 站'],'黃金海岸':['OOL','Australia/Brisbane',9,'衝浪者天堂','Surfers Paradise 站'],'伯斯':['PER','Australia/Perth',8.5,'珀斯 CBD','Perth 站'],'凱恩斯':['CNS','Australia/Brisbane',8.5,'凱恩斯市區','Cairns Central']};
const loc=(ms,tz)=>{const p={};new Intl.DateTimeFormat('en-GB',{timeZone:tz,hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}).formatToParts(ms).forEach(x=>p[x.type]=x.value);return[`${p.year}-${p.month}-${p.day}`,`${p.hour}:${p.minute}`]};
const ms=(d,t,tz)=>run(`utc(${JSON.stringify(d)},${JSON.stringify(t)},${JSON.stringify(tz)})`);
let md='# 自動生成旅遊計畫｜範例報告\n\n以下航班與飯店皆為**虛構的範例**，行程由程式內建清單生成，請出發前自行查證。\n';
for(const [city,[code,tz,hrs,area,station]] of Object.entries(F)){
 console.log(city);const before=fail,days=4;
 run(`S=sample();S.days={};S.sample=false;S.city=${JSON.stringify(city)};S.toTz=${JSON.stringify(tz)};S.fromTz='Asia/Taipei'`);
 // 航班：台北 08:10 起飛；回程當地 12:20 起飛
 run(`S.end=ymd(new Date(Date.parse(S.start)+${(days-1)*864e5}))`);
 const start=run('S.start'),end=run('S.end'),H=hrs*36e5;
 const [ad,at]=loc(ms(start,'08:10','Asia/Taipei')+H,tz),[rad,rat]=loc(ms(end,'12:20',tz)+H,'Asia/Taipei');
 run(`Object.assign(S.out,{airline:'範例航空',no:'XX100',from:'TPE',ft:'T1',to:${JSON.stringify(code)},tt:'T1',dd:${JSON.stringify(start)},dt:'08:10',ad:${JSON.stringify(ad)},at:${JSON.stringify(at)}});Object.assign(S.ret,{airline:'範例航空',no:'XX101',from:${JSON.stringify(code)},ft:'T1',to:'TPE',tt:'T1',dd:${JSON.stringify(end)},dt:'12:20',ad:${JSON.stringify(rad)},at:${JSON.stringify(rat)}});
  S.hotels=[{id:'h1',name:${JSON.stringify('範例飯店 '+area)},addr:${JSON.stringify(city+' '+area)},station:${JSON.stringify(station)}}]`);
 // 選擇地點 → 自動生成（含交通）
 shown=null;run('autoPlan()');ok(shown&&!shown.b.includes('內建資料只有'),'沒有進入生成流程');shown.done({over:'on',legs:'on'});
 // 驗證航班
 const o=run('S.out'),r=run('S.ret'),dur=(ms(o.ad,o.at,tz)-ms(o.dd,o.dt,'Asia/Taipei'))/36e5,dur2=(ms(r.ad,r.at,'Asia/Taipei')-ms(r.dd,r.dt,tz))/36e5;
 ok(Math.abs(dur-hrs)<.02&&Math.abs(dur2-hrs)<.02,`飛行時數不符：${dur}／${dur2}`);
 ok(run('status()')[0].length>0,'總覽狀態無法計算');
 md+=`\n## ${city}\n\n- 去程：${o.airline} ${o.no}　${o.from} ${o.dd} ${o.dt} → ${o.to} ${o.ad} ${o.at}（飛行 ${hrs} 小時）\n- 回程：${r.airline} ${r.no}　${r.from} ${r.dd} ${r.dt} → ${r.to} ${r.ad} ${r.at}\n`;
 const hotel=run('S.hotels[0]');md+=`- 飯店：${hotel.name}｜${hotel.addr}｜${hotel.station}\n`;
 for(let n=1;n<=days;n++){
  const d=JSON.parse(run(`JSON.stringify(S.days[${n}]||null)`));ok(d,`第${n}天沒有資料`);if(!d)continue;
  const list=d.plans.sun.slice().sort((a,b)=>a.time.localeCompare(b.time));
  md+=`\n**第 ${n} 天**（住宿：${d.hotel?hotel.name:'—'}）\n`;
  if(n<days)ok(d.hotel=='h1',`第${n}天沒有帶入飯店`);
  if(n>=2&&n<days)ok(list.length>=2,`第${n}天行程太少`);
  list.forEach((x,i)=>{
   if(i){const g=d.legs[list[i-1].id+'>'+x.id];ok(g&&(g.walk||g.by),`第${n}天缺少交通：${x.name}`);ok(!g||!/自駕|租車|開車/.test(String(g.by||'').replace(/免自駕/g,'')),'交通含自駕');
    md+=`  - ↳ ${g?run(`legText(${JSON.stringify(g)})`):'（缺少）'}\n`}
   md+=`- ${x.time} ${x.name}\n`});
  if(n==1)ok(list.some(x=>x.name.includes('抵達機場')),'第1天缺少抵達機場行程');if(n==days)ok(list.some(x=>x.name.includes('前往機場')),'最後一天缺少前往機場行程')}
 console.log(fail==before?'  通過':'  失敗')}

// 未新增任何飯店時：自動帶入建議住宿區域；且不會殘留福岡範例飯店
console.log('\n【未新增飯店】');
for(const city of Object.keys(F)){
 run(`S=sample();seed();S.sample=false;S.city=${JSON.stringify(city)};S.toTz=${JSON.stringify(F[city][1])}`);
 run(`S.end=ymd(new Date(Date.parse(S.start)+${3*864e5}))`);
 shown=null;run('autoPlan()');shown.done({over:'on',legs:'on'});
 const hs=JSON.parse(run('JSON.stringify(S.hotels)')),d=JSON.parse(run('JSON.stringify(S.days[2])'));
 ok(hs.length==1&&hs[0].addr.includes(city)&&hs[0].station,`${city} 沒有帶入建議住宿`);
 ok(!hs.some(x=>x.name.includes('博多'))||city=='福岡',`${city} 殘留福岡範例飯店`);
 ok(d.hotel==(hs[0]&&hs[0].id),`${city} 第2天沒有住宿`)}
console.log(fail?'  失敗':'  通過');
fs.writeFileSync('sample-report.md',md);console.log(fail?`\n共 ${fail} 項失敗`:'\n全部通過，已輸出 sample-report.md');process.exit(fail?1:0)
