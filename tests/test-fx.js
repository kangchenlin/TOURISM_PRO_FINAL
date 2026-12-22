// 測試匯率備援：主要來源失敗時改用備用來源（以模擬的 fetch 測試，不實際連網）
const fs=require('fs'),vm=require('vm');
const src=fs.readFileSync(process.argv[2]||'app.js','utf8').replace(/^[\s\S]*?<script>([\s\S]*)<\/script>[\s\S]*$/,'$1');
const el=()=>new Proxy(function(){},{get:(t,k)=>['scrollLeft','offsetLeft','offsetWidth','clientWidth'].includes(k)?0:k=='style'?{setProperty(){}}:k=='elements'?{}:el(),set:()=>true,apply:()=>el()});
let calls=[],mode;
const fetchStub=async u=>{calls.push(u);const fail=()=>{throw new Error('blocked')};
 if(u.includes('open.er-api')){if(mode=='all'||mode=='fallback')fail();return{json:async()=>({result:'success',rates:{TWD:0.2063},time_last_update_unix:1797500000})}}
 if(u.includes('jsdelivr')){if(mode=='all'||mode=='second')fail();return{json:async()=>({date:'2026-12-18',jpy:{twd:0.2071},eur:{twd:35.2}})}}
 if(mode=='all')fail();return{json:async()=>({date:'2026-12-18',jpy:{twd:0.2055}})}};
const ctx=vm.createContext({document:{documentElement:{style:{setProperty(){}}},querySelector:el,querySelectorAll:()=>[],activeElement:{}},localStorage:{getItem:()=>null,setItem(){}},setInterval(){},setTimeout,clearTimeout,fetch:fetchStub,AbortController,console,Intl,Date,Math,JSON,Object,Array,String,Number,FormData:function(){}});
vm.runInContext(src,ctx);const run=c=>vm.runInContext(c,ctx);
(async()=>{let bad=0;const ok=(c,m)=>{if(!c){bad++;console.log('✗ '+m)}};
 for(const [m,want,n] of [['first',0.2063,1],['fallback',0.2071,2],['second',0.2063,1]]){mode=m;calls=[];const r=await run('getRate("JPY","TWD")');ok(r&&r.rate==want,`${m}：匯率 ${r&&r.rate}，預期 ${want}`)}
 mode='fallback';calls=[];let r=await run('getRate("JPY","TWD")');ok(calls.length==2,'主要來源失敗時應改試備用來源');
 mode='all';r=await run('getRate("JPY","TWD")');ok(r===null,'三個來源都失敗應回傳 null');
 mode='fallback';await run('S=sample();S.cur="JPY";S.home="TWD";S.ratePair="JPY/TWD";S.rateManual=false;updateRate()');await new Promise(s=>setTimeout(s,50));
 ok(run('S.rate')==0.2071&&run('S.rateAt')=='2026-12-18','updateRate 應套用備用來源的匯率');
 console.log(bad?'失敗':'匯率備援測試通過');process.exit(bad?1:0)})();
