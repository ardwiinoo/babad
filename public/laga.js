/* ---------- laga pengepungan: aturan dan simulasi, tanpa tampilan ---------- */
/* penyerang (s=0) maju dari kiri, penjaga (s=1) punya menara, gerbang, dan pos hero di kanan */
/* u = sepanjang jalan menuju benteng, v = melintang medan. Tiap sosok mewakili sejumlah prajurit asli */
const LG={L:178,gerbang:1290,menara:[[560,-150],[560,150],[930,-150],[930,150]],pos:[[500,0],[870,0],[1215,0]],batas:210,jeda:16};
const UNIT={inf:{hp:105,d:15,r:30,s:44,cd:.8,b:.5,w:1},kav:{hp:165,d:22,r:36,s:74,cd:.9,b:.4,w:1.5},pan:{hp:62,d:14,r:205,s:42,cd:1.35,b:.25,w:1},kep:{hp:150,d:40,r:285,s:27,cd:2.6,b:4.2,w:2.2},hero:{hp:1500,d:62,r:46,s:52,cd:.75,b:1.2,w:1}};
const LAGA={};/* laga yang sedang berjalan menurut id barisan; tidak ikut disimpan */
const benihL=s=>{s=(s*7919)%2147483647||77;return()=>(s=(s*16807)%2147483647)/2147483647};
/* tolok ukur: pasukan lengkap kerajaan setingkat L */
const tolok=L=>({n:3.12*(60+48*L),q:TINGKAT[BUKA_T.filter(l=>L>=l).length-1]*(1+.022*(2*L-1))*1.1});
const kaliHero=(u,L)=>jepit((1+.022*((u.lv||1)-1)+.1*((u.st||1)-1))/(1+.022*(2*L-1)),.6,1.9);
/* ubah pasukan asli menjadi sosok di medan */
function masukGrup(L,s,us,bonus,kali=1){const K=kubu(us,bonus),T=tolok(L.lv),W=K.reduce((n,u)=>n+u.awal/UNIT[u.t].w,0),G={s,us,k:K.map(u=>({h:u.h,t:u.t,p:u.p,awal:u.awal,n:0,org:0})),kill:0},g=L.grup.push(G)-1;if(!W)return[];
 const jml=jepit(84*Math.pow(W/T.n,.7),10,96),sp=[];K.forEach((u,i)=>{const w=UNIT[u.t].w,n=Math.max(1,Math.round(jml*u.awal/w/W)),per=u.awal/(n*w)/(T.n/84),tk=u.p.reduce((m,v,t)=>v>0?t:m,0);G.k[i].n=n;G.k[i].org=u.awal/n;
  for(let k=0;k<n;k++)sp.push({a:(k+.5)/n,g,i,j:u.t,sp:TIPE[u.t].s[tk],mh:Math.pow(per*u.hp/T.q,.85)*kali,md:Math.pow(per*u.atk/T.q,.85)*kali,org:u.awal/n})});
 return sp.sort((a,b)=>a.a-b.a)}
