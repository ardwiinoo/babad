/* ---------- inti permainan: keadaan, ekonomi, perang. Tidak menyentuh tampilan ---------- */
const KUNCI='babad-perang-v1';
let S=null,geser=0;
const kini=()=>Date.now()+geser;
const acak=n=>Math.random()*n|0,pilih=a=>a[acak(a.length)],jepit=(v,a,b)=>Math.max(a,Math.min(b,v));
/* tampilan mengisi ini untuk menampilkan pesan dan bunyi */
const KABAR={log:()=>{},bunyi:()=>{},berubah:()=>{},perang:()=>{}};
const wilayahDi=(x,y)=>{let b=0,m=1e9;WIL.forEach((w,i)=>{const d=Math.hypot(w.x-x,(w.y-y)*1.5);if(d<m){m=d;b=i}});return b};
const rs=id=>(S.riset[id]||0)*RISET[id].v;

/* ---------- mulai baru ---------- */
function mainBaru(nama,ri){
 const t=kini();
 S={v:1,nama,ri,t,mulai:t,res:{beras:600,kayu:600,batu:450,emas:250},permata:200,wahyu:5,
  b:{...Object.fromEntries(Object.keys(BANGUN).map(k=>[k,1])),keraton:2},antri:[],latih:{},
  pas:{inf:[100,0,0,0,0],kav:[80,0,0,0,0],pan:[100,0,0,0,0],kep:[40,0,0,0,0]},luka:Object.fromEntries(JENIS.map(j=>[j,[0,0,0,0,0]])),obat:null,
  riset:{},ris:null,hero:{gatot:{lv:1,xp:0,st:1},srikandi:{lv:1,xp:0,st:1},penangsang:{lv:1,xp:0,st:1},bondowoso:{lv:1,xp:0,st:1}},
  squad:[['srikandi','penangsang','gatot','bondowoso'],[],[]],bar:[],kota:[],titik:[],wil:WIL.map((w,i)=>i===ri?-1:i),
  kill:0,gugur:0,menang:0,kalah:0,lapor:[],misi:0,maksBegal:1,panggil:0,nambang:0,menangKota:0,perisai:t+3600e3,serbu:t+3600e3,perangRaja:t+200e3,id:1,bakar:0};
 const w=WIL[ri];S.x=w.x;S.y=w.y;
 WIL.forEach((w,i)=>{
  if(i!==ri)S.kota.push({id:S.id++,raja:true,w:i,n:w.raja,x:w.x,y:w.y,lv:8+acak(5),isi:1,harta:1,benteng:100,perisai:0,laju:.8+Math.random()*.5});
  w.ad.forEach((n,k)=>{const [x,y]=tempat((x,y)=>wilayahDi(x,y)===i&&Math.hypot(x-w.x,y-w.y)<620,190);S.kota.push({id:S.id++,w:i,n:'Adipati '+n,x,y,lv:(i===ri?2:3)+k*2+acak(2),isi:1,harta:1,benteng:100,perisai:0,laju:.7+Math.random()*.6})})});
 for(const j of ['beras','kayu','batu','emas'])for(let i=0;i<22;i++)titikBaru(j,1+acak(8));
 for(let i=0;i<56;i++)titikBaru('bandit',1+acak(12));
 /* yang gampang selalu ada di dekat rumah */
 for(const j of ['beras','kayu','batu','emas','bandit'])for(let l=1;l<3;l++)titikBaru(j,l,[S.x,S.y],420);
 S.daya=daya();return S}
/* cari tempat kosong di darat */
function tempat(syarat,jarak=80,dekat,rad){
 for(let c=0;c<900;c++){const j=c>500?jarak*.6:jarak;let x,y;
  if(dekat){const a=Math.random()*6.28,r=110+Math.random()*(rad*(1+c/300));x=dekat[0]+Math.cos(a)*r;y=dekat[1]+Math.sin(a)*r*.7}else{x=Math.random()*DW;y=Math.random()*DH}
  if(!didarat(x,y,42)||syarat&&!syarat(x,y))continue;
  if(GUNUNG.some(g=>Math.hypot(g.x-x,(g.y-30-y)*1.5)<130*g.k+20))continue;
  if(Math.hypot(S.x-x,S.y-y)<Math.max(j,130)||S.kota.some(k=>Math.hypot(k.x-x,k.y-y)<Math.max(j,120))||S.titik.some(k=>Math.hypot(k.x-x,k.y-y)<Math.min(j,80)))continue;
  return[x,y]}
 return dekat||[S.x+200,S.y]}
function titikBaru(j,lv,dekat,rad){const [x,y]=tempat(null,80,dekat,rad),o={id:S.id++,j,lv,x,y};if(j!=='bandit')o.isi=Math.round(500*Math.pow(1.55,lv));S.titik.push(o);return o}
const isiTitik=o=>Math.round(500*Math.pow(1.55,o.lv));

