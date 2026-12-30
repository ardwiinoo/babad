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
 S={nama,ri,t,mulai:t,res:{beras:600,kayu:600,batu:450,emas:250},permata:200,wahyu:5,
  b:{...Object.fromEntries(Object.keys(BANGUN).map(k=>[k,1])),keraton:2},antri:[],latih:{},
  pas:{inf:[100,0,0,0,0],kav:[80,0,0,0,0],pan:[100,0,0,0,0],kep:[40,0,0,0,0]},luka:Object.fromEntries(JENIS.map(j=>[j,[0,0,0,0,0]])),obat:null,
  riset:{},ris:null,hero:{gatot:{lv:1,xp:0,st:1},srikandi:{lv:1,xp:0,st:1},penangsang:{lv:1,xp:0,st:1},bondowoso:{lv:1,xp:0,st:1}},
  squad:[['srikandi','penangsang','gatot','bondowoso'],[],[],[],[]],bar:[],kota:[],titik:[],wil:WIL.map((w,i)=>i===ri?-1:i),
  kill:0,gugur:0,menang:0,kalah:0,lapor:[],misi:0,maksBegal:1,panggil:0,nambang:0,menangKota:0,perisai:t+3600e3,serbu:t+3600e3,perangRaja:t+200e3,id:1,bakar:0,gp:1,tele:2,teleGratis:0,ikutBas:0,sejarah:[],intel:{},huni:0,sergap:t+900e3,bst:bstBaru(t),v:3};
 const w=WIL[ri];S.x=S.y=-9999;[S.x,S.y]=tempat(null,300,[w.x,w.y],1500,680);
 WIL.forEach((w,i)=>{
  if(i!==ri){const [rx,ry]=tempat(null,420,[w.x,w.y],520,330);S.kota.push({id:S.id++,raja:true,w:i,n:w.raja,x:rx,y:ry,lv:8+acak(5),kill:0,isi:1,harta:1,benteng:100,perisai:0,laju:.8+Math.random()*.5})}
  w.ad.forEach((n,k0)=>{const [x,y]=tempat((x,y)=>wilayahDi(x,y)===i,420,[w.x,w.y],1700,260);S.kota.push({id:S.id++,w:i,n:'Adipati '+n,x,y,lv:(i===ri?2:3)+k0%3*2+acak(2),kill:0,isi:1,harta:1,benteng:100,perisai:0,laju:.7+Math.random()*.6})})});
 for(const j of ['beras','kayu','batu','emas'])for(let i=0;i<70;i++)titikBaru(j,1+acak(8));
 for(let i=0;i<130;i++)titikBaru('bandit',1+acak(12));
 /* yang gampang selalu ada di dekat rumah */
 for(const j of ['beras','kayu','batu','emas','bandit'])for(let l=1;l<3;l++)titikBaru(j,l,[S.x,S.y],780);
 for(let i=0;i<26;i++)huniTambang(t-1e3*(60+acak(120)),1);for(let i=0;i<7;i++)kemahAI(t,1);
 for(const q of S.kota)q.kill=killAwal(q);
 S.daya=daya();return S}
const killAwal=q=>Math.round(Math.pow(q.lv,2.6)*(14+Math.random()*16));
/* cari tempat kosong di darat */
function tempat(syarat,jarak=110,dekat,rad,tepi=70){
 for(let c=0;c<900;c++){const j=c>500?jarak*.6:jarak;let x,y;
  if(dekat){const a=Math.random()*6.28,r=110+Math.random()*(rad*(1+c/300));x=dekat[0]+Math.cos(a)*r;y=dekat[1]+Math.sin(a)*r*.7}else{x=Math.random()*DW;y=Math.random()*DH}
  if(!didarat(x,y,c>500?tepi*.5:tepi)||syarat&&!syarat(x,y)||zonaBas(x,y,120)||S.bar.some(b=>b.fase==='kemah'&&Math.hypot(b.x-x,b.y-y)<115))continue;
  if(diGunung(x,y,jarak>=300?165:45))continue;
  if(Math.hypot(S.x-x,S.y-y)<Math.max(j,170)||S.kota.some(k=>Math.hypot(k.x-x,k.y-y)<Math.max(j,170))||S.titik.some(k=>Math.hypot(k.x-x,k.y-y)<Math.min(j,115)))continue;
  return[x,y]}
 /* sangat penuh: longgarkan syarat, asal di darat dan tidak menimpa kastil */
 for(let c=0;c<4000;c++){const x=Math.random()*DW,y=Math.random()*DH;if(didarat(x,y,30)&&!zonaBas(x,y)&&!diGunung(x,y,jarak>=300?120:20)&&Math.hypot(S.x-x,S.y-y)>140&&!S.kota.some(k=>Math.hypot(k.x-x,k.y-y)<140))return[x,y]}
 return[S.x+200,S.y]}
function titikBaru(j,lv,dekat,rad){const [x,y]=tempat(null,115,dekat,rad),o={id:S.id++,j,lv,x,y};if(j!=='bandit')o.isi=Math.round(500*Math.pow(1.55,lv));S.titik.push(o);return o}
const isiTitik=o=>Math.round(500*Math.pow(1.55,o.lv));

/* ---------- hitungan ---------- */
const hasilPer=id=>{const h=BANGUN[id].h,L=S.b[id];return {beras:1.5,kayu:1.6,batu:.75,emas:.7}[h]*Math.pow(L,1.75)*(1+rs('panen')/100)*(1+S.wil.reduce((n,o,i)=>n+(o===-1&&WIL[i].b===h?.15:0),0)+(buffku('panen')+buffku(h))/100)};
const batas=()=>Math.round(2500*Math.pow(1.58,S.b.lumbung-1));
const lindung=()=>Math.round(batas()*.35);
const muatHero=h=>Math.round((60+40*S.b.keraton+15*S.b.alun+8*((S.hero[h]?.lv||1)-1))*(1+rs('kapasitas')/100));
const maksBaris=()=>1+(S.riset.barisan||0);
const tampung=()=>Math.round(120*Math.pow(S.b.tabib,1.4));
const maksLatih=j=>30+30*S.b[TIPE[j].b]+10*S.b.alun;
const tierBuka=j=>BUKA_T.filter(l=>S.b[TIPE[j].b]>=l).length;
const hargaPas=(j,t,n)=>{const k=[1,2,4,8,15][t]*n,d={inf:[7,3,2,0],kav:[8,2,0,2],pan:[4,7,1,0],kep:[3,5,6,2]}[j],o={};Object.keys(RES).forEach((r,i)=>{if(d[i])o[r]=Math.ceil(d[i]*k)});if(t>1)o.emas=(o.emas||0)+Math.ceil(k*1.8);return o};
const lamaPas=(t,n)=>Math.max(3,Math.round(n*[.25,.4,.65,1,1.5][t]/(1+(rs('latih')+buffku('latih'))/100)));
const cukup=c=>Object.entries(c).every(([r,v])=>S.res[r]>=v);
const bayar=c=>{for(const [r,v] of Object.entries(c))S.res[r]-=v};
const kilat=d=>d<=60?0:Math.max(1,Math.ceil(d/45));/* permata untuk selesai sekarang; di bawah semenit gratis */
const xpNaik=l=>Math.round(60*Math.pow(1.28,l-1));
const dayaPas=p=>JENIS.reduce((n,j)=>n+p[j].reduce((m,v,t)=>m+v*DAYA_T[t],0),0);
const semuaPas=()=>{const o={};for(const j of JENIS)o[j]=S.pas[j].map((v,t)=>v+S.luka[j][t]*0);for(const b of S.bar)if(!b.musuh)for(const u of b.u)u.p.forEach((v,t)=>o[HERO[u.h].t][t]+=v);return o};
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
 const n=Math.round((70+52*lv)*kali),t=BUKA_T.filter(l=>lv>=l).length-1;
 return JENIS.map((j,i)=>{const p=[0,0,0,0,0];p[t]=Math.round(n*.7);p[Math.max(0,t-1)]+=n-Math.round(n*.7);const c=HERO_AI.filter(h=>HERO[h].t===j);
  return{h:c[(benih+i)%c.length],lv:lv*2,st:1+(lv/5|0),p}})}
const kekuatanBegal=lv=>.32+lv*.018;
/* pasukan AI yang keluar: menambang mengurangi penjagaan sedikit, menyerbu hampir separuh */
const lawanBegal=o=>pasukanAI(o.lv,kekuatanBegal(o.lv),o.id);
const lawanKota=k=>pasukanAI(k.lv,(k.raja?1.25:.85)*k.isi*(sedangKeluar(k)?.55:S.bar.some(b=>b.musuh&&b.asal===k.id&&b.aksi!=='bastion')?.8:1),k.id);
const sedangKeluar=k=>S.bar.some(b=>b.musuh&&(b.aksi==='bastion'&&b.fase!=='pulang'&&b.asal===k.id||b.aksi==='serbu'&&b.ke===k.id));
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
const bonusku=()=>{const m=buffku('serang');return{inf:rs('inf')+m,kav:rs('kav')+m,pan:rs('pan')+m,kep:rs('kep')+m,zirah:rs('zirah')+buffku('tahan')}};
const bonusAI=lv=>({inf:lv*2.5,kav:lv*2.5,pan:lv*2.5,kep:lv*2.5,zirah:lv*2.5});
const jumlahMati=a=>a.reduce((n,u)=>n+hitung(u.mati),0);