function orang(L,s,x,u,v){const q=UNIT[x.j],o={...x,s,u,v,v0:v,hp:q.hp*x.mh,m:q.hp*x.mh,d:q.d*x.md,cd:L.r(),f:L.r()*8,laku:0};L.or.push(o);return o}
const heroL=(L,s,h,u,v,w)=>orang(L,s,{j:'hero',h,g:-1,mh:kaliHero(L.heroData[h]||{lv:L.lv*2},L.lv),md:kaliHero(L.heroData[h]||{lv:L.lv*2},L.lv),org:0,w},u,v);
/* o: {id, lv, ku:0|1|-1 (sisi pemain, -1 hanya menonton), serang:us, bonusS, jaga:us, bonusJ, gerbang:0..1, kuat, heroJ:[...]} */
function buatLaga(o){
 const L={ku:o.ku,lv:o.lv,nama:o.nama,w:o.w,bastion:o.bastion,cermin:o.cermin,t:0,or:[],tb:[],fx:[],an:[],jn:[],grup:[],gel:0,front:200,kam:{u:300,geser:0},pos:[null,null,null],goyang:0,usai:null,laju:1,cd:{},r:benihL(o.id||7),tunda:[],heroData:{},auto:o.ku<0};
 for(const u of [...(o.serang||[]),...(o.jaga||[]),...(o.heroJ||[])])L.heroData[u.h]=u;
 const k=o.kuat||1;for(const [i,[u,v]] of LG.menara.entries())L.jn.push({j:'menara',i,u,v,hp:2600*k,m:2600*k,t0:L.r()});L.jn.push({j:'gerbang',i:4,u:LG.gerbang,v:0,hp:8000*k*(o.gerbang??1),m:8000*k});L.dm=Math.pow(k,.6);
 const A=masukGrup(L,0,o.serang||[],o.bonusS||{},o.kaliS),n=A.length>44?4:A.length>22?3:2;L.antreS=[...Array(n)].map((_,i)=>A.filter((_,x)=>x%n===i));L.heroS=(o.serang||[]).map(u=>u.h);L.sisaG=n;
 L.antreJ=masukGrup(L,1,o.jaga||[],o.bonusJ||{},o.kaliJ);const awal=L.antreJ.splice(0,Math.min(30,Math.ceil(L.antreJ.length*.4)));awal.forEach((x,i)=>{const b=[470,840,1180][i%3],k=Math.ceil(awal.length/3);orang(L,1,x,b+L.r()*60,((Math.floor(i/3)+.5)/k-.5)*280)});
 L.heroJ=(o.heroJ||[]).map(u=>u.h);if(!L.cermin){L.heroJ.slice(0,3).forEach((h,i)=>taruh(L,h,i));gelombang(L)}return L}
function gelombang(L){if(L.gel>=L.sisaG)return;const n=L.gel++;(L.antreS[n]||[]).forEach((x,i)=>orang(L,0,x,-60-({inf:0,kav:55,pan:120,kep:190}[x.j])-L.r()*34,((i*61)%100/100-.5)*310));const h=L.heroS[n];if(h)heroL(L,0,h,-20,0);if(n===L.sisaG-1)for(const h of L.heroS.slice(n+1))heroL(L,0,h,-40,(L.r()-.5)*200);L.kabar=['Gelombang '+L.gel+(L.gel===L.sisaG?' (terakhir)':'')+' datang!',L.t]}
/* bala bantuan yang tiba di tengah laga jadi gelombang tambahan */
function susulan(L,us,bonus){const A=masukGrup(L,0,us,bonus);for(const u of us)L.heroData[u.h]=u;L.antreS.push(A);while(L.heroS.length<L.sisaG)L.heroS.push(null);L.heroS.splice(L.sisaG,0,us[0]?.h);L.sisaG++}
/* hero menjaga satu pos; pindah pos berarti berjalan ke sana */
function taruh(L,h,i){const l=L.or.find(o=>o.h===h&&o.s===1);if(l?.mati||L.gugur?.[h])return false;const lama=L.pos.indexOf(h),isi=L.pos[i];if(lama===i)return false;if(lama>=0)L.pos[lama]=null;if(isi){const x=L.or.find(o=>o.h===isi&&o.s===1);if(x){if(lama>=0){x.pos=lama;L.pos[lama]=isi}else L.or=L.or.filter(o=>o!==x)}}L.pos[i]=h;const o=l||heroL(L,1,h,Math.min(1250,LG.pos[i][0]+90),0);o.pos=i;L.fx.push({u:LG.pos[i][0],v:0,t:0,j:'pental',besar:1});return true}
function jurusLaga(L,h,s){const o=L.or.find(o=>o.h===h&&!o.mati&&(s===undefined||o.s===s)),kc=o&&h+o.s;if(!o||L.usai||(L.cd[kc]||0)>0)return false;const dk=q=>Math.hypot(q.u-o.u,q.v-o.v),m=L.or.filter(q=>q.s!==o.s&&!q.mati&&dk(q)<330).sort((a,b)=>dk(a)-dk(b)),J=HERO[h].j,bg=!m.length&&!o.s&&L.jn.find(q=>q.hp>0&&dk(q)<330);if(!m.length&&!bg)return false;
 const c=bg||m[Math.floor(m.length/3)];L.cd[kc]=13;L.sp={h,s:o.s,t:0,c:0};L.tunda.push([L.t+.38,()=>{L.goyang=1;L.fx.push({u:c.u,v:c.v,t:0,j:J.efek,besar:1,h});if(bg){luka(L,bg,420*o.md);L.an.push({u:bg.u,v:bg.v,m:'💥',t:0,b:2})}let tot=0;for(const q of L.or)if(q.s!==o.s&&!q.mati){const d=Math.hypot(q.u-c.u,q.v-c.v);if(d<165){const n=(J.k>1?150:120)*o.md*(1-d/330),hp=q.hp;luka(L,q,n);tot+=(hp-Math.max(0,q.hp))/q.m*q.org;if(!q.h)q.u+=(q.s?1:-1)*26}}if(tot>=1)L.an.push({u:c.u,v:c.v,m:'−'+Math.round(tot).toLocaleString('id-ID'),t:0,b:2})}]);if(!L.diam)KABAR.bunyi('jurus');return true}
