const PRESET=globalThis.TRIP_PRESET||null,KEY=(PRESET&&PRESET.storageKey)||'travelJournal.v1';
const THEMES={jp:['日系手帳','#23406B','#D9482F','#EEF4F3'],city:['都會漫遊','#343A52','#C4513D','#F1F1F5'],sea:['海島度假','#0F5E7A','#D65A31','#ECF7F8'],hill:['自然山林','#285943','#B5562B','#EFF4EC']};
const ZONES={'Asia/Taipei':'台北','Asia/Tokyo':'東京／福岡','Asia/Seoul':'首爾','Asia/Bangkok':'曼谷','Asia/Hong_Kong':'香港','Asia/Singapore':'新加坡','Europe/London':'倫敦','Europe/Paris':'巴黎／羅馬／柏林','America/New_York':'紐約','America/Los_Angeles':'洛杉磯','Australia/Sydney':'雪梨／墨爾本','Australia/Brisbane':'布里斯本／黃金海岸／凱恩斯','Australia/Perth':'伯斯'};
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const ymd=d=>d.toLocaleDateString('en-CA');
const addDays=n=>{const d=new Date();d.setDate(d.getDate()+n);return ymd(d)};
const dayNum=s=>Date.parse(s+'T00:00:00Z')/864e5;

function sample(){const s=addDays(30),e=addDays(35);return{sample:true,theme:'jp',name:'福岡六天五夜',city:'福岡',country:'日本',start:s,end:e,fromTz:'Asia/Taipei',toTz:'Asia/Tokyo',cur:'JPY',home:'TWD',rate:0.21,
 out:{airline:'範例航空',no:'XX100',from:'TPE',ft:'T1',to:'FUK',tt:'國際線',dd:s,dt:'08:10',ad:s,at:'11:20'},
 ret:{airline:'範例航空',no:'XX101',from:'FUK',ft:'國際線',to:'TPE',tt:'T1',dd:e,dt:'12:20',ad:e,at:'13:50'}}}
function blank(){const s=addDays(14),f=d=>({airline:'',no:'',from:'',ft:'',to:'',tt:'',dd:d,dt:'',ad:d,at:''});return{sample:false,theme:S.theme,name:'我的新旅程',city:'',country:'',start:s,end:s,fromTz:'Asia/Taipei',toTz:'Asia/Tokyo',cur:'JPY',home:'TWD',rate:0.21,out:f(s),ret:f(s)}}

let S,tab=0,canSave=true;
function base(){return PRESET?JSON.parse(JSON.stringify(PRESET)):sample()}
try{const r=JSON.parse(localStorage.getItem(KEY));S=r&&r.out&&r.ret?r:base()}catch{S=base();canSave=false}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));canSave=true}catch{canSave=false}}

function offset(ms,tz){const p={};new Intl.DateTimeFormat('en-US',{timeZone:tz,hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}).formatToParts(ms).forEach(x=>p[x.type]=+x.value);return Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute)-Math.floor(ms/6e4)*6e4}
function utc(d,t,tz){if(!d||!t)return NaN;const g=Date.parse(d+'T'+t+':00Z');let u=g-offset(g,tz);return g-offset(u,tz)}
const today=tz=>new Intl.DateTimeFormat('en-CA',{timeZone:tz}).format(new Date());

function art(k){const o=`<svg viewBox="0 0 400 170" role="img" aria-label="${THEMES[k][0]}插畫">`,c=(x,y,r,f)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`,r=(x,y,w,h,f)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${f}"/>`,p=(d,f)=>`<path d="${d}" fill="${f}"/>`,cloud=`<g class="drift">${c(70,38,14,'#fff')+c(88,32,18,'#fff')+c(108,39,13,'#fff')}</g>`;
 let b;
 if(k=='jp')b=p('M62 140L72 30h6l10 110z','#D9482F')+r(63,62,24,10,'#23406B')+r(150,92,90,48,'#F2B441')+p('M140 94l18-24h74l18 24z','#D9482F')+[165,215].map(x=>`<g class="sway">${r(x,94,2,8,'#23406B')+c(x+1,113,12,'#D9482F')}</g>`).join('')+r(0,140,400,30,'#7FB9D6')+`<path class="drift" d="M10 155q20-8 40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0" fill="none" stroke="#fff" stroke-width="3"/>`+[[300,45],[345,75],[280,95]].map(([x,y])=>[[0,-9],[9,-3],[5,8],[-5,8],[-9,-3]].map(([a,d])=>c(x+a,y+d,6,'#E58FA6')).join('')+c(x,y,4,'#F2B441')).join('');
 else if(k=='city')b=cloud+[[30,60],[80,95],[130,40],[180,80],[230,55]].map(([x,h])=>r(x,140-h,42,h,'#343A52')+r(x+10,150-h,8,8,'#F2B441')+r(x+25,150-h,8,8,'#F2B441')).join('')+r(0,140,400,30,'#B9BDCC')+`<g class="drift">${r(150,112,110,30,'#C4513D')+[160,185,210,235].map(x=>r(x,117,16,12,'#fff')).join('')+c(170,143,6,'#222')+c(240,143,6,'#222')}</g>`+p('M320 90h42v36q-21 20-42 0z','#fff')+p('M362 96q24 8 0 24v-7q10-5 0-10z','#fff')+r(326,96,30,7,'#8A5A44');
 else if(k=='sea')b=c(330,42,26,'#F2B441')+cloud+p('M40 150q70-45 150 0z','#F2D89B')+p('M100 135q-5-45 12-70l8 4q-14 30-8 66z','#8A5A44')+p('M116 66q-35-25-55 8q30-12 55-8q-5-35 30-35q-25 10-30 35q30-20 50 8q-25-12-50-8z','#2F7D6B')+`<g class="drift">${p('M262 125h70l-14 16h-42z','#D65A31')+p('M296 62v58h-34z','#fff')+p('M300 76l26 44h-26z','#E58FA6')}</g>`+r(0,140,400,30,'#3A9BB5')+`<path class="drift" d="M0 154q25-10 50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0" fill="none" stroke="#fff" stroke-width="3"/>`;
 else b=c(330,40,20,'#F2B441')+cloud+p('M0 150L110 45l90 105z','#5E8C6A')+p('M110 150L240 30l130 120z','#285943')+p('M218 50l22-20 24 22-14-4-10 8-9-8z','#fff')+r(0,140,400,30,'#A8BF8A')+p('M150 150l38-48 38 48z','#B5562B')+p('M176 150l12-32 12 32z','#F2B441')+[40,75,340,372].map(x=>p(`M${x} 92l18 32h-9l14 24h-46l14-24h-9z`,'#1F4432')).join('');
 return o+r(0,0,400,170,'#D9ECF5')+b+'</svg>'}

const pair=()=>S.cur+'/'+S.home;
let fx={amt:'',rev:false,msg:''};
async function getRate(c,m){const lc=c.toLowerCase(),lm=m.toLowerCase(),j=async u=>{const t=new AbortController(),id=setTimeout(()=>t.abort(),8000);try{return await(await fetch(u,{signal:t.signal})).json()}finally{clearTimeout(id)}};
 const src=[async()=>{const d=await j('https://open.er-api.com/v6/latest/'+encodeURIComponent(c));return d.result=='success'&&{rate:d.rates[m],at:ymd(new Date(d.time_last_update_unix*1000))}},
  async()=>{const d=await j(`https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/${lc}.json`);return{rate:d[lc][lm],at:d.date}},
  async()=>{const d=await j(`https://latest.currency-api.pages.dev/v1/currencies/${lc}.json`);return{rate:d[lc][lm],at:d.date}}];
 for(const s of src){try{const r=await s();if(r&&r.rate>0)return r}catch{}}return null}
