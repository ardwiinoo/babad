/* ---------- main bareng: room sampai 9 kerajaan ----------
   Host menjalankan simulasi dan mengirim perubahan. Tamu hanya menggambar dan mengirim perintah. */
(()=>{
const KUNCI_KURSI=['name','ri','era','res','lapar','seen','kings','log','had','ruinT','visitor','selB','selT','alert','alertT','urgent','wasRest',
 'jurusManual','pesta','pestaCd','harga','barang','pusaka','azimat','restu','balas','ilmuTani','prisoners','suspect','karavan','takhta',
 'menang','mati_raja','mati_panglima','ada_raja','ada_panglima','upacara','selamatan','nextRaid','kalah'];
const WARNA=['#e0a030','#4ab87a','#3a8fd0','#d0453a','#a06ad0','#e07ab0'];
let ws=null,sesi=null,lobi=null,tujuan=null;
const host=()=>ROOM&&ROOM.host;
const el=(tag,teks,attr)=>{const e=document.createElement(tag);if(teks!==undefined)e.textContent=teks;Object.assign(e,attr||{});return e};
const kirim=m=>{if(ws?.readyState===1)ws.send(JSON.stringify(m))};

/* ---------- tampilan lobi dan obrolan ---------- */
const gaya=el('style',`#lobi{position:fixed;inset:0;background:#1c130df2;z-index:40;display:none;overflow:auto;padding:16px}
#lobi .isi{max-width:520px;margin:auto;display:grid;gap:10px;text-align:left}
#lobi label{display:grid;gap:4px}#lobi input,#lobi select,#obrol input{font:inherit;padding:7px;border-radius:6px;border:1px solid #9a7436;background:#120c08;color:#f3e6c8;min-width:0}
#lobi .baris2{display:flex;gap:8px;flex-wrap:wrap}.kode{font:700 30px monospace;letter-spacing:6px;color:#f0c868;user-select:all}
#obrol{position:fixed;right:8px;top:96px;width:min(280px,70vw);z-index:20;display:none;background:#1c130de8;border:1px solid #5a4020;border-radius:8px;padding:6px;font-size:13px}
#obrol .isi{max-height:150px;overflow:auto;overflow-wrap:anywhere}#obrol form{display:flex;gap:4px;margin-top:4px}#obrol input{flex:1}
#obrol.tutup .isi,#obrol.tutup form{display:none}`);
document.head.append(gaya);
const boxLobi=el('div',undefined,{id:'lobi'}),obrol=el('div',undefined,{id:'obrol',className:innerWidth<640?'tutup':''});
obrol.innerHTML='<button type="button">💬 Obrolan</button><div class="isi"></div><form><input maxlength="160" placeholder="Ketik pesan"><button>Kirim</button></form>';
document.body.append(boxLobi,obrol);
obrol.querySelector('button').onclick=()=>obrol.classList.toggle('tutup');
obrol.querySelector('form').onsubmit=e=>{e.preventDefault();const i=e.target.querySelector('input');if(i.value.trim())kirim({t:'chat',teks:i.value});i.value='';i.blur()};
/* tombol WASD jangan menggeser peta saat mengetik */
for(const e of ['keydown','keyup'])addEventListener(e,ev=>{if(ev.target.matches?.('input,select'))ev.stopImmediatePropagation()},true);
function tulisChat(nama,ri,teks){const d=el('div');d.append(el('b',nama+': ',{style:'color:'+WARNA[ri]}),teks);const isi=obrol.querySelector('.isi');isi.append(d);while(isi.children.length>60)isi.firstChild.remove();isi.scrollTop=1e6;
 if(obrol.classList.contains('tutup'))obrol.querySelector('button').textContent='💬 Obrolan •'}

const tombolMasuk=el('button','👥 Main Bareng (room)');tombolMasuk.id='bareng';
$('cont').before(tombolMasuk);
tombolMasuk.onclick=()=>{boxLobi.style.display='block';gambarLobi()};
let namaKu='';try{namaKu=localStorage.getItem('babad-nama')||''}catch(e){}
function gambarLobi(){
 const isi=el('div',undefined,{className:'isi'});isi.append(el('h2','Main Bareng'));
 if(!sesi){
  const nama=el('input',undefined,{id:'rnama',maxLength:16,value:namaKu,placeholder:'Namamu'}),kode=el('input',undefined,{id:'rkode',maxLength:5,placeholder:'Kode room',value:new URLSearchParams(location.search).get('room')||''});
  const mulaiSambung=t=>{namaKu=nama.value.trim();if(!namaKu){nama.focus();return}try{localStorage.setItem('babad-nama',namaKu)}catch(e){}
   sambung({t,nama:namaKu,kode:kode.value.trim().toUpperCase()})};
  const g1=el('div',undefined,{className:'baris2'});g1.append(el('button','Buat room',{id:'rbuat',onclick:()=>mulaiSambung('buat')}));
  const g2=el('div',undefined,{className:'baris2'});g2.append(kode,el('button','Gabung',{id:'rgabung',onclick:()=>mulaiSambung('gabung')}));
  isi.append(el('div','Sampai 9 pemain, masing-masing satu kerajaan di Jawa. Kerajaan yang tidak diisi dipegang AI.'),nama,g1,g2,el('button','Tutup',{onclick:()=>boxLobi.style.display='none'}));
 }else if(lobi){
  const aku=lobi.anggota.find(a=>a.id===sesi.aku);
  isi.append(el('div','Kode room (kasih ke teman):'),el('div',lobi.kode,{className:'kode',id:'kodeRoom'}));
  const pilih=el('select',undefined,{id:'rwil'});REG.forEach((r,i)=>{const dipakai=lobi.anggota.find(a=>a.ri===i&&a.id!==sesi.aku);pilih.append(el('option',r.n+(dipakai?' (dipakai '+dipakai.nama+')':''),{value:i,disabled:!!dipakai,selected:aku?.ri===i}))});
  pilih.onchange=()=>kirim({t:'pilih',ri:+pilih.value});
  const l=el('label','Wilayahmu');l.append(pilih);isi.append(l);
  for(const a of lobi.anggota)isi.append(el('div',(a.host?'👑 ':'• ')+a.nama+' — '+REG[a.ri].n+(a.online?'':' (terputus)'),{style:'color:'+WARNA[a.ri]}));
  isi.append(el('div',(9-lobi.anggota.length)+' kerajaan lain dipegang AI.',{style:'opacity:.7'}));
  if(aku?.host)isi.append(el('button','Mulai permainan',{id:'rmulai',onclick:mulaiHost}),el('div','Permainan jalan di perangkatmu: biarkan tab ini tetap terbuka.',{style:'opacity:.7;font-size:12px'}));
  else isi.append(el('div','Menunggu host memulai…'));
  isi.append(el('button','Keluar room',{onclick:()=>keluar()}));
 }else isi.append(el('div','Menyambung…'));
 boxLobi.replaceChildren(isi)}

/* ---------- sambungan ---------- */
function sambung(pertama){
 tujuan=pertama;sesi={};lobi=null;gambarLobi();
 buka(pertama)}
function buka(pertama){
 ws=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/ws');
 ws.onopen=()=>kirim(pertama);
 ws.onmessage=e=>terima(JSON.parse(e.data));
 ws.onclose=()=>{if(!sesi)return;
  if(sesi.token)setTimeout(()=>{if(sesi)buka({t:'ulang',kode:sesi.kode,token:sesi.token})},1500);
  else keluar('Tidak bisa menghubungi server.')}}
function keluar(pesan){
 const main=!!ROOM;if(!pesan)kirim({t:'keluar'});
 sesi=null;lobi=null;const s=ws;ws=null;setTimeout(()=>s?.close(),100);
 if(main){if(pesan)alert(pesan);location.reload();return}
 boxLobi.style.display='block';gambarLobi();if(pesan)boxLobi.firstChild.append(el('div',pesan,{style:'color:#ff8a70'}))}
function terima(m){
 if(!sesi)return;
 if(m.t==='masuk'){Object.assign(sesi,{aku:m.aku,token:m.token,kode:m.kode})}
 else if(m.t==='lobi'){lobi=m;if(!ROOM&&!m.mulai)gambarLobi()}
 else if(m.t==='galat')keluar(m.pesan);
 else if(m.t==='bubar')keluar(m.pesan);
 else if(m.t==='chat')tulisChat(m.nama,m.ri,m.teks);
 else if(m.t==='cmd'&&host())perintahTamu(m.dari,m.c);
 else if(m.t==='kembali'&&host())kirim({t:'untuk',id:m.dari,m:{t:'dunia',penuh:true,...rekam(true)}});
 else if(m.t==='dunia')terimaDunia(m);
 else if(m.t==='tanya')tanya(m)}

/* ---------- kursi ---------- */
function pasangKursi(){
 for(const k of KUNCI_KURSI){delete S[k];Object.defineProperty(S,k,{configurable:true,enumerable:false,get:()=>S.P[ME]?.[k],set:v=>{S.P[ME][k]=v}})}}
function siapkanRoom(isHost){
 ROOM={host:isHost,aku:0,vis:{},orang:{}};
 boxLobi.style.display='none';obrol.style.display='block'}
function mulaiHost(){
 kirim({t:'mulai'});
 const ang=lobi.anggota,aku=ang.find(a=>a.id===sesi.aku),manusia=ang.map(a=>a.ri+1);
 siapkanRoom(true);ROOM=Object.assign(ROOM,{aku:aku.ri+1});const r=ROOM;
 ROOM=null;newGame(aku.ri,aku.kerajaan);ROOM=r; /* dunia dibuat seperti mode biasa, lalu kursinya dibagi */
 S.units=S.units.filter(u=>u.side!==0&&!manusia.includes(u.side));S.blds=S.blds.filter(b=>!manusia.includes(b.side));
 const P={};
 for(const a of ang){const side=a.ri+1,res={gabah:0,beras:150,kayu:250,emas:40,batu:50};if(S.res.air!==undefined)res.air=S.res.air;for(const k in REG[a.ri].b)res[k]+=REG[a.ri].b[k];
  P[side]={name:a.kerajaan,ri:a.ri,era:0,res,seen:new Array(W*H).fill(0),log:[],had:false,selB:0,selT:-1,prisoners:[],harga:{},barang:{},restu:0,
   kings:REG.map((k,i)=>{const o=ang.find(x=>x.ri===i);return{i,n:o?o.kerajaan:k.n,rel:o?0:Math.round(Math.random()*30-10),st:'netral',pow:60+Math.random()*60,dead:false,found:!!o,cd:0}}).filter(k=>k.i!==a.ri)};
 }
 S.P=P;KURSI=manusia.sort((a,b)=>a-b);
 for(const a of ang){ROOM.orang[a.id]=a.ri+1;const side=a.ri+1,[px,py]=SPOT[a.ri];for(let i=0;i<4;i++)addUnit('warga',px-2+i,py+2,side);addUnit('tombak',px,py+3,side);ROOM.vis[side]=new Uint8Array(W*H)}
 pasangKursi();ME=ROOM.aku;vis=ROOM.vis[ME];
 perKursi(()=>{look();log('Dirikan Keraton, lalu jelajahi peta.')});
 rapikanLayar();pusatkan();mulaiDetak();
 setTimeout(()=>{kirim({t:'dunia',penuh:true,...rekam(true)})},150)}
function pusatkan(){const [x,y]=SPOT[ME-1],[px,py]=iso(x,y);cam={x:px-vw/2,y:py-vh/2};$('top').innerHTML='';hud();panel();drawLog()}
/* yang tidak masuk akal saat main bareng disembunyikan */
function rapikanLayar(){editing=false;placing=null;sel=[];const h=hud;if(!h.room){hud=function(){h();for(const b of $('top').querySelectorAll('button'))if(/^(1x|2x|Jeda|✏️ Atur)/.test(b.textContent))b.style.display='none'};hud.room=true}
 $('misi').style.display='none'}

/* ---------- langkah host: tetap jalan walau tab di belakang ---------- */
let detak=null;
function mulaiDetak(){
 let terakhir=performance.now(),rekamT=0;
 detak=new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),50)'],{type:'text/javascript'})));
 detak.onmessage=()=>{const kini=performance.now();let dt=Math.min(.5,(kini-terakhir)/1000);terakhir=kini;
  paused=false;
  while(dt>0){const d=Math.min(.05,dt);step(d);dt-=d}
  ME=ROOM.aku;vis=ROOM.vis[ME];
  if(kini-rekamT>120){rekamT=kini;if(ws&&ws.bufferedAmount<200000){const d=rekam(false);if(d)kirim({t:'dunia',...d})}}}}