/* ---------- squad dan barisan ---------- */
const kirimku=()=>S.bar.filter(b=>!b.musuh&&!b.intai);
const susunan=u=>u.map(o=>{const t=o.p.reduce((m,v,i)=>v>0?i:m,0);return TIPE[HERO[o.h].t].i+' '+rb(hitung(o.p))+' T'+(t+1)}).join(' · ');
const heroSibuk=h=>S.bar.some(b=>!b.musuh&&b.u.some(u=>u.h===h));
/* isi otomatis: tingkat tertinggi dulu, sampai batas bawaan tiap hero */
function isiSquad(q){const st={};for(const j of JENIS)st[j]=[...S.pas[j]];
 return q.filter(h=>S.hero[h]).map(h=>{const j=HERO[h].t;let s=muatHero(h);const p=[0,0,0,0,0];for(let t=4;t>=0&&s>0;t--){const n=Math.min(s,st[j][t]);p[t]=n;st[j][t]-=n;s-=n}return{h,lv:S.hero[h].lv,st:S.hero[h].st,p}}).filter(u=>hitung(u.p)>0)}
const dayaU=us=>us.reduce((n,u)=>n+u.p.reduce((m,v,t)=>m+v*DAYA_T[t],0),0);
/* taksiran jujur: jalankan simulasi yang sama beberapa kali tidak perlu, karena hasil tempur pasti */
const taksir=(us,lawan,bB)=>tempur(us,lawan,bonusku(),bB);
const AMARAH=600;
const laju=()=>180*(1+(rs('langkah')+buffku('langkah'))/100);
const jarak=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function berangkat(us,tuju,aksi){
 if(kirimku().length>=maksBaris())return'Batas kirim '+maksBaris()+'× sudah terpakai. Riset Jalur Gerak untuk menambah.';
 if(!us.length)return'Squad ini belum punya pasukan.';if(aksi==='bastion'){const B=S.bst[tuju.i];if(B.fase==='tutup')return berShield(B)?'🛡️ Bastion ini masih dilindungi shield.':'Antriannya belum dibuka.';if(milikKita(B))return'Bastion ini milik pihakmu. Pilih Perkuat, bukan serang.'}if(aksi==='bantu'&&tuju.b!==undefined&&!milikKita(S.bst[tuju.i]))return'Hanya bisa memperkuat bastion milikmu atau sekutu.';if(us.some(u=>heroSibuk(u.h)))return'Hero di squad ini sedang bertugas.';
 for(const u of us)u.p.forEach((v,t)=>S.pas[HERO[u.h].t][t]-=v);
 const t=kini(),d=Math.max(4,jarak(S,tuju)/laju())*1000;
 if(aksi==='kota'||aksi==='bastion'&&tuju.utama){/* amarah: habis menyerang, shield tidak bisa dipakai dulu */
  if(S.perisai>t){S.perisai=0;KABAR.log('🛡️ Shield pecah karena kamu menyerang.')}if(aksi==='kota'&&damai()){S.berkah=null;KABAR.log('🕊️ Damai agung batal karena kamu menyerang.')}S.amarah=t+AMARAH*1000;
  /* lawan mengintip kastil yang pasukannya keluar */
  if(Math.random()<.25+.12*S.bar.filter(b=>!b.musuh).length)S.serbu=Math.min(S.serbu,t+(25+acak(50))*1000)}
 S.bar.push({id:S.id++,u:us,awal:us.reduce((n,u)=>n+hitung(u.p),0),nB:namaTuju(tuju),aksi,ke:tuju.id,x:tuju.x,y:tuju.y,ax:S.x,ay:S.y,dari:t,sampai:t+d,fase:'pergi',muat:{}});KABAR.berubah();return''}
function pulang(b,t=kini()){const p=posisi(b,t),r=b.musuh?S.kota.find(k=>k.id===b.asal)||S:S,d=Math.max(3,Math.hypot(p[0]-r.x,p[1]-r.y)/(b.musuh?180:laju()*(b.intai?3:1)))*1000;b.fase='pulang';b.ax=p[0];b.ay=p[1];b.x=r.x;b.y=r.y;b.dari=t;b.sampai=t+d}
const posisi=(b,t=kini())=>{if(b.fase==='gali'||b.fase==='kemah'||b.fase==='kepung'||b.fase==='bastion'||b.fase==='antri'||b.fase==='jaga')return[b.x,b.y];const k=jepit((t-b.dari)/(b.sampai-b.dari),0,1);return[b.ax+(b.x-b.ax)*k,b.ay+(b.y-b.ay)*k]};
const muatan=us=>us.reduce((n,u)=>n+u.p.reduce((m,v,t)=>m+v*8*(1+t*.5),0),0);

function lukai(us,hasil,fatal){/* mati -> sebagian luka ke tabib, sisanya gugur */
 let ruang=tampung()-JENIS.reduce((n,j)=>n+hitung(S.luka[j]),0),luka=0,mati=0;
 hasil.forEach((u,i)=>{us[i].p=[...u.p];u.mati.forEach((v,t)=>{if(!fatal){const kembali=Math.round(v*.5);v-=kembali;us[i].p[t]+=kembali}let l=Math.round(v*(1-fatal));l=Math.min(l,Math.max(0,ruang));ruang-=l;S.luka[u.t][t]+=l;luka+=l;if(fatal)mati+=v-l;else us[i].p[t]+=v-l})});
 S.gugur+=mati;return[luka,mati]}
/* prajurit kita yang gugur tercatat jadi kill lawan */
const catatKill=(id,n)=>{const q=S.kota.find(q=>q.id===id);if(q)q.kill=(q.kill||0)+n};
function xpHero(us,n){for(const u of us){const h=S.hero[u.h];if(!h)continue;h.xp+=n;while(h.xp>=xpNaik(h.lv)&&h.lv<S.b.candi*4){h.xp-=xpNaik(h.lv);h.lv++;KABAR.log('⭐ '+HERO[u.h].n+' naik ke level '+h.lv+'!')}h.xp=Math.min(h.xp,xpNaik(h.lv))}}
function lapor(o){o.t=kini();o.id=S.id++;o.baru=1;S.lapor.unshift(o);/* rekaman ronde hanya untuk 6 laporan terbaru supaya simpanan kecil */S.lapor.splice(30);S.lapor.forEach((l,i)=>{if(i>5&&l.h)delete l.h.R});return o}
const dapat=o=>{for(const [r,v] of Object.entries(o)){if(r in RES)S.res[r]=Math.max(S.res[r],Math.min(S.res[r]+v,batas()*3));else S[r]+=v}};

function tiba(b,t){
 const us=b.u;
 if(b.musuh&&b.aksi!=='serbu'&&(b.aksi!=='bastion'||b.fase==='pulang'))return tibaLuar(b,t);
 if(b.fase==='pulang'&&b.intai){S.bar=S.bar.filter(o=>o!==b);return}
 if(b.aksi==='intai')return tibaIntai(b,t);
 if(b.fase!=='pulang'&&b.aksi==='sergap')return sergapku(b,t);
 if(b.fase!=='pulang'&&b.aksi==='bantu')return tibaBantu(b,t);
 if(b.fase!=='pulang'&&b.aksi==='kemah'){if(b.fase==='kemah')b.sampai=t+864e5;else{b.fase='kemah';b.dari=t;b.sampai=t+864e5;KABAR.log('⛺ Kemah berdiri. Squad ini aman dari serbuan ke kastil.')}return}
 if(b.fase==='pulang'){for(const u of us)u.p.forEach((v,k)=>S.pas[HERO[u.h].t][k]+=v);dapat(b.muat);if(Object.keys(b.muat).length)KABAR.log('🏠 Pasukan pulang membawa '+tulis(b.muat)+'.');S.bar=S.bar.filter(o=>o!==b);return}
 if(b.fase==='gali'){const o=S.titik.find(o=>o.id===b.ke);b.muat[b.res]=(b.muat[b.res]||0)+b.jml;if(o){o.isi-=b.jml;if(o.isi<=5){S.titik=S.titik.filter(q=>q!==o);titikBaru(o.j,1+acak(8))}}S.nambang++;lapor({k:'gali',j:'⛏️ Selesai menambang',m:'Membawa '+tulis(b.muat)+'.'});pulang(b,t);return}
 if(b.aksi==='gali'){const o=S.titik.find(o=>o.id===b.ke);if(!o||S.bar.some(q=>q!==b&&q.fase==='gali'&&q.ke===o.id)){KABAR.log(o?'🚩 Lahan sudah diduduki orang lain, pasukan pulang.':'Lahan sudah kosong, pasukan pulang.');pulang(b,t);return}
  b.res=o.j;b.jml=Math.round(Math.min(o.isi,muatan(us)));const v=(6+o.lv*5)*(1+rs('gali')/100);b.fase='gali';b.dari=t;b.sampai=t+b.jml/v*1000;return}
 if(b.aksi==='begal'){const o=S.titik.find(o=>o.id===b.ke);if(!o){KABAR.log('Sarang begal sudah kosong, pasukan pulang.');pulang(b,t);return}
  const musuh=lawanBegal(o),h=tempur(us,musuh,bonusku(),{}),[luka,mati]=lukai(us,h.k[0],0),k=jumlahMati(h.k[1]);S.kill+=k;let ht={};
  if(h.menang){const v=Math.round(190*Math.pow(1.36,o.lv));ht={beras:v,kayu:v,batu:Math.round(v*.7),emas:Math.round(v*.5)};if(o.lv>=S.maksBegal){ht.permata=10+o.lv*2;ht.wahyu=2+(o.lv>4?1:0)}else if(Math.random()<.45)ht.wahyu=1;b.muat=ht;S.maksBegal=Math.min(20,Math.max(S.maksBegal,o.lv+1));S.menang++;S.titik=S.titik.filter(q=>q!==o);titikBaru('bandit',1+acak(Math.min(20,Math.max(12,S.maksBegal+2))))}else S.kalah++;
  xpHero(us,Math.round((h.menang?26:9)*Math.pow(1.24,o.lv)));
  KABAR.perang(lapor({k:'perang',menang:h.menang,j:(h.menang?'✅ Menang':'❌ Kalah')+' lawan Sarang Begal Lv '+o.lv,lawan:'Begal Lv '+o.lv,h,luka,mati,kill:k,hadiah:ht}));pulang(b,t);return}
 return tibaKastil(b,t)}