async function updateRate(){const want=pair();fx.msg='匯率更新中…';render();
 try{const r=await getRate(S.cur,S.home);
  if(want!=pair())return;if(!r)throw 0;
  Object.assign(S,{rate:r.rate,ratePair:want,rateManual:false,rateAt:r.at});fx.msg='';save()}
 catch{fx.msg='無法更新匯率（可能離線或幣別代碼有誤）'}render()}
const rateOk=()=>S.ratePair==pair()&&S.rate>0;
const num=n=>isFinite(n)?n.toLocaleString('zh-TW',{maximumFractionDigits:2}):'';
const result=()=>{const n=parseFloat(fx.amt);return !rateOk()?'請先更新或手動輸入匯率':fx.amt===''?'輸入金額即可換算':`≈ ${num(fx.rev?n/S.rate:n*S.rate)} ${esc(fx.rev?S.cur:S.home)}${S.rateManual||S.rateAt?'':'<br><small style="color:var(--a)">⚠️ 這是示意匯率，不是實際匯率</small>'}`};
function converter(){return`<section class="card"><h2>匯率換算</h2><label>金額（${esc(fx.rev?S.home:S.cur)}）<input id="amt" type="number" inputmode="decimal" step="any" value="${esc(fx.amt)}"></label><p id="res" style="font-size:24px;font-weight:700;color:var(--p)" aria-live="polite">${result()}</p><p>${rateOk()?`1 ${esc(S.cur)} = ${+S.rate.toPrecision(5)} ${esc(S.home)}<br><small>${S.rateManual?'手動輸入':S.rateAt?'自動更新，資料日期 '+S.rateAt:'示意匯率，尚未更新'}</small>`:''}<br><small>${fx.msg}</small></p><div class="row"><button data-act="swap">⇄ 反向換算</button><button data-act="rate">更新匯率</button></div><p><small>匯率資料：<a href="https://www.exchangerate-api.com" target="_blank" rel="noopener">ExchangeRate-API</a>／fawazahmed0 currency-api（僅供參考）</small></p></section>`}

const TYPES=['觀光景點','美食餐廳','購物行程','機場／飯店／交通'];
const EXTRA=[[['stay','預計停留時間']],[['cuisine','料理類型'],['dish','招牌菜色'],['budget','預算'],['booking','訂位建議']],[['goods','推薦商品'],['tax','退稅資訊'],['hours','營業時間']],[]];
let day=1,anim=false,sumOpen=false;
const uid=()=>Math.random().toString(36).slice(2,9);
function seed(){const it=(time,type,name,o={})=>({id:uid(),time,type,name,...o}),tax='日本自 2026/11 起先付含稅價，離境經海關確認後退款，請再向店家確認';
 S.hotels=[{id:'h1',name:'範例飯店 博多站前',addr:'福岡市博多區博多駅前',station:'JR 博多站'}];
 const plans=[[it('11:20',3,'福岡機場抵達'),it('13:00',3,'飯店寄放行李'),it('18:30',1,'中洲屋台',{cuisine:'屋台料理',dish:'拉麵、串燒',budget:'¥3,000',booking:'現場排隊'})],
  [it('09:30',0,'太宰府天滿宮',{stay:'2 小時',must:'on'}),it('13:00',1,'太宰府表參道',{cuisine:'小吃',dish:'梅枝餅',budget:'¥1,000'})],
  [it('10:00',0,'大濠公園',{stay:'1.5 小時'}),it('14:00',2,'天神地下街',{goods:'雜貨、藥妝',tax,hours:'請查官網'})],
  [it('10:00',0,'海之中道海濱公園',{stay:'半天'})],
  [it('11:00',2,'博多運河城',{goods:'伴手禮',tax,hours:'請查官網'})],
  [it('09:30',3,'前往福岡機場'),it('12:20',3,'搭機返台')]];
 S.days={};plans.forEach((a,i)=>S.days[i+1]={w:{icon:'🌤️',hi:'15',lo:'8',rain:'20',wear:'洋蔥式穿搭（範例）'},hotel:i<5?'h1':'',plans:{sun:a,rain:[]},legs:{},exp:[]})}
function D(n=day){S.days??={};return S.days[n]??={w:{},hotel:'',plans:{sun:[],rain:[]},legs:{},exp:[]}}
const list=d=>[...d.plans.sun].sort((a,b)=>a.time.localeCompare(b.time));
const dateOf=n=>new Date((dayNum(S.start)+n-1)*864e5);
const map=q=>`<a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}" target="_blank" rel="noopener">📍 地圖</a>`;
const money=a=>`${num(a)} ${esc(S.cur)}${rateOk()?`（≈ ${num(a*S.rate)} ${esc(S.home)}）`:'（匯率待更新）'}`;
function legText(l){if(!l)return'＋填寫交通方式';return l.walk?`🚶 全程步行${l.dist?' '+l.dist:''}${l.min?'，約 '+l.min+' 分':''}`:`🚃 ${[l.by,l.line,(l.from||l.to)&&`${l.from||'?'} → ${l.to||'?'}`,l.min&&`約 ${l.min} 分`,l.foot&&`步行 ${l.foot} 分`].filter(Boolean).join('｜')}`}
function dayView(){if(fillLegs(1)>0){fillLegs();save()}const total=Math.max(1,dayNum(S.end)-dayNum(S.start)+1);day=Math.min(day,total);
 const d=D(),w=d.w,ho=(S.hotels||[]).find(x=>x.id==d.hotel),a=list(d),sum=d.exp.reduce((s,x)=>s+x.amt,0);
 let h='<div class="days">';for(let n=1;n<=total;n++){const t=dateOf(n);h+=`<button data-act="pick" data-id="${n}" class="${n==day?'solid':''}">第 ${n} 天<br>${t.getUTCMonth()+1}/${t.getUTCDate()}（${'日一二三四五六'[t.getUTCDay()]}）</button>`}
 h+=`</div><details class="card sticky" ${sumOpen?'open':''}><summary>${esc(w.icon||'🌡️')} ${esc(w.hi||'-')}°／${esc(w.lo||'-')}°｜🏨 ${esc(ho?ho.name:'住宿待填')}</summary>
 <p>降雨機率 ${esc(w.rain||'-')}%<br>穿搭：${esc(w.wear||'待填')}</p>${ho?`<p><b>${esc(ho.name)}</b><br>${esc(ho.addr)}<br>${esc(ho.station)}　${map(ho.name+' '+ho.addr)}</p>`:''}
 <div class="row"><button data-act="weather">編輯天氣</button><button data-act="pickhotel">選擇住宿</button><button data-act="hotel" data-id="${ho?ho.id:''}">${ho?'編輯':'新增'}飯店</button></div></details>`;
 a.forEach((x,i)=>{if(i){const k=a[i-1].id+'>'+x.id;h+=`<button class="leg" data-act="leg" data-id="${k}">${esc(legText(d.legs[k]))}</button>`}
  h+=`<section class="card t${x.type} ${x.done?'done':''} ${anim?'pop':''}" style="animation-delay:${i*70}ms"><small>${esc(x.time)}　${TYPES[x.type]}${x.must&&x.type==0?'　⭐ 必去':''}</small><h2>${esc(x.name)}</h2>${EXTRA[x.type].filter(([k])=>x[k]).map(([k,l])=>`<div>${l}：${esc(x[k])}</div>`).join('')}${x.note?`<div>${esc(x.note)}</div>`:''}<label class="chk"><input type="checkbox" data-done="${x.id}" ${x.done?'checked':''}>已完成</label><div class="row">${map(x.name+' '+S.city)}<button data-act="item" data-id="${x.id}">編輯</button><button data-act="del" data-id="${x.id}">刪除</button></div></section>`});
 anim=false;
 return h+`${a.length?'':'<p class="card">這天還沒有安排，按下方按鈕新增。</p>'}<div class="row"><button class="solid" data-act="item">＋新增行程</button><button data-act="rec">⭐ 景點推薦</button></div>
 <section class="card"><h2>當日花費</h2>${d.exp.map(x=>`<div class="row" style="align-items:center"><span style="flex:1">${esc(x.what)}<br>${money(x.amt)}</span><button data-act="unexp" data-id="${x.id}" aria-label="刪除" style="flex:0">✕</button></div>`).join('')}<p><b>合計 ${money(sum)}</b></p><div class="row"><button data-act="exp">＋記一筆</button></div></section>`}