/* ---------- aturan dunia saat main bareng ---------- */
window.duniaRoom=function(dt){
 if(!(S.time<S.nextSpawn)){S.nextSpawn=S.time+40;for(const [t,[,n]] of Object.entries(PREY))if(S.units.filter(u=>u.type===t).length<n)spawnBeast(t)}
 kembangAI(dt);bastionTick(dt);perangAI();
 let juara='';perKursi(()=>{if(!S.menang&&!S.kalah&&S.had&&S.kings.every(tunduk)){S.menang=true;juara=S.name}});
 if(juara)perKursi(()=>log('👑 '+juara+' mempersatukan Jawa!'));
 perKursi(side=>{
  if(S.kalah)return;
  for(const k of S.kings){const o=man(k.i+1)&&rajaDi(k.i+1,side);const perang=!!o&&o.st==='perang';if(perang&&!k.ancam&&k.st!=='perang'){log('⚔ '+k.n+' menyatakan perang!');S.alertT=S.time;const h=S.blds.find(b=>b.side===k.i+1&&b.type==='keraton');if(h)S.alert=[h.x,h.y]}k.ancam=perang}
  for(const k of S.kings){if(k.dead||man(k.i+1))continue;k.pow+=dt*.15;k.cd-=dt}
  if(S.had&&S.time>(S.nextRaid??(S.nextRaid=S.time+300))){S.nextRaid=S.time+210+Math.random()*120;
   const c=S.kings.filter(k=>!k.dead&&!man(k.i+1)&&(k.st==='perang'||k.st==='netral'));const k=c[Math.random()*c.length|0];if(k){k.st='perang';raid(k)}}
  const runtuh=S.had&&mine().some(b=>b.type==='keraton'&&b.ruin&&S.time-S.ruinT>120),habis=!S.units.some(u=>u.side===ME)&&!mine().some(b=>b.queue.length);
  if(runtuh||habis){S.kalah=true;const nama=S.name;S.units=S.units.filter(u=>u.side!==side);for(const b of mine()){b.ruin=true;b.done=false;b.queue=[];b.hp=0}
   for(const p of KURSI)if(p!==side){const q=rajaDi(p,side);if(q){q.dead=true;q.st='takluk'}}
   perKursi(()=>log('🏳 '+nama+' telah runtuh.'))}})};