/* ---------- tambang yang diduduki, kemah, sergapan, dan pengintai ---------- */
const penghuni=o=>S.bar.find(b=>b.fase==='gali'&&b.ke===o.id);
const cariTuju=id=>BAS.find(b=>b.id===id)||S.titik.find(o=>o.id==id)||S.kota.find(o=>o.id==id)||S.bar.find(o=>o.id==id);
function barisAI(q,aksi,o,u,t,awal){const b={id:S.id++,musuh:1,aksi,asal:q.id,sekutu:q.tunduk,n:q.n,lv:q.lv,w:q.w,ke:o.id,nB:o.n||(o.j?namaTuju(o):'Kemah'),u,awal:u.reduce((n,u)=>n+hitung(u.p),0),ax:q.x,ay:q.y,x:o.x,y:o.y,dari:t,sampai:t+Math.max(6,jarak(q,o)/180)*1000,fase:'pergi',muat:{}};S.bar.push(b);if(awal)tibaLuar(b,t);return b}
const kotaBebas=o=>S.kota.filter(q=>!S.bar.some(b=>b.musuh&&b.aksi!=='hias'&&(b.asal===q.id||b.ke===q.id))).sort((a,b)=>jarak(a,o)-jarak(b,o));
function huniTambang(t,awal){const c=S.titik.filter(o=>o.j!=='bandit'&&o.lv>1&&!S.bar.some(b=>b.ke===o.id));if(!c.length)return;const o=pilih(c),q=kotaBebas(o)[acak(3)];if(q)barisAI(q,'gali',o,pasukanAI(Math.min(q.lv,o.lv+3),.35+Math.random()*.3,q.id),t,awal)}
function kemahAI(t,awal){const dk=Math.random()<.4,p=dk?tempat(null,140,[BASTION.x,BASTION.y],2100):tempat(null,140),q=kotaBebas({x:p[0],y:p[1]})[acak(3)];if(q)barisAI(q,'kemah',{id:'kemah',n:'Kemah',x:p[0],y:p[1]},pasukanAI(q.lv,.5,q.id),t,awal)}
function tibaLuar(b,t){
 if(b.fase==='pulang'){S.bar=S.bar.filter(o=>o!==b);return}
 if(b.fase==='kemah')return pulang(b,t);
 if(b.fase==='gali'){const o=S.titik.find(o=>o.id===b.ke);if(o){o.isi-=b.jml;if(o.isi<=5){S.titik=S.titik.filter(q=>q!==o);titikBaru(o.j,1+acak(8))}}return pulang(b,t)}
 if(b.aksi==='kemah'){b.fase='kemah';b.dari=t;b.sampai=t+(400+acak(500))*1000;return}
 if(b.aksi==='gali'){const o=S.titik.find(o=>o.id===b.ke);if(!o||penghuni(o))return pulang(b,t);b.res=o.j;b.jml=Math.round(o.isi*(.3+Math.random()*.4));b.fase='gali';b.dari=t;b.sampai=t+(240+acak(300))*1000;return}
 if(b.aksi==='sergap'){const o=S.bar.find(q=>q.id===b.ke);if(!o||o.musuh||o.fase!=='gali'&&o.fase!=='kemah'){KABAR.log('💨 '+b.n+' datang menyergap, tapi squadmu sudah pergi.');return pulang(b,t)}
  const kemah=o.fase==='kemah',h=tempur(o.u,b.u,bonusku(),bonusAI(b.lv)),[luka,mati]=lukai(o.u,h.k[0],.35),k=jumlahMati(h.k[1]);S.kill+=k;h.k[1].forEach((u,i)=>b.u[i].p=[...u.p]);
  if(h.menang)S.menang++;else{S.kalah++;o.muat={};pulang(o,t)}
  KABAR.perang(lapor({k:'perang',menang:h.menang,j:(h.menang?'🚩 Squadmu bertahan dari ':'❌ Squadmu diusir ')+b.n,lawan:b.n,h,luka,mati,kill:k,hadiah:{},ket:h.menang?'':(kemah?'Kemahmu bubar.':'Hasil tambangnya hilang.')+' Pasukan yang gugur perlu dilatih lagi.'}));return pulang(b,t)}
 S.bar=S.bar.filter(o=>o!==b)}
function sergapku(b,t){const o=S.bar.find(q=>q.id===b.ke),ti=S.titik.find(q=>q.id===b.ti);
 if(!o||o.fase!=='gali'&&o.fase!=='kemah'){if(ti&&!penghuni(ti)){b.aksi='gali';b.ke=ti.id;return tiba(b,t)}KABAR.log('💨 Lawan sudah pergi. Pasukan pulang.');return pulang(b,t)}
 const us=b.u,h=tempur(us,o.u,bonusku(),bonusAI(o.lv)),[luka,mati]=lukai(us,h.k[0],h.menang?.25:.35),k=jumlahMati(h.k[1]);S.kill+=k;h.k[1].forEach((u,i)=>o.u[i].p=[...u.p]);xpHero(us,Math.round((h.menang?34:12)*Math.pow(1.22,o.lv)));
 catatKill(o.asal,luka+mati);const q=S.kota.find(q=>q.id===o.asal);if(q)q.dendam=(q.dendam||0)+1;let ht={},ket='';
 if(h.menang){S.menang++;if(o.fase==='gali'){const f=jepit((t-o.dari)/(o.sampai-o.dari),0,1),v=Math.round(Math.min(muatan(us)*.5,o.jml*f));if(v)ht[o.res]=v;if(ti)ti.isi=Math.max(6,ti.isi-o.jml*f);ket='Hasil tambangnya dirampas'+(ti?' dan lahannya kamu duduki.':'.')}else{ht.wahyu=1;ket='Kemahnya bubar.'}for(const r in ht)b.muat[r]=(b.muat[r]||0)+ht[r];S.bar=S.bar.filter(x=>x!==o)}else S.kalah++;
 KABAR.perang(lapor({k:'perang',menang:h.menang,j:(h.menang?'✅ Menang':'❌ Kalah')+(ti?' rebut tambang ':' serang kemah ')+o.n,lawan:o.n,h,luka,mati,kill:k,hadiah:ht,ket}));
 if(h.menang&&ti){b.aksi='gali';b.ke=ti.id;b.nB=namaTuju(ti);return tiba(b,t)}pulang(b,t)}
function tibaIntai(b,t){const o=cariTuju(b.ke);if(!o||o.dari&&o.fase==='pulang'){KABAR.log('🔭 Sasaran sudah pergi, pengintai pulang.');return pulang(b,t)}
 const kt=o.benteng!==undefined,u=kt?lawanKota(o):o.u;S.intel[o.id]=t;for(const k in S.intel)if(S.intel[k]<t-TAHU)delete S.intel[k];
 lapor({k:'intai',j:'🔭 Hasil intai '+b.nB,m:'Kekuatan '+rb(dayaU(u))+'. '+susunan(u)+'.'+(kt?' Gerbang '+Math.round((o.gp??1)*100)+'%'+(o.perisai>t?', sedang pakai shield':'')+(sedangKeluar(o)?', pasukannya sedang keluar':'')+'.':o.fase==='gali'?' Sedang menambang '+RES[o.res].n.toLowerCase()+'.':'')+' Hero: '+u.map(x=>HERO[x.h].n).join(', ')+'.'});KABAR.log('🔭 '+b.nB+': kekuatan '+rb(dayaU(u)));pulang(b,t)}
const TAHU=600e3,tahu=o=>S.intel[o.id]>kini()-TAHU,hargaIntai=()=>60*S.b.keraton;
/* dunia luar terus bergerak */
function duniaLuar(t){if(t<S.huni)return;S.huni=t+7e3;const n=a=>S.bar.filter(b=>b.musuh&&b.aksi===a).length;if(n('gali')<26)huniTambang(t);if(n('kemah')<7&&Math.random()<.3)kemahAI(t);
 if(t>S.sergap){S.sergap=t+(240+acak(200))*1000;const c=S.bar.filter(b=>!b.musuh&&(b.fase==='kemah'||b.fase==='gali'&&b.sampai-t>45e3));if(c.length){const o=pilih(c),q=kotaBebas(o).filter(q=>q.lv<=S.b.keraton+1&&!q.tunduk)[acak(3)];if(q){const b=barisAI(q,'sergap',{id:o.id,x:o.x,y:o.y,n:o.fase==='kemah'?'kemahmu':'tambangmu'},pasukanAI(q.lv,.6,q.id),t);b.sampai=t+Math.max(30,jarak(q,o)/150)*1000;KABAR.log('🚨 '+q.n+' mau menyergap '+b.nB+'! Tiba '+Math.round((b.sampai-t)/1000)+' detik lagi.');KABAR.bunyi('awas')}}}}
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
 tickLaga(t);tickKepung(t);if(pergi)lewatBas(t);else{tickBas(dt,t);duniaLuar(t);if(damai())S.nextAdu=Math.max(S.nextAdu||0,S.berkah.t);else aduAI(t);titahAI(t)}
 if(!S.bar.some(b=>b.aksi==='serbu'&&b.fase==='kepung'))S.gp=Math.min(1,S.gp+dt/240);
 for(let k=0;k<4;k++)for(const b of [...S.bar])if(b.sampai<=t)tiba(b,b.sampai);
 for(const q of S.kota){if(!S.bar.some(b=>b.ke===q.id&&b.fase==='kepung'))q.gp=Math.min(1,(q.gp??1)+dt/420);q.isi=Math.min(1,q.isi+dt/1500);q.harta=Math.min(1,q.harta+dt/2400);q.lv=Math.min(q.raja?17:14,q.lv+0);q.tumbuh=(q.tumbuh||0)+dt*q.laju;const p=1500+q.lv*260;if(q.tumbuh>p){q.tumbuh-=p;if(q.lv<(q.raja?17:14))q.lv++}}
 /* raja lain saling rebut wilayah */
 if(t>S.perangRaja){S.perangRaja=t+(200+acak(160))*1000;rebutan(t)}
 /* serbuan ke kastil kita hanya saat bermain; selama pergi, kastil aman */
 if(pergi)S.serbu=Math.max(S.serbu,t+150e3);
 if(damai())S.serbu=Math.max(S.serbu,S.berkah.t+30e3);if(t>S.serbu){S.serbu=t+(420+acak(240))*1000;if(S.perisai<t&&!S.bar.some(b=>b.aksi==='serbu'))serbuan(t)}
 while(S.misi<MISI.length&&S.misiSiap!==S.misi&&MISI[S.misi].f(S)){S.misiSiap=S.misi;KABAR.bunyi('misi')}
 S.daya=daya()}