function dayAct(a,id){const d=D(),arr=d.plans.sun;
 if(a=='auto')autoPlan();
 else if(a=='rec')recs();
 else if(a=='fill'){fillLegs();save();render()}
 else if(a=='pick'){day=+id;anim=true;render()}
  else if(a=='weather')open('天氣',sel('icon','天氣',d.w.icon,{'☀️':'晴','🌤️':'晴時多雲','☁️':'陰','🌧️':'雨','❄️':'雪'})+[['hi','最高溫','number'],['lo','最低溫','number'],['rain','降雨機率 %','number'],['wear','穿搭建議','text']].map(([k,l,t])=>inp(k,l,d.w[k]??'',t)).join(''),v=>d.w=v);
 else if(a=='pickhotel')open('當日住宿',sel('hotel','飯店',d.hotel,{'':'未選擇',...Object.fromEntries((S.hotels||[]).map(x=>[x.id,esc(x.name)]))}),v=>d.hotel=v.hotel);
 else if(a=='hotel'){const x=(S.hotels||[]).find(x=>x.id==id)||{};open(id?'編輯飯店':'新增飯店',hform(x),v=>{if(id)Object.assign(x,v);else{const n={id:uid(),...v};(S.hotels??=[]).push(n);d.hotel=n.id}})}
 else if(a=='item'){const x=arr.find(x=>x.id==id)||{type:0,time:''};
  open(id?'編輯行程':'新增行程',sel('type','類型',x.type,TYPES)+inp('time','時間',x.time,'time','required')+inp('name','名稱',x.name??'','text','required')+EXTRA.map((g,i)=>`<div data-g="${i}">${g.map(([k,l])=>inp(k,l,x[k]??'')).join('')}${i==0?`<label class="chk"><input type="checkbox" name="must" ${x.must?'checked':''}>必去</label>`:''}</div>`).join('')+inp('note','備註',x.note??''),v=>{const n={...v,type:+v.type,must:v.must||'',id:x.id||uid(),done:x.done};if(id)arr[arr.indexOf(x)]=n;else arr.push(n)});
  const s=$('#dlg select'),sync=()=>document.querySelectorAll('[data-g]').forEach(g=>g.hidden=g.dataset.g!=s.value);s.onchange=sync;sync()}
 else if(a=='del')open('刪除這個行程？','<p>刪除後無法復原。</p>',()=>arr.splice(arr.findIndex(x=>x.id==id),1),'刪除');
 else if(a=='leg'){const l=d.legs[id]||{};open('交通指引',`<label class="chk"><input type="checkbox" name="walk" ${l.walk?'checked':''}>全程步行</label>`+[['by','交通工具'],['line','路線方向'],['from','出發站'],['to','抵達站'],['min','所需時間（分）'],['foot','轉乘步行（分）'],['dist','步行距離（僅步行時）']].map(([k,t])=>inp(k,t,l[k]??'')).join(''),v=>d.legs[id]=v)}
 else if(a=='exp')open('記一筆花費',inp('what','項目','','text','required')+inp('amt',`金額（${esc(S.cur)}）`,'','number','step="any" min="0" required'),v=>d.exp.push({id:uid(),what:v.what,amt:+v.amt}));
 else if(a=='unexp')open('刪除這筆花費？','',()=>d.exp=d.exp.filter(x=>x.id!=id),'刪除')}

