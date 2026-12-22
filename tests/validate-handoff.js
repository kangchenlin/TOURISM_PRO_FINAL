// 驗證規劃師交付包（可匯入網頁的 JSON）。用法：node tests/validate-handoff.js 檔案.json app.js
const fs=require('fs'),vm=require('vm');
const [,, jf, appf='app.js']=process.argv;if(!jf){console.log('用法：node tests/validate-handoff.js 檔案.json app.js');process.exit(2)}
let o;try{o=JSON.parse(fs.readFileSync(jf,'utf8'))}catch(e){console.log('✗ 不是有效的 JSON：'+e.message);process.exit(1)}
const errs=[],warn=[],bad=m=>errs.push(m),re=/^\d{4}-\d{2}-\d{2}$/,tre=/^\d{2}:\d{2}$/;
const dn=s=>Date.parse(s+'T00:00:00Z')/864e5;
['name','city','country','cur','home','fromTz','toTz'].forEach(k=>typeof o[k]=='string'&&o[k]||bad(`缺少欄位：${k}`));
['start','end'].forEach(k=>re.test(o[k]||'')||bad(`${k} 必須是 YYYY-MM-DD`));
if(!['jp','city','sea','hill'].includes(o.theme))bad('theme 必須是 jp／city／sea／hill');
if(o.sample===true)bad('sample 不可為 true');
const total=re.test(o.start)&&re.test(o.end)?dn(o.end)-dn(o.start)+1:0;if(re.test(o.start)&&re.test(o.end)&&total<1)bad('回程日不得早於出發日');
for(const k of['out','ret']){const f=o[k];if(!f||typeof f!='object')bad(`缺少 ${k} 航班物件`);else for(const x of['airline','no','from','ft','to','tt','dd','dt','ad','at'])if(typeof f[x]!='string')bad(`${k}.${x} 必須是字串（未知請留空字串）`)}
for(const z of[o.fromTz,o.toTz])try{new Intl.DateTimeFormat('en',{timeZone:z})}catch{bad(`時區無效：${z}`)}
const hot=new Set();(o.hotels||[]).forEach(h=>{h.id&&h.name?hot.add(h.id):bad('住宿需要 id 與 name');if(h.book)warn.push(`住宿「${h.name}」填了訂房編號，請確認是使用者提供的`)});
if(!o.days||typeof o.days!='object')bad('缺少 days');
else{const all=new Set();for(const [n,d] of Object.entries(o.days)){
  if(!(+n>=1&&+n<=total))bad(`days 的鍵 ${n} 超出旅程天數（1–${total}）`);
  if(d.hotel&&!hot.has(d.hotel))bad(`第${n}天的 hotel 找不到：${d.hotel}`);
  const sun=d.plans&&d.plans.sun;if(!Array.isArray(sun)){bad(`第${n}天缺少 plans.sun`);continue}
  const ids=new Set(),pos={};let prev='';
  sun.forEach((x,i)=>{if(!x.id||ids.has(x.id)||all.has(x.id))bad(`第${n}天項目 id 缺少或重複：${x.id}`);ids.add(x.id);all.add(x.id);pos[x.id]=i;
   if(!tre.test(x.time||''))bad(`第${n}天「${x.name}」時間格式錯誤`);else{if(x.time<prev)bad(`第${n}天項目未依時間排序：${x.name}`);prev=x.time}
   if(![0,1,2,3].includes(x.type))bad(`第${n}天「${x.name}」type 必須是 0–3`);if(!x.name)bad(`第${n}天有項目沒有名稱`);
   if(/自駕|租車|開車/.test(JSON.stringify(x))&&!/免自駕/.test(JSON.stringify(x)))warn.push(`第${n}天「${x.name}」似乎含自駕`)});
  for(const [k,g] of Object.entries(d.legs||{})){const [a,b]=k.split('>');if(!(a in pos&&b in pos&&pos[b]==pos[a]+1))bad(`第${n}天交通鍵無效或不相鄰：${k}`);if(!g.walk&&!g.by)bad(`第${n}天交通 ${k} 沒有交通工具`);if(/自駕|租車|開車/.test(g.by||'')&&!/免自駕/.test(g.by))bad(`第${n}天交通含自駕：${g.by}`)}
  const q=[...sun].sort((a,b)=>a.time.localeCompare(b.time));q.slice(1).forEach((x,i)=>{if(!(d.legs||{})[q[i].id+'>'+x.id])bad(`第${n}天缺少交通：${q[i].name} → ${x.name}`)})}
  for(let n=1;n<=total;n++)if(!o.days[n]||!(o.days[n].plans.sun||[]).length)warn.push(`第${n}天沒有行程`)}
(o.hotels||[]).forEach(h=>{if(String(h.name).startsWith('住宿待填'))warn.push('住宿尚未填入：'+h.name)});
if(!o.planner||!Array.isArray(o.planner.assumptions))warn.push('建議在 planner.assumptions 列出假設，並在 planner.unverified 列出未查證項目');
// 實際載入網頁程式，確認匯入後各分頁都能顯示
if(!errs.length&&fs.existsSync(appf)){
 const el=()=>new Proxy(function(){},{get:(t,k)=>['scrollLeft','offsetLeft','offsetWidth','clientWidth'].includes(k)?0:k=='style'?{setProperty(){}}:k=='elements'?{}:el(),set:()=>true,apply:()=>el()});
 const ctx=vm.createContext({document:{documentElement:{style:{setProperty(){}}},querySelector:el,querySelectorAll:()=>[],activeElement:{}},localStorage:{getItem:()=>null,setItem(){}},setInterval(){},setTimeout(){},fetch:()=>Promise.reject(),console,Intl,Date,Math,JSON,Object,Array,String,Number,FormData:function(){},URL,Blob});
 try{vm.runInContext(fs.readFileSync(appf,'utf8').replace(/^[\s\S]*?<script>([\s\S]*)<\/script>[\s\S]*$/,'$1'),ctx);ctx.__o=o;vm.runInContext('S=__o;for(const t of[0,1,2,3]){tab=t;render()}for(let n=1;n<=3;n++){day=n;tab=1;render()}',ctx)}catch(e){bad('匯入後畫面無法顯示：'+e.message)}}
warn.forEach(w=>console.log('⚠️ '+w));errs.forEach(e=>console.log('✗ '+e));
console.log(errs.length?`驗證失敗（${errs.length} 項）`:'交付包驗證通過');process.exit(errs.length?1:0);