/* ---------- hitungan ---------- */
const hasilPer=id=>{const h=BANGUN[id].h,L=S.b[id];return {beras:1.5,kayu:1.6,batu:.75,emas:.7}[h]*Math.pow(L,1.75)*(1+rs('panen')/100)*(1+S.wil.reduce((n,o,i)=>n+(o===-1&&WIL[i].b===h?.15:0),0))};
const batas=()=>Math.round(2500*Math.pow(1.58,S.b.lumbung-1));
const lindung=()=>Math.round(batas()*.35);
const muatHero=h=>Math.round((60+40*S.b.keraton+8*((S.hero[h]?.lv||1)-1))*(1+rs('kapasitas')/100));
const maksBaris=()=>1+(S.riset.barisan||0);
const tampung=()=>Math.round(120*Math.pow(S.b.tabib,1.4));
const maksLatih=j=>40+30*S.b[TIPE[j].b];
const tierBuka=j=>BUKA_T.filter(l=>S.b[TIPE[j].b]>=l).length;
const hargaPas=(j,t,n)=>{const k=[1,2,4,8,15][t]*n,d={inf:[7,3,2,0],kav:[8,2,0,2],pan:[4,7,1,0],kep:[3,5,6,2]}[j],o={};Object.keys(RES).forEach((r,i)=>{if(d[i])o[r]=Math.ceil(d[i]*k)});if(t>1)o.emas=(o.emas||0)+Math.ceil(k*1.8);return o};
const lamaPas=(t,n)=>Math.max(3,Math.round(n*[.25,.4,.65,1,1.5][t]/(1+rs('latih')/100)));
const cukup=c=>Object.entries(c).every(([r,v])=>S.res[r]>=v);
const bayar=c=>{for(const [r,v] of Object.entries(c))S.res[r]-=v};
const kilat=d=>d<=60?0:Math.max(1,Math.ceil(d/45));/* permata untuk selesai sekarang; di bawah semenit gratis */
const xpNaik=l=>Math.round(60*Math.pow(1.28,l-1));
const dayaPas=p=>JENIS.reduce((n,j)=>n+p[j].reduce((m,v,t)=>m+v*DAYA_T[t],0),0);
const semuaPas=()=>{const o={};for(const j of JENIS)o[j]=S.pas[j].map((v,t)=>v+S.luka[j][t]*0);for(const b of S.bar)for(const u of b.u)u.p.forEach((v,t)=>o[HERO[u.h].t][t]+=v);return o};
function dayaRinci(){
 const o={Pasukan:dayaPas(semuaPas()),Bangunan:0,Riset:0,Hero:0};
 for(const k in S.b)o.Bangunan+=Math.round(BANGUN[k].p*Math.pow(S.b[k],1.7));
 for(const k in S.riset)o.Riset+=Math.round(70*Math.pow(S.riset[k],1.6)*(k==='barisan'?4:1));
 for(const k in S.hero)o.Hero+=Math.round(60*Math.pow(S.hero[k].lv,1.25)*(1+.2*(S.hero[k].st-1)));
 return o}
const daya=()=>Object.values(dayaRinci()).reduce((a,b)=>a+b,0);

/* pasukan lawan diturunkan dari levelnya, setara pemain yang keratonnya selevel */
const HERO_AI=Object.keys(HERO);
function pasukanAI(lv,kali=1,benih=0){
 const n=Math.round((60+40*lv+8*lv)*kali),t=BUKA_T.filter(l=>lv>=l).length-1;
 return JENIS.map((j,i)=>{const p=[0,0,0,0,0];p[t]=Math.round(n*.7);p[Math.max(0,t-1)]+=n-Math.round(n*.7);const c=HERO_AI.filter(h=>HERO[h].t===j);
  return{h:c[(benih+i)%c.length],lv:lv*2,st:1+(lv/5|0),p}})}
const kekuatanBegal=lv=>.32+lv*.018;
const lawanBegal=o=>pasukanAI(o.lv,kekuatanBegal(o.lv),o.id);
const lawanKota=k=>pasukanAI(k.lv,(k.raja?1.25:.85)*k.isi*(k.raja&&S.wil[k.w]!==k.w?.8:1),k.id);
const dayaKota=k=>Math.round(lawanKota(k).reduce((n,u)=>n+u.p.reduce((m,v,t)=>m+v*DAYA_T[t],0),0)*(k.isi?1:1)+BANGUN.keraton.p*8*Math.pow(k.lv,1.7));