// 每組：上午,午餐,下午（*為購物）,室內景點
const CITY={'米蘭':['米蘭大教堂,大教堂周邊（米蘭燉飯）,*艾曼紐二世迴廊,二十世紀博物館','斯福爾扎城堡,布雷拉區（義式料理）,布雷拉美術館,安布羅西亞納美術館','恩寵聖母教堂（最後的晚餐需預約）,聖安博區午餐,聖安博聖殿,達文西科學技術博物館','納維利運河區,運河區餐酒館,*提契內塞門一帶,MUDEC 文化博物館','紀念公墓,加里波第門（米蘭炸肉排）,*布宜諾斯艾利斯大街,米蘭三年展設計博物館'],
'福岡':['太宰府天滿宮,太宰府表參道（梅枝餅）,*天神地下街,九州國立博物館','大濠公園,唐人町午餐,福岡城跡,福岡市美術館','櫛田神社,博多拉麵,*博多運河城,福岡亞洲美術館','海之中道海濱公園,海之中道午餐,志賀島,海洋世界海之中道','福岡塔,百道濱午餐,*MARK IS 福岡百道,福岡市博物館'],
'東京':['淺草寺,淺草（天丼）,東京晴空塔,東京國立博物館','明治神宮,原宿午餐,*澀谷,森美術館','皇居東御苑,東京站拉麵,*銀座,國立科學博物館','上野公園,阿美橫町小吃,*秋葉原,國立西洋美術館','築地場外市場,築地海鮮丼,台場,日本科學未來館'],
'大阪':['大阪城公園,大阪城周邊午餐,*心齋橋,大阪歷史博物館','黑門市場,道頓堀（章魚燒）,通天閣,大阪生活今昔館','住吉大社,天王寺午餐,*阿倍野 HARUKAS,大阪市立美術館','中之島公園,北濱午餐,*梅田,大阪中之島美術館','萬博紀念公園,千里午餐,*EXPOCITY,海遊館'],
'首爾':['景福宮,土俗村蔘雞湯一帶,北村韓屋村,國立民俗博物館','昌德宮,益善洞午餐,*仁寺洞,國立現代美術館首爾館','南山首爾塔,明洞刀削麵,*明洞,國立中央博物館','廣藏市場,廣藏市場小吃,*東大門,東大門設計廣場','首爾林,聖水洞午餐,*聖水洞,戰爭紀念館'],
'曼谷':['大皇宮,老城區泰式料理,臥佛寺,暹羅博物館','鄭王廟,河岸餐廳,*ICONSIAM,曼谷藝術文化中心','恰圖恰週末市場（限週末）,市場小吃,*Central Ladprao,金湯普森博物館','倫披尼公園,是隆區午餐,*暹羅商圈,暹羅海洋世界','唐人街,耀華力路小吃,金佛寺,River City Bangkok']};
Object.assign(CITY,{'京都':['伏見稻荷大社,祇園（京都料理）,清水寺,京都國立博物館','嵐山竹林,嵐山午餐（湯豆腐）,渡月橋,嵯峨野觀光小火車','金閣寺,北野天滿宮周邊午餐,龍安寺,京都國際漫畫博物館','二條城,錦市場小吃,*河原町與四條,京都鐵道博物館','哲學之道,銀閣寺周邊午餐,南禪寺,京都文化博物館'],
'札幌':['北海道神宮,圓山公園周邊午餐,大通公園,北海道博物館','札幌電視塔,二條市場海鮮丼,*狸小路商店街,札幌啤酒博物館','小樽運河,小樽壽司,北一硝子,小樽音樂盒堂','藻岩山展望台,湯咖哩,*札幌站周邊,札幌市資料館','白色戀人公園,宮之澤午餐,*三井 Outlet Park,札幌市天文台'],
'沖繩':['首里城公園,首里午餐（沖繩麵）,*國際通,沖縄縣立博物館','沖繩美麗海水族館,本部町午餐,古宇利島,海洋博公園','萬座毛,恩納村午餐,美國村,沖繩 Outlet 周邊','今歸仁城跡,名護午餐,*AEON 夢幻城,DMM Kariyushi 水族館','玉泉洞,南城午餐,齋場御嶽,沖縄世界文化王國']});
CITY['那霸']=CITY['沖繩'];
Object.assign(CITY,{'名古屋':['名古屋城,榮商圈午餐（味噌豬排）,熱田神宮,名古屋市科學館','大須觀音,大須商店街小吃,*大須商店街,名古屋市美術館','豐田產業技術紀念館,名古屋站午餐（鰻魚飯）,*JR 名古屋高島屋,吉卜力公園（需預約）','白川公園,矢場町午餐（手羽先）,*榮與矢場町,名古屋港水族館','犬山城,犬山城下町午餐,*名古屋站周邊,明治村'],
'釜山':['甘川洞文化村,札嘎其市場午餐（海鮮）,國際市場,釜山博物館','海雲台海水浴場,海雲台午餐（豬肉湯飯）,*新世界 Centum City,釜山現代美術館','海東龍宮寺,機張午餐,青沙浦天空步道,釜山水族館','太宗台,影島午餐,*西面,釜山近現代歷史館','廣安里海灘,南浦洞小吃,*南浦洞與光復路,國立海洋博物館'],
'香港':['太平山頂,中環午餐（燒味）,*中環與蘭桂坊,香港歷史博物館','星光大道,尖沙咀午餐（點心）,*尖沙咀海港城,香港太空館','志蓮淨苑與南蓮園池,鑽石山午餐,*旺角女人街,香港文化博物館','大嶼山昂坪 360 與天壇大佛,東涌午餐,*東薈城名店倉,香港海防博物館','赤柱,赤柱午餐,淺水灣,香港海洋公園'],
'新加坡':['濱海灣花園,濱海灣周邊午餐,魚尾獅公園,新加坡國家美術館','牛車水與佛牙寺,麥士威熟食中心（海南雞飯）,*牛車水,亞洲文明博物館','小印度,小印度午餐（印度煎餅）,甘榜格南,新加坡國家博物館','聖淘沙,聖淘沙午餐,*環球影城周邊,海事體驗館','新加坡植物園,烏節路午餐,*烏節路,新加坡科學館']});
Object.assign(CITY,{'巴黎':['艾菲爾鐵塔,戰神廣場周邊午餐,特羅卡德羅廣場,奧賽美術館','羅浮宮（建議預約）,杜樂麗花園午餐,*香榭麗舍大道,橘園美術館','凡爾賽宮（建議預約）,凡爾賽午餐,凡爾賽花園,凡爾賽宮室內參觀','蒙馬特與聖心堂,蒙馬特午餐（可麗餅）,*老佛爺百貨與春天百貨,龐畢度中心','聖母院外觀,聖路易島午餐,聖禮拜堂,羅丹美術館'],
'羅馬':['羅馬競技場與古羅馬廣場,競技場周邊午餐,威尼斯廣場,卡比托利歐博物館','梵蒂岡博物館（建議預約）,梵蒂岡周邊午餐,聖彼得大教堂,聖天使堡','許願池,許願池周邊午餐（義大利麵）,西班牙階梯,波各賽美術館（需預約）','萬神殿,納沃納廣場午餐,*西班牙廣場周邊,羅馬國立博物館','特拉斯提弗列區,特拉斯提弗列午餐,真理之口,卡拉卡拉浴場'],
'倫敦':['白金漢宮與聖詹姆士公園,西敏午餐,西敏寺與大笨鐘,大英博物館','大英博物館,羅素廣場午餐,柯芬園,國家美術館','倫敦塔與塔橋,伯勒市場午餐,泰特現代美術館,維多利亞與艾伯特博物館','諾丁丘與波特貝羅市集,諾丁丘午餐,*牛津街,自然史博物館','格林威治,格林威治市集午餐,倫敦眼,科學博物館']})
Object.assign(CITY,{'雪梨':['雪梨歌劇院與皇家植物園,岩石區午餐,雪梨港灣大橋周邊,新南威爾斯藝術館','邦迪海灘,邦迪午餐,庫吉海岸步道,澳洲國家海事博物館','達令港,達令港午餐,*維多利亞女王大廈與喬治街,澳洲博物館','藍山國家公園（需半天以上交通）,卡通巴午餐,三姐妹岩與纜車,雪梨水族館','塔龍加動物園,曼利午餐,曼利海灘,當代藝術博物館'],
'墨爾本':['聯邦廣場,巷弄咖啡與早午餐,弗林德斯街車站,維多利亞國家美術館','維多利亞女王市場,市場午餐,*柯林斯街與伯克街,墨爾本博物館','皇家植物園,南岸午餐,藝術中心與塔,墨爾本板球場與體育博物館','大洋路（建議跟團或租車，整天）,大洋路沿途午餐,十二門徒岩,墨爾本水族館','聖基爾達海灘,聖基爾達午餐,*布朗斯威克街,移民博物館'],
'布里斯本':['南岸公園,南岸午餐,故事橋,昆士蘭美術館','龍柏無尾熊保護區,龍柏午餐,布里斯本河遊船,昆士蘭博物館','袋鼠角,袋鼠角午餐,*皇后街購物中心,昆士蘭科學中心','摩頓島（整天，需預約）,島上午餐,沉船區與沙丘,布里斯本市政廳博物館','威靈頓角,新農場午餐,*新農場,布里斯本植物園'],
'黃金海岸':['衝浪者天堂海灘,海灘午餐,*太平洋購物中心,海洋世界','夢幻世界,園區內午餐,園區遊樂設施,黃金海岸水族館','寇米公園,寇米午餐,南港,黃金海岸藝術中心','蘭明頓國家公園（交通較遠）,山區午餐,螢火蟲洞步道,黃金海岸博物館','伯利角,伯利角午餐,*Pacific Fair,Currumbin 野生動物保護區'],
'伯斯':['國王公園,國王公園午餐,天鵝河畔,西澳博物館（珀斯文化中心）','弗里曼圖,弗里曼圖市集午餐,弗里曼圖監獄,西澳海事博物館','羅特尼斯島（需預約渡輪）,島上午餐,島上單車環島,羅特尼斯島博物館','城市海灘,斯卡伯勒午餐,*珀斯市區購物,西澳美術館','天鵝谷酒莊區,酒莊午餐,酒莊品酒,西澳博物館']});
Object.assign(CITY,{'凱恩斯':['大堡礁出海（需預約，整天）,船上午餐,浮潛或潛水,凱恩斯水族館','庫蘭達雨林（纜車與小火車需預約）,庫蘭達午餐,*庫蘭達原住民市集,凱恩斯博物館','道格拉斯港,道格拉斯港午餐,四英里海灘,熱帶博物館（市區）','凱恩斯潟湖,海灣午餐,*夜市,澳洲熱帶雨林文化中心','綠島（需預約渡輪）,島上午餐,海灘,綠島水族館']});
CITY['悉尼']=CITY['雪梨'];CITY['澳洲']=CITY['雪梨'];
const cityKey=()=>Object.keys(CITY).find(k=>S.city.includes(k));
const flex=(k,i)=>[`自由活動：回訪喜歡的景點或${k}市區漫步,在地人氣餐廳午餐（自行選擇）,*購物與伴手禮採買,室內景點或咖啡廳休息`,`在地市集或老街散步,巷弄咖啡店與輕食午餐,*逛街與百貨商場,博物館或美術館`][i%2];
function autoPlan(){const k=cityKey();
 if(!k)return open('自動生成行程',`<p>內建資料只有：${Object.keys(CITY).join('、')}。請到「旅程設定」確認目的地城市，或手動新增行程。</p>`,()=>{},'知道了');
 open(`自動生成${k}行程`,'<p>依航班時間安排，之後可自由新增、編輯、刪除。</p><label class="chk"><input type="checkbox" name="over">覆蓋已有的行程（原行程會刪除）</label><label class="chk"><input type="checkbox" name="legs" checked>同時生成交通方式（大眾運輸，不含自駕）</label>',v=>{
  const total=dayNum(S.end)-dayNum(S.start)+1,mins=t=>t?+t.slice(0,2)*60+ +t.slice(3):NaN,note='自動生成，請確認營業時間與預約';
  const it=(time,type,name)=>({id:uid(),time,type,name,note});let used=0;
  S.hotels=(S.hotels||[]).filter(x=>!(x.id=='h1'&&x.name.startsWith('範例飯店 博多')&&k!='福岡'));
  if(!S.hotels.length&&AREA[k])S.hotels.push({id:uid(),name:`住宿待填（建議住 ${AREA[k][0]}）`,addr:`${S.city} ${AREA[k][0]}`,station:AREA[k][1]});
  const valid=new Set(S.hotels.map(x=>x.id));
  for(let n=1;n<=total;n++){const d=D(n);if(!v.over&&(d.plans.sun.length||d.plans.rain.length))continue;
   if(!valid.has(d.hotel))d.hotel='';
   const g=CITY[k][used]||flex(k,used-CITY[k].length);if(!g){if(v.over){d.plans={sun:[],rain:[]};d.legs={}}continue}
   const date=dateOf(n).toISOString().slice(0,10),from=date==S.out.ad?(mins(S.out.at)+120||0):0,to=date==S.ret.dd?(mins(S.ret.dt)-180||1440):date>S.ret.dd?0:date<S.out.ad?0:1440;
   const [am,lunch,pm,indoor]=g.split(','),fit=x=>mins(x.time)>=from&&mins(x.time)<to,shop=pm[0]=='*';
   const core=[it('10:00',0,am),it('12:30',1,lunch),it('14:30',shop?2:0,pm.replace('*',''))].filter(fit),ex=[],hh=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
   if(date==S.out.ad&&S.out.at)ex.push(it(S.out.at,3,'抵達機場，前往飯店 Check-in'));if(date==S.ret.dd&&S.ret.dt&&mins(S.ret.dt)>180)ex.push(it(hh(mins(S.ret.dt)-180),3,'飯店退房，前往機場'));const sun=[...ex,...core];
   d.plans={sun,rain:[]};d.legs={};if(v.legs)mkLegs(sun,k,d.legs);if(S.hotels?.length&&n<total&&!d.hotel)d.hotel=S.hotels[0].id;if(core.length)used++}},'開始生成')}