/* ---------- perubahan dunia: hanya yang berubah yang dikirim ---------- */
const BESAR=new Set(['map','amt','road','seen']),DAFTAR=new Set(['units','blds']);
let cermin={},fxTerkirim=new WeakSet();
function beda(sumber,c,penuh){
 const d={};let ada=false;
 for(const k of Object.keys(sumber)){
  const v=sumber[k];if(v===undefined)continue;
  if(DAFTAR.has(k)){const lama=c[k]||(c[k]=new Map()),ubah=[],kini=new Set();
   for(const o of v){kini.add(o.id);let m=lama.get(o.id);if(!m)lama.set(o.id,m={});const x={};let a=false;
    for(const f in o){const s=JSON.stringify(o[f]);if(s!==undefined&&(penuh||m[f]!==s)){x[f]=o[f];a=true}m[f]=s}
    for(const f in m)if(!(f in o)||o[f]===undefined){if(m[f]!==undefined){x[f]=null;a=true}delete m[f]}
    if(a){x.id=o.id;ubah.push(x)}}
   const hilang=[];for(const id of lama.keys())if(!kini.has(id)){hilang.push(id);lama.delete(id)}
   if(penuh||ubah.length||hilang.length){d[k]={u:ubah,h:hilang};ada=true}}
  else if(BESAR.has(k)){let m=c[k];if(!m||penuh){c[k]=v.slice();d[k]={semua:v};ada=true}else{const u=[];for(let i=0;i<v.length;i++)if(m[i]!==v[i]){u.push(i,v[i]);m[i]=v[i]}if(u.length){d[k]={i:u};ada=true}}}
  else{const s=JSON.stringify(v);if(penuh||c[k]!==s){d[k]={v};ada=true}c[k]=s}}
 return ada?d:null}