/* ---------- perang: dua kubu, tiap kubu sampai 4 barisan yang dipimpin hero ---------- */
function ikatan(us){const c={};for(const u of us)for(const l of HERO[u.h].l)c[l]=(c[l]||0)+1;return Object.keys(c).filter(l=>c[l]>1)}
function kubu(us,bonus={}){
 const ik=ikatan(us),ia=ik.reduce((n,l)=>n+IKATAN[l].a,0),ih=ik.reduce((n,l)=>n+IKATAN[l].h,0);
 return us.map(u=>{const n=hitung(u.p),H=HERO[u.h],k=1+.022*((u.lv||1)-1)+.1*((u.st||1)-1),rt=n?u.p.reduce((m,v,t)=>m+v*TINGKAT[t],0)/n:1;
  return{h:u.h,t:H.t,p:[...u.p],awal:n,n,atk:rt*H.a*k*(1+ia+(bonus[H.t]||0)/100),hp:rt*H.h*k*(1+ih+(bonus.zirah||0)/100+(bonus.tembok||0)/100),st:{},buff:0,buffR:0,kill:0}})}
function tempur(A,B,bA,bB){
 const K=[kubu(A,bA),kubu(B,bB)],R=[],C=[0,0],puncak=[0,0];const hidup=s=>K[s].filter(u=>u.n>0);
 const kena=(s,u,o,k,ev)=>{const h=Math.min(o.n,Math.max(1,Math.round(u.n*u.atk*k/o.hp)));if(u.n<=0||o.n<=0)return 0;o.kena+=h;u.kill+=Math.min(h,o.n);ev.push([K[1-s].indexOf(o),h]);return h};
 for(let r=1;r<=20&&hidup(0).length&&hidup(1).length;r++){
  const ronde={ev:[],n:null};
  for(const s of [0,1])for(const u of K[s]){u.kena=0;for(const k in u.st)if(--u.st[k]<=0)delete u.st[k];if(u.buffR>0&&--u.buffR===0)u.buff=0}
  /* satu jurus per kubu tiap ronde, bergiliran sesuai urutan squad */
  for(const s of [0,1]){const u=K[s][(r-1)%K[s].length];if(!u||u.n<=0){C[s]=0;continue}
   const J=HERO[u.h].j,musuh=hidup(1-s),cek=J.s==='semua'?musuh:[J.s==='belakang'?musuh[musuh.length-1]:musuh.find(o=>o.st[J.picu])||musuh.slice().sort((a,b)=>b.n*b.hp-a.n*a.hp)[0]],sambung=cek.some(o=>o.st[J.picu]);
   C[s]=sambung?C[s]+1:0;puncak[s]=Math.max(puncak[s],C[s]);const kali=.19*J.k*(sambung?1.5+.15*(C[s]-1):1)*(1+u.buff),ev=[];
   for(const o of cek){kena(s,u,o,kali,ev);o.st[J.efek]=3}
   if(J.buff)for(const q of hidup(s)){q.buff=J.buff;q.buffR=4}
   if(J.tahan)u.tahan=4;
   ronde.ev.push({s,i:K[s].indexOf(u),j:1,kena:ev,combo:C[s]})}
  for(const s of [0,1])for(const u of K[s]){if(u.n<=0||u.st.kacau&&r%2)continue;
   const m=hidup(1-s),sasar=m.find(o=>o.t===TIPE[u.t].kuat)||(u.t==='kav'?m[m.length-1]:m[0]),ev=[];if(!sasar)continue;
   const k=.088*(1+u.buff)*(TIPE[u.t].kuat===sasar.t?1.35:1)*(u.t==='kep'?.72:1);kena(s,u,sasar,k,ev);
   if(u.t==='kep'){const o=m.find(o=>o!==sasar);if(o)kena(s,u,o,k*.6,ev)}
   ronde.ev.push({s,i:K[s].indexOf(u),kena:ev})}
  for(const s of [0,1])for(const u of K[s]){let k=u.kena;if(u.st.bakar)k+=u.awal*.015;if(u.st.darah)k+=u.awal*.015;if(u.tahan>0){u.tahan--;k*=.7}u.n=Math.max(0,Math.round(u.n-k))}
  ronde.n=[K[0].map(u=>u.n),K[1].map(u=>u.n)];ronde.st=[K[0].map(u=>Object.keys(u.st)),K[1].map(u=>Object.keys(u.st))];R.push(ronde)}
 const sisa=s=>K[s].reduce((n,u)=>n+u.n*u.hp,0),menang=!hidup(1).length?true:!hidup(0).length?false:sisa(0)>sisa(1)*1.05;
 const ringkas=s=>K[s].map(u=>{const f=u.awal?u.n/u.awal:0,hidupP=u.p.map(v=>Math.round(v*f));return{h:u.h,t:u.t,awal:u.awal,sisa:hitung(hidupP),p:hidupP,mati:u.p.map((v,t)=>v-hidupP[t]),kill:u.kill}});
 return{menang,R,k:[ringkas(0),ringkas(1)],combo:puncak}}
const bonusku=()=>({inf:rs('inf'),kav:rs('kav'),pan:rs('pan'),kep:rs('kep'),zirah:rs('zirah')});
const bonusAI=lv=>({inf:lv*2.5,kav:lv*2.5,pan:lv*2.5,kep:lv*2.5,zirah:lv*2.5});
const jumlahMati=a=>a.reduce((n,u)=>n+hitung(u.mati),0);