const MODE={'東京':'電車（JR／地鐵）','大阪':'地鐵／電車','福岡':'地鐵／巴士','京都':'市巴士／地鐵','札幌':'地鐵／市電','沖繩':'單軌電車／巴士／計程車','名古屋':'地鐵','首爾':'地鐵','釜山':'地鐵','曼谷':'BTS／MRT／叫車 App','香港':'地鐵 MTR／巴士','新加坡':'地鐵 MRT／巴士','米蘭':'地鐵／電車','巴黎':'地鐵／RER','羅馬':'地鐵／巴士／電車','倫敦':'地鐵／巴士','雪梨':'輕軌／火車／渡輪','墨爾本':'電車／火車','布里斯本':'火車／渡輪／巴士','黃金海岸':'輕軌／巴士','伯斯':'火車／巴士','凱恩斯':'巴士／步行'};
MODE['悉尼']=MODE['澳洲']=MODE['雪梨'];MODE['那霸']=MODE['沖繩'];
const SPECIAL=[['大洋路','一日跟團（免自駕）'],['蘭明頓','一日跟團（免自駕）'],['天鵝谷','跟團或火車'],['藍山','火車'],['摩頓島','渡輪＋島上跟團'],['大堡礁','出海船公司接駁'],['羅特尼斯','渡輪'],['綠島','渡輪'],['小樽','JR 快速列車'],['凡爾賽','RER 通勤火車'],['犬山','名鐵電車'],['嵐山','JR 或嵐電'],['太宰府','西鐵電車'],['大嶼山','地鐵＋纜車'],['聖淘沙','捷運＋單軌電車／纜車'],['海之中道','JR 電車'],['萬博','地鐵＋單軌電車'],['格林威治','DLR／河上巴士'],['美麗海','一日包車／高速巴士（免自駕）'],['古宇利','一日包車（免自駕）'],['今歸仁','巴士／一日包車（免自駕）'],['萬座毛','巴士／一日包車（免自駕）'],['玉泉洞','巴士／計程車'],['明治村','電車＋巴士']];
function mkLegs(list,k,legs){list.forEach((x,i)=>{if(!i)return;const q=list[i-1],sp=SPECIAL.find(([w])=>x.name.includes(w)||q.name.includes(w));
 legs[q.id+'>'+x.id]=x.type==1&&q.type!=3&&!sp?{walk:'on',dist:'就近步行'}:{by:sp?sp[1]:MODE[k]}})}
function fillLegs(dry){const k=cityKey();if(!k)return-1;let n=0;
 Object.values(S.days||{}).forEach(d=>{const t={};mkLegs([...d.plans.sun].sort((a,b)=>a.time.localeCompare(b.time)),k,t);
  Object.keys(t).forEach(i=>{if(!d.legs[i]){n++;if(!dry)d.legs[i]=t[i]}})});return n}