function rekam(penuh){
 const c=penuh?{}:cermin,{P,...umum}=S,d=beda(umum,c,penuh),p={};
 for(const side of KURSI){const x=beda(P[side],c['P'+side]||(c['P'+side]={}),penuh);if(x)p[side]=x}
 const efek=[],jurus=[];
 for(const [daftar,ke] of [[fx,efek],[JFX,jurus]])for(const f of daftar)if(!fxTerkirim.has(f)){fxTerkirim.add(f);ke.push(f)}
 /* rekaman penuh untuk pemain yang kembali tidak boleh mengubah cermin bersama */
 if(!d&&!Object.keys(p).length&&!efek.length&&!jurus.length)return null;
 return {d:d||{},p,efek,jurus,kursi:KURSI,orang:ROOM.orang}}

/* ---------- tamu ---------- */
let sasaran=new Map();
function terapkan(tuju,d){
 for(const k in d){const x=d[k];
  if(DAFTAR.has(k)){const arr=tuju[k]||[],peta=new Map(arr.map(o=>[o.id,o]));
   for(const u of x.u){let o=peta.get(u.id);if(!o){o={...u};for(const f in o)if(o[f]===null&&f!=='job'&&f!=='home')delete o[f];peta.set(u.id,o);continue}
    for(const f in u){if(k==='units'&&(f==='x'||f==='y')&&Math.abs(u[f]-o[f])<2){const s=sasaran.get(o)||sasaran.set(o,{}).get(o);s[f]=u[f];continue}if(u[f]===null&&f!=='job')delete o[f];else o[f]=u[f]}}
   for(const id of x.h)peta.delete(id);tuju[k]=[...peta.values()]}
  else if(x.semua)tuju[k]=x.semua;else if(x.i){for(let i=0;i<x.i.length;i+=2)tuju[k][x.i[i]]=x.i[i+1]}else tuju[k]=x.v}}