/* ---------- squad dan barisan ---------- */
const heroSibuk=h=>S.bar.some(b=>b.u.some(u=>u.h===h));
/* isi otomatis: tingkat tertinggi dulu, sampai batas bawaan tiap hero */
function isiSquad(q){const st={};for(const j of JENIS)st[j]=[...S.pas[j]];
 return q.filter(h=>S.hero[h]).map(h=>{const j=HERO[h].t;let s=muatHero(h);const p=[0,0,0,0,0];for(let t=4;t>=0&&s>0;t--){const n=Math.min(s,st[j][t]);p[t]=n;st[j][t]-=n;s-=n}return{h,lv:S.hero[h].lv,st:S.hero[h].st,p}}).filter(u=>hitung(u.p)>0)}
const dayaU=us=>us.reduce((n,u)=>n+u.p.reduce((m,v,t)=>m+v*DAYA_T[t],0),0);
/* taksiran jujur: jalankan simulasi yang sama beberapa kali tidak perlu, karena hasil tempur pasti */
const taksir=(us,lawan,bB)=>tempur(us,lawan,bonusku(),bB);
const laju=()=>62*(1+rs('langkah')/100);
const jarak=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function berangkat(us,tuju,aksi){
 if(S.bar.filter(b=>!b.musuh).length>=maksBaris())return'Semua jalur gerak terpakai. Riset Jalur Gerak untuk menambah.';
 if(!us.length)return'Squad ini belum punya pasukan.';if(us.some(u=>heroSibuk(u.h)))return'Hero di squad ini sedang bertugas.';
 for(const u of us)u.p.forEach((v,t)=>S.pas[HERO[u.h].t][t]-=v);
 const t=kini(),d=Math.max(4,jarak(S,tuju)/laju())*1000;
 if(aksi==='kota'&&S.perisai>t){S.perisai=0;KABAR.log('🛡️ Shield pecah karena kamu menyerang kastil lain.')}
 S.bar.push({id:S.id++,u:us,aksi,ke:tuju.id,x:tuju.x,y:tuju.y,ax:S.x,ay:S.y,dari:t,sampai:t+d,fase:'pergi',muat:{}});KABAR.berubah();return''}
function pulang(b,t=kini()){const p=posisi(b,t),d=Math.max(3,Math.hypot(p[0]-S.x,p[1]-S.y)/laju())*1000;b.fase='pulang';b.ax=p[0];b.ay=p[1];b.x=S.x;b.y=S.y;b.dari=t;b.sampai=t+d}
const posisi=(b,t=kini())=>{if(b.fase==='gali')return[b.x,b.y];const k=jepit((t-b.dari)/(b.sampai-b.dari),0,1);return[b.ax+(b.x-b.ax)*k,b.ay+(b.y-b.ay)*k]};
const muatan=us=>us.reduce((n,u)=>n+u.p.reduce((m,v,t)=>m+v*8*(1+t*.5),0),0);

function lukai(us,hasil,fatal){/* mati -> sebagian luka ke tabib, sisanya gugur */
 let ruang=tampung()-JENIS.reduce((n,j)=>n+hitung(S.luka[j]),0),luka=0,mati=0;
 hasil.forEach((u,i)=>{us[i].p=[...u.p];u.mati.forEach((v,t)=>{if(!fatal){const kembali=Math.round(v*.5);v-=kembali;us[i].p[t]+=kembali}let l=Math.round(v*(1-fatal));l=Math.min(l,Math.max(0,ruang));ruang-=l;S.luka[u.t][t]+=l;luka+=l;if(fatal)mati+=v-l;else us[i].p[t]+=v-l})});
 S.gugur+=mati;return[luka,mati]}
function xpHero(us,n){for(const u of us){const h=S.hero[u.h];if(!h)continue;h.xp+=n;while(h.xp>=xpNaik(h.lv)&&h.lv<S.b.candi*4){h.xp-=xpNaik(h.lv);h.lv++;KABAR.log('⭐ '+HERO[u.h].n+' naik ke level '+h.lv+'!')}h.xp=Math.min(h.xp,xpNaik(h.lv))}}
function lapor(o){o.t=kini();o.id=S.id++;o.baru=1;S.lapor.unshift(o);/* rekaman ronde hanya untuk 6 laporan terbaru supaya simpanan kecil */S.lapor.splice(30);S.lapor.forEach((l,i)=>{if(i>5&&l.h)delete l.h.R});return o}
const dapat=o=>{for(const [r,v] of Object.entries(o)){if(r in RES)S.res[r]+=v;else S[r]+=v}};