function luka(L,o,n){if(o.hp<=0)return;const bg=o.j==='menara'||o.j==='gerbang';if(bg&&L.cermin)return;if(o.h&&o.s&&o.pos!=null)n*=L.ku===1?.62:.5;/* hero yang berjaga di pos lebih tahan */o.hp-=n;if(o.hp<=0){o.mati=L.t||.01;if(o.h)(L.gugur||(L.gugur={}))[o.h+(o.s?'':'0')]=1;if(o.h&&o.s&&o.pos!=null)L.pos[o.pos]=null;if(bg)roboh(L,o)}}
function roboh(L,o){L.goyang=1.3;L.fx.push({u:o.u,v:o.v,t:0,j:'ledak',besar:1},{u:o.u+20,v:o.v+20,t:-.25,j:'ledak',besar:1});L.kabar=[o.j==='menara'?'🗼 Menara roboh!':'💥 Gerbang jebol!',L.t];if(!L.diam)KABAR.bunyi('ledak')}
function langkahLaga(L,dt){
 if(L.usai){L.t+=dt;for(const o of L.or)if(!o.mati)o.laku=o.s===L.usai.s?2:0;L.tb=[];return}
 L.t+=dt;for(const h in L.cd)L.cd[h]=Math.max(0,L.cd[h]-dt);if(L.tunda.length)L.tunda=L.tunda.filter(q=>q[0]>L.t||(q[1](),0));
 if(L.cermin)L.cermin(L);else{if(L.t>L.gel*LG.jeda)gelombang(L);
  /* bala bantuan keluar dari gerbang */
  if((L.bala||(L.bala=8))<L.t){L.bala=L.t+8;if(L.jn[4].hp>0)for(const x of L.antreJ.splice(0,6))orang(L,1,x,1262+L.r()*20,(L.r()-.5)*60)}}
 const A=[[],[]],hd=[];for(const o of L.or)if(!o.mati){hd.push(o);A[o.s].push(o)}const jh=L.jn.filter(j=>j.hp>0),HR=hd.filter(o=>o.h),gb=L.jn[4];
 let depan=0;for(const o of A[0])if(o.u>depan)depan=o.u;
 for(const o of hd){const q=UNIT[o.j];o.cd-=dt;let b=null,bd=1e9;for(const m of A[1-o.s]){const x=m.u-o.u,y=(m.v-o.v)*1.25,d=x*x+y*y;if(d<bd){bd=d;b=m}}bd=Math.sqrt(bd);
  let bg=null,gd=1e9;if(!o.s&&(o.j==='kep'||bd>q.r))for(const j of jh){const d=Math.max(0,Math.hypot(j.u-o.u,(j.v-o.v)*(j.j==='gerbang'?.3:1))-26);if(d<q.r&&d<gd){bg=j;gd=d}}
  o.aura=false;for(const h of HR)if(h.s===o.s&&h!==o&&Math.abs(h.u-o.u)<200&&Math.hypot(h.u-o.u,h.v-o.v)<200){o.aura=true;break}const aura=o.aura?1.3:1;
  if(bg){o.laku=1;o.arah=0;if(o.cd<=0){o.cd=q.cd*(.85+L.r()*.3);tembak(L,o,bg,o.d*q.b*aura)}continue}
  if(bd<=q.r){o.laku=1;o.arah=b.u<o.u?1:0;if(o.cd<=0){o.cd=q.cd*(.85+L.r()*.3);tembak(L,o,b,o.d*aura*(o.j!=='hero'&&TIPE[o.j].kuat===b.j?1.4:1))}continue}
  /* bergerak: kejar yang dekat, selain itu maju ke arah lawan */
  let tu,tv;if(bd<(o.h&&o.s?210:260)&&!(o.h&&o.s&&Math.abs(b.u-LG.pos[o.pos??0][0])>260)){tu=b.u;tv=b.v}
  else if(!o.s){let j=null;for(const k of jh)if(k.u>o.u-40&&(!j||k.u<j.u||k.u===j.u&&Math.abs(k.v-o.v)<Math.abs(j.v-o.v)))j=k;tu=j?j.u:1420;tv=j?(j.j==='gerbang'?o.v0*.35:j.v*.8+o.v0*.2):o.v0}
  else if(o.h){[tu,tv]=o.pos!=null?LG.pos[o.pos]:[1200,0]}
  else{tu=Math.max(L.tahan||70,depan+40);tv=o.v0;if(!A[0].length)tu=60}
  const d=Math.hypot(tu-o.u,tv-o.v);if(d<8){o.laku=0;o.arah=o.s;continue}const v=q.s*(o.s?.82:1),du=(tu-o.u)/d,dv=(tv-o.v)/d;o.u+=du*v*dt;o.v+=dv*v*dt;o.laku=.5;o.arah=du<0?1:0;
  if(o.s===0&&gb.hp>0)o.u=Math.min(o.u,LG.gerbang-34)}
 /* saling dorong supaya barisan tidak menumpuk */
 hd.sort((a,b)=>a.u-b.u);for(let i=0;i<hd.length;i++)for(let k=i+1;k<hd.length;k++){const a=hd[i],b=hd[k],x=a.u-b.u,y=a.v-b.v;if(x<-52)break;if(y>52||y<-52)continue;const d=Math.hypot(x,y)||1;const j=a.h&&b.h&&a.s===b.s?52:26;if(d<j){const f=(j-d)*.14;a.u+=x/d*f;a.v+=y/d*f;b.u-=x/d*f;b.v-=y/d*f}}
 for(const o of hd)o.v=jepit(o.v,-LG.L,LG.L);
 for(const j of jh){j.cd=(j.cd??j.t0??0)-dt;if(j.cd>0)continue;const mn=j.j==='menara',c=A[0].filter(o=>mn?Math.hypot(o.u-j.u,o.v-j.v)<300:o.u>j.u-290);if(!c.length)continue;j.cd=mn?1.15:.75;if(mn)c.sort((a,b)=>Math.hypot(a.u-j.u,a.v-j.v)-Math.hypot(b.u-j.u,b.v-j.v));for(let i=0;i<3;i++)L.tb.push(mn?{k:'panah',u0:j.u,v0:j.v,z0:104,o:c[i%c.length],f:-i*.12,l:.55,n:24*L.dm,t:26}:{k:'panah',u0:j.u+6,v0:(L.r()-.5)*300,z0:58,o:c[Math.floor(L.r()*c.length)],f:-i*.1,l:.55,n:22*L.dm,t:22})}
 L.tb=L.tb.filter(p=>{p.f+=dt/p.l;if(p.f<1)return true;if(p.k==='bola'){L.fx.push({u:p.o.u+(p.du||0),v:p.o.v+(p.dv||0),t:0,j:'ledak'});if(p.o.g===undefined)luka(L,p.o,p.n);else for(const q of L.or)if(q.s===p.o.s&&!q.mati&&Math.abs(q.u-p.o.u)<48&&Math.hypot(q.u-p.o.u,q.v-p.o.v)<48)luka(L,q,p.n*.7)}else luka(L,p.o,p.n);return false});if(L.diam)L.fx=L.an=[];else if(L.fx.length>60)L.fx.splice(0,L.fx.length-60);
 /* hero lawan memakai jurusnya sendiri; hero kita juga kalau pemain tidak memimpin langsung */
 for(const o of HR)if((o.s!==L.ku||L.auto)&&!(L.cd[o.h+o.s]>0)&&L.r()<dt*(o.s===L.ku?.13:.35))jurusLaga(L,o.h,o.s);
 const a=A[0].map(o=>o.u).sort((x,y)=>y-x),b=A[1].filter(o=>!o.h).map(o=>o.u).sort((x,y)=>x-y),fa=a.length?a[Math.min(a.length-1,3)]:0,fb=b.length?b[Math.min(b.length-1,3)]:LG.gerbang;L.front+=(jepit((fa+Math.min(fb,fa+260))/2,60,1330)-L.front)*Math.min(1,dt*1.6);
 if(L.or.length>hd.length)L.or=L.or.filter(o=>{if(!o.mati)return true;if(!o.hit){o.hit=1;if(o.g>=0){const k=L.grup[o.g].k[o.i];k.gugur=(k.gugur||0)+o.org}}return L.t-o.mati<7});
 if(L.cermin)return;if(gb.hp<=0)L.usai={s:0,t:L.t};else if(!A[0].length&&L.gel>=L.sisaG||L.t>LG.batas)L.usai={s:1,t:L.t,waktu:L.t>LG.batas}}