function terimaDunia(m){
 if(!ROOM||ROOM.host){if(!m.penuh)return;
  siapkanRoom(false);ROOM.aku=m.orang[sesi.aku];KURSI=m.kursi;ME=ROOM.aku;
  ukuran(m.d.map.semua.length===96*72?96:128);S={P:{}};terapkan(S,m.d);for(const side of KURSI){S.P[side]={};terapkan(S.P[side],m.p[side])}
  pasangKursi();for(const side of KURSI)ROOM.vis[side]=new Uint8Array(W*H);vis=ROOM.vis[ME];
  /* pilihan di layar milik tamu sendiri */
  let selB=0,selT=-1;Object.defineProperty(S,'selB',{configurable:true,enumerable:false,get:()=>selB,set:v=>selB=v});Object.defineProperty(S,'selT',{configurable:true,enumerable:false,get:()=>selT,set:v=>selT=v});
  rapikanLayar();const r=ROOM;begin();ROOM=r;vis=ROOM.vis[ME];look();pusatkan();animasiTamu();return}
 if(m.penuh){S.units=[];S.blds=[];sasaran=new Map()}
 const kunciPanel=()=>JSON.stringify([S.blds.map(b=>[b.id,b.done,b.ruin,b.queue.length,b.tk,b.lv,!!b.laga,b.jenis,b.taruhan]),S.units.reduce((n,u)=>n+(u.side===ME?u.lvl||1:0),0),S.era,S.res&&Math.floor(S.res.kayu/20),S.kings.map(k=>k.st)]),lamaPanel=kunciPanel();
 terapkan(S,m.d);for(const side in m.p)terapkan(S.P[side],m.p[side]);
 for(const f of m.efek)fx.push(f);for(const f of m.jurus)JFX.push(f);
 if(lamaPanel!==kunciPanel())panel()}
function animasiTamu(){
 let t0=performance.now(),lihatT=0;
 const jalan=t=>{const dt=Math.min(.1,(t-t0)/1000);t0=t;
  S.time+=dt;const q=Math.min(1,dt*12);
  for(const [o,s] of sasaran){let sisa=false;for(const f of ['x','y'])if(s[f]!==undefined){o[f]+=(s[f]-o[f])*q;if(Math.abs(s[f]-o[f])<.01){o[f]=s[f];delete s[f]}else sisa=true}if(!sisa)sasaran.delete(o)}
  fx=fx.filter(f=>S.time<f.t+f.d);JFX=JFX.filter(f=>S.time<f.t+(f.d||1));
  lihatT-=dt;if(lihatT<=0){lihatT=.3;look()}
  requestAnimationFrame(jalan)};
 requestAnimationFrame(jalan)}

/* ---------- perintah tamu ---------- */
const tamu=()=>ROOM&&!ROOM.host;
let diam=false,asal=null;
const pilihan=()=>({sel,selB:S.selB,selT:S.selT,tab,placing});
const perintah=c=>{kirim({t:'cmd',c})};
kirimPerang=a=>perintah({f:'perang',a});
const commandAsli=command,placeAsli=place,paintAsli=paint,modalAsli=modal;
command=(x,y)=>{if(!tamu())return commandAsli(x,y);if(diam)return;asal={f:'command',a:[x,y],...pilihan()};perintah(asal);fx.push({k:'mark',x,y,t:S.time,d:.7,c:'#9fe870'})};
place=(type,x,y)=>{if(!tamu())return placeAsli(type,x,y);if(diam)return;perintah({f:'place',a:[type,x,y],...pilihan()});if(!LINE.includes(type)){placing=null;panel()}};
paint=(type,x,y)=>{if(!tamu())return paintAsli(type,x,y);if(!diam)perintah({f:'paint',a:[type,x,y]})};
/* jendela pilihan: milik host dikirim ke tamu, tidak pernah menjeda dunia */
let tangkap=null;
modal=function(title,text,choices,who){
 if(!ROOM)return modalAsli(title,text,choices,who);
 if(tangkap){tangkap.push({title,text,choices:choices||[['Tutup']]});return}
 if(tamu()&&diam)return;
 if(host()&&!diKlik){log('📜 '+title);return}
 modalAsli(title,text,choices,who);paused=false};