function tiba(b,t){
 const us=b.u;
 if(b.fase==='pulang'){for(const u of us)u.p.forEach((v,k)=>S.pas[HERO[u.h].t][k]+=v);dapat(b.muat);if(Object.keys(b.muat).length)KABAR.log('🏠 Pasukan pulang membawa '+tulis(b.muat)+'.');S.bar=S.bar.filter(o=>o!==b);return}
 if(b.fase==='gali'){const o=S.titik.find(o=>o.id===b.ke);b.muat[b.res]=(b.muat[b.res]||0)+b.jml;if(o){o.isi-=b.jml;if(o.isi<=5){S.titik=S.titik.filter(q=>q!==o);titikBaru(o.j,1+acak(8))}}S.nambang++;lapor({k:'gali',j:'⛏️ Selesai menambang',m:'Membawa '+tulis(b.muat)+'.'});pulang(b,t);return}
 if(b.aksi==='gali'){const o=S.titik.find(o=>o.id===b.ke);if(!o||S.bar.some(q=>q!==b&&q.fase==='gali'&&q.ke===o.id)){KABAR.log('Lahan sudah kosong, pasukan pulang.');pulang(b,t);return}
  b.res=o.j;b.jml=Math.round(Math.min(o.isi,muatan(us)));const v=(6+o.lv*5)*(1+rs('gali')/100);b.fase='gali';b.dari=t;b.sampai=t+b.jml/v*1000;return}
 if(b.aksi==='begal'){const o=S.titik.find(o=>o.id===b.ke);if(!o){KABAR.log('Sarang begal sudah kosong, pasukan pulang.');pulang(b,t);return}
  const musuh=lawanBegal(o),h=tempur(us,musuh,bonusku(),{}),[luka,mati]=lukai(us,h.k[0],0),k=jumlahMati(h.k[1]);S.kill+=k;let ht={};
  if(h.menang){const v=Math.round(190*Math.pow(1.36,o.lv));ht={beras:v,kayu:v,batu:Math.round(v*.7),emas:Math.round(v*.5)};if(o.lv>=S.maksBegal){ht.permata=10+o.lv*2;ht.wahyu=2+(o.lv>4?1:0)}else if(Math.random()<.45)ht.wahyu=1;b.muat=ht;S.maksBegal=Math.min(20,Math.max(S.maksBegal,o.lv+1));S.menang++;S.titik=S.titik.filter(q=>q!==o);titikBaru('bandit',1+acak(Math.min(20,Math.max(12,S.maksBegal+2))))}else S.kalah++;
  xpHero(us,Math.round((h.menang?26:9)*Math.pow(1.24,o.lv)));
  KABAR.perang(lapor({k:'perang',menang:h.menang,j:(h.menang?'✅ Menang':'❌ Kalah')+' lawan Sarang Begal Lv '+o.lv,lawan:'Begal Lv '+o.lv,h,luka,mati,kill:k,hadiah:ht}));pulang(b,t);return}
 if(b.aksi==='kota'){const q=S.kota.find(o=>o.id===b.ke);
  if(q.perisai>t||q.raja&&S.wil[q.w]===-1){KABAR.log('🛡️ '+q.n+' sedang dilindungi shield. Pasukan pulang.');pulang(b,t);return}
  const h=tempur(us,lawanKota(q),bonusku(),{...bonusAI(q.lv),tembok:q.lv*1.5}),[luka,mati]=lukai(us,h.k[0],h.menang?.2:.35),k=jumlahMati(h.k[1]);S.kill+=k;let ht={},ket='';
  const rusak=h.k[1].reduce((n,u)=>n+u.sisa,0)/Math.max(1,h.k[1].reduce((n,u)=>n+u.awal,0));q.isi=Math.max(.15,q.isi*(rusak+.35*(1-rusak)));q.kena=t;
  if(h.menang){const m=muatan(us),v=450*Math.pow(1.4,q.lv)*q.harta*(q.raja?1.6:1),tot=v*3.2,f=Math.min(1,m/tot);ht={beras:Math.round(v*f),kayu:Math.round(v*f),batu:Math.round(v*.7*f),emas:Math.round(v*.5*f)};q.harta*=.45;S.menang++;S.menangKota++;q.bakar=t+90e3;
   const kep=h.k[0].filter(u=>u.t==='kep').reduce((n,u)=>n+u.sisa,0)>0;
   if(q.raja){q.benteng-=kep?50:34;if(q.benteng<=0){takluk(q.w,-1);q.benteng=100;q.perisai=t+1800e3;ht.permata=80;ht.wahyu=8;ket='Wilayah '+WIL[q.w].n+' sekarang milikmu! Bonus produksi '+RES[WIL[q.w].b].n.toLowerCase()+' +15%.'}else ket='Benteng '+WIL[q.w].n+' tersisa '+q.benteng+'%. Serang lagi untuk merebut wilayahnya.'}
   else{q.perisai=t+600e3;ht.wahyu=2}
   b.muat=ht}else S.kalah++;
  xpHero(us,Math.round((h.menang?60:22)*Math.pow(1.22,q.lv)));q.dendam=(q.dendam||0)+1;
  KABAR.perang(lapor({k:'perang',menang:h.menang,j:(h.menang?'✅ Menang':'❌ Kalah')+' menyerang '+q.n,lawan:q.n,h,luka,mati,kill:k,hadiah:ht,ket}));pulang(b,t);return}
 if(b.aksi==='serbu'){/* musuh sampai di kastil kita */
  S.bar=S.bar.filter(o=>o!==b);if(S.perisai>t){KABAR.log('🛡️ Shield menahan serbuan '+b.n+'!');return}
  /* garnisun: semua hero yang ada di rumah, terbaik untuk tiap jenis, memimpin seluruh pasukan jenis itu */
  const jaga=JENIS.map(j=>{const c=Object.keys(S.hero).filter(h=>HERO[h].t===j&&!heroSibuk(h)).sort((a,b)=>S.hero[b].lv-S.hero[a].lv)[0]||Object.keys(HERO).find(h=>HERO[h].t===j),a=S.hero[c]&&!heroSibuk(c)?S.hero[c]:{lv:1,st:1};return{h:c,lv:a.lv,st:a.st,p:[...S.pas[j]]}}).filter(u=>hitung(u.p)>0);
  if(!jaga.length)jaga.push({h:'gatot',lv:1,st:1,p:[5,0,0,0,0]});
  const h=tempur(jaga,us,{...bonusku(),tembok:S.b.tembok*4},bonusAI(b.lv)),lama=jaga.map(u=>[...u.p]),[luka,mati]=lukai(jaga,h.k[0],.12),k=jumlahMati(h.k[1]);
  jaga.forEach((u,i)=>u.p.forEach((v,x)=>S.pas[HERO[u.h].t][x]=Math.max(0,S.pas[HERO[u.h].t][x]-(lama[i][x]-v))));S.kill+=k;let ket='',ht={};
  const q=S.kota.find(o=>o.id===b.ke);if(q)q.isi=Math.max(.2,q.isi*(h.menang?.4:.75));
  if(h.menang){S.menang++;const v=Math.round(200*Math.pow(1.42,b.lv));ht={beras:v,emas:Math.round(v*.5),wahyu:1};dapat(ht);ket='Rampasan dari penyerbu yang kabur.'}
  else{S.kalah++;const hilang={};for(const r in RES){const v=Math.round(Math.max(0,S.res[r]-lindung())*.2);if(v>0){S.res[r]-=v;hilang[r]=v}}S.bakar=t+90e3;S.perisai=t+1200e3;ket=(Object.keys(hilang).length?'Dijarah '+tulis(hilang)+'. ':'Simpananmu selamat di lumbung. ')+'Kamu dapat shield 20 menit untuk berbenah.'}
  KABAR.perang(lapor({k:'perang',bela:1,menang:h.menang,j:(h.menang?'🛡️ Berhasil menahan ':'🔥 Kastil dijebol ')+b.n,lawan:b.n,h,luka,mati,kill:k,hadiah:ht,ket}));return}}