function rebutan(t){const p=[...new Set(S.wil.filter(w=>w>=0))];if(p.length<2)return;const a=pilih(p),milik=S.wil.map((w,i)=>w===a?i:-1).filter(i=>i>=0);
 const c=S.wil.map((w,i)=>i).filter(i=>S.wil[i]>=0&&S.wil[i]!==a).sort((x,y)=>Math.min(...milik.map(m=>jarak(WIL[m],WIL[x])))-Math.min(...milik.map(m=>jarak(WIL[m],WIL[y]))))[0];if(c===undefined)return;
 const R=w=>S.kota.find(k=>k.raja&&k.w===w),A=R(a),Q=R(S.wil[c]);if(!A||!Q||A.tunduk||Q.tunduk||Q.perisai>t||S.bar.some(b=>b.ke===Q.id))return;kirimAdu(A,Q,t,dayaKota(A)*(.6+Math.random()*.8)>dayaKota(Q)*(.6+Math.random()*.8),[c,a])}
const tibaAsli=tiba;tiba=function(b,t){return b.aksi==='hias'?tibaAdu(b,t):tibaAsli(b,t)};
function serbuan(t){const c=S.kota.filter(q=>q.isi>.6&&q.lv<=S.b.keraton+1+(q.dendam?2:0)&&!q.tunduk).sort((a,b)=>jarak(a,S)-(a.dendam||0)*300-jarak(b,S)+(b.dendam||0)*300).slice(0,4);if(!c.length)return;
 const q=pilih(c),d=Math.max(35,jarak(q,S)/115)*1000;S.bar.push({id:S.id++,musuh:1,aksi:'serbu',ke:q.id,n:q.n,nB:S.nama,lv:q.lv,w:q.w,u:pasukanAI(q.lv,.62*q.isi,q.id),ax:q.x,ay:q.y,x:S.x,y:S.y,dari:t,sampai:t+d,fase:'pergi',muat:{}});KABAR.log('🚨 '+q.n+' berangkat menyerbu kastilmu! Tiba '+Math.round(d/1000)+' detik lagi.');KABAR.bunyi('awas')}

/* ---------- mengepung kastil: lawan pasukan siaga dulu, lalu jebol gerbang ---------- */
const namaTuju=o=>o.n||(TITIK[o.j].n+' Lv '+o.lv);
const satuan=L=>(60+48*L)*TINGKAT[BUKA_T.filter(l=>L>=l).length-1];
const diserang=()=>S.bar.find(b=>b.aksi==='serbu'&&b.fase==='kepung');
function tickKepung(t){for(const b of [...S.bar]){if(b.fase!=='kepung'||b.tahap!=='gerbang'||!S.bar.includes(b))continue;if(b.aksi==='hias'){const q=S.kota.find(o=>o.id===b.ke);if(q)q.gp=Math.min(q.gp??1,Math.max(b.menang?.02:.38,1-(t-b.dari)/1000/LAMA_ADU));continue}}}
/* kastil terlempar ke tempat acak, pasukannya yang di Bastion ikut bubar */
function lempar(o,t){const a=[o.x,o.y],ku=o===S,[x,y]=tempat(null,420,null,0,260);o.x=x;o.y=y;o.lompat={x:a[0],y:a[1],t};o.asap=t+120e3;o.gp=1;o.lompat.w=ku?S.ri:o.w;o.lompat.lv=ku?S.b.keraton:o.lv;(S.puing||(S.puing=[])).push({x:a[0],y:a[1],t});if(S.puing.length>14)S.puing.shift();KABAR.ledak&&KABAR.ledak(a[0],a[1],o.lompat);
 if(ku){for(const b of S.bar)if(!b.musuh&&(b.fase==='pulang'||b.fase==='antri'||b.fase==='kepung'||b.aksi==='bastion'&&b.fase==='pergi')){if(b.fase==='antri')KABAR.log('⏳ Squadmu hilang dari antrian Bastion karena kastilmu terpental!');pulang(b,t)}}
 else{o.bt=t+180e3;S.bar=S.bar.filter(b=>!(b.aksi==='bastion'&&b.musuh&&b.asal===o.id&&(b.fase==='antri'||b.fase==='pergi'))&&!(b.aksi==='hias'&&b.ke===o.id));/* yang sudah masuk perang tetap bertempur di dalam */for(const b of S.bar)if(!b.musuh&&b.ke===o.id&&(b.fase==='kepung'||b.fase==='jaga'))pulang(b,t)}}
function jebol(b,q,t){
 const us=b.u,m=muatan(us),v=450*Math.pow(1.4,q.lv)*q.harta*(q.raja?1.6:1),f=Math.min(1,m/(v*3.2)),ht={beras:Math.round(v*f),kayu:Math.round(v*f),batu:Math.round(v*.7*f),emas:Math.round(v*.5*f),wahyu:q.raja?8:2};let ket='Kastilnya meledak dan terlempar ke tempat lain. ';
 q.harta*=.45;q.isi=Math.min(q.isi,.3);S.menangKota++;
 if(q.raja){const c=S.wil[q.w]===q.w?q.w:S.wil.indexOf(q.w);if(c>=0){takluk(c,-1);ht.permata=80;ket+='Wilayah '+WIL[c].n+' sekarang milikmu, bonus '+RES[WIL[c].b].n.toLowerCase()+' +15%. '}if(!S.wil.includes(q.w)){q.tunduk=1;ket+=q.n+' tunduk dan jadi sekutumu.'}}
 b.muat=ht;KABAR.bunyi('ledak');lapor({k:'kota',menang:true,j:'💥 Gerbang '+q.n+' jebol!',hadiah:ht,ket});KABAR.log('💥 '+q.n+' jebol dan terlempar! '+(q.raja?ket.split('. ')[1]||'':''));lempar(q,t);q.perisai=t+600e3;if(b.fase!=='pulang')pulang(b,t);b.dari+=2200;b.sampai+=2200}
function jebolKu(b,t){
 S.bar=S.bar.filter(o=>o!==b);S.kalah++;const hilang={};for(const r in RES){const v=Math.round(Math.max(0,S.res[r]-lindung())*.2);if(v>0){S.res[r]-=v;hilang[r]=v}}
 S.perisai=t+1200e3;KABAR.bunyi('ledak');lempar(S,t);
 lapor({k:'kota',menang:false,j:'💥 Gerbangmu dijebol '+b.n,ket:(Object.keys(hilang).length?'Dijarah '+tulis(hilang)+'. ':'Simpananmu selamat di lumbung. ')+'Kastilmu terlempar ke tempat baru dan dapat shield 20 menit.'});KABAR.log('💥 Kastilmu dijebol '+b.n+' dan terlempar!');KABAR.terlempar&&KABAR.terlempar()}
function tibaKastil(b,t){
 if(b.aksi==='bastion')return tibaBastion(b,t);
 const us=b.u,ku=!b.musuh,q=S.kota.find(o=>o.id===b.ke),bubar=()=>{if(ku)pulang(b,t);else S.bar=S.bar.filter(o=>o!==b)};
 if(b.fase==='pergi'){
  const o=ku?q:S;if(o.x!==b.x||o.y!==b.y){KABAR.log(ku?'💨 '+q.n+' sudah pindah tempat. Pasukan pulang.':'💨 '+b.n+' cuma menemukan tanah kosong. Kastilmu sudah pindah!');return bubar()}
  if(o.perisai>t||ku&&q.tunduk){KABAR.log(ku?'🛡️ '+q.n+' sedang dilindungi. Pasukan pulang.':'🛡️ Shield menahan serbuan '+b.n+'!');return bubar()}
  b.fase='kepung';b.tahap='laga';b.dari=t;b.sampai=t+864e5;const utama=ku&&S.bar.find(o=>o!==b&&!o.musuh&&o.fase==='kepung'&&o.ke===b.ke&&!o.ikut);
  if(utama&&LAGA[utama.id]&&!LAGA[utama.id].usai){b.ikut=utama.id;susulan(LAGA[utama.id],b.u,bonusku());KABAR.log('🚩 Squad susulan tiba di '+q.n+'!');return}
  LAGA[b.id]=lagaBaru(b);LAGA[b.id].jam=t;KABAR.laga&&KABAR.laga(b);return}}