const AREA={'東京':['新宿','JR 新宿站'],'大阪':['難波','難波站'],'福岡':['博多站前','JR 博多站'],'京都':['京都站前','JR 京都站'],'札幌':['札幌站前','JR 札幌站'],'沖繩':['那霸國際通','牧志站'],'名古屋':['名古屋站前','名古屋站'],'首爾':['明洞','明洞站'],'釜山':['西面','西面站'],'曼谷':['是隆／暹羅','Sala Daeng 站／Siam 站'],'香港':['尖沙咀','尖沙咀站'],'新加坡':['烏節路','烏節站'],'米蘭':['米蘭中央車站一帶','Milano Centrale'],'巴黎':['巴黎北站一帶','Gare du Nord'],'羅馬':['特米尼站一帶','Roma Termini'],'倫敦':['國王十字','King’s Cross St Pancras'],'雪梨':['雪梨 CBD','Town Hall 站'],'墨爾本':['墨爾本 CBD','Southern Cross 站'],'布里斯本':['布里斯本 CBD','Central 站'],'黃金海岸':['衝浪者天堂','Surfers Paradise'],'伯斯':['珀斯 CBD','Perth 站'],'凱恩斯':['凱恩斯市區','Cairns Central']};
AREA['悉尼']=AREA['澳洲']=AREA['雪梨'];AREA['那霸']=AREA['沖繩'];
const DEF={pre:['確認護照效期與入境規定','訂妥機票與住宿','購買旅遊平安險','準備網路（eSIM 或分享器）','兌換當地現金','確認信用卡海外手續費','下載離線地圖'],pack:['護照','手機與充電線','行動電源（隨身攜帶，不可託運）','轉接插頭','換洗衣物','盥洗用品','常備藥品','雨具']};
const EMG={台灣:{police:'110',amb:'119'},日本:{police:'110',amb:'119'},韓國:{police:'112',amb:'119'},泰國:{police:'191（觀光警察 1155）',amb:'1669'},歐洲:{police:'112',amb:'112'},澳洲:{police:'000',amb:'000'},香港:{police:'999',amb:'999'},新加坡:{police:'999',amb:'995'}};
const L=()=>S.list??={pre:DEF.pre.map(t=>({id:uid(),t,ok:false})),pack:DEF.pack.map(t=>({id:uid(),t,ok:false}))};
const hform=x=>inp('name','名稱',x.name??'','text','required')+inp('addr','地址',x.addr??'')+inp('station','最近車站',x.station??'')+inp('walk','步行分鐘',x.walk??'','number','min="0"')+inp('cin','入住時間',x.cin??'','time')+inp('cout','退房時間',x.cout??'','time')+inp('book','訂房編號',x.book??'');
function listView(){const l=L(),all=[...l.pre,...l.pack],n=all.filter(x=>x.ok).length,pct=all.length?Math.round(n/all.length*100):0;
 const sec=(g,t)=>`<section class="card"><h2>${t}（${l[g].filter(x=>x.ok).length}/${l[g].length}）</h2>${l[g].map(x=>`<div class="row" style="align-items:center;margin-top:0"><label class="chk" style="flex:1;font-weight:400"><input type="checkbox" data-chk="${g}:${x.id}" ${x.ok?'checked':''}>${esc(x.t)}</label><button data-act="ldel" data-id="${g}:${x.id}" aria-label="移除" style="flex:0">✕</button></div>`).join('')}<div class="row"><button data-act="lnew" data-id="${g}">＋新增項目</button></div></section>`;
 return`<section class="card"><h2>準備進度</h2><p>已完成 ${n} / ${all.length} 項（${pct}%）</p><div style="height:16px;border:1.5px solid var(--p);border-radius:9px;overflow:hidden" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><div style="width:${pct}%;height:100%;background:var(--g)"></div></div></section>`+sec('pre','行前待辦')+sec('pack','行李準備')}
function hotelView(){const I=S.info??={book:[],ins:{},emg:{}},total=dayNum(S.end)-dayNum(S.start)+1;let sum=0,rows='';
 for(let n=1;n<=total;n++){const s=(S.days?.[n]?.exp||[]).reduce((a,x)=>a+x.amt,0);sum+=s;rows+=`<div>第 ${n} 天：${money(s)}</div>`}
 const shops={};(S.shop||[]).forEach(x=>(shops[x.area]??=[]).push(x));
 return`<section class="card"><h2>住宿清單</h2>${(S.hotels||[]).map(x=>`<div class="card"><b>${esc(x.name)}</b><br>${esc(x.addr)}<br>${esc(x.station)}${x.walk?`（步行 ${esc(x.walk)} 分）`:''}<br>入住 ${esc(x.cin||'--:--')}｜退房 ${esc(x.cout||'--:--')}${x.book?`<br>訂房編號：${esc(x.book)}`:''}<div class="row">${map(x.name+' '+x.addr)}<button data-act="hotel" data-id="${x.id}">編輯</button><button data-act="hdel" data-id="${x.id}">刪除</button></div></div>`).join('')||'<p>尚未新增住宿。</p>'}<div class="row"><button class="solid" data-act="hnew">＋新增住宿</button></div></section>
 <section class="card"><h2>購物與伴手禮</h2>${Object.entries(shops).map(([a,l])=>`<h3>${esc(a)}</h3>`+l.map(x=>`<div class="row" style="align-items:center;margin-top:0"><span style="flex:1">${esc(x.item)}${x.note?`<br><small>${esc(x.note)}</small>`:''}</span><button data-act="sdel" data-id="${x.id}" aria-label="刪除" style="flex:0">✕</button></div>`).join('')).join('')||'<p>還沒有筆記。</p>'}<p><small>退稅規定依各國而異，請以官方公告為準。${S.toTz=='Asia/Tokyo'?'日本自 2026/11 起為先付含稅價、離境後退款。':''}</small></p><div class="row"><button data-act="snew">＋新增筆記</button></div></section>
 <section class="card"><h2>旅遊資訊速查</h2><h3>餐廳訂位與預約</h3>${I.book.map(x=>`<div class="row" style="align-items:center;margin-top:0"><span style="flex:1">${esc(x.what)}<br><small>${esc(x.code)}</small></span><button data-act="bdel" data-id="${x.id}" aria-label="刪除" style="flex:0">✕</button></div>`).join('')}<div class="row"><button data-act="bnew">＋新增訂位</button></div>
 <h3>保險</h3><p>${I.ins.co?`${esc(I.ins.co)}｜保單 ${esc(I.ins.no)}｜${esc(I.ins.tel)}`:'尚未填寫'}</p><div class="row"><button data-act="ins">編輯保險資料</button></div><p><small>請勿記錄護照號碼或信用卡號，備份檔不加密。</small></p>
 <h3>緊急電話</h3><p>警察：${esc(I.emg.police||'—')}<br>救護車：${esc(I.emg.amb||'—')}<br>急難救助：${esc(I.emg.help||'—')}</p><div class="row">${Object.keys(EMG).map(c=>`<button data-act="emgset" data-id="${c}" style="flex:0 0 auto">${c}</button>`).join('')}</div><div class="row"><button data-act="emg">手動編輯</button></div></section>
 <section class="card"><h2>全程花費</h2>${rows}<p><b>合計 ${money(sum)}</b></p></section>`}
function more(a,id){const I=S.info??={book:[],ins:{},emg:{}};
 if(a=='lnew')open('新增項目',inp('t','項目','','text','required'),v=>L()[id].push({id:uid(),t:v.t,ok:false}));
 else if(a=='ldel'){const[g,i]=id.split(':');L()[g]=L()[g].filter(x=>x.id!=i);save();render()}
 else if(a=='hnew')open('新增住宿',hform({}),v=>(S.hotels??=[]).push({id:uid(),...v}));
 else if(a=='hdel')open('刪除這間住宿？','<p>已選用這間住宿的日子會顯示「住宿待填」。</p>',()=>S.hotels=S.hotels.filter(x=>x.id!=id),'刪除');
 else if(a=='snew')open('新增購物筆記',inp('area','區域','','text','required')+inp('item','想買的商品','','text','required')+inp('note','備註（如退稅提醒）'),v=>(S.shop??=[]).push({id:uid(),...v}));
 else if(a=='sdel'){S.shop=S.shop.filter(x=>x.id!=id);save();render()}
 else if(a=='bnew')open('新增訂位',inp('what','餐廳或項目','','text','required')+inp('code','訂位編號與時間'),v=>I.book.push({id:uid(),...v}));
 else if(a=='bdel'){I.book=I.book.filter(x=>x.id!=id);save();render()}
 else if(a=='ins')open('保險資料',inp('co','保險公司',I.ins.co??'')+inp('no','保單號碼',I.ins.no??'')+inp('tel','聯絡電話',I.ins.tel??''),v=>I.ins=v);
 else if(a=='emg')open('緊急電話',inp('police','警察',I.emg.police??'')+inp('amb','救護車',I.emg.amb??'')+inp('help','急難救助（駐外單位）',I.emg.help??''),v=>I.emg=v);
 else if(a=='emgset'){I.emg={...I.emg,...EMG[id]};save();render()}
 else return false;return true}