function takluk(w,oleh){const lama=S.wil[w];S.wil[w]=oleh;if(oleh===-1)KABAR.log('👑 Wilayah '+WIL[w].n+' jatuh ke tanganmu!');else KABAR.log('⚔️ '+WIL[oleh].n+' merebut wilayah '+WIL[w].n+(lama>=0&&lama!==w?' dari '+WIL[lama].n:'')+'.');KABAR.peta&&KABAR.peta()}
const tulis=o=>Object.entries(o).filter(([,v])=>v).map(([r,v])=>(RES[r]?.i||{permata:'💎',wahyu:'✨'}[r])+' '+rb(v)).join('  ');
const rb=n=>n>=1e6?(n/1e6).toFixed(1)+'jt':n>=1e4?(n/1e3).toFixed(n>=1e5?0:1)+'rb':Math.floor(n).toLocaleString('id-ID');

/* ---------- jalannya waktu ---------- */
function detak(t=kini()){
 const dt=Math.max(0,(t-S.t)/1000);S.t=t;const pergi=dt>90;
 for(const id in BANGUN){const h=BANGUN[id].h;if(!h)continue;const b=batas();if(S.res[h]<b)S.res[h]=Math.min(b,S.res[h]+hasilPer(id)*dt)}
 for(const a of S.antri.filter(a=>a.sampai<=t)){S.b[a.b]++;S.antri=S.antri.filter(o=>o!==a);KABAR.log('🏗️ '+BANGUN[a.b].n+' naik ke level '+S.b[a.b]+'!');KABAR.bunyi('jadi');KABAR.jadi&&KABAR.jadi(a.b)}
 for(const j of JENIS){const l=S.latih[j];if(l&&l.sampai<=t){S.pas[j][l.t]+=l.n;S.tierMaks=Math.max(S.tierMaks||0,l.t);delete S.latih[j];KABAR.log(TIPE[j].i+' '+l.n+' '+TIPE[j].tk[l.t]+' siap tempur!');KABAR.bunyi('jadi')}}
 if(S.ris&&S.ris.sampai<=t){const id=S.ris.id;S.riset[id]=(S.riset[id]||0)+1;S.ris=null;KABAR.log('📜 Riset '+RISET[id].n+' level '+S.riset[id]+' selesai!');KABAR.bunyi('jadi')}
 if(S.obat&&S.obat.sampai<=t){for(const j of JENIS)S.obat.p[j].forEach((v,k)=>S.pas[j][k]+=v);S.obat=null;KABAR.log('🌿 Prajurit sudah sembuh dan kembali ke barisan.')}
 for(let k=0;k<4;k++)for(const b of [...S.bar])if(b.sampai<=t)tiba(b,b.aksi==='serbu'?t:b.sampai);
 for(const q of S.kota){q.isi=Math.min(1,q.isi+dt/1500);q.harta=Math.min(1,q.harta+dt/2400);q.lv=Math.min(q.raja?17:14,q.lv+0);q.tumbuh=(q.tumbuh||0)+dt*q.laju;const p=1500+q.lv*260;if(q.tumbuh>p){q.tumbuh-=p;if(q.lv<(q.raja?17:14))q.lv++}}
 /* raja lain saling rebut wilayah */
 if(t>S.perangRaja){S.perangRaja=t+(200+acak(160))*1000;rebutan(t)}
 /* serbuan ke kastil kita hanya saat bermain; selama pergi, kastil aman */
 if(pergi)S.serbu=Math.max(S.serbu,t+150e3);
 if(t>S.serbu){S.serbu=t+(420+acak(240))*1000;if(S.perisai<t&&!S.bar.some(b=>b.musuh))serbuan(t)}
 while(S.misi<MISI.length&&S.misiSiap!==S.misi&&MISI[S.misi].f(S)){S.misiSiap=S.misi;KABAR.bunyi('misi')}
 S.daya=daya()}