let diKlik=false;
const labelTombol=b=>b.firstChild?.textContent||b.textContent;
document.addEventListener('click',e=>{
 if(!ROOM)return;const b=e.target.closest?.('button');if(!b)return;
 const w=b.closest('#acts')?'acts':b.closest('#box')?'box':b.id==='lariBtn'?'lari':null;
 diKlik=true;setTimeout(()=>diKlik=false,0);
 if(!tamu()||!w)return;
 const i=w==='lari'?0:[...$(w).querySelectorAll('button')].indexOf(b),c={f:w,i,label:labelTombol(b),...pilihan()};
 if(w==='box'&&b.dataset.tanya)return;
 if(w==='acts')asal=c;
 perintah(c);
 diam=true;setTimeout(()=>diam=false,0)},true);
function tanya(m){
 modalAsli(m.title,m.text,m.labels.map(l=>[l,()=>perintah({f:'jawab',asal:m.asal,label:l})]));paused=false;
 for(const b of $('box').querySelectorAll('button'))b.dataset.tanya=1}
function cariTombol(wadah,c){const a=[...wadah.querySelectorAll('button')];return a[c.i]&&labelTombol(a[c.i])===c.label?a[c.i]:a.find(b=>labelTombol(b)===c.label)}
function perintahTamu(dari,c){
 const side=ROOM.orang[dari];if(!side||!c||S.P[side].kalah)return;
 const simpan={ME,sel,placing,tab,cam:{...cam}},isiBox=[...$('box').childNodes],tampil=$('modal').style.display;
 const angka=a=>Array.isArray(a)&&a.every(v=>typeof v==='number'?isFinite(v):typeof v==='string'&&Object.hasOwn(B,v));
 try{
  ME=side;vis=ROOM.vis[side];
  const jalankan=c=>{
   sel=(Array.isArray(c.sel)?c.sel:[]).slice(0,200).filter(id=>byId(id)?.side===side);
   S.selB=S.blds.find(b=>b.id===c.selB&&(b.side===side||S.seen[idx(b.x,b.y)]))?.id||0;S.selT=Number.isInteger(c.selT)?c.selT:-1;
   tab=KAT.some(k=>k.id===c.tab)?c.tab:'rakyat';placing=Object.hasOwn(B,c.placing)?c.placing:null;
   if((c.f==='command'||c.f==='place'||c.f==='paint')&&!angka(c.a))return;
   if(c.f==='command')commandAsli(c.a[0],c.a[1]);
   else if(c.f==='place')placeAsli(...c.a);
   else if(c.f==='paint')paintAsli(...c.a);
   else if(c.f==='acts'){panel();cariTombol($('acts'),c)?.onclick?.()}
   else if(c.f==='box'){diplomacy();cariTombol($('box'),c)?.onclick?.()}
   else if(c.f==='lari')$('lariBtn')?.onclick?.();
   else if(c.f==='perang')perintahPerang(c.a)};
  tangkap=[];
  if(c.f==='jawab'&&c.asal){jalankan(c.asal);const q=tangkap.at(-1);tangkap=[];q?.choices.find(x=>x[0]===c.label)?.[1]?.()}
  else jalankan(c);
  const q=tangkap.at(-1);tangkap=null;
  if(q)kirim({t:'untuk',id:dari,m:{t:'tanya',title:q.title,text:String(q.text||''),labels:q.choices.map(x=>x[0]),asal:c.f==='jawab'?c.asal:c}});
 }catch(e){console.error(e)}
 tangkap=null;ME=simpan.ME;vis=ROOM.vis[ME];sel=simpan.sel;placing=simpan.placing;tab=simpan.tab;cam=simpan.cam;paused=false;
 $('box').replaceChildren(...isiBox);$('modal').style.display=tampil;panel();hud()}
if(new URLSearchParams(location.search).get('room'))tombolMasuk.click();
})();