let RECS=[];
function recs(){const k=cityKey();if(!k)return open('景點推薦','<p>內建資料只有：'+Object.keys(CITY).join('、')+'。</p>',()=>{},'知道了');
 const seen=new Set(),S1=[],S2=[],F=[],Sh=[],In=[],put=(arr,name,type)=>{if(seen.has(name))return;seen.add(name);arr.push({name,type})};
 CITY[k].forEach((g,i)=>{const[am,lu,pm,ind]=g.split(',');put(i<3?S1:S2,am,0);put(F,lu,1);put(pm[0]=='*'?Sh:S2,pm.replace('*',''),pm[0]=='*'?2:0);put(In,ind,0)});
 RECS=[];const sec=(t,a)=>a.length?`<h3>${t}</h3>`+a.map(x=>{RECS.push(x);return`<div class="row" style="align-items:center;margin-top:0"><span style="flex:1">${esc(x.name)}</span><button type="button" data-rec="${RECS.length-1}" style="flex:0 0 auto" aria-label="加入第 ${day} 天">＋</button></div>`}).join(''):'';
 open(`${k}景點推薦`,`<p><small>內建精選清單，不是即時排名。營業時間與預約請自行查證。按＋加入第 ${day} 天。</small></p>`+sec('⭐ 精選必訪',S1)+sec('其他景點',S2)+sec('美食',F)+sec('購物',Sh)+sec('室內景點',In),()=>{},'關閉');
 $('#dlg').onclick=e=>{const b=e.target.closest('[data-rec]');if(!b)return;addRec(+b.dataset.rec);b.textContent='✓';b.disabled=true}}
function addRec(i){const x=RECS[i],d=D();d.plans.sun.push({id:uid(),time:['10:00','12:30','15:00',''][x.type]||'10:00',type:x.type,name:x.name,note:'來自景點推薦，請確認時間'});save();render()}
function plannerCard(){const p=S.planner;if(!p)return'';const ul=a=>`<ul style="padding-left:20px">${(a||[]).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`;
 return`<section class="card"><h2>規劃說明</h2>${p.verified?'':'<p><b>這是規劃草案</b>，標示「未查證」的項目請出發前自行確認。</p>'}<h3>假設</h3>${ul(p.assumptions)}${p.budget?`<h3>預算估算（台幣）</h3>${ul(p.budget.map(x=>x.join('：')))}`:''}<h3>已查證${p.checkedAt?'（'+esc(p.checkedAt)+'）':''}</h3>${ul(p.checked)}<h3>未查證</h3>${ul(p.unverified)}${p.sources?`<h3>資料來源</h3><ul style="padding-left:20px">${p.sources.map(s=>`<li><a href="${esc(s[1])}" target="_blank" rel="noopener">${esc(s[0])}</a></li>`).join('')}</ul>`:''}</section>`}
function status(){const n=Date.now(),o=S.out,r=S.ret,dep=utc(o.dd,o.dt,S.fromTz),back=utc(r.ad,r.at,S.fromTz),here=today(S.toTz);
 const left=dayNum(S.start)-dayNum(today(S.fromTz)),total=dayNum(S.end)-dayNum(S.start)+1;
 if(n>back||here>S.end)return['旅程已結束','🎒',`共 ${total} 天`];
 if(left>0)return['距離出發還有',left+' 天',`共 ${total} 天`];
 if(n<dep||(isNaN(dep)&&left==0))return['今天出發','✈️',o.dt?`${o.dt} 起飛`:''];
 const nth=dayNum(here)-dayNum(S.start)+1,clock=new Date().toLocaleTimeString('en-GB',{timeZone:S.toTz}).slice(0,5),ev=S.days?.[nth]&&list(S.days[nth]).find(x=>!x.done&&x.time>clock);
 const next=ev?`下一個行程：${ev.time} ${ev.name}`:utc(r.dd,r.dt,S.toTz)>n?`下一個提醒：回程 ${r.no} ${r.dd} ${r.dt} 起飛`:'下一個提醒：平安回家';
 return['旅程進行中',`第 ${Math.max(1,dayNum(here)-dayNum(S.start)+1)} 天`,next]}

function flight(k,title){const f=S[k],[a,b]=k=='out'?[S.fromTz,S.toTz]:[S.toTz,S.fromTz],m=(utc(f.ad,f.at,b)-utc(f.dd,f.dt,a))/6e4;
 const dur=m>0?`${Math.floor(m/60)} 小時 ${m%60} 分`:isNaN(m)?'時間待填':'時間有誤';
 const side=(code,term,d,t)=>`<div><b>${esc(code||'---')}</b>${esc(t||'--:--')}<br><small>${esc(d.slice(5).replace('-','/'))} ${esc(term)}</small></div>`;
 return`<section class="card pass"><div class="top"><strong>${title}</strong><span>${esc(f.airline||'航空公司')} ${esc(f.no)}</span></div><div class="route">${side(f.from,f.ft,f.dd,f.dt)}<span>✈️</span>${side(f.to,f.tt,f.ad,f.at)}</div><div class="tear"></div><div class="row" style="margin:0;align-items:center;justify-content:space-between"><span>飛行 ${dur}</span><button data-act="${k}">編輯</button></div></section>`}

function render(){if(S.sample&&!S.days)seed();const t=THEMES[S.theme]||THEMES.jp,st=document.documentElement.style;st.setProperty('--p',t[1]);st.setProperty('--a',t[2]);st.setProperty('--bg',t[3]);
 const tabs=[['🧭','總覽'],['🗓️','每日行程'],['✅','行前清單'],['🏨','住宿速查']];
 const diff=(offset(Date.now(),S.toTz)-offset(Date.now(),S.fromTz))/36e5,s=status();
 let h=`<section class="card hero">${art(S.theme)}<div>${S.sample?'<span class="tag">範例</span>':''}${S.planner&&!S.planner.verified?'<span class="tag">規劃草案</span>':''}<span class="tag">📍 ${esc([S.city,S.country].filter(Boolean).join('・')||'目的地待填')}</span><h1>${esc(S.name)}</h1><div>${esc(S.start)} 至 ${esc(S.end)}</div></div></section>
 <nav>${tabs.map(([i,n],x)=>`<button data-tab="${x}" ${x==tab?'aria-current="page"':''}><span>${i}</span>${n}</button>`).join('')}</nav>`;
 if(!canSave)h+='<p class="card">⚠️ 目前的開啟方式無法儲存資料，重新整理後修改會消失。請改用 Safari 或 Chrome 開啟。</p>';
 if(tab==0)h+=`<div class="row"><button class="solid" data-act="set">⚙️ 旅程設定</button><button data-act="new">建立新旅程／清空範例</button></div>
 <section class="card count">${s[0]}<b>${s[1]}</b>${esc(s[2])}</section>${S.todo&&(S.todo.out||S.todo.ret)?`<section class="card" role="status">⚠️ 目的地已更改，請更新${[S.todo.out&&'去程',S.todo.ret&&'回程'].filter(Boolean).join('與')}航班的機場、航班編號、航廈與時間。</section>`:''}${flight('out','去程')}${flight('ret','回程')}
 <section class="card">時差：目的地比出發地${diff?`${diff>0?'快':'慢'} ${Math.abs(diff)} 小時`:'沒有時差'}</section>`+converter()+plannerCard();
 else if(tab==1)h+=dayView();
 else if(tab==2)h+=listView();
 else h+=hotelView();
 const bar0=document.querySelector('.days'),sl=bar0?bar0.scrollLeft:0;
 $('#app').innerHTML=h+'<div class="row"><button data-act="top">↑ 返回主選單</button></div>';
 const bar=document.querySelector('.days');if(bar){bar.scrollLeft=sl;const s=bar.querySelector('.solid');
  if(s){const x=s.offsetLeft-bar.offsetLeft;if(x<bar.scrollLeft)bar.scrollLeft=x-8;else if(x+s.offsetWidth>bar.scrollLeft+bar.clientWidth)bar.scrollLeft=x+s.offsetWidth-bar.clientWidth+8}}}