function rebutan(t){const p=[...new Set(S.wil.filter(w=>w>=0))];if(p.length<2)return;const a=pilih(p),milik=S.wil.map((w,i)=>w===a?i:-1).filter(i=>i>=0);
 const c=S.wil.map((w,i)=>i).filter(i=>S.wil[i]>=0&&S.wil[i]!==a).sort((x,y)=>Math.min(...milik.map(m=>jarak(WIL[m],WIL[x])))-Math.min(...milik.map(m=>jarak(WIL[m],WIL[y]))))[0];if(c===undefined)return;
 const kuat=o=>(S.kota.find(k=>k.raja&&k.w===o)?.lv||8)*(.6+Math.random()*.8),b=S.wil[c];S.bar.push({id:S.id++,musuh:1,hias:1,u:[],aksi:'hias',w:a,n:WIL[a].raja,ax:WIL[a].x,ay:WIL[a].y,x:WIL[c].x,y:WIL[c].y,dari:t,sampai:t+jarak(WIL[a],WIL[c])/45*1000,fase:'pergi',jadi:kuat(a)>kuat(b)?[c,a]:null});}
const tibaAsli=tiba;
tiba=function(b,t){if(b.aksi==='hias'){S.bar=S.bar.filter(o=>o!==b);if(b.jadi&&S.wil[b.jadi[0]]>=0&&S.wil[b.jadi[0]]!==b.jadi[1])takluk(...b.jadi);return}return tibaAsli(b,t)};
function serbuan(t){const c=S.kota.filter(q=>q.isi>.6&&q.lv<=S.b.keraton+1+(q.dendam?2:0)&&!(q.raja&&S.wil[q.w]===-1)).sort((a,b)=>jarak(a,S)-(a.dendam||0)*300-jarak(b,S)+(b.dendam||0)*300).slice(0,4);if(!c.length)return;
 const q=pilih(c),d=Math.max(35,jarak(q,S)/40)*1000;S.bar.push({id:S.id++,musuh:1,aksi:'serbu',ke:q.id,n:q.n,lv:q.lv,w:q.w,u:pasukanAI(q.lv,.62*q.isi,q.id),ax:q.x,ay:q.y,x:S.x,y:S.y,dari:t,sampai:t+d,fase:'pergi',muat:{}});KABAR.log('🚨 '+q.n+' berangkat menyerbu kastilmu! Tiba '+Math.round(d/1000)+' detik lagi.');KABAR.bunyi('awas')}