function tembak(L,o,b,n){if(o.j==='pan')L.tb.push({k:'panah',u0:o.u,v0:o.v,z0:24,o:b,f:0,l:.5,n,t:46});else if(o.j==='kep')L.tb.push({k:'bola',u0:o.u,v0:o.v,z0:26,o:b,f:0,l:.75,n,t:95,du:(L.r()-.5)*24,dv:(L.r()-.5)*30});else{luka(L,b,n);if(!L.diam&&(o.h||Math.random()<.3))L.fx.push({u:(o.u+b.u)/2,v:(o.v+b.v)/2,t:0,j:'tebas',z:14})}}
/* prajurit asli yang masih berdiri di satu sisi */
function sisaL(L,s,g){let n=0;for(const o of L.or)if(!o.mati&&o.s===s&&o.org&&(g===undefined||o.g===g))n+=o.org*o.hp/o.m;for(const a of s?[L.antreJ]:L.antreS.slice(L.gel))for(const x of a)if(g===undefined||x.g===g)n+=x.org;return n}
/* ringkasan per hero dalam bentuk yang sama dengan hasil tempur() */
function hasilL(L,g){const G=L.grup[g],sisa=G.k.map(()=>0);for(const o of L.or)if(!o.mati&&o.g===g)sisa[o.i]+=o.org*o.hp/o.m;for(const a of [L.antreJ,...L.antreS.slice(L.gel)])for(const x of a)if(x.g===g)sisa[x.i]+=x.org;
 return G.k.map((u,i)=>{const f=u.awal?jepit(sisa[i]/u.awal,0,1):0,p=u.p.map(v=>Math.round(v*f));return{h:u.h,t:u.t,awal:u.awal,sisa:hitung(p),p,mati:u.p.map((v,t)=>v-p[t]),kill:0}})}