const inp=(k,l,v,type='text',ex='')=>`<label>${l}<input name="${k}" type="${type}" value="${esc(v)}" ${ex}></label>`;
const sel=(k,l,v,o)=>`<label>${l}<select name="${k}">${Object.entries(o).map(([a,b])=>`<option value="${a}" ${a==v?'selected':''}>${b}</option>`).join('')}</select></label>`;
function open(title,body,done,ok='儲存'){const d=$('#dlg');d.innerHTML=`<form><h2>${title}</h2>${body}<div class="row"><button type="button" data-x>取消</button><button class="solid">${ok}</button></div></form>`;
 d.querySelector('[data-x]').onclick=()=>d.close();
 d.querySelector('form').onsubmit=e=>{e.preventDefault();done(Object.fromEntries(new FormData(e.target)));save();d.close();render()};d.showModal()}

function settings(){let typed=false,got=null;open('旅程設定',inp('name','旅程名稱',S.name,'text','required')+inp('city','目的地城市',S.city)+inp('country','國家',S.country)+inp('start','出發日期',S.start,'date','required')+inp('end','回程日期',S.end,'date','required')+sel('fromTz','出發地時區',S.fromTz,ZONES)+sel('toTz','目的地時區',S.toTz,ZONES)+inp('cur','當地幣別代碼',S.cur,'text','maxlength="3" required')+inp('home','本國幣別',S.home,'text','maxlength="3" required')+inp('rate','匯率（1 當地幣 = 多少本國幣）',S.rate,'number','step="any" min="0"')+'<p id="note" aria-live="polite"></p>'+sel('theme','封面主題',S.theme,Object.fromEntries(Object.entries(THEMES).map(([k,v])=>[k,v[0]])))+'<h2 style="margin-top:16px">資料備份</h2><p id="bk"><small>上次備份：'+esc(S.backupAt||'尚未備份')+'</small></p><div class="row"><button type="button" id="expb">匯出備份（JSON）</button><button type="button" id="impb">匯入備份（JSON）</button></div><input id="impf" type="file" accept=".json,application/json" hidden><div class="row"><button type="button" id="reset">重設回預設範例</button></div>',v=>{
  if(v.start!=S.start){S.out.dd=S.out.ad=v.start}if(v.end!=S.end){S.ret.dd=S.ret.ad=v.end}
  const old=pair();
  if(v.city.trim()!==S.city.trim()&&(S.out.to||S.ret.from)){S.out.to=S.out.tt=S.ret.from=S.ret.ft='';S.todo={out:1,ret:1}}
  Object.assign(S,v,{rate:S.rate,cur:v.cur.trim().toUpperCase(),home:v.home.trim().toUpperCase(),sample:false});
  fx.msg='';
  if(typed&&+v.rate>0)Object.assign(S,{rate:+v.rate,ratePair:pair(),rateManual:true});
  else if(got&&got.pair==pair())Object.assign(S,{rate:got.rate,ratePair:got.pair,rateAt:got.at,rateManual:false});
  else if(old!=pair()){S.rateManual=false;setTimeout(updateRate)}});
 const f=$('#dlg form'),a=f.elements.start,b=f.elements.end,sync=()=>{b.min=a.value};a.onchange=sync;sync();
 const {cur,home,rate}=f.elements,note=$('#note');rate.oninput=()=>{typed=true};
 cur.oninput=home.oninput=async()=>{const c=cur.value.trim().toUpperCase(),m=home.value.trim().toUpperCase();got=null;typed=false;rate.value='';note.textContent='';
  if(c.length<3||m.length<3)return;const want=c+'/'+m;note.textContent='查詢匯率中…';
  const same=()=>want==cur.value.trim().toUpperCase()+'/'+home.value.trim().toUpperCase();
  try{const r=await getRate(c,m);
   if(!same()||typed)return;if(!r)throw 0;got={pair:want,rate:r.rate,at:r.at};rate.value=r.rate;note.textContent='已填入最新匯率（'+got.at+'）'}
  catch{if(same())note.textContent='⚠️ 查不到匯率（可能被目前的開啟方式擋住、離線或代碼有誤），請自行輸入。'}};
 $('#expb').onclick=()=>{S.backupAt=new Date().toLocaleString('zh-TW');save();const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S,null,1)],{type:'application/json'}));a.download='travel-journal-'+ymd(new Date())+'.json';a.click();$('#bk').innerHTML='<small>上次備份：'+esc(S.backupAt)+'</small>'};
 $('#impb').onclick=()=>$('#impf').click();
 $('#impf').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const o=JSON.parse(await f.text());if(!(o&&typeof o.name=='string'&&o.out&&o.ret&&o.start&&o.end&&THEMES[o.theme]))throw 0;open('匯入備份？',`<p>旅程「${esc(o.name)}」。目前的資料會被取代。</p>`,()=>{S=o},'確定匯入')}catch{$('#bk').textContent='⚠️ 這不是有效的備份檔'}};
 $('#reset').onclick=()=>open('重設回預設範例？','<p>目前的旅程資料會被範例取代，無法復原。</p>',()=>{S=base();S.ratePair=pair();setTimeout(updateRate)},'確定重設')}

function editFlight(k){const f=S[k];open(k=='out'?'編輯去程航班':'編輯回程航班',[['airline','航空公司'],['no','航班編號'],['from','起飛機場'],['ft','起飛航廈'],['to','抵達機場'],['tt','抵達航廈'],['dd','起飛日期','date'],['dt','起飛時間（當地）','time'],['ad','抵達日期','date'],['at','抵達時間（當地）','time']].map(([n,l,t])=>inp(n,l,f[n],t)).join(''),v=>{Object.assign(f,v);if(S.todo)delete S.todo[k];S.sample=false})}

$('#app').onclick=e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.act;
 if(b.dataset.tab){tab=+b.dataset.tab;render()}
 else if(a=='set')settings();
 else if(a=='new')open('建立新旅程？','<p>目前的旅程資料會清空，無法復原。主題會保留。</p>',()=>{S=blank();setTimeout(settings)},'清空並建立');
 else if(a=='swap'){fx.rev=!fx.rev;render()}
 else if(a=='rate')updateRate();
 else if(a=='top')$('nav').scrollIntoView({behavior:'smooth'});
 else if(a=='out'||a=='ret')editFlight(a);
 else if(a&&!more(a,b.dataset.id))dayAct(a,b.dataset.id)};
$('#app').onchange=e=>{if(e.target.dataset.chk){const[g,i]=e.target.dataset.chk.split(':');L()[g].find(x=>x.id==i).ok=e.target.checked;save();return render()}
 const id=e.target.dataset.done;if(!id)return;const d=D();d.plans.sun.find(x=>x.id==id).done=e.target.checked;save();render()};
$('#app').addEventListener('toggle',e=>{if(e.target.matches('.sticky'))sumOpen=e.target.open},true);
$('#app').oninput=e=>{if(e.target.id=='amt'){fx.amt=e.target.value;$('#res').innerHTML=result()}};
S.ratePair??=pair();save();render();if(!S.rateManual)updateRate();
setInterval(()=>{if(document.activeElement.id!='amt')render()},60000);