/* ---------- Bastion: antri dulu, lalu semua lawan penjaga, lalu rebutan pukulan terakhir ke gapura ---------- */
const JADWAL=i=>i?{tiap:600e3,geser:i*150e3,antri:120e3,batas:240e3}:{tiap:3600e3,geser:0,antri:300e3,batas:600e3};
const SHIELD_BAS=i=>i?1200e3:3600e3,berShield=B=>B.fase==='tutup'&&B.shield>kini();
const jamPerang=(i,t)=>{const j=JADWAL(i);return Math.ceil((t+1-j.geser)/j.tiap)*j.tiap+j.geser};
const bstBaru=t=>BAS.map((b,i)=>({fase:'tutup',mulai:jamPerang(i,t+(i?90e3:480e3)),raja:null,ikut:{}}));
const rajaKota=B=>B.raja&&!B.raja.aku?S.kota.find(k=>k.id===B.raja.id):null,milikKita=B=>!!B.raja&&(!!B.raja.aku||!!rajaKota(B)?.tunduk);
/* gelar milik pemain, dan milik kerajaan lain (q) */
function gelarKu(){const L=[],k=[1,2,3,4].filter(punyaBas).length;GELAR.forEach((o,i)=>punyaBas(i)&&L.push(o));for(const o of HORMAT)if(k>=o.min)L.push(o);if(punyaBas(0))for(const o of JABATAN)if(!o.musuh&&pejabat(o.id))L.push({...o,n:o.n+' '+pejabat(o.id).n,dari:1});{const o=berkahAktif();if(o)L.push({...o,t:S.berkah.t})}return L}
/* berkah raja berlaku untuk seluruh pulau, siapa pun rajanya */
const berkahAktif=()=>S.berkah&&S.berkah.t>kini()?BERKAH.find(o=>o.id===S.berkah.id):null,damai=()=>berkahAktif()?.id==='damai';
const JEDA_UPETI=1200e3,LAMA_BERKAH=600e3,JEDA_BERKAH=1500e3,setoran=k=>{const n=S.kota.reduce((n,q)=>n+26*Math.pow(1.38,q.lv)*(.4+.6*q.harta),0)*k;return{beras:Math.round(n),kayu:Math.round(n),batu:Math.round(n*.6),emas:Math.round(n*.7)}},hargaBerkah=()=>({emas:Math.round(120*Math.pow(1.45,S.b.keraton)/10)*10});
/* raja yang bukan kita juga menarik upeti dan memberi berkah */
function titahAI(t){const r=S.bst[0].raja;if(!r||r.aku||t<(S.titahAI||(S.titahAI=t+300e3)))return;S.titahAI=t+JEDA_UPETI;const q=S.kota.find(k=>k.id===r.id);if(!q)return;if(Math.random()<.6&&!q.tunduk){const h={};for(const k in RES){const v=Math.round(Math.max(0,S.res[k]-lindung())*.06);if(v>0){S.res[k]-=v;h[k]=v}}if(Object.keys(h).length){KABAR.log('👑 Raja '+q.n+' menarik upeti darimu: '+tulis(h)+'. Rebut takhtanya!');lapor({k:'kota',menang:false,j:'👑 Upeti untuk Raja '+q.n,ket:'Kamu menyetor '+tulis(h)+'. Selama ada raja lain, upeti ditarik tiap 20 menit saat kamu bermain.'})}}else{const o=pilih(BERKAH);S.berkah={id:o.id,t:t+LAMA_BERKAH};KABAR.log('👑 Raja '+q.n+' memberi berkah '+o.n+' untuk seluruh Jawa selama 10 menit!')}}
const buffku=k=>S.bst?gelarKu().reduce((n,o)=>n+(o.f[k]||0),0):0;
const pejabat=id=>{const o=JABATAN.find(o=>o.id===id),q=S.kota.find(q=>q.id===S.jabatan?.[id]);return q&&!!q.tunduk===!o.musuh?q:null};
const gelarKota=q=>[...GELAR.filter((o,i)=>S.bst[i].raja&&!S.bst[i].raja.aku&&S.bst[i].raja.id===q.id),...(punyaBas(0)?JABATAN.filter(o=>pejabat(o.id)===q):[])];
/* kerajaan lain juga merasakan buff gelarnya, dan pemberontak melemah */
function bonusKota(q,lv=q.lv){const b=bonusAI(lv),G=gelarKota(q),s=k=>G.reduce((n,o)=>n+(o.f?.[k]||0),0)-(G.some(o=>o.musuh)?15:0)+(berkahAktif()?.id==='genderang'&&k==='serang'?12:0);for(const j of JENIS)b[j]+=s('serang');b.zirah+=s('tahan');return b}
const gelarUtama=()=>punyaBas(0)?GELAR[0]:HORMAT.filter(o=>[1,2,3,4].filter(punyaBas).length>=o.min).pop()||GELAR.find((o,i)=>punyaBas(i))||null;
const punyaBas=i=>!!S.bst?.[i]?.raja?.aku,perangBas=B=>B.fase==='penjaga'||B.fase==='gapura';
const diBas=(i,f)=>S.bar.filter(b=>b.ke===BAS[i].id&&b.fase===f);
const dayaBas=(us,f)=>us.reduce((n,u)=>n+u.p.reduce((m,v,t)=>m+v*TINGKAT[t],0)*(f==='gapura'?(HERO[u.h].t==='kep'?2:.7):1),0);
/* tiap bastion kecil yang dipegang menambah 10% serangan di bastion utama */
const pukulanBas=(b,B)=>dayaBas(b.u,B.fase)*(!b.musuh&&B===S.bst[0]?1+.1*[1,2,3,4].filter(punyaBas).length:1);
const jumlahU=b=>b.u.reduce((n,u)=>n+hitung(u.p),0);
const pihak=b=>b.musuh?'k'+b.asal:'aku',namaPihak=k=>k==='aku'?S.nama:S.kota.find(q=>'k'+q.id===k)?.n||'?';
/* selama pemain pergi jadwal berjalan, tapi perangnya dilewati */
function lewatBas(t){S.bst.forEach((B,i)=>{if(B.fase!=='tutup'){for(const b of S.bar)if(b.ke===BAS[i].id&&!b.musuh&&(b.fase==='antri'||b.fase==='bastion'))pulang(b,t);S.bar=S.bar.filter(b=>!(b.musuh&&b.ke===BAS[i].id));B.fase='tutup'}if(B.mulai<=t+60e3)B.mulai=jamPerang(i,Math.max(t+60e3,B.shield||0))})}
function bukaAntri(i,t){const B=S.bst[i],o=BAS[i],L=i?jepit(S.b.keraton,2,12):jepit(S.b.keraton+1,4,14);Object.assign(B,{fase:'antri',lv:L,ikut:{},tim:[],jurus:0,jurusH:{},dibuka:t});
 const rela=q=>B.raja?.id!==q.id&&!(q.tunduk&&milikKita(B)),c=i?kotaBebas(o).filter(rela).slice(0,12).sort(()=>Math.random()-.5).slice(0,2+acak(3)):S.kota.filter(q=>q.raja&&rela(q));
 B.tim=c.map(q=>({id:q.id,t:t+(4+Math.random()*(i?70:200))*1000}));
 if(!i){KABAR.log('👑 Antrian Bastion Tanah Jawa dibuka! Perang mulai '+dtkInti((B.mulai-t)/1000)+' lagi.');KABAR.bunyi('awas')}}
const dtkInti=s=>s>=60?Math.round(s/60)+' menit':Math.round(s)+' detik';
function mulaiBas(i,t){const B=S.bst[i],s=satuan(B.lv)*4,r=jepit(i?1-.04*(B.lv-3):1-.018*(B.lv-5),.55,1),a=(i?38:70)*r,b=(i?44:95)*r,n=i?1+.55*diBas(i,'antri').reduce((n,x)=>n+dayaBas(x.u),0)/s:B.lv>9?12:8;
 Object.assign(B,{fase:'penjaga',pj:s*n*a,gp:s*n*b,akhir:t+JADWAL(i).batas,gel:t+45e3,jb:null,jbT:t+(i?14e3:12e3)});
 if(B.raja&&!B.raja.aku&&!rajaKota(B)?.tunduk)B.pj*=1.25;/* penguasa lama ikut mengirim bantuan ke penjaga */
 B.jaga=0;for(const g of diBas(i,'jaga'))B.jaga+=dayaBas(g.u)*a*1.6;B.pj+=B.jaga;B.pjM=B.pj;B.gpM=B.gp;
 for(const x of diBas(i,'antri'))masukBas(x,t);if(diBas(i,'bastion').some(x=>!x.musuh)||!i)KABAR.log('⚔️ Perang '+BAS[i].n+' dimulai! Habisi penjaganya, lalu rebut pukulan terakhir.');if(!i)KABAR.bunyi('awas')}
function masukBas(b,t){b.fase='bastion';b.dari=t;b.sampai=t+864e5;b.sakit=0;b.awal=jumlahU(b);if(!b.musuh)S.ikutBas++}
function tibaBastion(b,t){const i=BAS.findIndex(o=>o.id===b.ke),B=S.bst[i];if(b.fase!=='pergi'||B.fase==='tutup'){if(b.fase==='pergi'&&!b.musuh)KABAR.log('⏳ Perang '+BAS[i].n+' sudah selesai. Squad pulang.');return pulang(b,t)}
 b.fase='antri';b.dari=t;b.sampai=t+864e5;if(!b.musuh)KABAR.log('⏳ Squadmu masuk antrian '+BAS[i].n+'.')}
function tibaBantu(b,t){const o=cariTuju(b.ke),i=BAS.indexOf(o),ok=o&&(i>=0?milikKita(S.bst[i]):o.tunduk&&o.x===b.x&&o.y===b.y);if(b.fase==='jaga'){b.sampai=t+864e5;return}if(!ok){KABAR.log('🤝 '+b.nB+' sudah tidak bisa dibantu. Squad pulang.');return pulang(b,t)}b.fase='jaga';b.dari=t;b.sampai=t+864e5;KABAR.log('🤝 Squadmu sekarang ikut menjaga '+b.nB+'.')}
function pukulBas(b,d,i){const B=S.bst[i],k=pihak(b);B.ikut[k]=(B.ikut[k]||0)+d;if(B.fase==='penjaga'){const a=B.pj;B.pj-=d;if(!b.musuh)S.kill+=Math.min(a,d)/satuan(B.lv)*.25*(60+48*B.lv)/70;else{const q=S.kota.find(q=>q.id===b.asal);if(q)q.kill+=d/satuan(B.lv)}
  if(B.pj<=0){B.pj=0;B.fase='gapura';B.jb=null;B.jbT=kini()+11e3;/* beri waktu penyerang sampai di depan gapura */for(const g of diBas(i,'jaga')){lukaBas(g,.35);KABAR.log('🩹 Penjaga '+BAS[i].n+' habis, squad bantuanmu mundur.');pulang(g)}if(!i||diBas(i,'bastion').some(x=>!x.musuh))KABAR.log('⚔️ Penjaga '+BAS[i].n+' habis! Pukulan terakhir ke gapura yang menang!')}}
 else if(B.fase==='gapura'){B.gp-=d;if(B.gp<=0)selesaiBas(i,b)}}
