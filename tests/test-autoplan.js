// 用法：node test-autoplan.js travel-journal.html
const fs=require('fs'),vm=require('vm');
const file=process.argv[2]||'app.js';
const src=fs.readFileSync(file,'utf8').replace(/^[\s\S]*?<script>([\s\S]*)<\/script>[\s\S]*$/,'$1');
const el=()=>new Proxy(function(){},{get:(t,k)=>['scrollLeft','offsetLeft','offsetWidth','clientWidth'].includes(k)?0:k=='style'?{setProperty(){}}:k=='elements'?{}:el(),set:()=>true,apply:()=>el()});
const ctx=vm.createContext({document:{documentElement:{style:{setProperty(){}}},querySelector:el,querySelectorAll:()=>[],activeElement:{}},
 localStorage:{getItem:()=>null,setItem(){}},setInterval(){},setTimeout(){},fetch:()=>Promise.reject(),console,Intl,Date,Math,JSON,Object,Array,String,Number,FormData:function(){}});
vm.runInContext(src,ctx);
const run=c=>vm.runInContext(c,ctx);
let shown=null;ctx.open=(title,body,done)=>{shown={title,body,done}};
let fail=0;const ok=(c,m)=>{if(!c){fail++;console.log('  ✗ '+m)}};
const mins=t=>+t.slice(0,2)*60+ +t.slice(3);

function setup(city,days){run(`S=sample();S.days={};S.city=${JSON.stringify(city)};S.sample=false;S.end=ymd(new Date(Date.parse(S.start)+${(days-1)*864e5}));S.out.ad=S.out.dd=S.start;S.out.at='11:20';S.ret.dd=S.ret.ad=S.end;S.ret.dt='12:20'`)}
const gen=(over,legs=true)=>{shown=null;run('autoPlan()');if(shown.title.includes('自動生成')&&shown.done&&!shown.body.includes('內建資料只有'))shown.done({...(over?{over:'on'}:{}),...(legs?{legs:'on'}:{})});return shown};
const dayPlans=n=>JSON.parse(run(`JSON.stringify(S.days[${n}]?S.days[${n}].plans:null)`));

const cities=JSON.parse(run('JSON.stringify(Object.keys(CITY))'));
console.log('【支援城市】');
for(const c of cities){console.log(c);setup(c,6);const r=gen(true);
 ok(!r.body.includes('內建資料只有'),'不應顯示不支援');
 const seen=new Set();
 for(let n=1;n<=6;n++){const p=dayPlans(n);ok(p,`第${n}天沒有資料`);if(!p)continue;
  const s=p.sun,last=n==6;
  if(n>=2&&n<=5){ok(s.length>=2,`第${n}天行程少於 2 筆`)}
  for(const x of s){ok(x.name&&/^\d\d:\d\d$/.test(x.time),`第${n}天項目格式錯誤`);ok(x.type>=0&&x.type<=3,'類型錯誤');ok(x.id,'缺少 id');
   if(x.type!=1){ok(!seen.has(x.name),`景點重複：${x.name}`);seen.add(x.name)}}
  const legs=JSON.parse(run(`JSON.stringify(S.days[${n}].legs)`));
  for(const l of [s]){const ids=l.map(x=>x.id);for(let i=1;i<l.length;i++){const g=legs[ids[i-1]+'>'+ids[i]];ok(g,`第${n}天缺少交通：${l[i].name}`);if(g)ok(g.walk||(g.by&&!/自駕|租車|開車/.test(g.by.replace(/免自駕/g,''))),`第${n}天交通含自駕或空白：${JSON.stringify(g)}`)}}
  if(n==1)s.filter(x=>!x.name.includes('抵達機場')).forEach(x=>ok(mins(x.time)>=11*60+20+120,`第1天早於抵達後 2 小時：${x.time}`));
  if(last)s.filter(x=>!x.name.includes('前往機場')).forEach(x=>ok(mins(x.time)<12*60+20-180,`最後一天太接近回程：${x.time}`))}
 console.log(fail?'  失敗':'  通過')}

console.log('\n【不支援的城市（預期顯示提示、不產生行程）】');
for(const c of['柏林','台北','紐約','']){setup(c,4);const r=gen(true);const n=run('Object.keys(S.days).length');
 ok(r.body.includes('內建資料只有'),`${c||'（空白）'} 沒有顯示提示`);ok(n==0,`${c||'（空白）'} 卻產生了行程`);console.log(`${c||'（空白）'}：${r.body.includes('內建資料只有')?'顯示提示':'未顯示提示'}`)}

setup('福岡',3);gen(true,false);ok(Object.keys(JSON.parse(run('JSON.stringify(S.days[2].legs)'))).length==0,'未勾選交通卻生成了交通');
setup('東京',4);gen(true,false);const miss=run('fillLegs(1)');ok(miss>0,'應偵測到缺少的交通');run('fillLegs()');ok(run('fillLegs(1)')==0,'補上後仍有缺漏');
run("S.days[2].legs[Object.keys(S.days[2].legs)[0]]={by:'自訂'}");
console.log('\n【不覆蓋既有行程】');
setup('東京',4);run("S.days[2]={w:{},hotel:'',plans:{sun:[{id:'x',time:'09:00',type:0,name:'自訂行程'}],rain:[]},legs:{},exp:[]}");gen(false);
ok(dayPlans(2).sun.length==1&&dayPlans(2).sun[0].name=='自訂行程','既有行程被覆蓋');ok(dayPlans(3).sun.length>0,'空白日沒有被填入');
console.log('\n【超過 5 天：每天都有行程】');
for(const c of['福岡','雪梨','米蘭']){setup(c,10);gen(true);for(let n=2;n<=9;n++)ok(dayPlans(n).sun.length>=2,`${c} 第${n}天沒有行程`)}
console.log(fail?`\n共 ${fail} 項失敗`:'\n行程測試全部通過');

// 景點推薦清單
let bad2=0;console.log('\n【景點推薦清單】');
for(const c of JSON.parse(run('JSON.stringify(Object.keys(CITY))'))){setup(c,3);shown=null;run('recs()');const n=(shown.body.match(/data-rec=/g)||[]).length;
 if(n<12||!shown.body.includes('精選必訪')||!shown.body.includes('美食')){bad2++;console.log(`  ✗ ${c} 推薦清單內容不足（${n} 項）`)}}
setup('東京',3);run('day=1;recs()');const b4=run('D(1).plans.sun.length');run('addRec(0)');
if(run('D(1).plans.sun.length')!=b4+1){bad2++;console.log('  ✗ 加入推薦景點失敗')}
if(run('document&&1')&&/mode|晴天行程|雨天備案/.test(require('fs').readFileSync(file,'utf8').match(/function dayView[\s\S]*?function dayAct/)[0])){bad2++;console.log('  ✗ 每日行程仍有晴雨切換')}
console.log(bad2?'  失敗':'  通過');process.exit(fail+bad2?1:0);