/* yang roboh tidak semuanya terluka parah: sebagian bangkit lagi setelah perang */
const bangkit=(k,f)=>{for(const u of k){u.mati=u.mati.map((v,t)=>{const b=Math.round(v*f);u.p[t]+=b;return v-b});u.sisa=hitung(u.p)}return k};
const bagiKill=(k,n)=>{const w=k.reduce((m,u)=>m+u.awal,0)||1;for(const u of k)u.kill=Math.round(n*u.awal/w)};

/* ---------- menyambungkan laga dengan kerajaan ---------- */
const kuatTembok=(L,lv)=>jepit(Math.pow(satuan(L)/satuan(lv),.5),.45,2.4);
/* hero terbaik yang sedang di rumah, untuk memimpin dan menjaga pos */
const heroRumah=()=>Object.keys(S.hero).filter(h=>!heroSibuk(h)).sort((a,b)=>S.hero[b].lv+S.hero[b].st*3-S.hero[a].lv-S.hero[a].st*3);
function pasukanJaga(){return JENIS.map(j=>{const c=heroRumah().find(h=>HERO[h].t===j),a=c?S.hero[c]:{lv:1,st:1};return{h:c||Object.keys(HERO).find(h=>HERO[h].t===j),lv:a.lv,st:a.st,p:[...S.pas[j]]}}).filter(u=>hitung(u.p)>0)}
const heroJagaKota=q=>pasukanAI(q.lv,1,q.id).slice(0,q.raja?3:2).map(u=>({h:u.h,lv:u.lv,st:u.st}));
const siapSerang=(us,q)=>({id:q.id,lv:q.lv,ku:0,w:q.w,serang:us,bonusS:bonusku(),kaliS:1.12,jaga:lawanKota(q),bonusJ:{...bonusKota(q),tembok:q.lv*1.5},gerbang:q.gp??1,kuat:q.raja?1.3:.9,heroJ:heroJagaKota(q)});
function lagaBaru(b){const q=S.kota.find(o=>o.id===b.ke);
 if(b.musuh){const L=buatLaga({id:b.id,lv:b.lv,ku:1,w:S.ri,serang:b.u,bonusS:q?bonusKota(q,b.lv):bonusAI(b.lv),kaliS:1.16,jaga:pasukanJaga(),bonusJ:{...bonusku(),tembok:S.b.tembok*2},gerbang:S.gp,kuat:kuatTembok(S.b.tembok,b.lv),heroJ:heroRumah().slice(0,4).map(h=>({h,...S.hero[h]}))});L.gpLama=S.gp;return L}
 const L=buatLaga({...siapSerang(b.u,q),id:b.id});/* permainan dibuka lagi di tengah laga: squad susulan ikut kembali */for(const o of S.bar)if(o.ikut===b.id)susulan(L,o.u,bonusku());return L}