function selesaiBas(i,b){const B=S.bst[i],o=BAS[i],t=kini(),aku=b?!b.musuh:!!B.raja?.aku,ikut=B.ikut.aku||0,jml=Object.values(B.ikut).reduce((a,b)=>a+b,0)||1,bantu=diBas(i,'jaga').length>0,sebelum=B.raja;
 B.fase='tutup';B.gp=Math.max(0,B.gp);/* baru direbut: dilindungi shield, dan perang berikutnya menunggu shield habis */B.shield=b?t+SHIELD_BAS(i):0;B.mulai=jamPerang(i,Math.max(t,B.shield)+JADWAL(i).antri);if(b){B.raja={aku,n:aku?S.nama:b.n,id:b.asal,t};if(!i){if(!aku)S.jabatan={};S.sejarah.unshift({n:B.raja.n,aku,t});S.sejarah.splice(12)}}
 const menang=b?aku:milikKita(B),ht=b&&aku?(i?{wahyu:3,permata:15}:{permata:100,wahyu:10}):ikut||bantu?(i?{wahyu:1}:{wahyu:3,permata:15}):{};dapat(ht);
 for(const x of S.bar)if(x.ke===o.id&&x.aksi==='bastion'&&(x.fase==='bastion'||x.fase==='antri'))pulang(x,t);
 for(const x of diBas(i,'jaga'))if(!milikKita(B))pulang(x,t);
 if(ikut||bantu||!i)lapor({k:'kota',menang,j:(b?(i?'🚩 ':'👑 ')+(aku?'Kamu':b.n)+' merebut '+o.n:'🛡️ '+o.n+' berhasil dipertahankan'+(sebelum?' '+sebelum.n:' penjaganya')),hadiah:ht,ket:(ikut?'Sumbangan seranganmu '+Math.round(ikut/jml*100)+'%. ':'')+(b&&aku?'Gelar baru: '+GELAR[i].n+'. Buff '+tulisBuff(GELAR[i].f)+'.':aku?'Gelar '+GELAR[i].n+' tetap milikmu.':'')});
 if(!i)KABAR.raja&&KABAR.raja(aku,b?B.raja.n:sebelum?.n||'Penjaga',!b);else if(ikut||bantu||aku||sebelum?.aku){KABAR.log((b?(aku?'🚩 Kamu':'🚩 '+b.n)+' merebut ':'🛡️ Bertahan: ')+o.n+'!'+(b&&aku?' Gelarmu sekarang '+GELAR[i].n+' '+GELAR[i].e:''));KABAR.bunyi(menang?'menang':'kalah')}}
function lukaBas(b,f){const awal=b.u.map(u=>u.p.map(v=>{const x=v*f;return Math.floor(x)+(Math.random()<x%1?1:0)}));if(b.musuh)b.u.forEach((u,i)=>u.p=u.p.map((v,t)=>v-awal[i][t]));else lukai(b.u,b.u.map((u,i)=>({t:HERO[u.h].t,p:u.p.map((v,t)=>v-awal[i][t]),mati:awal[i]})),.1)}
/* jebakan penjaga: balok kayu selagi menara dijaga, timah panas di depan gapura. Ada aba-aba tiga detik untuk berlindung */
const ABA=3e3;
function tickJebakan(i,B,t){if(!B.jb){if(t>=(B.jbT||(B.jbT=t+12e3)))B.jb={j:B.fase==='penjaga'?'balok':'timah',t:t+ABA};return}if(t<B.jb.t)return;const j=B.jb.j;B.jb=null;B.jbT=t+(i?15e3:13e3)+acak(5e3);
 const tim=diBas(i,'bastion').sort(()=>Math.random()-.5),kena=j==='balok'?tim.slice(0,Math.ceil(tim.length*.7)):tim.sort((a,b)=>jumlahU(b)-jumlahU(a)).slice(0,Math.max(1,Math.ceil(tim.length*.5)));
 for(const b of kena){const f=(j==='balok'?.2:.3)*(b.musuh?(Math.random()<.3?.4:1):b.lindung>t-1500?.25:1),n=jumlahU(b);lukaBas(b,f);if(!b.musuh)KABAR.jebakan&&KABAR.jebakan(j,n-jumlahU(b),b.lindung>t-1500);if(jumlahU(b)<b.awal*.15){if(!b.musuh)KABAR.log((j==='balok'?'🪵':'🫕')+' Squadmu di '+BAS[i].n+' habis kena '+(j==='balok'?'balok kayu':'timah panas')+' dan pulang. Kirim lagi!');pulang(b,t)}}}
function tickBas(dt,t){S.bst.forEach((B,i)=>{
 const o=BAS[i];if(B.fase==='tutup'){if(t>=B.mulai-JADWAL(i).antri)bukaAntri(i,t);return}
 /* kerajaan AI berangkat ke antrian, dan mengirim lagi untuk gelombang berikutnya */
 for(const m of B.tim)if(t>m.t){m.t=t+(i?55e3+acak(30e3):60e3);const q=S.kota.find(q=>q.id===m.id);if(!q||B.raja?.id===q.id||S.bar.filter(b=>b.aksi==='bastion'&&b.asal===q.id).length>=(!i&&B.lv>9?2:1))continue;if(!i)q.perisai=0;const u=pasukanAI(Math.min(q.lv,B.lv+1),i?.7:.85,q.id),b=barisAI(q,'bastion',o,u,t);b.sampai=t+Math.min(Math.max(8,jarak(q,o)/180),i?60:120)*1000}
 if(B.fase==='antri'){if(t>=B.mulai)mulaiBas(i,t);return}
 if(t>=B.gel){B.gel=t+45e3;for(const x of diBas(i,'antri'))masukBas(x,t)}
 if(t>=B.akhir)return selesaiBas(i,null);
 tickJebakan(i,B,t);
 const tim=diBas(i,'bastion').sort(()=>Math.random()-.5),d=Math.min(dt,2),TL=TINGKAT[BUKA_T.filter(l=>B.lv>=l).length-1];
 for(const b of tim){if(!perangBas(B))break;if(b.lindung>t)continue;const w=pukulanBas(b,B);pukulBas(b,w*d,i);if(!perangBas(B))break;
  if(b.musuh&&B.fase==='gapura'&&!(b.cd>t)&&Math.random()<d*(B.gp<=w*8?.7:.007)){b.cd=t+30e3;b.hantam=t;pukulBas(b,w*8,i);if(!perangBas(B))break}
  const n=jumlahU(b);b.sakit+=(B.fase==='penjaga'?.0035:.0016)*d*TL/(b.u.reduce((n,u)=>n+u.p.reduce((m,v,i)=>m+v*TINGKAT[i],0),0)/Math.max(1,n)||1);
  if(b.sakit>.02){lukaBas(b,b.sakit);b.sakit=0;if(jumlahU(b)<b.awal*.15){if(!b.musuh)KABAR.log('🏠 Squad di '+o.n+' kehabisan tenaga dan pulang.');pulang(b,t)}}}})}

/* ---------- kerajaan lain saling serang, bisa ditonton. Kastil sekutu juga bisa jadi sasaran ---------- */
const LAMA_ADU=60;
function aduAI(t){if(!(t>(S.nextAdu??(S.nextAdu=t+25e3))))return;S.nextAdu=t+(75+acak(70))*1000;const bebas=S.kota.filter(q=>!q.tunduk&&!S.bar.some(b=>b.asal===q.id&&b.aksi!=='gali'));if(!bebas.length)return;
 const sek=S.kota.filter(q=>q.tunduk&&q.perisai<t),a=pilih(bebas),q=sek.length&&Math.random()<.3?pilih(sek):S.kota.filter(k=>k!==a&&!k.tunduk&&k.perisai<t).sort((x,y)=>jarak(x,a)-jarak(y,a))[acak(4)];if(!q||q===a||S.bar.some(b=>b.ke===q.id))return;
 const k=x=>dayaKota(x)*(.6+Math.random()*.8);kirimAdu(a,q,t,k(a)>k(q)*1.05,null);if(q.tunduk){KABAR.log('🚨 '+a.n+' berangkat menyerang sekutumu, '+q.n+'! Kirim bala bantuan sebelum mereka tiba.');KABAR.bunyi('awas')}}