/* ---------- perintah pemain ---------- */
const AKSI={
 bangun(id){const L=S.b[id];if(L>=MAKS)return'Sudah level tertinggi.';if(S.antri.some(a=>a.b===id))return'Sedang dibangun.';if(S.antri.length>=2)return'Dua tukang sedang bekerja. Tunggu salah satunya selesai.';if(id!=='keraton'&&L>=S.b.keraton)return'Naikkan Keraton ke level '+(L+1)+' dulu.';
  if(id==='keraton'&&L>1&&S.b.tembok<L-1)return'Naikkan Tembok Benteng ke level '+(L-1)+' dulu.';const c=harga(id,L);if(!cukup(c))return'Bahan kurang.';bayar(c);const d=lamaBangun(id,L);S.antri.push({b:id,dari:kini(),sampai:kini()+d*1000});return''},
 latih(j,t,n){if(S.latih[j])return'Masih ada latihan berjalan.';if(t>=tierBuka(j))return'Tingkat ini belum terbuka.';n=Math.min(n,maksLatih(j));if(n<1)return'Pilih jumlah dulu.';const c=hargaPas(j,t,n);if(!cukup(c))return'Bahan kurang.';bayar(c);(S.dilatih||(S.dilatih={}))[j]=(S.dilatih[j]||0)+n;S.latih[j]={t,n,dari:kini(),sampai:kini()+lamaPas(t,n)*1000};return''},
 /* naikkan pasukan lama satu tingkat, bayar selisihnya */
 naikTier(j,t,n){if(S.latih[j])return'Masih ada latihan berjalan.';if(t+1>=tierBuka(j))return'Tingkat '+(t+2)+' belum terbuka.';n=Math.min(n,S.pas[j][t],maksLatih(j));if(n<1)return'Tidak ada pasukan T'+(t+1)+' di kastil.';const a=hargaPas(j,t+1,n),b=hargaPas(j,t,n),c={};for(const r in a)c[r]=Math.max(0,a[r]-(b[r]||0));if(!cukup(c))return'Bahan kurang.';bayar(c);S.pas[j][t]-=n;S.latih[j]={t:t+1,n,naik:1,dari:kini(),sampai:kini()+Math.ceil(lamaPas(t+1,n)*.6)*1000};return''},
 riset(id){const L=S.riset[id]||0;if(S.ris)return'Padepokan sedang meneliti.';if(L>=RISET[id].m)return'Riset sudah penuh.';if(S.b.padepokan<syaratRiset(id,L))return'Butuh Padepokan level '+syaratRiset(id,L)+'.';const c=hargaRiset(id,L);if(!cukup(c))return'Bahan kurang.';bayar(c);S.ris={id,dari:kini(),sampai:kini()+lamaRiset(id,L)*1000};return''},
 obati(){if(S.obat)return'Tabib sedang bekerja.';const n=JENIS.reduce((n,j)=>n+hitung(S.luka[j]),0);if(!n)return'Tidak ada yang terluka.';const c=hargaObat();if(!cukup(c))return'Bahan kurang.';bayar(c);S.obat={p:S.luka,dari:kini(),sampai:kini()+Math.max(3,n*.12/(1+rs('latih')/100))*1000};S.luka=Object.fromEntries(JENIS.map(j=>[j,[0,0,0,0,0]]));return''},
 cepat(o){const d=(o.sampai-kini())/1000,p=kilat(d);if(S.permata<p)return'Permata kurang.';S.permata-=p;o.sampai=kini()-1;return''},
 perisai(m,p){if(S.permata<p)return'Permata kurang.';S.permata-=p;S.perisai=Math.max(kini(),S.perisai)+m*60e3;return''},
 panggil(){if(S.wahyu<5)return'Butuh 5 Wahyu. Dapat dari begal, kastil, dan misi.';S.wahyu-=5;S.panggil++;const belum=Object.keys(HERO).filter(h=>!S.hero[h]);
  /* tiap pemanggilan ketiga dijamin hero baru selama masih ada yang belum dimiliki */
  const h=belum.length&&(S.panggil%3===1||Math.random()<.4)?pilih(belum):pilih(Object.keys(HERO)),lama=S.hero[h];if(!lama)S.hero[h]={lv:1,xp:0,st:1};else if(lama.st<5)lama.st++;else{S.wahyu+=3}
  S.hasilPanggil={h,baru:!lama,st:S.hero[h].st,penuh:lama&&lama.st>=5};return''},
 misi(){if(S.misiSiap!==S.misi||S.misi>=MISI.length)return'';const h=MISI[S.misi].h;dapat(h);S.misi++;KABAR.log('🎁 Hadiah misi: '+tulis(h));return''}};
const hargaObat=()=>{const o={beras:0,kayu:0};for(const j of JENIS)S.luka[j].forEach((v,t)=>{o.beras+=Math.ceil(v*3*[1,2,4,8,15][t]);o.kayu+=Math.ceil(v*1.5*[1,2,4,8,15][t])});return o};
/* cari sasaran terdekat; kalau tidak ada yang selevel, munculkan di sekitar kastil */
function cari(j,lv){const c=S.titik.filter(o=>o.j===j&&o.lv===lv&&!S.bar.some(b=>b.ke===o.id)).sort((a,b)=>jarak(a,S)-jarak(b,S));return c[0]&&jarak(c[0],S)<900?c[0]:titikBaru(j,lv,[S.x,S.y],420)}
function simpan(){try{localStorage.setItem(KUNCI,JSON.stringify(S))}catch(e){}}
function muat(){try{const d=JSON.parse(localStorage.getItem(KUNCI));if(d&&d.v===1){S=d;return true}}catch(e){}return false}