/* maju mengikuti jam kerajaan. Kalau layar laga terbuka, layar itu yang memajukan */
function tickLaga(t){for(const id in LAGA)if(!S.bar.some(b=>b.id==id&&b.fase==='kepung'))delete LAGA[id];
 for(const b of [...S.bar]){if(b.fase!=='kepung'||b.tahap!=='laga'||!S.bar.includes(b))continue;if(b.ikut){if(!S.bar.some(o=>o.id===b.ikut&&o.fase==='kepung')){delete b.ikut;pulang(b,t)}continue}let L=LAGA[b.id];if(!L){L=LAGA[b.id]=lagaBaru(b);L.jam=t}
  const d=(t-L.jam)/1000;if(!L.nonton||d>2){L.nonton=0;L.auto=true;L.diam=true;L.jam=t;for(let k=0;k<Math.min(d,LG.batas+20)/.05&&!L.usai;k++)langkahLaga(L,.05);L.diam=false}
  sinkronGerbang(L,b);if(L.usai&&(!L.nonton||L.t-L.usai.t>2.6))selesaiLaga(b,L,t)}}
function sinkronGerbang(L,b){const G=L.jn[4];if(b.musuh){if(S.gp>L.gpLama+1e-6&&!L.usai)G.hp=Math.min(G.m,G.hp+(S.gp-L.gpLama)*G.m);S.gp=L.gpLama=jepit(G.hp/G.m,0,1)}else{const q=S.kota.find(o=>o.id===b.ke);if(q)q.gp=jepit(G.hp/G.m,0,1)}}
function selesaiLaga(b,L,t){delete LAGA[b.id];const jebolG=L.usai.s===0,q=S.kota.find(o=>o.id===b.ke),A=hasilL(L,0),D=hasilL(L,1),h={menang:0,combo:[0,0],k:null,laga:1};L.nonton=0;L.tutup=jebolG?0:1;
 if(b.musuh){/* kita bertahan */const jaga=L.grup[1].us,lama=jaga.map(u=>[...u.p]),k=jumlahMati(A),[luka,mati]=lukai(jaga,bangkit(D,jebolG?.15:.45),.12);jaga.forEach((u,i)=>u.p.forEach((v,x)=>S.pas[HERO[u.h].t][x]=Math.max(0,S.pas[HERO[u.h].t][x]-(lama[i][x]-v))));S.kill+=k;bagiKill(D,k);bagiKill(A,luka+mati);h.k=[D,A];h.menang=!jebolG;if(q){q.kill=(q.kill||0)+luka+mati;q.isi=Math.max(.2,q.isi*(jebolG?.75:.45))}
  xpHero(L.heroJ.filter(x=>S.hero[x]&&(L.pos.includes(x)||L.gugur?.[x])).map(h=>({h})),Math.round((jebolG?16:40)*Math.pow(1.2,b.lv)));
  if(jebolG){lapor({k:'perang',bela:1,menang:false,j:'⚔️ Bentengmu ditembus '+b.n,lawan:b.n,h,luka,mati,kill:k,hadiah:{},ket:'Gerbang jebol.'});jebolKu(b,t)}
  else{S.menang++;S.asap=t+180e3;const v=Math.round(200*Math.pow(1.42,b.lv)),ht={beras:v,emas:Math.round(v*.5),wahyu:1};dapat(ht);S.bar=S.bar.filter(o=>o!==b);KABAR.perang(lapor({k:'perang',bela:1,menang:true,j:'🛡️ Bentengmu bertahan dari '+b.n,lawan:b.n,h,luka,mati,kill:k,hadiah:ht,ket:(L.usai.waktu?'Penyerbu kehabisan waktu dan mundur. ':'')+'Gerbang tersisa '+Math.round(S.gp*100)+'%.'}))}
  return}
 /* kita menyerang; squad susulan ikut dihitung */
 const tim=[b,...S.bar.filter(o=>o.ikut===b.id)],k=jumlahMati(D);let luka=0,mati=0,semua=[];tim.forEach((x,i)=>{const H=bangkit(hasilL(L,i?i+1:0),jebolG?.3:.1),[a,c]=lukai(x.u,H,jebolG?.2:.35);luka+=a;mati+=c;semua=semua.concat(H);xpHero(x.u,Math.round((jebolG?85:24)*Math.pow(1.22,q.lv)))});S.kill+=k;bagiKill(semua,k);bagiKill(D,luka+mati);h.k=[semua,D];h.menang=jebolG;
 const aw=D.reduce((n,u)=>n+u.awal,0),f=aw?D.reduce((n,u)=>n+u.sisa,0)/aw:0;q.isi=Math.max(.15,q.isi*(f+.35*(1-f)));q.dendam=(q.dendam||0)+1;q.kill=(q.kill||0)+luka+mati;
 for(const x of tim.slice(1)){delete x.ikut;pulang(x,t)}
 const l=lapor({k:'perang',menang:jebolG,j:jebolG?'✅ Menembus benteng '+q.n:'❌ Seranganmu ke '+q.n+' dipukul mundur',lawan:q.n,h,luka,mati,kill:k,hadiah:{},ket:jebolG?'':'Gerbang tersisa '+Math.round((q.gp??1)*100)+'%. '+(L.usai.waktu?'Waktu habis sebelum gerbang jebol.':'Pasukanmu habis di medan.')});
 if(jebolG){S.menang++;b.dariLaga=1;jebol(b,q,t)}else{S.kalah++;q.asap=t+180e3;KABAR.perang(l);pulang(b,t)}}
/* taksiran untuk panel serang: mainkan laganya diam-diam, kedua pihak memakai jurus sendiri */
let taksirK='',taksirH=null;
const kunciTaksir=(us,q)=>q.id+'|'+q.lv+'|'+Math.round((q.gp??1)*20)+'|'+Math.round(q.isi*10)+'|'+JSON.stringify(us);
function taksirLaga(us,q){const L=buatLaga(siapSerang(us,q));L.auto=L.diam=true;while(!L.usai)langkahLaga(L,.09);const G=L.grup[0].k.reduce((n,u)=>n+u.awal,0);return{menang:L.usai.s===0,sisa:sisaL(L,0)/G,gp:L.jn[4].hp/L.jn[4].m}}
