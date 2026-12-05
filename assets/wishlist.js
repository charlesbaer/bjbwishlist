// Shared wish list engine. Each page sets window.WISHLIST = { list, items, ... } and then loads this file.
// ▼▼ Apps Script web app URL (ends in /exec). One deployment serves every list. See README.md. ▼▼
const API_URL = 'https://script.google.com/macros/s/AKfycbwgRU-Hcj4U3UV3BP7F3wIm73n1PDPujYWUqjCkgxTBuCBT9pXnrf11FZoVUxPxlt697w/exec';
// ▲▲ ---------------------------------------------------------------------------------------- ▲▲
{
const W=window.WISHLIST||{};
const LIST=W.list||'bjb';
const ITEMS=W.items||[];
const STAMP=W.stamp||'PURCHASED';
const MARK=W.markLabel||'Mark purchased';
// Browser storage keys are per list, because every page shares the github.io origin.
// The original list keeps its old unprefixed keys so existing Undo tokens keep working.
const K=LIST==='bjb'?'wl-':'wl-'+LIST+'-';
const POLL_MS = 30000;
const ART={
 gift:`<svg viewBox="0 0 200 160"><rect x="44" y="62" width="112" height="84" rx="8" fill="#2f6fd6"/><rect x="36" y="46" width="128" height="26" rx="6" fill="#4b8bf0"/><rect x="92" y="46" width="16" height="100" fill="#e8eef9"/><path d="M100 46c-18-30-48-20-34-4 6 7 22 6 34 4zM100 46c18-30 48-20 34-4-6 7-22 6-34 4z" fill="#e8eef9" stroke="#c9d6ee" stroke-width="2"/><circle cx="100" cy="46" r="7" fill="#c9d6ee"/></svg>`,
 ornament:`<svg viewBox="0 0 200 160"><path d="M100 6v20" stroke="#c9d6ee" stroke-width="3"/><rect x="88" y="24" width="24" height="14" rx="3" fill="#d4af37"/><circle cx="100" cy="90" r="56" fill="#1f5fc9"/><path d="M46 80q54 24 108 0M48 104q52 22 104 0" fill="none" stroke="#e8eef9" stroke-width="7"/><circle cx="80" cy="66" r="10" fill="#fff" opacity=".45"/></svg>`,
 airpods:`<svg viewBox="0 0 200 160"><path d="M46 92V70a54 54 0 01108 0v22" fill="none" stroke="#e7dccb" stroke-width="12" stroke-linecap="round"/><path d="M54 66a46 46 0 0192 0" fill="none" stroke="#c9bba5" stroke-width="3"/><rect x="26" y="84" width="40" height="58" rx="18" fill="#efe6d6"/><rect x="134" y="84" width="40" height="58" rx="18" fill="#efe6d6"/><rect x="58" y="92" width="12" height="42" rx="6" fill="#d2c4ad"/><rect x="130" y="92" width="12" height="42" rx="6" fill="#d2c4ad"/></svg>`,
 hoody:`<svg viewBox="0 0 200 160"><path d="M72 30c4-16 52-16 56 0l38 16 18 64-20 6-14-36v70H50V80l-14 36-20-6 18-64z" fill="#1b2026"/><path d="M78 30c0 22 44 22 44 0" fill="#2a3139"/><path d="M100 46v100" stroke="#7d8894" stroke-width="3"/><path d="M66 112h26M108 112h26" stroke="#3a434d" stroke-width="4" stroke-linecap="round"/><circle cx="84" cy="72" r="6" fill="#7d8894"/></svg>`,
 camera:`<svg viewBox="0 0 200 160"><rect x="76" y="20" width="48" height="122" rx="14" fill="#1d1f22"/><circle cx="100" cy="52" r="20" fill="#3b4148"/><circle cx="100" cy="52" r="12" fill="#5f88b6"/><circle cx="95" cy="47" r="4" fill="#cfe3f5"/><rect x="86" y="84" width="28" height="34" rx="5" fill="#3a4a5c"/><rect x="92" y="126" width="16" height="6" rx="3" fill="#d92b2b"/></svg>`,
 pants:`<svg viewBox="0 0 200 160"><path d="M62 16h76l6 128h-30l-14-92-14 92H56z" fill="#22344d"/><path d="M62 16h76v14H62z" fill="#31476a"/><path d="M96 22l-4 14M104 22l4 14" stroke="#fff" stroke-width="2"/><path d="M70 70l8 6M126 64l-6 8M74 110l7 4M124 104l-7 6" stroke="#e9eef5" stroke-width="3" stroke-linecap="round"/></svg>`,
 blanket:`<svg viewBox="0 0 200 160"><path d="M60 40c20-14 60-14 80 0" fill="none" stroke="#f29c52" stroke-width="4" stroke-linecap="round" opacity=".55"/><path d="M70 26c15-9 45-9 60 0" fill="none" stroke="#f29c52" stroke-width="4" stroke-linecap="round" opacity=".35"/><rect x="30" y="58" width="140" height="70" rx="16" fill="#8fbfb4"/><path d="M30 84h140M30 104h140" stroke="#6fa79a" stroke-width="3"/><rect x="30" y="58" width="140" height="18" rx="9" fill="#a7cfc5"/><path d="M58 64v58M86 64v58M114 64v58M142 64v58" stroke="#7fb3a7" stroke-width="2" stroke-dasharray="4 5"/><path d="M170 112c14 0 14 22 2 26" fill="none" stroke="#2b3a4a" stroke-width="3"/><rect x="164" y="134" width="16" height="10" rx="3" fill="#2b3a4a"/><circle cx="156" cy="118" r="5" fill="#d92b2b"/></svg>`,
 insoles:`<svg viewBox="0 0 200 160"><g transform="rotate(-12 70 80)"><path d="M70 18c20 0 30 16 30 34 0 16-8 24-8 40 0 22 6 34-22 46-26-10-22-26-22-46 0-18-8-28-8-44 0-18 10-30 30-30z" fill="#1f2a36"/><path d="M70 30c13 0 20 11 20 24 0 12-6 18-6 32" fill="none" stroke="#d4a72c" stroke-width="5" stroke-linecap="round"/><path d="M58 104c4 14 20 16 24 0" fill="none" stroke="#4a5a6c" stroke-width="3"/></g><g transform="rotate(12 130 80)"><path d="M130 18c-20 0-30 16-30 34 0 16 8 24 8 40 0 22-6 34 22 46 26-10 22-26 22-46 0-18 8-28 8-44 0-18-10-30-30-30z" fill="#1f2a36"/><path d="M130 30c-13 0-20 11-20 24 0 12 6 18 6 32" fill="none" stroke="#d4a72c" stroke-width="5" stroke-linecap="round"/><path d="M142 104c-4 14-20 16-24 0" fill="none" stroke="#4a5a6c" stroke-width="3"/></g></svg>`,
 puffer:`<svg viewBox="0 0 200 160"><path d="M72 24l28 8 28-8 34 16 24 70-20 8-16-38v74H50V80l-16 38-20-8 24-70z" fill="#1f3b5c"/><path d="M50 58h100M50 82h100M50 106h100M50 130h100" stroke="#2d5480" stroke-width="5"/><path d="M38 62l-10 30M162 62l10 30" stroke="#2d5480" stroke-width="5"/><path d="M80 20c6 10 34 10 40 0l-4-8H84z" fill="#2d5480"/><path d="M100 32v118" stroke="#9fb3c4" stroke-width="3"/><circle cx="122" cy="46" r="4" fill="#e9eef5"/></svg>`,
 hoodie2:`<svg viewBox="0 0 200 160"><path d="M72 30c4-16 52-16 56 0l38 16 18 64-20 6-14-36v70H50V80l-14 36-20-6 18-64z" fill="#2c4466"/><path d="M78 30c0 22 44 22 44 0" fill="#3b5780"/><path d="M92 50v18M108 50v18" stroke="#e9eef5" stroke-width="3" stroke-linecap="round"/><path d="M70 104h60v24H70z" fill="#3b5780" rx="6"/><path d="M84 88l8 6M116 84l-6 8" stroke="#e9eef5" stroke-width="3" stroke-linecap="round"/></svg>`
};
const pick={};ITEMS.forEach(i=>{if(i.colors)pick[i.id]=0});
let bought={},spoil=false,online=false,current=null,busy=false;
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>'$'+(Number.isInteger(n)?n:n.toFixed(2));
const fmtDate=d=>{const t=new Date(d+'T12:00:00');return isNaN(t)?esc(d):t.toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'})};
const link=i=>i.colors?`${i.base}?variant=${i.colors[pick[i.id]][2]}`:i.url;
const store={get(k){try{return localStorage.getItem(k)}catch(_){return null}},set(k,v){try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(_){}}};
// Undo tokens are kept per browser: only the device that marked an item can undo it.
const tokens=(()=>{try{return JSON.parse(store.get(K+'tokens')||'{}')||{}}catch(_){return{}}})();
const saveTokens=()=>store.set(K+'tokens',JSON.stringify(tokens));
spoil=store.get(K+'spoil')==='1';
$('#spoil').checked=spoil;

function render(){
 const total=ITEMS.reduce((s,i)=>s+(i.price??i.retail??0),0);
 const nb=ITEMS.filter(i=>bought[i.id]).length;
 $('#stats').innerHTML=!ITEMS.length?'':`<span><b>${ITEMS.length}</b>gifts</span><span><b>about ${money(Math.round(total))}</b>total</span>`+(spoil?`<span><b>${nb} of ${ITEMS.length}</b>bought</span>`:'');
 $('#grid').innerHTML=!ITEMS.length?`<div class="empty">${W.empty||'No gifts yet — check back soon!'}</div>`:ITEMS.map(i=>{
  const b=spoil&&bought[i.id];
  const price=i.price!=null?`${money(i.price)}${i.was?`<s>${money(i.was)}</s>`:''}`:`<span style="font-size:15px">Price varies</span>`;
  const sw=i.colors?`<div class="swatches"><span>Color:</span>${i.colors.map((c,k)=>`<button class="sw" data-sw="${i.id}" data-k="${k}" aria-pressed="${pick[i.id]===k}"><i style="background:${c[1]}"></i>${c[0]}</button>`).join('')}</div>`:(i.colorsNote?`<div class="hint">${i.colorsNote}</div>`:'');
  const status=b?`<div class="bought"><span>✓ Bought ${fmtDate(b.date)} by ${esc(b.email)}</span>${tokens[i.id]&&online?`<button class="link" data-undo="${i.id}">Undo</button>`:''}</div>`:'';
  return `<article class="card"><div class="art"><span class="store">${i.store}</span>${i.size?`<span class="size">${i.size}</span>`:''}${ART[i.art]||ART.gift}${b?`<span class="stamp">${STAMP}</span>`:''}</div>
  <div class="body"><div class="row"><h2>${i.name}</h2><span class="price">${price}</span></div>
  <p class="desc">${i.desc}</p>${sw}${i.hint?`<div class="hint">${i.hint}</div>`:''}${status}
  <div class="actions"><a class="btn" href="${link(i)}" target="_blank" rel="noopener">View at ${i.store} ↗</a>
  ${b?'':`<button class="btn primary" data-mark="${i.id}" ${online?'':'disabled'}>${MARK}</button>`}</div></div></article>`}).join('');
}

async function api(body){
 if(body)body={...body,list:LIST};
 const opts=body?{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(body)}:{};
 const url=body?API_URL:API_URL+(API_URL.includes('?')?'&':'?')+'list='+encodeURIComponent(LIST)+'&t='+Date.now();
 const res=await fetch(url,{...opts,redirect:'follow'});
 if(!res.ok)throw new Error('http_'+res.status);
 return res.json();
}

async function load(){
 if(busy)return;
 try{
  const r=await api();
  if(!r.ok)throw new Error(r.error||'error');
  bought=r.purchases||{};
  // Forget undo tokens for items that are no longer marked (e.g. owner cleared the row).
  let changed=false;for(const id in tokens)if(!bought[id]){delete tokens[id];changed=true}
  if(changed)saveTokens();
  online=true;$('#status').textContent='Up to date — purchases refresh every 30 seconds.';
 }catch(_){
  online=false;$('#status').textContent='Purchase status can’t be reached right now. Try again in a minute.';
 }
 render();
}

$('#spoil').addEventListener('change',e=>{spoil=e.target.checked;store.set(K+'spoil',spoil?'1':'0');render()});
$('#grid').addEventListener('click',async e=>{
 const s=e.target.closest('[data-sw]');if(s){pick[s.dataset.sw]=+s.dataset.k;render();return}
 const m=e.target.closest('[data-mark]');if(m){openDlg(m.dataset.mark);return}
 const u=e.target.closest('[data-undo]');
 if(u){
  const id=u.dataset.undo;u.disabled=true;busy=true;
  try{
   const r=await api({action:'undo',id,token:tokens[id]});
   if(!r.ok)throw new Error(r.error);
   delete bought[id];delete tokens[id];saveTokens();
  }catch(_){$('#status').textContent='Couldn’t undo — try again.'}
  finally{busy=false;render()}
 }
});
function openDlg(id){
 current=ITEMS.find(i=>i.id===id);
 $('#dlgTitle').textContent='Mark purchased: '+current.name;
 $('#fDate').value=new Date().toLocaleDateString('en-CA');$('#fErr').textContent='';
 $('#fEmail').value=store.get('wl-email')||'';
 $('#dlg').showModal();
}
$('#cancel').addEventListener('click',()=>$('#dlg').close());
$('#form').addEventListener('submit',async e=>{
 e.preventDefault();
 const date=$('#fDate').value,email=$('#fEmail').value.trim();
 if(!date||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){$('#fErr').textContent='Add a date and a valid email.';return}
 $('#save').disabled=true;busy=true;
 try{
  const r=await api({action:'mark',id:current.id,item:current.name,date,email});
  if(!r.ok){
   if(r.error==='already_purchased'){
    $('#fErr').textContent='Someone already marked this one as bought. Please pick another gift!';
    busy=false;await load();return;
   }
   $('#fErr').textContent=r.error==='busy'?'Lots of activity right now — please try again.':'Couldn’t save — please check the date and email.';
   return;
  }
  tokens[current.id]=r.token;saveTokens();store.set('wl-email',email);
  const [a,b]=email.split('@');
  bought[current.id]={date,email:a.slice(0,2)+'•••@'+b,item:current.name};
  $('#dlg').close();
  if(!spoil){spoil=true;$('#spoil').checked=true;store.set(K+'spoil','1')}
  render();
 }catch(_){
  $('#fErr').textContent='Couldn’t save — please try again.';
 }finally{$('#save').disabled=false;busy=false}
});

render();
if(!API_URL){
 $('#status').textContent='Purchase tracking isn’t set up yet (API_URL is empty).';
}else{
 load();
 setInterval(()=>{if(!document.hidden)load()},POLL_MS);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)load()});
}
}