function kirimAdu(a,q,t,menang,jadi){const u=pasukanAI(a.lv,.8,a.id);S.bar.push({id:S.id++,musuh:1,hias:1,u,awal:u.reduce((n,u)=>n+hitung(u.p),0),aksi:'hias',asal:a.id,ke:q.id,w:a.w,n:a.n,nB:q.n,lv:a.lv,ax:a.x,ay:a.y,x:q.x,y:q.y,dari:t,sampai:t+Math.max(q.tunduk?45:14,jarak(a,q)/150)*1000,fase:'pergi',menang,jadi,muat:{}})}
function tibaAdu(b,t){const q=S.kota.find(k=>k.id===b.ke),a=S.kota.find(k=>k.id===b.asal);
 if(b.fase==='pulang'){S.bar=S.bar.filter(o=>o!==b);return}
 if(!q||!a||q.x!==b.x||q.y!==b.y)return pulang(b,t);
 if(b.fase==='pergi'){const g=S.bar.filter(o=>o.fase==='jaga'&&o.ke===q.id);if(g.length){/* bala bantuan kita menyambut mereka lebih dulu */const o=g[0],h=tempur(o.u,b.u,bonusku(),bonusAI(b.lv)),[luka,mati]=lukai(o.u,h.k[0],.2),k=jumlahMati(h.k[1]);S.kill+=k;b.menang=!h.menang;h.k[1].forEach((u,i)=>b.u[i].p=[...u.p]);
   const ht=h.menang?{wahyu:1}:{};dapat(ht);KABAR.perang(lapor({k:'perang',menang:h.menang,j:(h.menang?'🤝 Bala bantuanmu menyelamatkan ':'❌ Bala bantuanmu kalah membela ')+q.n,lawan:b.n,h,luka,mati,kill:k,hadiah:ht}));if(h.menang)return pulang(b,t);pulang(o,t)}
  b.fase='kepung';b.tahap='gerbang';b.dari=b.tick=t;b.sampai=t+LAMA_ADU*1000;return}
 a.kill=(a.kill||0)+Math.round(q.lv*q.lv*(4+Math.random()*8));q.kill=(q.kill||0)+Math.round(a.lv*a.lv*(2+Math.random()*5));
 if(b.jadi&&b.menang&&S.wil[b.jadi[0]]>=0&&S.wil[b.jadi[0]]!==b.jadi[1])takluk(...b.jadi);
 if(b.menang){lempar(q,t);q.perisai=t+420e3;if(q.tunduk)KABAR.log('💥 Kastil sekutumu '+q.n+' dijebol dan terlempar!')}else{q.asap=t+180e3;q.gp=Math.max(q.gp??1,.5)}
 if(S.bar.includes(b)){pulang(b,t);b.dari+=2200;b.sampai+=2200}}
/* semua yang sedang bertempur, untuk daftar tontonan */
function siaran(){const L=[];S.bst.forEach((B,i)=>{if(perangBas(B)||B.fase==='antri')L.push({id:BAS[i].id,n:BAS[i].n,k:perangBas(B)?'⚔️ Perang':'⏳ Antrian',x:BAS[i].x,y:BAS[i].y,z:i?.6:.42})});for(const b of S.bar)if(b.fase==='kepung'){const o=b.aksi==='serbu'?S:S.kota.find(k=>k.id===b.ke);if(o)L.push({id:'k'+b.id,n:(b.musuh?b.n:S.nama)+' ➜ '+(o===S?S.nama:o.n),k:'🏯 Pengepungan',x:o.x,y:o.y,z:1.05})}return L}

/* ---------- teleport ---------- */
const HARGA_TELE=30;
function bolehTele(x,y){if(!didarat(x,y,38))return'Harus di darat, agak jauh dari pantai.';if(zonaBas(x,y,90))return'Daerah Bastion tidak boleh ditempati.';if(diGunung(x,y,130))return'Kastil tidak bisa berdiri di gunung atau lerengnya.';if(S.kota.some(k=>Math.hypot(k.x-x,k.y-y)<150))return'Terlalu dekat dengan kastil lain.';if(S.bar.some(b=>b.musuh&&b.fase==='kemah'&&Math.hypot(b.x-x,b.y-y)<110))return'Tempat ini sudah dipesan kemah lawan. Usir dulu.';return''}
function dekatDengan(o){let b=null,m=1e9;for(let r=o.utama?520:o.b!==undefined?230:155;r<2400&&!b;r+=40)for(let i=0;i<30;i++){const a=i/30*6.283,x=o.x+Math.cos(a)*r,y=o.y+Math.sin(a)*r;if(!bolehTele(x,y)){const d=Math.hypot(x-S.x,y-S.y);if(d<m){m=d;b=[x,y]}}}return b}

/* ---------- perintah pemain ---------- */
const AKSI={
 intai(o){if(S.bar.some(b=>b.intai))return'Pengintaimu masih di jalan.';const c={emas:hargaIntai()};if(!cukup(c))return'Emas kurang.';bayar(c);const t=kini(),m=o.dari&&o.u;S.bar.push({id:S.id++,intai:1,u:[],aksi:'intai',ke:o.id,nB:m?o.n:namaTuju(o),ax:S.x,ay:S.y,x:o.x,y:o.y,dari:t,sampai:t+Math.max(3,jarak(S,o)/laju()/3)*1000,fase:'pergi',muat:{}});return''},
 teleport(x,y,acakan){if(kirimku().some(b=>b.fase!=='kemah'))return'Tunggu squad yang sedang bertugas pulang dulu. Hanya squad berkemah yang boleh di luar.';if(diserang())return'Tidak bisa teleport saat gerbang diserang.';const t=kini();
  if(acakan){if(S.teleGratis>t)return'Teleport acak siap lagi nanti.';S.teleGratis=t+600e3;[x,y]=tempat(null,150)}else{const m=bolehTele(x,y);if(m)return m;if(S.tele>0)S.tele--;else if(S.permata>=HARGA_TELE)S.permata-=HARGA_TELE;else return'Permata kurang.'}
  S.titik=S.titik.filter(o=>Math.hypot(o.x-x,o.y-y)>70||S.bar.some(b=>b.ke===o.id));S.lompat={x:S.x,y:S.y,t,halus:1};S.x=x;S.y=y;KABAR.bunyi('misi');return''},
 tambal(){if(S.tambalCd>kini())return'Tukang masih mengambil bahan.';const c=hargaTambal();if(!cukup(c))return'Bahan kurang.';bayar(c);S.gp=Math.min(1,S.gp+.18);S.tambalCd=kini()+7e3;return''},
 pamungkas(i){const t=kini(),B=S.bst[i],c=diBas(i,'bastion').filter(b=>!b.musuh);if(B.fase!=='gapura')return'Hanya bisa dipakai saat menyerang gapura.';if(!c.length)return'Belum ada squadmu di dalam perang.';if(B.jurus>t)return'Jurus belum siap.';B.jurus=t+30e3;for(const b of c){b.hantam=t;if(B.fase==='gapura')pukulBas(b,pukulanBas(b,B)*8,i)}KABAR.bunyi('ledak');return''},
 /* angkat perisai: kerusakan jebakan tinggal seperempat, tapi berhenti menyerang sebentar */
 upeti(i){if(!punyaBas(0))return'Hanya Raja Tanah Jawa yang bisa menarik upeti.';const t=kini();if(S.upetiT>t)return'Upeti berikutnya belum waktunya.';const o=UPETI[+i],h=setoran(o.k);S.upetiT=t+JEDA_UPETI;for(const r in h)S.res[r]+=h[r];for(const q of S.kota){q.harta=Math.max(.2,q.harta-o.k*.5);if(o.id&&!q.tunduk&&(q.raja||Math.random()<.35))q.dendam=(q.dendam||0)+1}if(o.id)S.serbu=Math.min(S.serbu,Math.max(t+60e3,S.perisai+30e3));lapor({k:'kota',menang:true,j:'🪙 '+o.n+' dari '+S.kota.length+' kerajaan',hadiah:h,ket:o.id?'Banyak kerajaan menyimpan dendam.':''});KABAR.bunyi('menang');return''},
 berkah(id){if(!punyaBas(0))return'Hanya Raja Tanah Jawa yang bisa memberi berkah.';const t=kini(),o=BERKAH.find(o=>o.id===id),c=hargaBerkah();if(S.berkahT>t)return'Berkah berikutnya belum siap.';if(!cukup(c))return'Emas kurang.';bayar(c);S.berkahT=t+JEDA_BERKAH;S.berkah={id,t:t+LAMA_BERKAH};for(const q of S.kota){if(id==='panen')q.harta=Math.min(1,q.harta+.5);if(q.dendam)q.dendam=id==='damai'?0:q.dendam-1}KABAR.log('👑 Titahmu: '+o.n+' untuk seluruh Jawa selama 10 menit!');KABAR.bunyi('menang');return''},
 jabat(id,q){if(!punyaBas(0))return'Hanya Raja Tanah Jawa yang bisa memberi jabatan.';const o=JABATAN.find(o=>o.id===id),k=S.kota.find(k=>k.id===+q);S.jabatan=S.jabatan||{};if(!k){delete S.jabatan[id];return''}if(!!k.tunduk===!!o.musuh)return o.musuh?'Sekutu tidak bisa dicap pemberontak.':'Jabatan ini hanya untuk sekutu.';for(const j in S.jabatan)if(S.jabatan[j]===k.id)delete S.jabatan[j];S.jabatan[id]=k.id;KABAR.log(o.e+' '+k.n+(o.musuh?' dicap sebagai ':' diangkat jadi ')+o.n+'!');KABAR.bunyi('misi');return''},
 lindung(i){const t=kini(),B=S.bst[i],c=diBas(i,'bastion').filter(b=>!b.musuh);if(!B.jb)return'Belum ada bahaya.';if(!c.length)return'Belum ada squadmu di dalam.';for(const b of c)b.lindung=B.jb.t+800;return''},
 /* jurus hero menambah serangan squad di bastion */
 jurusBas(i,h){const t=kini(),B=S.bst[i],b=diBas(i,'bastion').find(b=>!b.musuh&&b.u.some(u=>u.h===h));if(!b||!perangBas(B))return HERO[h].n+' belum masuk perang.';B.jurusH=B.jurusH||{};if(B.jurusH[h]>t)return'Jurus belum siap.';B.jurusH[h]=t+20e3;b.hantam=t;pukulBas(b,pukulanBas(b,B)*1.6,i);return''},
 bangun(id){const L=S.b[id];if(L>=MAKS)return'Sudah level tertinggi.';if(S.antri.some(a=>a.b===id))return'Sedang dibangun.';if(S.antri.length>=2)return'Dua tukang sedang bekerja. Tunggu salah satunya selesai.';if(id!=='keraton'&&L>=S.b.keraton)return'Naikkan Keraton ke level '+(L+1)+' dulu.';
  if(id==='keraton'&&L>1&&S.b.tembok<L-1)return'Naikkan Tembok Benteng ke level '+(L-1)+' dulu.';const c=harga(id,L);if(!cukup(c))return'Bahan kurang.';bayar(c);const d=lamaBangun(id,L);S.antri.push({b:id,dari:kini(),sampai:kini()+d*1000});return''},
 latih(j,t,n){if(S.latih[j])return'Masih ada latihan berjalan.';if(t>=tierBuka(j))return'Tingkat ini belum terbuka.';n=Math.min(n,maksLatih(j));if(n<1)return'Pilih jumlah dulu.';const c=hargaPas(j,t,n);if(!cukup(c))return'Bahan kurang.';bayar(c);(S.dilatih||(S.dilatih={}))[j]=(S.dilatih[j]||0)+n;S.latih[j]={t,n,dari:kini(),sampai:kini()+lamaPas(t,n)*1000};return''},
 /* naikkan pasukan lama satu tingkat, bayar selisihnya */
 naikTier(j,t,n){if(S.latih[j])return'Masih ada latihan berjalan.';if(t+1>=tierBuka(j))return'Tingkat '+(t+2)+' belum terbuka.';n=Math.min(n,S.pas[j][t],maksLatih(j));if(n<1)return'Tidak ada pasukan T'+(t+1)+' di kastil.';const a=hargaPas(j,t+1,n),b=hargaPas(j,t,n),c={};for(const r in a)c[r]=Math.max(0,a[r]-(b[r]||0));if(!cukup(c))return'Bahan kurang.';bayar(c);S.pas[j][t]-=n;S.latih[j]={t:t+1,n,naik:1,dari:kini(),sampai:kini()+Math.ceil(lamaPas(t+1,n)*.6)*1000};return''},
 riset(id){const L=S.riset[id]||0;if(S.ris)return'Padepokan sedang meneliti.';if(L>=RISET[id].m)return'Riset sudah penuh.';if(S.b.padepokan<syaratRiset(id,L))return'Butuh Padepokan level '+syaratRiset(id,L)+'.';const c=hargaRiset(id,L);if(!cukup(c))return'Bahan kurang.';bayar(c);S.ris={id,dari:kini(),sampai:kini()+lamaRiset(id,L)*1000};return''},
 obati(){if(S.obat)return'Tabib sedang bekerja.';const n=JENIS.reduce((n,j)=>n+hitung(S.luka[j]),0);if(!n)return'Tidak ada yang terluka.';const c=hargaObat();if(!cukup(c))return'Bahan kurang.';bayar(c);S.obat={p:S.luka,dari:kini(),sampai:kini()+Math.max(3,n*.12/(1+rs('latih')/100))*1000};S.luka=Object.fromEntries(JENIS.map(j=>[j,[0,0,0,0,0]]));return''},
 cepat(o){const d=(o.sampai-kini())/1000,p=kilat(d);if(S.permata<p)return'Permata kurang.';S.permata-=p;o.sampai=kini()-1;return''},
 perisai(m,p){if(S.amarah>kini())return'Masih amarah setelah menyerang. Shield belum bisa dipakai.';if(S.permata<p)return'Permata kurang.';S.permata-=p;S.perisai=Math.max(kini(),S.perisai)+m*60e3;return''},
 panggil(){if(S.wahyu<5)return'Butuh 5 Wahyu. Dapat dari begal, kastil, dan misi.';S.wahyu-=5;S.panggil++;const belum=Object.keys(HERO).filter(h=>!S.hero[h]);
  /* tiap pemanggilan ketiga dijamin hero baru selama masih ada yang belum dimiliki */
  const h=belum.length&&(S.panggil%3===1||Math.random()<.4)?pilih(belum):pilih(Object.keys(HERO)),lama=S.hero[h];if(!lama)S.hero[h]={lv:1,xp:0,st:1};else if(lama.st<5)lama.st++;else{S.wahyu+=3}
  S.hasilPanggil={h,baru:!lama,st:S.hero[h].st,penuh:lama&&lama.st>=5};return''},
 misi(){if(S.misiSiap!==S.misi||S.misi>=MISI.length)return'';const h=MISI[S.misi].h;dapat(h);S.misi++;KABAR.log('🎁 Hadiah misi: '+tulis(h));return''}};
const hargaTambal=()=>{const v=Math.round(25*Math.pow(1.5,S.b.tembok))*5;return{kayu:v,batu:v}};
const hargaObat=()=>{const o={beras:0,kayu:0};for(const j of JENIS)S.luka[j].forEach((v,t)=>{o.beras+=Math.ceil(v*3*[1,2,4,8,15][t]);o.kayu+=Math.ceil(v*1.5*[1,2,4,8,15][t])});return o};
/* cari sasaran terdekat; kalau tidak ada yang selevel, munculkan di sekitar kastil */
function cari(j,lv){const c=S.titik.filter(o=>o.j===j&&o.lv===lv&&!S.bar.some(b=>b.ke===o.id)).sort((a,b)=>jarak(a,S)-jarak(b,S));return c[0]&&jarak(c[0],S)<2400?c[0]:titikBaru(j,lv,[S.x,S.y],780)}
function simpan(){if(!S||S.contoh)return;/* kerajaan contoh di layar awal tidak pernah disimpan */try{localStorage.setItem(KUNCI,JSON.stringify(S))}catch(e){}}
/* simpanan versi pertama dipindah ke pulau yang lebih besar; pasukan di luar dipulangkan */
function naikVersi(){const t=kini(),k=SKALA;for(const b of S.bar)if(!b.musuh){for(const u of b.u)u.p.forEach((v,x)=>S.pas[HERO[u.h].t][x]+=v);dapat(b.muat||{})}S.bar=[];
 S.x*=k;S.y*=k;delete S.lompat;for(const o of [...S.kota,...S.titik]){o.x*=k;o.y*=k;delete o.lompat}
 const lama=S.bas?.raja,sela=(o,j,p=60)=>!didarat(o.x,o.y,p)||zonaBas(o.x,o.y,100)||diGunung(o.x,o.y,j>=300?120:20)||S.kota.some(q=>q!==o&&Math.hypot(q.x-o.x,q.y-o.y)<j)||o!==S&&Math.hypot(S.x-o.x,S.y-o.y)<j;
 S.bst=bstBaru(t);if(lama)S.bst[0].raja=lama;delete S.bas;
 for(const o of [...S.kota,S]){const tp=o===S?680:260;if(sela(o,300,tp)){const [x,y]=tempat(null,320,[o.x,o.y],1500,tp+30);o.x=x;o.y=y}}
 for(const [i,w] of WIL.entries())for(const n of w.ad)if(!S.kota.some(k=>k.n==='Adipati '+n)){const [x,y]=tempat((x,y)=>wilayahDi(x,y)===i,420,[w.x,w.y],1700,260);S.kota.push({id:S.id++,w:i,n:'Adipati '+n,x,y,lv:3+acak(6),isi:1,harta:1,benteng:100,kill:0,perisai:0,laju:.7+Math.random()*.6})}
 S.titik=S.titik.filter(o=>!sela(o,110));for(const j of ['beras','kayu','batu','emas'])for(let n=S.titik.filter(o=>o.j===j).length;n<70;n++)titikBaru(j,1+acak(8));for(let n=S.titik.filter(o=>o.j==='bandit').length;n<130;n++)titikBaru('bandit',1+acak(12));for(const j of ['beras','kayu','batu','emas','bandit'])for(let l=1;l<3;l++)titikBaru(j,l,[S.x,S.y],780);
 for(const q of S.kota)if(!q.kill)q.kill=killAwal(q);S.serbu=Math.max(S.serbu,t+200e3);S.sergap=Math.max(S.sergap||0,t+300e3);S.nextAdu=t+25e3;S.pindahan=1;if(S.misi>=6)S.misi++;delete S.misiSiap;S.v=2}
/* gunung sekarang lebih besar: kastil, tambang, dan kemah yang terlanjur di lerengnya dipindah ke kaki gunung */
function turunGunung(){const pindah=(o,j,r)=>{const [x,y]=tempat(null,j,[o.x,o.y],r,o===S?300:160);o.x=x;o.y=y;delete o.lompat};for(const o of [...S.kota,S])if(diGunung(o.x,o.y,110)&&!S.bar.some(b=>b.fase==='kepung'&&(o===S?b.aksi==='serbu':b.ke===o.id))){pindah(o,330,900);if(o===S)S.turun=1}
 const pakai=new Set(S.bar.map(b=>b.ke));for(const o of [...S.titik])if(diGunung(o.x,o.y,10)&&!pakai.has(o.id)){S.titik=S.titik.filter(q=>q!==o);titikBaru(o.j,o.lv)}for(const b of S.bar)if(b.musuh&&b.fase==='kemah'&&diGunung(b.x,b.y,20)){const [x,y]=tempat(null,140,[b.x,b.y],700);b.x=x;b.y=y}S.v=3}
function muat(){try{const d=JSON.parse(localStorage.getItem(KUNCI));if(d&&d.v){S=d;if(!S.b.alun)S.b.alun=Math.max(1,S.b.keraton-2);if(d.v===1)naikVersi();if(S.v===2)turunGunung();for(const b of S.bar)if(b.fase==='kepung'&&b.aksi!=='hias'){b.tahap='laga';b.sampai=kini()+864e5;if(b.ikut&&!S.bar.some(o=>o.id===b.ikut))delete b.ikut}return true}}catch(e){}return false}
