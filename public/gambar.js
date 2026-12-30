/* ---------- semua yang digambar di kanvas ---------- */
const $=id=>document.getElementById(id),cv=$('c'),g=cv.getContext('2d');
/* mutu gambar: 'auto' memilih mode hemat untuk HP lama (memori kecil atau prosesor lambat) */
let mutu='auto',pernahLambat=false;try{mutu=localStorage.getItem('babad-mutu')||'auto';pernahLambat=localStorage.getItem('babad-lambat')==='1'}catch(e){}
const HEMAT=mutu==='hemat'||mutu!=='penuh'&&(pernahLambat||(navigator.deviceMemory||8)<=3||(()=>{/* adu cepat singkat: komputer sekitar 6 ms, HP lama jauh di atas 26 ms */let x=0;const A=new Float32Array(4096),t=performance.now();for(let i=0;i<4e6;i++){const o=i&4095;A[o]=A[o]*.7+Math.sqrt(i)*.3;x+=A[o]>300?1:0}window._cepat=[performance.now()-t,x];return _cepat[0]>26})());
/* atlas diunduh dengan kemajuan lalu dibuka di luar utas utama, supaya layar tidak membeku */
let AT=null,ATS=false,muatF=0;const ATLAS=HEMAT?ASET_HEMAT:ASET_PENUH;if(HEMAT)for(const k in ASET)ASET[k]=ASET[k].map(v=>v*SK_HEMAT);
async function muatAtlas(){for(let n=0;n<4;n++)try{const r=await fetch(ATLAS.f);if(!r.ok)throw 0;let b;if(r.body?.getReader){const q=r.body.getReader(),L=[];let m=0;for(;;){const {done,value}=await q.read();if(done)break;L.push(value);m+=value.length;muatF=Math.min(.98,m/ATLAS.b)}b=new Blob(L,{type:'image/webp'})}else b=await r.blob();
  try{AT=await createImageBitmap(b)}catch(e){const i=new Image();i.src=URL.createObjectURL(b);await(i.decode?i.decode():new Promise(o=>i.onload=o));AT=i}ATS=true;muatF=1;return}catch(e){muatF=0;await new Promise(o=>setTimeout(o,900*(n+1)))}muatF=-1}
let vw=0,vh=0,DPR=1,jam=0;
const TAU=Math.PI*2;
let DPRmaks=HEMAT?1.25:2;
function ukur(){DPR=Math.min(DPRmaks,devicePixelRatio||1);vw=innerWidth;vh=innerHeight;cv.width=vw*DPR;cv.height=vh*DPR}
addEventListener('resize',ukur);ukur();
const kanvas=(w,h)=>{const c=document.createElement('canvas');c.width=Math.ceil(w);c.height=Math.ceil(h);return c};
const acakTetap=s=>()=>(s=(s*16807)%2147483647)/2147483647;
function spr(c,n,x,y,k=1,balik){const a=ASET[n];if(!a||!AT)return;const f=k/a[6];if(balik){c.save();c.translate(x,y);c.scale(-1,1);c.drawImage(AT,a[0],a[1],a[2],a[3],-a[4]*f,-a[5]*f,a[2]*f,a[3]*f);c.restore()}else c.drawImage(AT,a[0],a[1],a[2],a[3],x-a[4]*f,y-a[5]*f,a[2]*f,a[3]*f)}
const oval=(c,w,x,y,a,b)=>{c.fillStyle=w;c.beginPath();c.ellipse(x,y,a,b,0,0,TAU);c.fill()};
const segi=(c,w,p)=>{c.fillStyle=w;c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath();c.fill()};
function kotakBulat(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
/* noise halus */
const PETAK=(()=>{const r=acakTetap(4242),a=new Float32Array(65536);for(let i=0;i<65536;i++)a[i]=r();return a})();
function bising(x,y){const X=Math.floor(x),Y=Math.floor(y);let u=x-X,v=y-Y;u=u*u*(3-2*u);v=v*v*(3-2*v);const q=(i,j)=>PETAK[((Y+j)&255)*256+((X+i)&255)];return(q(0,0)*(1-u)+q(1,0)*u)*(1-v)+(q(0,1)*(1-u)+q(1,1)*u)*v}
const awan=(x,y)=>bising(x,y)*.55+bising(x*2.1+9,y*2.1)*.28+bising(x*4.3,y*4.3+5)*.17;
/* butiran rumput dan tanah untuk ditimpa di atas warna dasar */
function butir(warna,n,p,l){const c=kanvas(256,256),x=c.getContext('2d'),r=acakTetap(99+n);for(let i=0;i<n;i++){x.strokeStyle=warna[i%warna.length];x.lineWidth=.7+r()*l;const a=r()*256,b=r()*256;x.beginPath();x.moveTo(a,b);x.lineTo(a+(r()-.5)*p,b-r()*p);x.stroke()}return c}
const PASIR=butir(['rgba(90,62,30,.22)','rgba(255,240,200,.25)','rgba(120,90,50,.2)'],2000,3,1.4);
const RUMPUT=butir(['rgba(20,50,12,.28)','rgba(190,214,110,.24)','rgba(60,96,30,.3)','rgba(230,220,140,.13)'],2600,6,1);
const pola=(c,k)=>{const p=c.createPattern(k,'repeat');return p};

/* ---------- potret hero bergaya wayang kulit ---------- */
const potretSimpan={};
function potret(h,w=200,tinggi=w){
 const kunci=h+w+tinggi;if(potretSimpan[kunci])return potretSimpan[kunci];
 const H=HERO[h],[kulit,mahkota,kain]=H.w,c=kanvas(w,tinggi),x=c.getContext('2d'),k=w/100;x.scale(k,k);const T=tinggi/k;
 const gr=x.createRadialGradient(52,42,6,50,50,78);gr.addColorStop(0,TIPE[H.t].c);gr.addColorStop(.55,kain);gr.addColorStop(1,'#0d0805');x.fillStyle=gr;x.fillRect(0,0,100,T);
 /* sinar di belakang kepala */
 x.save();x.translate(50,44);x.globalAlpha=.16;for(let i=0;i<18;i++){x.rotate(TAU/18);segi(x,'#ffe7a8',[[0,0],[-3.4,-90],[3.4,-90]])}x.restore();x.globalAlpha=1;
 const EM='#e9b949',EG='#8d5a16',GR='#2a1608';x.lineJoin=x.lineCap='round';
 const isi=(w,f,l=1.3)=>{x.beginPath();f();x.fillStyle=w;x.fill();x.strokeStyle=GR;x.lineWidth=l;x.stroke()};
 const emas=(f,l=1)=>{x.beginPath();f();const q=x.createLinearGradient(0,10,0,90);q.addColorStop(0,'#fff0ae');q.addColorStop(.5,EM);q.addColorStop(1,'#b57a22');x.fillStyle=q;x.fill();x.strokeStyle=EG;x.lineWidth=l;x.stroke()};
 const rks=mahkota==='raksasa',gagah=['gatot','bima','baladewa','penangsang','bondowoso','gajahmada'].includes(h),sepuh=mahkota==='sepuh';
 const rambut=sepuh?'#e9e4da':'#17100c';
 /* senjata khas di belakang bahu */
 x.save();
 if(H.t==='pan'){x.strokeStyle=EM;x.lineWidth=2.6;x.beginPath();x.arc(4,58,34,-1.1,1.25);x.stroke();x.strokeStyle='#fff8';x.lineWidth=.7;x.beginPath();x.moveTo(19.4,27.7);x.lineTo(14.7,90);x.stroke();for(let i=0;i<4;i++){x.strokeStyle='#c98f3c';x.lineWidth=1.4;x.beginPath();x.moveTo(24+i*3,66);x.lineTo(13+i*4,36);x.stroke();segi(x,'#d8402a',[[13+i*4,36],[10+i*4,40],[16+i*4,41]])}}
 else if(H.t==='kav'){x.strokeStyle='#7a4a22';x.lineWidth=3;x.beginPath();x.moveTo(12,98);x.lineTo(20,8);x.stroke();segi(x,'#dfe6ea',[[20,-4],[25,12],[20,16],[15,12]]);segi(x,'#c23a2a',[[19,17],[2,24],[18,31]])}
 else if(h==='selo'){x.strokeStyle='#bfe6ff';x.lineWidth=2.4;x.shadowColor='#7fc8ff';x.shadowBlur=8*k;for(const o of [0,66]){x.beginPath();x.moveTo(12+o,2);x.lineTo(20+o,20);x.lineTo(13+o,24);x.lineTo(23+o,46);x.stroke()}}
 else if(h==='bondowoso'){for(const [a,b,s] of [[12,64,1],[88,60,1.1]]){x.fillStyle='#6b6470';for(let i=0;i<5;i++)x.fillRect(a-(10-i*2)*s,b-i*7*s,(20-i*4)*s,6*s)}}
 else if(!rks){x.strokeStyle='#5a3519';x.lineWidth=3.4;x.beginPath();x.moveTo(10,92);x.lineTo(18,66);x.stroke();segi(x,'#cfd6dc',[[15,68],[23,66],[24,50],[19,44],[23,34],[17,20],[14,36],[18,46],[13,54]])}
 x.restore();
 /* badan */
 isi(kulit,()=>{x.moveTo(41,58);x.bezierCurveTo(40,68,22,68,12,80);x.lineTo(4,T+4);x.lineTo(92,T+4);x.bezierCurveTo(88,82,78,72,58,69);x.lineTo(57,58)});
 isi(kain,()=>{x.moveTo(20,T+3);x.bezierCurveTo(36,88,48,84,58,69);x.bezierCurveTo(70,72,76,86,78,T+3)});
 for(let i=0;i<9;i++)oval(x,'#ffffff30',34+i*5.5,T-4-Math.abs(4-i)*-1.2,1.6,1.1);
 /* kalung bersusun dan kelat bahu */
 for(let i=0;i<3;i++){x.strokeStyle=i%2?'#b57a22':EM;x.lineWidth=3-i*.4;x.beginPath();x.moveTo(37-i*3,66+i*3.4);x.quadraticCurveTo(52,80+i*6,64+i*4,69+i*4);x.stroke()}
 emas(()=>{x.moveTo(8,83);x.lineTo(20,78);x.lineTo(24,85);x.lineTo(10,92)});emas(()=>{x.moveTo(9,82);x.quadraticCurveTo(4,72,14,70);x.quadraticCurveTo(15,76,20,78)});oval(x,'#c8302a',15,84,2,2);
 oval(x,'#c8302a',54,79,2.6,2.6);
 /* rambut dan mahkota bagian belakang */
 if(rks){isi('#3a1a10',()=>{x.moveTo(60,20);x.bezierCurveTo(30,4,12,24,14,44);x.bezierCurveTo(8,56,14,72,24,78);x.lineTo(28,68);x.lineTo(34,76);x.lineTo(40,60)})}
 else if(mahkota==='putri')isi(rambut,()=>{x.moveTo(52,24);x.bezierCurveTo(30,16,20,34,26,52);x.bezierCurveTo(18,66,18,82,26,92);x.bezierCurveTo(36,86,40,72,42,56)});
 else isi(rambut,()=>{x.moveTo(54,25);x.bezierCurveTo(38,16,28,28,31,46);x.bezierCurveTo(31,54,36,60,42,60);x.lineTo(46,44)});
 if(mahkota==='supit'||mahkota==='putri'){const o=mahkota==='putri'?.82:1;x.save();x.translate(38,40);x.scale(o,o);
  isi(rambut,()=>{x.moveTo(2,10);x.bezierCurveTo(-22,8,-28,-16,-14,-29);x.bezierCurveTo(-4,-37,10,-34,12,-24);x.bezierCurveTo(13,-17,5,-14,1,-19);x.bezierCurveTo(-4,-24,-13,-18,-12,-7);x.bezierCurveTo(-11,1,-4,3,8,0)});
  x.strokeStyle=EM;x.lineWidth=1.7;x.beginPath();x.moveTo(-3,7);x.bezierCurveTo(-20,3,-22,-15,-11,-25);x.bezierCurveTo(-3,-31,7,-29,8,-23);x.stroke();x.restore()}
 if(h==='gatot'||h==='karna'||h==='baladewa'){/* garuda mungkur */emas(()=>{x.moveTo(33,50);x.bezierCurveTo(14,50,12,32,24,26);x.quadraticCurveTo(20,34,28,37);x.quadraticCurveTo(24,44,34,44)});oval(x,'#c8302a',26,38,1.8,1.8)}
 /* wajah: dahi miring ke hidung runcing khas wayang */
 const hd=rks?[80,46]:gagah?[76,46]:[77,47.5];
 isi(kulit,()=>{x.moveTo(44,30);x.quadraticCurveTo(56,26,62,34);x.quadraticCurveTo(67,41,hd[0],hd[1]);if(rks)x.bezierCurveTo(83,50,76,53,71,51.5);else x.quadraticCurveTo(74,50.5,69.5,50);x.quadraticCurveTo(72.5,52,71.5,53.5);x.lineTo(69,54.2);x.quadraticCurveTo(71.5,56,69.5,58);x.quadraticCurveTo(69,63,62,63.5);x.quadraticCurveTo(54,64,49,60);x.lineTo(44,60);x.quadraticCurveTo(38,46,44,30)});
 x.strokeStyle='#7a1a12';x.lineWidth=1.3;x.beginPath();x.moveTo(70,54);x.quadraticCurveTo(66,55.2,63,rks?52:53.6);x.stroke();
 if(gagah||rks){oval(x,'#fff',63,42.5,rks?5:3.7,rks?4.4:3);oval(x,rks?'#c8302a':'#1a0f0a',64.3,42.6,rks?2.4:1.8,rks?2.4:1.8);x.strokeStyle=GR;x.lineWidth=1.7;x.beginPath();x.moveTo(56,39);x.quadraticCurveTo(62,35,69,40.5);x.stroke()}
 else{x.fillStyle='#fff';x.beginPath();x.moveTo(56,42);x.quadraticCurveTo(62,39.6,69,45);x.quadraticCurveTo(62,45.6,56,42);x.fill();oval(x,'#1a0f0a',63.5,43,1.5,1.4);x.strokeStyle=GR;x.lineWidth=1.3;x.beginPath();x.moveTo(55,41);x.quadraticCurveTo(62,37.6,70,45);x.stroke();x.lineWidth=1;x.beginPath();x.moveTo(55,37);x.quadraticCurveTo(61,33.6,67,39);x.stroke()}
 if(gagah){x.strokeStyle=rambut;x.lineWidth=2;x.beginPath();x.moveTo(72,52);x.quadraticCurveTo(66,50.6,61,53.6);x.stroke()}
 if(rks){for(const a of [66,70])segi(x,'#fff8e0',[[a,54],[a+2.4,54],[a+1,49.6]])}
 if(sepuh)isi('#ece7dc',()=>{x.moveTo(70,54);x.quadraticCurveTo(62,51,54,58);x.quadraticCurveTo(54,72,64,82);x.quadraticCurveTo(73,68,70,57)},1);
 if(h==='srikandi')oval(x,'#c8302a',66,54.4,2.6,1);
 /* hiasan kepala depan */
 if(mahkota==='iket'||sepuh){isi(sepuh?'#ded8cc':kain,()=>{x.moveTo(64,35);x.bezierCurveTo(60,16,34,14,30,36);x.quadraticCurveTo(28,46,34,50);x.quadraticCurveTo(44,36,64,35)});isi(sepuh?'#c9c1b2':kain,()=>{x.moveTo(34,40);x.lineTo(12,34);x.lineTo(20,46);x.lineTo(14,58);x.lineTo(35,48)});for(let i=0;i<6;i++){x.strokeStyle='#e9b94999';x.lineWidth=1;x.beginPath();x.arc(36+i*4.6,31-Math.sin(i/5*3)*7,2,0,TAU);x.stroke()}x.strokeStyle=EM;x.lineWidth=2;x.beginPath();x.moveTo(34,48);x.quadraticCurveTo(45,36,64,35);x.stroke()}
 if(mahkota==='makuta'){for(let i=0;i<5;i++)emas(()=>{const a=17-i*3.1,b=33-i*6.4;x.moveTo(47-a,b);x.quadraticCurveTo(47,b-4,47+a*.95,b);x.lineTo(47+a*.72,b-7);x.quadraticCurveTo(47,b-10,47-a*.8,b-7)});oval(x,'#c8302a',52,29,2.4,2.4);oval(x,'#2f8f6a',51,22,1.7,1.7);oval(x,EM,47,1.4,2,2.6)}
 if(mahkota!=='iket'&&!sepuh){/* jamang bergerigi */emas(()=>{x.moveTo(36,36);x.quadraticCurveTo(50,25,64,35);for(let i=0;i<5;i++){const a=62-i*5.4,b=30-Math.sin((i+.6)/5*3)*2.4;x.lineTo(a+1,b-(i===1?9:5.5));x.lineTo(a-3,b+.6)}x.lineTo(35,33)});oval(x,'#c8302a',56,30.4,1.8,1.8);oval(x,'#2f8f6a',46,29.6,1.4,1.4)}
 /* sumping di telinga */
 emas(()=>{x.moveTo(43,57);x.quadraticCurveTo(38,46,40,36);x.quadraticCurveTo(46,41,47,48);x.quadraticCurveTo(50,52,47,57)});oval(x,'#c8302a',43.6,50,1.6,1.6);
 const b=x.createLinearGradient(0,T-26,0,T);b.addColorStop(0,'#0000');b.addColorStop(1,'#000b');x.fillStyle=b;x.fillRect(0,T-26,100,26);
 return potretSimpan[kunci]=c}
const potretBaru=(h,w,t)=>{const a=potret(h,w,t),c=kanvas(a.width,a.height);c.getContext('2d').drawImage(a,0,0);return c};

/* ---------- dalam kastil ---------- */
const CW=142,CH=79;
/* di dalam tembok: keraton di tengah, alun-alun di depannya. Sawah, hutan, dan tambang di luar tembok */
const LETAK={keraton:[1.5,1.5],alun:[3.12,1.5],candi:[0,0],lumbung:[1,0],istal:[2,0],barak:[3,0],padepokan:[0,1],tabib:[0,2],panahan:[2,3],bengkel:[3,3],tembok:[4.02,1.5],sawah:[5.7,-.05],galian:[5.72,3.15],hutan:[2.95,5.72],tambang:[.7,5.72]};
const DILUAR=['sawah','galian','hutan','tambang'];
const kpos=(a,b)=>[(a-b)*CW,(a+b-3)*CH];
const kam={kastil:{x:0,y:10,z:.55},dunia:{x:0,y:0,z:.8}};
const era=l=>l>=9?2:l>=4?1:0;
let latar=null,latarK='';
function batuBata(c,p,q,h,gaya,luar=1){/* tembok dari p ke q setinggi h, lengkap dengan tebal, bayangan, dan lumut */
 const d=Math.hypot(q[0]-p[0],q[1]-p[1]),W=[['#80592f','#9c7440','#5f4222','#c09a5c'],['#a4543a','#bd6e50','#78371f','#cf8f70'],['#77726c','#928d86','#55514c','#aeaaa2']][gaya],r0=acakTetap(Math.abs(p[0]*7+q[1]*3|0)+11),m=(t,z)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t-z],lb=gaya===0?13:22,tb=gaya===0?h:8.5,n=Math.round(d/lb),tebal=13;
 segi(c,'#0003',[m(0,-3),m(1,-3),m(1,4),m(0,4)]);segi(c,W[2],[m(0,0),m(1,0),m(1,h),m(0,h)]);
 for(let r=0;r*tb<h-1;r++)for(let i=-1;i<n;i++){const a=Math.max(0,(i+(r%2)*.5)/n),b=Math.min(1,(i+(r%2)*.5+.93)/n);if(b<=a)continue;const u=r0(),z=r*tb+.8,z2=Math.min(h,z+tb-1.4);segi(c,u<.2?W[1]:u<.34?W[2]+'':W[0],[m(a,z),m(b,z),m(b,z2),m(a,z2)]);c.strokeStyle='#ffffff1c';c.lineWidth=1;c.beginPath();c.moveTo(...m(a,z2));c.lineTo(...m(b,z2));c.stroke();if(u>.9&&gaya)oval(c,'#5a7a3466',...m((a+b)/2,z+2),6,3)}
 const s=c.createLinearGradient(0,Math.min(p[1],q[1])-h,0,Math.max(p[1],q[1]));s.addColorStop(0,'#ffffff12');s.addColorStop(1,'#00000038');segi(c,s,[m(0,0),m(1,0),m(1,h),m(0,h)]);
 /* lantai atas tembok dan gerigi */
 segi(c,W[3],[m(0,h),m(1,h),m(1,h+tebal),m(0,h+tebal)]);c.strokeStyle='#0004';c.lineWidth=1.2;for(let i=0;i<=n;i++){c.beginPath();c.moveTo(...m(i/n,h));c.lineTo(...m(i/n,h+tebal));c.stroke()}
 for(const [z,w] of [[h+tebal-2,.86],[h-1,1]]){const g2=Math.round(d/30);for(let i=0;i<g2;i++){const a=(i+.18)/g2,b=(i+.72)/g2;segi(c,W[w===1?0:2],[m(a,z),m(b,z),m(b,z+10*w),m(a,z+10*w)]);segi(c,W[3],[m(a,z+10*w),m(b,z+10*w),m(b,z+13*w),m(a,z+13*w)])}}
 /* pilar penyangga */
 const k=Math.max(1,Math.round(d/150));for(let i=1;i<k;i++){const [x,y]=m(i/k,0);c.fillStyle=W[2];c.fillRect(x-8,y-h-8,16,h+11);c.fillStyle=W[0];c.fillRect(x-7,y-h-8,11,h+9);c.fillStyle=W[3];c.fillRect(x-10,y-h-14,20,7);c.fillStyle='#d8a93c';c.fillRect(x-3,y-h-20,6,6)}}
const SK=HEMAT?.8:1.25,LX=1180,LY=900;
function latarKastil(bd=S.b){
 const gy=bd.tembok>=10?2:bd.tembok>=4?1:0,k=gy+'-'+era(bd.keraton);if(k===latarK)return latar;latarK=k;
 const bl=()=>{const c=kanvas(LX*2*SK,LY*2*SK),x=c.getContext('2d');x.scale(SK,SK);x.translate(LX,LY);return[c,x]},[A,a]=bl(),[B,b]=bl(),r=acakTetap(31);
 /* lembah di sekeliling */
 /* lembah: warna dari noise supaya padang tidak rata, dengan petak bunga dan semak */
 {const w=LX/3|0,h=LY/3|0,c=kanvas(w,h),x=c.getContext('2d'),M=x.createImageData(w,h),d=M.data;for(let j=0;j<h;j++)for(let i=0;i<w;i++){const X=i*6,Y=j*6,n=awan(X/330,Y/210),m=awan(X/70+30,Y/44),l=bising(X/50,Y/34)-bising((X+16)/50,(Y+12)/34),o=(j*w+i)*4;let R=70+n*62+m*26,G=112+n*50+m*30,B=42+n*22+m*8;if(n>.62){R+=(n-.62)*220;G+=(n-.62)*70}d[o]=R+l*44;d[o+1]=G+l*44;d[o+2]=B+l*26;d[o+3]=255}x.putImageData(M,0,0);a.imageSmoothingQuality='high';a.drawImage(c,-LX,-LY,LX*2,LY*2)}
 a.fillStyle=pola(a,RUMPUT);a.fillRect(-LX,-LY,LX*2,LY*2);
 const luarP=(X,Y)=>Math.abs(X)/CW+Math.abs(Y)/CH>6.55;
 for(let i=0;i<520;i++){const X=(r()-.5)*LX*2,Y=(r()-.5)*LY*2;if(!luarP(X,Y))continue;if(i%4===0){const w=['#f2d24a','#f4f0e6','#e7839f','#c79be0'][Math.floor(r()*4)];for(let k=0;k<8;k++){const p=X+(r()-.5)*46,q=Y+(r()-.5)*22;rumputKecil(a,p,q,r);oval(a,w,p+1,q-6,2.1,1.9)}}else if(i%9===1)batuKali(a,X,Y,4+r()*9,r);else rumputKecil(a,X,Y,r)}
 const T=(o,y=0)=>[[-o,-o],[3+o,-o],[3+o,3+o],[-o,3+o]].map(q=>{const p=kpos(...q);return[p[0],p[1]+y]});
 /* parit berair */
 segi(a,'#4f7030',T(1.66));segi(a,'#8d8a80',T(1.57));segi(a,'#6d675c',T(1.555,3));{/* turap batu di sekeliling parit */const e=T(1.55);for(let s=0;s<4;s++){const p=e[s],q=e[(s+1)%4],n=44;for(let i=0;i<n;i++){const A=[p[0]+(q[0]-p[0])*i/n,p[1]+(q[1]-p[1])*i/n],B=[p[0]+(q[0]-p[0])*(i+.92)/n,p[1]+(q[1]-p[1])*(i+.92)/n],k=r();segi(a,['#a39c8e','#b8b1a2','#8f887b','#8a9468'][k<.45?0:k<.7?1:k<.92?2:3],[[A[0],A[1]-3],[B[0],B[1]-3],[B[0]*.985,B[1]*.985+(s>1?-6:4)],[A[0]*.985,A[1]*.985+(s>1?-6:4)]])}}}
 segi(a,'#123f55',T(1.485));segi(a,'#1f6780',T(1.47,3));segi(a,'#2f86a0',T(1.4,2));segi(a,'#256f8b',T(1.3));a.save();a.beginPath();T(1.47).forEach((q,i)=>i?a.lineTo(...q):a.moveTo(...q));a.clip();for(let i=0;i<150;i++){const s=i%4,o=1.1+r()*.34,f=r(),e=[[-o,-o],[3+o,-o],[3+o,3+o],[-o,3+o]],A=e[s],B=e[(s+1)%4],[X,Y]=kpos(A[0]+(B[0]-A[0])*f,A[1]+(B[1]-A[1])*f);oval(a,i%2?'#0f465c55':'#57b0c044',X,Y,16+r()*34,5+r()*9)}
 for(let i=0;i<38;i++){const s=i%4,o=1.4,f=.04+r()*.92,e=[[-o,-o],[3+o,-o],[3+o,3+o],[-o,3+o]],A=e[s],B=e[(s+1)%4],[X,Y]=kpos(A[0]+(B[0]-A[0])*f,A[1]+(B[1]-A[1])*f);for(const [x,y,k] of [[0,0,1],[13,5,.75],[-11,6,.65]]){oval(a,'#0a344455',X+x+2,Y+y+3,11*k,5*k);oval(a,'#3b7a38',X+x,Y+y,11*k,5.4*k);oval(a,'#6aa84f',X+x-1,Y+y-1,9*k,4*k)}if(i%3===0){for(const [x,y] of [[-4,0],[4,0],[-2,-3],[2,-3]])oval(a,'#ee9dbd',X+x,Y-4+y,3,3.6);oval(a,'#ffe3ee',X,Y-6,2.6,3)}}a.restore();
 segi(a,'#4a3520',T(1.02,26));segi(a,'#8c6a42',T(1.02,8));
 /* halaman: tanah padat dan lantai batu */
 const tanah=a.createRadialGradient(0,0,60,0,0,640);tanah.addColorStop(0,'#cbb283');tanah.addColorStop(.6,'#b0925f');tanah.addColorStop(1,'#84904c');segi(a,tanah,T(1));
 a.save();a.beginPath();T(1).forEach((q,i)=>i?a.lineTo(...q):a.moveTo(...q));a.clip();
 a.fillStyle=pola(a,PASIR);a.fillRect(-LX,-LY,LX*2,LY*2);
 {/* tanah halaman: lembap, kering, dan bekas injakan */for(let i=0;i<340;i++){const [X,Y]=kpos(-1+r()*5,-1+r()*5);oval(a,['#8f744433','#e0cb9a3a','#7f8b4630','#a2814c33'][i%4],X,Y,16+r()*54,7+r()*22)}for(let i=0;i<420;i++){const [X,Y]=kpos(-.95+r()*4.9,-.95+r()*4.9);oval(a,['#7d6a48','#d9c79e','#94815c'][i%3],X,Y,1+r()*2.2,.7+r()*1.2)}
  /* bayangan tembok jatuh ke halaman */const q=T(1);for(const [p,n] of [[q[3],q[0]],[q[0],q[1]]]){const s=.16;segi(a,'#2a1a0a4d',[p,n,[n[0]*(1-s*.4),n[1]*(1-s)+16],[p[0]*(1-s),p[1]*(1-s*.4)+16]])}}
 /* jalan batu pipih yang tidak seragam, diapit bata merah */
 const ubin=(a0,b0,a1,b1,w,tepi,plaza)=>{const u=plaza?.142:.118,kt=(x0,y0,x1,y1)=>[kpos(x0,y0),kpos(x1,y0),kpos(x1,y1),kpos(x0,y1)];segi(a,'#3a2a1666',kt(a0-.07,b0-.07,a1+.07,b1+.07).map(q=>[q[0],q[1]+3]));segi(a,tepi,kt(a0-.052,b0-.052,a1+.052,b1+.052));
  {/* deret bata di tepi */const br=(x0,y0,x1,y1)=>{const n=Math.round(Math.hypot(x1-x0,y1-y0)/.075),d=x1!==x0;for(let i=0;i<n;i++){const f=i/n,g2=(i+.86)/n,x=x0+(x1-x0)*f,y=y0+(y1-y0)*f,X=x0+(x1-x0)*g2,Y=y0+(y1-y0)*g2;segi(a,['#a8553a','#bd6b4c','#934630','#c27a58'][Math.floor(r()*4)],d?kt(x,y,X,y+.042):kt(x,y,x+.042,Y))}};br(a0-.047,b0-.047,a1+.047,b0-.047);br(a0-.047,b1+.005,a1+.047,b1+.005);br(a0-.047,b0,a0-.047,b1);br(a1+.005,b0,a1+.005,b1)}
  segi(a,'#574d3e',kt(a0,b0,a1,b1));for(let i=0;a0+i*u<a1-.02;i++){const gs=plaza?0:(i%2)*u*.5;for(let j=-1;b0+j*u+gs<b1-.02;j++){const x=a0+i*u,y=Math.max(b0,b0+j*u+gs),y2=Math.min(b1,b0+(j+1)*u+gs),x2=Math.min(a1,x+u);if(y2-y<.025)continue;const v=r(),t=()=>(r()-.5)*.012,Q=[kpos(x+.007+t(),y+.007+t()),kpos(x2-.007+t(),y+.007+t()),kpos(x2-.007+t(),y2-.007+t()),kpos(x+.007+t(),y2-.007+t())];segi(a,w[v<.42?0:v<.7?1:v<.9?2:3],Q);
   a.lineWidth=1.2;a.strokeStyle='#fff4d866';a.beginPath();a.moveTo(...Q[3]);a.lineTo(...Q[0]);a.lineTo(...Q[1]);a.stroke();a.strokeStyle='#2a201455';a.beginPath();a.moveTo(...Q[1]);a.lineTo(...Q[2]);a.lineTo(...Q[3]);a.stroke();const cx=(Q[0][0]+Q[2][0])/2,cy=(Q[0][1]+Q[2][1])/2;
   if(v>.9&&!plaza)oval(a,'#6f8f3f88',cx+(r()-.5)*8,cy+(r()-.5)*4,6,2.8);else if(v<.08){a.strokeStyle='#3a2e2077';a.lineWidth=1;a.beginPath();a.moveTo(cx-7,cy-1);a.lineTo(cx-1,cy+2);a.lineTo(cx+3,cy-2);a.lineTo(cx+8,cy+1);a.stroke()}else if(v>.55&&v<.62)oval(a,'#4a3d2a2e',cx,cy,9,4)}}};
 const BT=['#a39a89','#b7ae9d','#938a7a','#a8a07c'],PL=['#cbbd9f','#d8ccb1','#bcae8e','#c9a98a'];
 for(const o of [.38,2.38]){ubin(o,-.92,o+.24,3.92,BT,'#6f3a26');ubin(-.92,o,3.92,o+.24,BT,'#6f3a26')}ubin(2.5,1.33,3.98,1.67,BT,'#6f3a26');ubin(.62,.62,2.38,2.38,PL,'#8a6a3a',1);
 {/* pelita batu di sudut pelataran dan persimpangan */for(const [p,q] of [[.62,.62],[2.38,.62],[.62,2.38],[2.38,2.38]]){const [X,Y]=kpos(p,q);oval(a,'#0003',X+3,Y+3,13,6)}}
 {/* hiasan kawung di pelataran keraton */a.strokeStyle='#a8894a88';a.lineWidth=2;for(const o of [.72,.8]){const q=[kpos(o,o),kpos(3-o,o),kpos(3-o,3-o),kpos(o,3-o)];a.beginPath();q.forEach((p,i)=>i?a.lineTo(...p):a.moveTo(...p));a.closePath();a.stroke()}}
 /* rumput, bunga, dan perdu di sela bangunan */
 const kosong=(x,y)=>![x,y].some(v=>v>.28&&v<.72||v>2.28&&v<2.72)&&!(x>.5&&x<2.5&&y>.5&&y<2.5)&&!(x>2.6&&y>.68&&y<2.32);
 for(let i=0;i<150;i++){const x=-.86+r()*4.72,y=-.86+r()*4.72;if(!kosong(x,y))continue;const [X,Y]=kpos(x,y);if(i%3===0)for(let k=0;k<9;k++)oval(a,['#6f8f3f77','#88a65077','#5c7a3477'][k%3],X+(r()-.5)*52,Y+(r()-.5)*22,6+r()*11,2.4+r()*5);for(let k=0;k<6;k++){const p=X+(r()-.5)*44,q=Y+(r()-.5)*18;rumputKecil(a,p,q,r);if(i%5===0)oval(a,['#f2d24a','#e7839f','#fff'][k%3],p,q-6,1.9,1.7)}}
 for(const [x0,y0,x1,y1] of [[-.84,-.84,3.84,-.84],[-.84,-.84,-.84,3.84]])for(let i=0;i<34;i++){const f=(i+.5)/34,x=x0+(x1-x0)*f,y=y0+(y1-y0)*f;if([x,y].some(v=>v>.3&&v<.7||v>2.3&&v<2.7))continue;const [X,Y]=kpos(x,y);oval(a,'#0003',X+2,Y+3,13,5);oval(a,'#3f6f2e',X,Y-4,11,8);oval(a,'#5f9440',X-2,Y-7,8,5);if(i%3===0)for(let k=0;k<4;k++)oval(a,'#ef8fae',X-6+k*4,Y-6-k%2*4,1.8,1.8)}
 a.restore();
 /* jembatan di atas parit dan jalan menuju gerbang */
 {const kt=(x0,y0,x1,y1)=>[kpos(x0,y0),kpos(x1,y0),kpos(x1,y1),kpos(x0,y1)];a.save();a.lineCap='round';a.lineJoin='round';const jlr=new Path2D();for(let i=0;i<30;i++){const x=4.78+i*.14,p=kpos(x,1.5+Math.sin((x-4.78)*1.2)*.16);i?jlr.lineTo(...p):jlr.moveTo(...p)}for(const [w,l] of [['#7f8a4a66',128],['#a08a55',108],['#b79e6c',92],['#c4ad7c',58]]){a.strokeStyle=w;a.lineWidth=l;a.stroke(jlr)}a.strokeStyle=pola(a,PASIR);a.lineWidth=104;a.stroke(jlr);
  /* jalan tanah menuju sawah, galian, hutan, dan tambang */
  for(const t of [[[4.95,1.5],[4.95,-.1],[5.3,-.1]],[[4.95,1.5],[4.95,3.15],[5.3,3.15]],[[4.95,3.1],[4.95,4.7],[4.7,4.95],[2.95,4.95],[2.95,5.3]],[[3,4.95],[.7,4.95],[.7,5.3]]]){const p=new Path2D();t.forEach((q,i)=>p[i?'lineTo':'moveTo'](...kpos(...q)));for(const [w,l] of [['#7f8a4a66',74],['#a08a55',58],['#bda673',46],['#c9b283',26]]){a.strokeStyle=w;a.lineWidth=l;a.stroke(p)}a.strokeStyle=pola(a,PASIR);a.lineWidth=54;a.stroke(p);/* alur roda, kerikil, dan rumput di tepi */a.save();a.strokeStyle='#7d643a55';a.lineWidth=4;for(const o of [-9,9]){a.save();a.translate(0,o);a.stroke(p);a.restore()}a.restore();for(let i=0;i+1<t.length;i++)for(let k=0;k<34;k++){const f=r(),[X,Y]=kpos(t[i][0]+(t[i+1][0]-t[i][0])*f,t[i][1]+(t[i+1][1]-t[i][1])*f),d=(r()<.5?-1:1)*(20+r()*13);k%3?oval(a,['#8b7a5a','#e0d0a6','#6f5f42'][k%3],X+(r()-.5)*30,Y+(r()-.5)*24,1.4+r()*2.4,.9+r()*1.3):rumputKecil(a,X,Y+d,r)}}
  for(const id of DILUAR){const [X,Y]=kpos(...LETAK[id]),w={sawah:['#7a8f3f','#8ea04a'],galian:['#8a7f6c','#a0957f'],hutan:['#4f7430','#5f8638'],tambang:['#8f7440','#a68a50']}[id];for(let i=0;i<26;i++)oval(a,w[i%2]+'55',X+(r()-.5)*210,Y+(r()-.5)*96,34+r()*42,14+r()*18)}
  batuJalan(a,[...Array(24)].map((_,i)=>{const x=4.7+i*.18;return kpos(x,1.5+Math.sin((x-4.78)*1.2)*.16)}),66,r,{kol:5,h:15});
  a.restore();
  segi(a,'#2a1a0e88',kt(4,1.22,4.66,1.82).map(p=>[p[0],p[1]+16]));segi(a,'#5a3a1e',kt(3.98,1.2,4.68,1.8).map(p=>[p[0],p[1]+7]));for(let i=0;i<14;i++)segi(a,['#a8783f','#98693a','#b5854a'][i%3],kt(3.98+i*.05,1.2,4.022+i*.05,1.8));for(const b of [1.2,1.8])for(let i=0;i<5;i++){const [X,Y]=kpos(4+i*.165,b);a.fillStyle='#5a3a1e';a.fillRect(X-3,Y-20,6,24);a.fillStyle='#d8a93c';a.fillRect(X-4,Y-23,8,4);if(i<4){const [U,V]=kpos(4.165+i*.165,b);a.strokeStyle='#7a5229';a.lineWidth=4;a.beginPath();a.moveTo(X,Y-13);a.lineTo(U,V-13);a.stroke()}}}
 /* tembok belakang di latar, tembok depan di lapisan atas */
 const P=T(1),h=[26,34,44][gy];batuBata(a,P[3],P[0],h,gy);batuBata(a,P[0],P[1],h,gy);
 const antara=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];batuBata(b,P[3],P[2],h,gy);batuBata(b,P[2],antara(P[2],P[1],.43),h,gy);batuBata(b,antara(P[2],P[1],.57),P[1],h,gy);
 latar={A,B,P,h};
 /* pohon di luar parit */
 latar.pohon=[];for(let i=0;i<210;i++){const X=(r()-.5)*2300,Y=(r()-.5)*1650;if(Math.abs(X)/CW+Math.abs(Y)/CH<6.9||X>330&&Math.abs(Y-X*CH/CW)<115&&Y>0)continue;{const a=(Y/CH+3+X/CW)/2,b=(Y/CH+3-X/CW)/2;if(a>4.4&&a<7.3&&b>-1.6&&b<4.6||b>4.4&&b<7.2&&a>-.8&&a<4.6)continue}latar.pohon.push([['alam1_2','alam1_0','alam11_0','alam10_0','alam9_0','alam1_2'][i%6],X,Y,.85+r()*.4])}latar.pohon.sort((p,q)=>p[2]-q[2]);
 for(const [n,X,Y,s] of latar.pohon)spr(a,n,X,Y,s);if(!ATS)latarK='';
 return latar}
/* gambar dipaskan ke lebar yang sama, jadi tiap level beda bentuk tapi ukurannya tetap rapi */
const pas=(n,w)=>w/(ASET[n][2]/ASET[n][6]);
const G1=(n,l,w=158,dx=0,dy=0)=>[n,dx,dy,pas(n,w*(1+Math.min(l,15)*.006))];
const GEDUNG={
 keraton:l=>[G1('ker'+S.ri+'_'+era(l),l,l>=9?306:l>=4?300:292,0,-4)],alun:()=>[],tembok:()=>[],
 candi:l=>[G1(l>=8?'stupa1':'prasada1',l,176)],lumbung:l=>[G1(l>=6?'lumbung3':'lumbung1',l,150)],istal:l=>[G1('kandang1',l,166)],
 barak:l=>[G1('barak'+(l>=10?5:l>=5?3:1),l,l>=5?176:164)],padepokan:l=>[G1('x_pendopo',l,170)],tabib:l=>[G1('rumah'+(l>=8?3:l>=4?2:1),l,162)],
 panahan:l=>[G1(l>=6?'pos3':'pos1',l,154)],bengkel:l=>[G1('penjara1',l,150,-8,-8),['u_a_lontar_0',36,30,1.05],...(l>=6?[['u_a_cetbang_0',-46,36,1.05]]:[])],
 /* di luar tembok: makin tinggi level makin luas dan ramai */
 sawah:l=>[[0,0],[94,-52],[94,52],[188,0]].slice(0,l>=9?4:l>=6?3:l>=3?2:1).map(([x,y],i)=>[(i+l)%3===1?'sawah1':'sawah3',x-20,y,1.42]).sort((a,b)=>a[2]-b[2]).concat(l>=5?[G1('lumbung1',l,84,-112,16)]:[]),
 hutan:l=>[['alam11_0',-84,-22,.62],['alam1_2',-26,-42,.86],['alam11_0',44,-30,.6],['alam1_2',96,-12,.82],['alam10_0',-128,8,.62],['alam1_2',-66,34,.8],['alam11_0',92,44,.56]].slice(0,Math.min(7,3+Math.floor(l/2))).concat([['kemah1',14,22,.62]],l>=6?[G1('rumah1',l,92,-6,-4)]:[]).sort((a,b)=>a[2]-b[2]),
 galian:l=>[['alam4_0',-58,0,1.7],['alam4_0',12,-26,2],['alam4_0',66,8,1.6],['alam4_0',-14,30,1.5],['alam4_0',104,-22,1.7],['alam4_0',-104,24,1.4]].slice(0,Math.min(6,2+Math.ceil(l/2))).concat(l>=5?[['kemah1',58,46,.55]]:[]).sort((a,b)=>a[2]-b[2]),
 tambang:l=>[['alam2_0',-46,2,1.6],['alam4_0',2,-26,2],['alam2_0',52,4,1.7],['alam2_0',0,32,1.4],['alam2_0',96,-18,1.5],['alam4_0',-96,20,1.5]].slice(0,Math.min(6,2+Math.ceil(l/2))).concat(l>=5?[G1('rumah1',l,88,-70,-22)]:[]).sort((a,b)=>a[2]-b[2])};
/* hiasan menurut level: obor, panji, lalu cahaya emas */
function hiasan(id,l,x,y){if(l>=4)for(const d of [-1,1]){g.fillStyle='#4a3018';g.fillRect(x+d*66-2,y+8,4,24);g.fillStyle='#8a6a3a';g.fillRect(x+d*66-5,y+5,10,5);lidahApi(x+d*66,y+8,19,d+x)}if(l>=7)for(const d of [-1,1])panji(x+d*46,y+42,l>=12?'#e0a81c':WIL[S.ri].c,.52,d);if(l>=10){g.strokeStyle='rgba(255,214,110,'+(.35+.2*Math.sin(jam*2+x))+')';g.lineWidth=3;g.beginPath();g.ellipse(x,y+6,96,48,0,0,TAU);g.stroke()}}
/* alun-alun: lapangan dengan sepasang beringin kurung, pasukan berlatih makin banyak menurut level */
function lapangan(l){const K=(a,b)=>kpos(a,b),Q=(o,w)=>segi(g,w,[K(2.7+o,.76+o),K(3.56-o,.76+o),K(3.56-o,2.24-o),K(2.7+o,2.24-o)]);Q(-.045,l>=7?'#d8b45a':'#7a5a34');Q(-.02,l>=4?'#a39a8c':'#94703f');Q(0,'#8fa04c');g.save();g.beginPath();[K(2.7,.76),K(3.56,.76),K(3.56,2.24),K(2.7,2.24)].forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.clip();g.fillStyle=pola(g,RUMPUT);g.fillRect(-300,-300,900,900);g.globalAlpha=.6;for(let i=0;i<9;i++){const [x,y]=K(2.78+(i%3)*.33,.95+Math.floor(i/3)*.5);oval(g,'#c9b27a55',x,y,34,15)}g.globalAlpha=1;g.restore();g.strokeStyle='#e9dcb088';g.lineWidth=2;g.beginPath();[K(2.78,.84),K(3.48,.84),K(3.48,2.16),K(2.78,2.16)].forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.stroke()}
function isiAlun(it,l,serang){for(const b of [1.02,1.98]){const [x,y]=kpos(3.13,b);it.push([y,()=>{oval(g,'#0003',x,y+3,38,16);g.fillStyle='#e9e2d2';for(let i=0;i<10;i++){const A=i/10*TAU;if(Math.sin(A)<0)g.fillRect(x+Math.cos(A)*27-2,y+Math.sin(A)*12-10,4,12)}spr(g,'alam11_0',x,y,.5);for(let i=0;i<10;i++){const A=i/10*TAU;if(Math.sin(A)>=0){g.fillStyle='#f4eedf';g.fillRect(x+Math.cos(A)*27-2,y+Math.sin(A)*12-10,4,13)}}}])}
 if(l>=5){const [x,y]=kpos(2.82,1.5);it.push([y-4,()=>spr(g,'x_pendopo',x,y-6,pas('x_pendopo',92))])}
 if(l>=3)for(const [a,b] of [[2.74,.8],[3.52,.8],[2.74,2.2],[3.52,2.2]]){const [x,y]=kpos(a,b);it.push([y+1,()=>panji(x,y,l>=10?'#e0a81c':WIL[S.ri].c,.58,a+b)])}
 if(serang)return;const n=Math.min(15,3+l),jl=['tombak','pedang','panah'];for(let i=0;i<n;i++){const [x,y]=kpos(3.44-Math.floor(i/5)*.13,1.22+(i%5)*.14);it.push([y,()=>{const f=(jam*.5+Math.floor(i/5)*.12)%2;oval(g,'#0003',x,y,9,3.6);spr(g,'u_a_'+jl[Math.floor(i/5)%3]+'_'+(f<.8?8+Math.floor(f/.8*8)%8:0),x,y,.62)}])}}
/* warga keluar masuk gerbang: berangkat kerja, bekerja, lalu pulang membawa hasil */
const RUTE={sawah:[[2.5,.5],[2.5,1.5],[4.95,1.5],[4.95,-.1],[5.5,-.1]],galian:[[2.5,2.5],[2.5,1.5],[4.95,1.5],[4.95,3.15],[5.45,3.15]],hutan:[[2.5,2.5],[2.5,1.5],[4.95,1.5],[4.95,4.95],[2.95,4.95],[2.95,5.45]],tambang:[[2.5,2.5],[2.5,1.5],[4.95,1.5],[4.95,4.95],[.7,4.95],[.7,5.45]],pasar:[[.5,.5],[2.5,.5],[2.5,1.5],[8.6,1.5]]};
for(const k in RUTE){let n=0;const p=RUTE[k].map(q=>kpos(...q));RUTE[k]={ab:RUTE[k],s:p.map((q,i)=>n+=i?Math.hypot(q[0]-p[i-1][0],q[1]-p[i-1][1]):0),n}}
const titikRute=(R,d)=>{let i=1;while(i<R.s.length-1&&R.s[i]<d)i++;const f=jepit((d-R.s[i-1])/(R.s[i]-R.s[i-1]),0,1),A=R.ab[i-1],B=R.ab[i];return[A[0]+(B[0]-A[0])*f,A[1]+(B[1]-A[1])*f]};
const BAWA={sawah:(x,y)=>{oval(g,'#d9b85a',x,y,6.5,5);oval(g,'#f0d98a',x-1.5,y-1.5,3,2)},galian:(x,y)=>{oval(g,'#6f6a64',x,y,6,5);oval(g,'#a09a92',x-1.5,y-1.5,2.6,2)},hutan:(x,y)=>{for(const o of [-3,1]){g.fillStyle='#5a3a1e';g.fillRect(x-10,y+o,20,3.6);oval(g,'#c99a5a',x+10,y+o+1.8,1.6,1.8)}},tambang:(x,y)=>{oval(g,'#7a5a2a',x,y+1,6.5,5);oval(g,'#ffd45a',x,y-2,4.6,2.6)},pasar:(x,y)=>{g.fillStyle='#8a5a30';g.fillRect(x-6,y-3,12,8);g.fillStyle='#c0492f';g.fillRect(x-6,y-5,12,3)}};
function warga(dalam,luar){let q0=0;for(const id in RUTE){const R=RUTE[id],n=id==='pasar'?3:Math.min(6,2+Math.floor(S.b[id]/3)),T=R.n*2/46+9;for(let i=0;i<n;i++){const v=2+(q0++%4),p=(jam/T+i/n+q0*.037)%1,k=9/T,pg=(1-k)/2,ox=((i*37)%7-3)*.018,oy=((i*53)%7-3)*.02;let d,m='jalan',balik=0;if(p<pg)d=p/pg*R.n;else if(p<pg+k){d=R.n;m='kerja'}else{d=(1-(p-pg-k)/pg)*R.n;balik=1}
  let [a,b]=titikRute(R,d);if(m==='kerja'){a+=((i*29)%5-2)*.14+(id==='sawah'||id==='galian'?.22:0);b+=((i*17)%5-2)*.14+(id==='hutan'||id==='tambang'?.22:0)}a+=ox;b+=oy;const [x,y]=kpos(a,b),[a2,b2]=titikRute(R,d+(balik?-4:4)),kiri=m==='kerja'?i%2>0:(a2-b2)-(titikRute(R,d)[0]-titikRute(R,d)[1])<0;
  const al={sawah:'farm',hutan:'chop',galian:'mine',tambang:'mine',pasar:'jalan'}[id],nm=m==='kerja'&&al!=='jalan'?'w'+(2+v%2)+'_'+al+'_'+Math.floor((jam*1.7+i*.3)%1*8):'w'+v+'_jalan_'+(m==='kerja'?0:Math.floor(jam*11+i*3)%8);
  (a>4.06||b>4.06?luar:dalam).push([y,()=>{oval(g,'#0003',x,y,8,3.2);spr(g,nm,x,y,.68,kiri);if(balik)BAWA[id](x+(kiri?7:-7),y-21)}])}}}
/* sudut kosong: Taman Sari dengan kolam, dan pasar kecil; ditambah pelita, sumur, dan ayam */
function sudutHidup(it,serang){
 {const K=(a,b)=>kpos(a,b),P=(o,y=0)=>[K(-.62+o,2.86+o),K(.22-o,2.86+o),K(.22-o,3.62-o),K(-.62+o,3.62-o)].map(q=>[q[0],q[1]+y]);segi(g,'#6f3a26',P(-.03,3));segi(g,'#c9bda2',P(-.02));segi(g,'#8f8470',P(.04));segi(g,'#1f6f86',P(.055,3));g.save();g.beginPath();P(.055,3).forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.clip();const e=P(0);kilauAir(e[3][0],e[0][1],e[1][0],e[2][1],.34,.4);
  for(let i=0;i<6;i++){const q=jam*(.25+i*.03)+i*1.1,[x,y]=K(-.2+Math.cos(q)*.27,3.24+Math.sin(q*1.3)*.24),d=Math.cos(q+1.6)<0?1:-1;oval(g,['#ff8a3a','#fff0e0','#e8492a'][i%3],x,y,5,2.2);segi(g,'#ffb070',[[x-d*4,y],[x-d*9,y-2.6],[x-d*9,y+2.6]])}g.restore();
  const [cx,cy]=K(-.2,3.24);it.push([cy,()=>{oval(g,'#8f8470',cx,cy,26,12);oval(g,'#c9bda2',cx,cy-3,24,10.6);oval(g,'#e6dcc6',cx,cy-12,8,4);g.fillStyle='#bdb096';g.fillRect(cx-5,cy-12,10,10);for(let i=0;i<12;i++){const f=(jam*1.1+i/12)%1,a=i*2.4;oval(g,`rgba(225,250,252,${1-f})`,cx+Math.cos(a)*f*20,cy-14-Math.sin(f*2.6)*17+f*13,2.2,2.6)}}]);
  for(const [a,b,k] of [[-.74,3.72,.42],[.36,2.8,.36]]){const [x,y]=K(a,b);it.push([y,()=>{oval(g,'#0003',x+4,y+2,26,9);spr(g,'alam11_0',x,y,k)}])}
  for(let i=0;i<7;i++){const [x,y]=K(-.68+i*.15,3.74);it.push([y,()=>{oval(g,'#0002',x,y+2,10,4);oval(g,'#467a30',x,y-5,9,7);for(let k=0;k<4;k++)oval(g,['#f29ab8','#ffd95a'][i%2],x-5+k*3.4,y-6-k%2*4,2,2)}])}}
 {const [x,y]=kpos(1.42,3.2);it.push([y,()=>{oval(g,'#0003',x+5,y+4,74,26);spr(g,'pasar1',x,y,pas('pasar1',138))}]);
  for(const [a,b,w,i] of [[.98,3.52,'#c0492f',0],[1.86,3.56,'#2f6f8a',1]]){const [X,Y]=kpos(a,b);it.push([Y,()=>{oval(g,'#0003',X+3,Y+3,27,9);g.fillStyle='#6a4522';for(const d of [-20,18])g.fillRect(X+d,Y-32,3,33);g.fillStyle='#9a6c3a';g.fillRect(X-21,Y-12,42,11);for(let k=0;k<6;k++)oval(g,['#e8a02a','#7fb04a','#d8402a','#f2d24a'][(k+i)%4],X-16+k*6.4,Y-14,3.6,3);for(let k=0;k<6;k++)segi(g,k%2?'#f3e6c4':w,[[X-25+k*8.4,Y-31],[X-16.6+k*8.4,Y-31],[X-14.4+k*7.4,Y-44],[X-21.8+k*7.4,Y-44]])}])}
  if(!serang)for(let i=0;i<6;i++){const f=(jam*.05+i*.37)%1,q=f<.5?f*2:2-f*2,[X,Y]=kpos(.95+q*.9+(i%3)*.05,3.42+(i%3)*.12),dm=Math.sin(jam*.7+i*2)>.35;it.push([Y,()=>{oval(g,'#0003',X,Y,8,3);spr(g,'w'+(2+i%4)+'_jalan_'+(dm?0:Math.floor(jam*8+i)%8),X,Y,.66,f<.5===false)}])}}
 {const [x,y]=kpos(3.44,2.86);if(ASET.sumur1)it.push([y,()=>spr(g,'sumur1',x,y,.5)])}
 for(const [a,b] of [[.62,.62],[2.38,.62],[.62,2.38],[2.38,2.38],[3.8,1.2],[3.8,1.8]]){const [x,y]=kpos(a,b);it.push([y+2,()=>{g.fillStyle='#6d665a';g.fillRect(x-8,y-5,16,7);g.fillStyle='#9a917f';g.fillRect(x-4,y-22,8,18);g.fillStyle='#c2b8a4';g.fillRect(x-8,y-26,16,5);const q=g.createRadialGradient(x,y-30,2,x,y-30,46);q.addColorStop(0,'rgba(255,196,96,.42)');q.addColorStop(1,'rgba(255,170,60,0)');g.fillStyle=q;g.fillRect(x-46,y-76,92,92);lidahApi(x,y-24,17,a+b);segi(g,'#7a3a26',[[x-10,y-38],[x+10,y-38],[x,y-49]])}])}
 if(!serang)for(let i=0;i<7;i++){const s=jam*.06+i*3.1,n=Math.floor(s),f=s%1,A=[.05+((i*37+n*13)%10)*.02,.86+((i*29+n*7)%10)*.02],[x,y]=kpos(3.3+A[0]+Math.sin(f*6+i)*.12,2.85+A[1]*.5+Math.cos(f*5+i)*.1),m=Math.sin(jam*6+i*2)>.2;it.push([y,()=>{oval(g,'#0003',x,y+1,5,2);oval(g,i%3?'#b5622e':'#efe6d2',x,y-4,5,3.6);oval(g,i%3?'#8a4420':'#fff',x+(m?5:4),y-(m?3:8),2.2,2.2);oval(g,'#d8301f',x+(m?5:4),y-(m?5:10.6),1.4,1.2)}])}}
/* suasana: cahaya sore miring, asap dapur, daun beterbangan, burung melintas */
function suasana(){for(const id of ['tabib','barak','lumbung']){const [x,y]=kpos(...LETAK[id]);for(let i=0;i<5;i++){const f=(jam*.11+i/5)%1;oval(g,`rgba(236,232,222,${.26*(1-f)*Math.min(1,f*6)})`,x+24+Math.sin(f*5+i)*7+f*22,y-96-f*74,5+f*15,4+f*11)}}
 for(let i=0;i<22;i++){const f=(jam*(.035+i%4*.008)+i*.29)%1,x=-1000+((i*211)%1500)+f*560+Math.sin(jam*1.3+i)*22,y=-620+((i*157)%700)+f*520;g.save();g.translate(x,y);g.rotate(jam*1.4+i);g.globalAlpha=Math.sin(f*Math.PI)*.85;oval(g,['#c9b23a','#8fae3a','#d98a3a'][i%3],0,0,4.6,2);g.restore()}g.globalAlpha=1;
 g.save();g.setTransform(DPR,0,0,DPR,0,0);g.globalCompositeOperation='soft-light';const q=g.createLinearGradient(0,0,vw,vh);q.addColorStop(0,'rgba(255,214,130,.55)');q.addColorStop(.5,'rgba(255,240,210,.12)');q.addColorStop(1,'rgba(40,40,110,.42)');g.fillStyle=q;g.fillRect(0,0,vw,vh);g.globalCompositeOperation='source-over';const v=g.createRadialGradient(vw/2,vh/2,Math.min(vw,vh)*.45,vw/2,vh/2,Math.hypot(vw,vh)*.56);v.addColorStop(0,'rgba(20,10,0,0)');v.addColorStop(1,'rgba(20,10,0,.3)');g.fillStyle=v;g.fillRect(0,0,vw,vh);g.restore()}
let kilauB={};
function lencanaLv(c,x,y,t,siap,sibuk){c.fillStyle=sibuk?'#7a4a12':siap?'#2f7a3a':'#1b110ae8';c.strokeStyle='#e0b050';c.lineWidth=2;c.beginPath();c.arc(x,y,15,0,TAU);c.fill();c.stroke();c.fillStyle='#fff';c.font='800 15px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText(t,x,y+1);if(siap){segi(c,'#9dff8a',[[x+15,y-20],[x+23,y-10],[x+18,y-10],[x+18,y-3],[x+12,y-3],[x+12,y-10],[x+7,y-10]])}}
const jalanOrang=[...Array(16)].map((_,i)=>({s:i*37.7,r:i%4,j:['tombak','pedang','panah','tombak','kuda'][i%5],l:.018+i%3*.004}));
function gambarKastil(){
 const L=latarKastil(),k=kam.kastil,t=kini();g.setTransform(DPR,0,0,DPR,0,0);g.fillStyle='#486f30';g.fillRect(0,0,vw,vh);g.translate(vw/2,vh/2);g.scale(k.z,k.z);g.translate(-k.x,-k.y);
 g.drawImage(L.A,-LX,-LY,LX*2,LY*2);
 const it=[],luar=[],serang=diserang();sudutHidup(it,serang);lapangan(S.b.alun);isiAlun(it,S.b.alun,serang);if(!serang)warga(it,luar);
 {/* jaring cahaya di parit */const T=(o,y=0)=>[[-o,-o],[3+o,-o],[3+o,3+o],[-o,3+o]].map(q=>{const p=kpos(...q);return[p[0],p[1]+y]}),kj=[[3.94,1.14],[4.74,1.14],[4.74,1.86],[3.94,1.86]].map(q=>kpos(...q));g.save();const ptg=P=>{const p=new Path2D();p.rect(-2000,-2000,4000,4000);P.forEach((q,i)=>i?p.lineTo(...q):p.moveTo(...q));p.closePath();g.clip(p,'evenodd')},lr=new Path2D();T(1.46).forEach((q,i)=>i?lr.lineTo(...q):lr.moveTo(...q));lr.closePath();g.clip(lr);ptg(T(1.04,-46));ptg(T(1.02,26));ptg(kj);const b=T(1.46);kilauAir(b[3][0],b[0][1],b[1][0],b[2][1],.42,.34);g.restore()}
 if(!serang)for(let i=0;i<26;i++){/* riak parit */const q=(i*.137+jam*.012)%1,s4=i%4,o=1.24,e=[[-o,-o],[3+o,-o],[3+o,3+o],[-o,3+o]],A=e[s4],B2=e[(s4+1)%4],[x,y]=kpos(A[0]+(B2[0]-A[0])*q,A[1]+(B2[1]-A[1])*q);g.strokeStyle='rgba(205,240,245,'+(.35+.25*Math.sin(jam*2+i))+')';g.lineWidth=2;g.beginPath();g.moveTo(x-10,y);g.quadraticCurveTo(x,y-4,x+10,y);g.stroke()}
 for(const id in LETAK){const [a,b]=LETAK[id],[x,y]=kpos(a,b),lv=S.b[id],an=S.antri.find(q=>q.b===id);
  if(id==='tembok')continue;(DILUAR.includes(id)?luar:it).push([y+(id==='keraton'?20:0),()=>{for(const [n,dx,dy,s] of GEDUNG[id](lv))spr(g,n,x+dx,y+dy,s);if(id!=='keraton'&&id!=='alun'&&!DILUAR.includes(id))hiasan(id,lv,x,y);
   if(id==='tabib'){const n=JENIS.reduce((n,j)=>n+hitung(S.luka[j]),0);if(n&&!S.obat)gelembung(x,y-118,'🌿')}
   if(BANGUN[id].l&&!S.latih[BANGUN[id].l])gelembung(x,y-(id==='istal'?112:122),TIPE[BANGUN[id].l].i,.72);
   if(id==='padepokan'&&!S.ris)gelembung(x,y-116,'📜',.72);if(id==='candi'&&S.wahyu>=5)gelembung(x,y-128,'✨');
   if(an)perancah(x,y,id==='keraton'?1.6:id==='alun'?1.2:1,(t-an.dari)/(an.sampai-an.dari));
   const kl=kilauB[id];if(kl&&jam-kl<2.2)kilau(x,y,(jam-kl)/2.2,id==='keraton'?150:90);
   }])}
 /* prajurit dan warga lalu-lalang di jalan */
 const n=serang?0:Math.min(jalanOrang.length,4+S.b.keraton*2);if(serang){/* pasukan berbaris di balik gerbang, warga berlindung */const jn=Math.min(18,Math.ceil(dayaPas(S.pas)/250));for(let i=0;i<jn;i++){const [x,y]=kpos(3.62-(i%6)*.0-Math.floor(i/6)*.2,.95+(i%6)*.22);it.push([y,()=>spr(g,'u_a_'+['tombak','panah','pedang'][Math.floor(i/6)%3]+'_'+(Math.floor(jam*4+i)%8),x,y,.68)])}}
 for(let i=0;i<n;i++){const o=jalanOrang[i],p=(jam*o.l+o.s)%1,q=p<.5?p*2:2-p*2,v=-.7+q*4.3,[a,b]=o.r===0?[.5,v]:o.r===1?[2.5,v]:o.r===2?[v,.5]:[v,2.5],[x,y]=kpos(a,b),maju=p<.5,kanan=o.r<2?!maju:maju;it.push([y,()=>spr(g,'u_a_'+o.j+'_'+(Math.floor(jam*12+i)%8),x,y,.62,!kanan)])}
 for(const [i,p] of [[0,L.P[0]],[1,L.P[1]],[3,L.P[3]]])it.push([p[1]-4,()=>spr(g,S.b.tembok>=5?'menara3':'menara1',p[0],p[1]-6,1.15)]);
 it.sort((a,b)=>a[0]-b[0]);const depan=kpos(3.9,3.9)[1];for(const q of it)q[1]();
 g.drawImage(L.B,-LX,-LY,LX*2,LY*2);{const [x,y]=kpos(4.02,1.5);gapura(g,x,y,.86,'kastil',serang?S.gp<.5?2:1:0);if(!serang&&S.asap>t)asap(x,y-20,Math.min(1,(S.asap-t)/2e4),1.1)}spr(g,S.b.tembok>=5?'menara3':'menara1',L.P[2][0],L.P[2][1]-4,1.2);
 luar.sort((a,b)=>a[0]-b[0]);for(const q of luar)q[1]();
suasana();if(serang)gempurDalam(serang);
 else for(const id in LETAK){const [x,y]=lencanaDi(id),an=S.antri.some(q=>q.b===id),siap=!an&&S.antri.length<2&&bisaNaik(id);lencanaLv(g,x,y,S.b[id],siap,an)}
 langitKastil(serang)}
const lencanaDi=id=>{const [x,y]=kpos(...LETAK[id]);return id==='keraton'?[x-122,y+34]:id==='alun'?[x-2,y+92]:id==='tembok'?[x-14,y+44]:[x-58,y+24]};
const bisaNaik=id=>S.b[id]<MAKS&&(id==='keraton'?S.b[id]<2||S.b.tembok>=S.b[id]-1:S.b[id]<S.b.keraton)&&cukup(harga(id,S.b[id]));
/* pengepung di seberang jembatan, batu api ke gapura, dan panah balasan dari menara */
const diLuar=b=>b.tahap==='laga'&&LAGA[b.id]?.jn.slice(2,4).some(j=>j.hp>0);/* pertempuran masih di depan menara */
function gempurDalam(b){const [gx,gy]=kpos(4.02,1.5),rusak=1-S.gp,siaga=diLuar(b),L=[],[ex,ey]=kpos(5.5,1.5);
 if(!siaga)kobaran(gx,gy,[[-40,-20,54],[34,-26,56],[-22,-62,48],[22,-70,46],[-6,8,40],[46,10,42],[-48,14,40]].slice(0,3+Math.ceil(rusak*4)),1+rusak*.5,56);
 const js=b.u.flatMap(u=>{const j=TIPE[HERO[u.h].t].s[u.p.reduce((m,v,i)=>v>0?i:m,0)],n=Math.min(9,Math.ceil(hitung(u.p)/45));return Array(n).fill(j)}),mesin=js.filter(j=>j==='lontar'||j==='cetbang'),orang=js.filter(j=>j!=='lontar'&&j!=='cetbang');
 orang.slice(0,24).forEach((j,i)=>{const maju=i<4&&!siaga,[x,y]=kpos((maju?4.3:4.95)+Math.floor(i/6)*.21,(maju?1.28:1)+(i%6)*(maju?.13:.2));L.push([y,()=>{oval(g,'#0003',x,y,11,4);spr(g,'u_c_'+j+'_'+(8+Math.floor((jam*6+i*1.3)*1.9)%8),x,y,.72,true)}])});
 mesin.slice(0,4).forEach((j,i)=>{const [x,y]=kpos(6,.8+i*.45);L.push([y,()=>{oval(g,'#0003',x,y,24,8);spr(g,'u_c_'+j+'_'+(8+Math.floor((jam*4+i)*1.9)%8),x,y,.86,true)}])});
 if(siaga){const n=Math.min(12,Math.ceil(dayaPas(S.pas)/300));for(let i=0;i<n;i++){const [x,y]=kpos(4.62-Math.floor(i/6)*.2,1+(i%6)*.2);L.push([y,()=>{oval(g,'#0003',x,y,11,4);spr(g,'u_a_'+['pedang','tombak'][i%2]+'_'+(8+Math.floor((jam*6+i)*1.9)%8),x,y,.72)}])}}
 L.sort((a,b)=>a[0]-b[0]);for(const q of L)q[1]();
 mesin.slice(0,4).forEach((j,i)=>{const [x,y]=kpos(6,.8+i*.45);batuApi(x-12,y-30,gx+(i%2?30:-30),gy-30-i*10,i*.27,170,.42)});for(let i=0;i<7;i++){const m=latar.P[i%2?1:2];anakPanah(m[0],m[1]-92,ex+Math.sin(i*4)*70,ey+Math.cos(i*3)*30,i*.193)}
 garisNyawa(gx,gy-150,150,S.gp,'#ffb03a',siaga?'⚔ pasukan siaga bertempur':'🚪 gerbang '+Math.ceil(S.gp*100)+'%',1.15)}
function gelembung(x,y,i,k=1){if(diserang())return;const o=Math.sin(jam*3+x)*3;g.save();g.translate(x,y+o);g.scale(k,k);g.fillStyle='#fff6dc';g.strokeStyle='#7a5520';g.lineWidth=2.5;g.beginPath();g.arc(0,0,21,.35+Math.PI/2,TAU-.35+Math.PI/2);g.lineTo(0,32);g.closePath();g.fill();g.stroke();g.font='22px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#000';g.fillText(i,0,1);g.restore()}
function perancah(x,y,k,f){g.save();g.translate(x,y);g.scale(k,k);g.lineWidth=3;for(const w of ['#4a2f16','#a87a42']){g.strokeStyle=w;g.beginPath();for(const [a,b] of [[-74,-4],[-38,16],[0,34],[38,16],[74,-4]]){g.moveTo(a,b);g.lineTo(a,b-88)}for(const h of [26,56,84]){g.moveTo(-76,-4-h);g.lineTo(0,34-h);g.lineTo(76,-4-h)}g.stroke();g.translate(-1,-1);g.lineWidth=2}
 g.fillStyle='#000a';g.fillRect(-48,44,96,10);g.fillStyle='#ffc94a';g.fillRect(-46,46,92*jepit(f,0,1),6);g.restore()}
function kilau(x,y,f,r){g.save();g.globalCompositeOperation='lighter';g.globalAlpha=1-f;const q=g.createLinearGradient(0,y-r*2,0,y+20);q.addColorStop(0,'#ffd97700');q.addColorStop(1,'#ffd977cc');for(let i=0;i<9;i++){const a=x+(i-4)*r/4.5,h=r*(.7+((i*37)%10)/10);g.fillStyle=q;g.fillRect(a-2,y-h-f*60,4,h)}g.restore();for(let i=0;i<4;i++){const a=x+(i-1.5)*r*.45,b=y-30-f*110-(i%2)*24;g.globalAlpha=1-f;segi(g,'#ffe27a',[[a,b-14],[a+11,b],[a+4,b],[a+4,b+16],[a-4,b+16],[a-4,b],[a-11,b]])}g.globalAlpha=1}
/* api: 24 bingkai dari derau bergulir seperti versi klasik, lalu ditumpuk dengan bara, cahaya, dan asap */
let API_FRAME=null,ASAP=null;
function buatApi(){
 const W2=48,H2=72,N=24,sel=16;let r=91;const acak=()=>(r=r*16807%2147483647)/2147483647;
 const tab=Array.from({length:sel*sel},acak),ambil=(i,j)=>tab[((j%sel+sel)%sel)*sel+(i%sel+sel)%sel];
 const derau=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,u=a*a*(3-2*a),v=b*b*(3-2*b);return (ambil(i,j)*(1-u)+ambil(i+1,j)*u)*(1-v)+(ambil(i,j+1)*(1-u)+ambil(i+1,j+1)*u)*v};
 /* ambang panas -> warna */
 const warna=[[.10,150,20,0,0],[.22,205,40,6,150],[.38,255,88,10,235],[.56,255,150,20,255],[.74,255,212,60,255],[.92,255,248,190,255],[2,255,255,240,255]];
 API_FRAME=[];
 for(let f=0;f<N;f++){const c=document.createElement('canvas');c.width=W2;c.height=H2;const cx=c.getContext('2d'),im=cx.createImageData(W2,H2),d=im.data,t=f/N*sel;
  for(let y=0;y<H2;y++)for(let x=0;x<W2;x++){
   const q=1-y/(H2-1),px=(x-W2/2)/(W2/2);
   const n1=derau(x/9,y/11+t),n2=derau(x/4.5+5,y/6+t*2);
   const goyang=(derau(y/14+3,t)-.5)*.9*q,lebar=q<.2?.45+q*2.2:.89*Math.pow(1-(q-.2)/.8,.85);
   let panas=1-Math.abs(px-goyang)/Math.max(.04,lebar)*.85-q*.55+(n1*.65+n2*.35-.5)*(.5+q*1.5);
   if(q<.06)panas*=q/.06;
   if(panas<=.10)continue;
   let k=1;while(k<warna.length-1&&panas>warna[k][0])k++;
   const a=warna[k-1],b=warna[k],s=Math.min(1,(panas-a[0])/(b[0]-a[0])),o=(y*W2+x)*4;
   for(let m=0;m<4;m++)d[o+m]=a[m+1]+(b[m+1]-a[m+1])*s}
  cx.putImageData(im,0,0);API_FRAME.push(c)}
 ASAP=document.createElement('canvas');ASAP.width=ASAP.height=48;const a=ASAP.getContext('2d');
 for(let i=0;i<14;i++){const x=24+(acak()-.5)*20,y=24+(acak()-.5)*20,rr=8+acak()*9,gr=a.createRadialGradient(x,y,0,x,y,rr);gr.addColorStop(0,'rgba(62,54,50,.34)');gr.addColorStop(1,'rgba(62,54,50,0)');a.fillStyle=gr;a.beginPath();a.arc(x,y,rr,0,7);a.fill()}}
function lidahApi(x,y,h,seed=0){if(!API_FRAME)buatApi();const f=API_FRAME[Math.abs(Math.floor(jam*18+seed*7))%API_FRAME.length],w=h*.68;g.drawImage(f,x-w/2,y-h*.94,w,h)}
function bara(x,y,sebar,tinggi,n,seed){for(let i=0;i<n;i++){const q=(jam*(.5+(i%3)*.17)+i*.37+seed)%1;g.fillStyle='rgba(255,'+(220-q*150|0)+',60,'+(1-q).toFixed(2)+')';const u=2.8*(1-q)+.7;g.fillRect(x+Math.sin(i*5.3+seed)*sebar+Math.sin(jam*3+i)*5*q,y-q*tinggi,u,u)}}
function cahayaApi(x,y,r,k=1){const p=(.8+.2*Math.sin(jam*11+x))*k,gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(255,150,40,'+(.42*p).toFixed(2)+')');gr.addColorStop(1,'rgba(255,90,0,0)');g.save();g.globalCompositeOperation='lighter';g.translate(x,y);g.scale(1,.55);g.translate(-x,-y);g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.restore()}
function api(c,x,y,k){lidahApi(x,y+4,46*k+Math.sin(jam*7+x)*3,x*.013+y*.007)}
/* kobaran besar: titik=[[dx,dy,tinggi]...] diurut dari belakang ke depan */
function kobaran(x,y,titik,k,sebar){cahayaApi(x,y,sebar*1.9);asap(x,y-20,.95,sebar/62);[...titik].sort((a,b)=>a[1]-b[1]).forEach(([a,b,h],i)=>{lidahApi(x+a,y+b,h*k+Math.sin(jam*7+i*2)*3,i*.31);if(i%2)lidahApi(x+a+7,y+b+3,h*k*.6,i*.47+.2)});bara(x,y-10,sebar*.8,120*k,16,x*.01)}
/* batu api melengkung dari pengepung ke sasaran, lengkap dengan ekor dan percikan */
function batuApi(x0,y0,x1,y1,seed,tinggi=120,laju=.55){const q=(jam*laju+seed)%1,f=q/.8;if(f<1){for(let i=5;i>=0;i--){const u=f-i*.022;if(u<0)continue;const x=x0+(x1-x0)*u,y=y0+(y1-y0)*u-Math.sin(u*Math.PI)*tinggi;if(i)oval(g,['','#fff0a0cc','#ffc040aa','#ff8a2a88','#e8501a66','#6a3a2a44'][i],x,y,7-i,7-i);else{lidahApi(x,y+9,26,seed);oval(g,'#3a2a22',x,y,5,5);oval(g,'#7a5a44',x-1.5,y-1.5,2,2)}}}else{const u=(q-.8)/.2;cahayaApi(x1,y1,60*(1-u));for(let i=0;i<9;i++){const a=i*2.4;g.globalAlpha=1-u;oval(g,['#ffe08a','#ff9a3a','#c84a1a','#8a7a68'][i%4],x1+Math.cos(a)*u*34,y1+Math.sin(a)*u*16-Math.sin(u*Math.PI)*(16+i*3),(1-u)*7+1,(1-u)*7+1)}g.globalAlpha=1}}
function anakPanah(x0,y0,x1,y1,seed){const f=(jam*1.1+seed)%1.35;if(f>1)return;const p=u=>[x0+(x1-x0)*u,y0+(y1-y0)*u-Math.sin(u*Math.PI)*46],[a,b]=p(f),[c,d]=p(Math.min(1,f+.05)),r=Math.atan2(d-b,c-a);g.strokeStyle='#3a2210';g.lineWidth=2;g.beginPath();g.moveTo(a-Math.cos(r)*12,b-Math.sin(r)*12);g.lineTo(a,b);g.stroke();oval(g,'#eef3f6',a,b,2,2)}

/* ---------- luar kastil: pulau Jawa ---------- */
let bumi=null;const BK=HEMAT?17:11;
function buatBumi(){
 const w=DW/BK|0,h=DH/BK|0,c=kanvas(w,h),x=c.getContext('2d'),kecil=kanvas(w/14,h/14),q=kecil.getContext('2d');
 q.scale(1/(BK*14),1/(BK*14));q.fillStyle='#fff';q.beginPath();PANTAI.forEach((p,i)=>i?q.lineTo(...p):q.moveTo(...p));q.fill();
 x.imageSmoothingQuality='high';x.drawImage(kecil,0,0,w,h);const M=x.getImageData(0,0,w,h),D=M.data,W=new Uint8Array(w*h);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const o=j*w+i,t=D[o*4+3]/255,X=i*BK,Y=j*BK;if(t<.02){D[o*4+3]=0;continue}
  const n=awan(X/900,Y/680),m=awan(X/230+40,Y/170);let tinggi=0;for(const u of GUNUNG){const d=Math.hypot(u.x-X,(u.y-Y)*1.5)/(640*u.k);if(d<1)tinggi=Math.max(tinggi,1-d)}
  let r=96+n*58+m*20,G=134+n*26+m*18,b=54+n*16;/* padi menguning sampai hijau */
  if(n>.6){r+=(n-.6)*180;G+=(n-.6)*60}r-=tinggi*48;G-=tinggi*46;b-=tinggi*14;
  const lereng=bising(X/120,Y/100)-bising((X+60)/120,(Y+44)/100);r+=lereng*46*(.3+tinggi);G+=lereng*46*(.3+tinggi);b+=lereng*30*(.3+tinggi);
  const pas=jepit((.8-t)*4+(m-.5)*1.1,0,1);r=r*(1-pas)+222*pas;G=G*(1-pas)+199*pas;b=b*(1-pas)+142*pas;
  const X2=X+(m-.5)*150,Y2=Y+(n-.5)*150;W[o]=wilayahDi(X2,Y2)+1;D[o*4]=r;D[o*4+1]=G;D[o*4+2]=b;D[o*4+3]=255}
 for(let j=1;j<h-1;j++)for(let i=1;i<w-1;i++){const o=j*w+i;if(W[o]&&(W[o]!==W[o+1]&&W[o+1]||W[o]!==W[o+w]&&W[o+w])&&(i+j)%7<4){D[o*4]=D[o*4]*.4+255*.6;D[o*4+1]=D[o*4+1]*.4+235*.6;D[o*4+2]=D[o*4+2]*.4+180*.6}}
 x.putImageData(M,0,0);
 const P=new Path2D();PANTAI.forEach((p,i)=>i?P.lineTo(...p):P.moveTo(...p));P.closePath();
 /* hutan hias, tetap di tempat yang sama */
 const r=acakTetap(777),pohon=[];for(let i=0;i<60000&&pohon.length<8200;i++){const X=r()*DW,Y=r()*DH;if(awan(X/420+70,Y/320)<.54||zonaInti(X,Y,-10)||dekatJalan(X,Y,72)||!didarat(X,Y,40))continue;if(diGunung(X,Y,-18))continue;pohon.push([['alam1_2','alam1_2','alam11_0','alam1_0','alam10_0','alam9_0'][i%6],X,Y,.42+r()*.2])}
 pohon.sort((a,b)=>a[2]-b[2]);bumi={c,P,W,w,h,pohon};buatKawasan()}
/* peta wilayah berwarna menurut penguasa */
const warnaWil=o=>o===-1?'#e8b93a':WIL[o].c;
function petaWarna(lebar){const c=kanvas(bumi.w/2,bumi.h/2),x=c.getContext('2d'),I=x.createImageData(c.width,c.height),W=S.wil.map(o=>{const h=warnaWil(o);return[1,3,5].map(i=>parseInt(h.substr(i,2),16))});
 for(let j=0;j<c.height;j++)for(let i=0;i<c.width;i++){const o=j*2*bumi.w+i*2,w=bumi.W[o],q=(j*c.width+i)*4;if(!w)continue;const k=W[w-1],tepi=bumi.W[o+3]!==w||bumi.W[o+bumi.w*3]!==w||bumi.W[o-3]!==w,m=tepi?.45:.92+PETAK[(j*7&255)*256+(i*5&255)]*.12;I.data[q]=k[0]*m;I.data[q+1]=k[1]*m;I.data[q+2]=k[2]*m;I.data[q+3]=255}x.putImageData(I,0,0);return c}
const wd=(x,y)=>{const k=kam.dunia;return[(x-vw/2)/k.z+k.x,(y-vh/2)/k.z+k.y]};
let label=null,zL=null;
function berskala(o,k,fn){g.save();g.translate(o.x,o.y);g.scale(k,k);g.translate(-o.x,-o.y);zL=[o.x,o.y,k];fn();zL=null;g.restore()}
/* nama digambar paling akhir supaya tidak tertutup pohon */
function papan(...a){if(zL){a[0]=zL[0]+(a[0]-zL[0])*zL[2];a[1]=zL[1]+(a[1]-zL[1])*zL[2]}label?label.push(a):papan0(...a)}
function papan0(x,y,t,w,lv,k=1){if(S.contoh)return;const z=Math.max(1,.62/kam.dunia.z)*k;g.save();g.translate(x,y);g.scale(z,z);g.font='700 13px system-ui';const l=g.measureText(t).width+(lv?40:16);kotakBulat(g,-l/2,-10,l,20,5);g.fillStyle='#170e07dd';g.fill();g.strokeStyle=w;g.lineWidth=1.5;g.stroke();if(lv){g.fillStyle=w;kotakBulat(g,-l/2,-10,25,20,5);g.fill();g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.fillText(lv,-l/2+12.5,1)}g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.fillText(t,lv?12:0,1);g.restore()}
function kubah(x,y,r){g.save();const q=g.createRadialGradient(x,y-r*.3,r*.3,x,y,r);q.addColorStop(0,'rgba(120,210,255,.04)');q.addColorStop(.82,'rgba(110,200,255,.2)');q.addColorStop(1,'rgba(190,240,255,.65)');g.fillStyle=q;g.beginPath();g.ellipse(x,y,r,r*.42,0,0,Math.PI);g.arc(x,y,r,Math.PI,0);g.fill();g.globalAlpha=.4+.2*Math.sin(jam*2);g.strokeStyle='#d8f6ff';g.lineWidth=1.5;g.beginPath();g.ellipse(x,y,r,r*.42,0,0,TAU);g.stroke();g.restore()}
let dipilih=null;
/* benteng kecil lengkap di peta. Ukuran tapaknya sama, bentuknya naik lima tahap menurut level */
const tahapK=l=>l>=13?4:l>=10?3:l>=7?2:l>=4?1:0,citraK={};
function citraKastil(w,h){const kunci=w+'-'+h;if(citraK[kunci])return citraK[kunci];const Z=1.5,c=kanvas(320*Z,300*Z),q=c.getContext('2d');q.scale(Z,Z);q.translate(160,186);const R=122,P=[[0,-R/2],[R,0],[0,R/2],[-R,0]],gaya=[0,0,1,1,2][h],tg=[20,30,34,44,50][h];
 oval(q,'rgba(20,14,6,.32)',6,8,146,72);if(h>=3)segi(q,'#3b7f95',P.map(p=>[p[0]*1.17,p[1]*1.17+3]));segi(q,h>=2?'#6f655a':'#6a5030',P.map(p=>[p[0]*1.06,p[1]*1.06+5]));segi(q,h>=2?'#b3a58a':'#b0925f',P);
 q.save();q.beginPath();P.forEach((p,i)=>i?q.lineTo(...p):q.moveTo(...p));q.clip();q.fillStyle=pola(q,PASIR);q.fillRect(-160,-100,320,200);if(h>=2){q.strokeStyle='#7d725f55';q.lineWidth=1;for(let i=-12;i<13;i++){q.beginPath();q.moveTo(i*20-122,-61);q.lineTo(i*20+122,61);q.moveTo(i*20+122,-61);q.lineTo(i*20-122,61);q.stroke()}}q.restore();
 const tembok=(a,b)=>{q.save();q.scale(.5,.5);batuBata(q,a.map(v=>v*2),b.map(v=>v*2),tg,gaya);q.restore()},menara=(p,k=1)=>spr(q,h>=3?'menara3':'menara1',p[0],p[1]-1,[.36,.44,.48,.46,.5][h]*k);
 tembok(P[3],P[0]);tembok(P[0],P[1]);if(h>=1)menara(P[0]);
 if(h>=1){spr(q,'rumah'+(h>=3?3:h>=2?2:1),-78,-10,pas('rumah1',44));spr(q,'rumah'+(h>=3?3:h>=2?2:1),78,-10,pas('rumah1',44))}if(h>=2){spr(q,h>=4?'stupa1':'prasada1',0,-38,pas('prasada1',46));spr(q,'lumbung1',-44,18,pas('lumbung1',32));spr(q,'barak1',50,18,pas('barak1',42))}
 const kr='ker'+w+'_'+(h>=3?2:h>=1?1:0);spr(q,kr,0,h>=2?2:4,pas(kr,[118,124,128,134,140][h]));if(h>=1){menara(P[3]);menara(P[1])}
 const m=t=>[P[2][0]+(P[1][0]-P[2][0])*t,P[2][1]+(P[1][1]-P[2][1])*t];tembok(P[3],P[2]);tembok(P[2],m(.4));tembok(m(.62),P[1]);if(h>=1)menara(P[2],1.05);const [gx,gy]=m(.51);if(h>=2)gapura(q,gx,gy,[0,0,.25,.27,.3][h],'peta');else{q.fillStyle='#4a2f16';q.fillRect(gx-13,gy-22,4,26);q.fillRect(gx+9,gy-22,4,22);q.fillRect(gx-16,gy-25,32,5)}
 if(h>=4)for(const p of [P[1],P[3],P[2],P[0]]){q.fillStyle='#e0b050';q.beginPath();q.arc(p[0],p[1]-64,3,0,TAU);q.fill()}
 return citraK[kunci]=c}
const besarK=l=>1+tahapK(l)*.03;
function kastilPeta(w,l,x,y,k=1){const c=citraKastil(w,tahapK(l)),s=besarK(l)*k;g.drawImage(c,x-160*s,y-186*s,320*s,300*s)}
/* ledakan, asap, dan kastil yang terlempar */
let dunFx=[];KABAR.ledak=(x,y,l)=>dunFx.push({x,y,t:jam,hancur:l});
/* bekas kastil: tanah hangus, puing, dan asap selama tiga menit */
function gambarPuing(p,t){const u=(t-p.t)/1000;if(u<1.2||u>180)return;const k=Math.min(1,(180-u)/25);g.globalAlpha=k;oval(g,'rgba(24,16,10,.62)',p.x,p.y+4,128,58);oval(g,'rgba(60,40,24,.5)',p.x-14,p.y,88,38);const r=acakTetap(Math.abs(p.x*3+p.y|0)+5);for(let i=0;i<26;i++){const a=r()*TAU,d=Math.sqrt(r()),x=p.x+Math.cos(a)*d*108,y=p.y+Math.sin(a)*d*46,b=4+r()*9;g.save();g.translate(x,y);g.rotate(r()*3);g.fillStyle=['#5a4a3e','#7d4a34','#3a2a20','#8a8178'][i%4];g.fillRect(-b,-b*.45,b*2,b*.9);g.fillStyle='#fff1';g.fillRect(-b,-b*.45,b*2,2);g.restore()}for(const [a,b,h] of [[-70,-6,26],[64,4,20],[4,-26,30]]){g.fillStyle='#4a4038';g.fillRect(p.x+a-9,p.y+b-h,18,h);g.fillStyle='#6d6056';g.fillRect(p.x+a-9,p.y+b-h,11,h);segi(g,'#4a4038',[[p.x+a-9,p.y+b-h],[p.x+a-2,p.y+b-h-9],[p.x+a+3,p.y+b-h+2],[p.x+a+9,p.y+b-h-4],[p.x+a+9,p.y+b-h+4]])}g.globalAlpha=1;if(u<100)for(const [a,b] of [[-52,8],[36,-10],[8,22]])lidahApi(p.x+a,p.y+b,(34-u*.2)*k,a);asap(p.x,p.y-10,.9*k,1.5)}
/* kastil hancur: berguncang dan meletup, lalu meledak jadi kepingan */
function hancur(e){const u=jam-e.t,l=e.hancur,c=citraKastil(l.w,tahapK(l.lv)),s=besarK(l.lv),A=1.25;if(u>5)return false;const LT=[[-52,-10,.08],[48,-22,.26],[-8,-58,.44],[66,10,.58],[-74,14,.7],[14,16,.82],[-24,-34,.95],[34,-64,1.05]];
 if(u<A){const k=u/A,j=2+k*7;g.save();g.translate(e.x+Math.sin(u*71)*j,e.y+Math.cos(u*63)*j*.5);g.rotate(Math.sin(u*47)*.012*k*3);g.drawImage(c,-160*s,-186*s,320*s,300*s);g.restore();kobaran(e.x,e.y,[[-60,0,50],[56,-6,54],[-20,-54,48],[26,-40,56],[0,14,40]].slice(0,1+Math.ceil(k*4)),.7+k*.8,70)}
 else{const q=u-A,W=8,H=7,cw=c.width/W,ch=c.height/H,r=acakTetap(Math.abs(e.x|0)+7);/* kepingan bangunan terlempar dan jatuh */if(q<2.1)for(let j=0;j<H;j++)for(let i=0;i<W;i++){const X=(i+.5)/W*320-160,Y=(j+.5)/H*300-186,v=.7+r()*.9,a=Math.atan2(Y+20,X)+(r()-.5)*.7,sp=(120+r()*260)*v,up=170+r()*330,x=X*s+Math.cos(a)*sp*q,y0=Y*s+Math.sin(a)*sp*.4*q-up*q+430*q*q,tanah=40+Y*.25+r()*36,y=Math.min(y0,tanah),jt=y0>=tanah;g.save();g.translate(e.x+x,e.y+y);g.globalAlpha=q<1.3?1:Math.max(0,1-(q-1.3)/.8);g.rotate(jt?r()*3:(r()-.5)*11*q);const m=1-q*.16;g.drawImage(c,i*cw,j*ch,cw,ch,-20*s*m,-21.5*s*m,40*s*m,43*s*m);g.restore();if(!jt&&(i+j)%4===0)lidahApi(e.x+x,e.y+y+8,26*(1-q*.4),i)}g.globalAlpha=1;
  /* bola api, kilat, dan gelombang kejut */
  if(q<.16){g.save();g.globalCompositeOperation='lighter';const f=1-q/.16,R=g.createRadialGradient(e.x,e.y-40,10,e.x,e.y-40,420);R.addColorStop(0,`rgba(255,250,225,${f})`);R.addColorStop(1,'rgba(255,190,90,0)');g.fillStyle=R;g.fillRect(e.x-420,e.y-460,840,840);g.restore()}
  if(q<1.5){const f=q/1.5;cahayaApi(e.x,e.y,380*(1-f*.5),1-f);for(let i=0;i<20;i++){const a=i*2.4,d=(18+(i*31%60))*(.6+f*1.7);lidahApi(e.x+Math.cos(a)*d,e.y+Math.sin(a)*d*.45+10-f*46,(210-i*5)*Math.sin(Math.min(1,f*3+.25)*Math.PI*.5)*(1-f)+6,i*.29)}for(const o of [0,.12]){const w=Math.max(0,f-o);if(w<=0)continue;g.globalAlpha=(1-f)*.9;g.strokeStyle=o?'#ffb060':'#fff2d0';g.lineWidth=16*(1-f)+1;g.beginPath();g.ellipse(e.x,e.y+6,50+w*430,(50+w*430)*.45,0,0,TAU);g.stroke()}g.globalAlpha=1}
  /* awan debu dan asap mengepul */if(!API_FRAME)buatApi();const f=Math.min(1,q/3.7);for(let i=0;i<22;i++){const a=i*2.4,d=(24+(i*17%50))*(1+f*2.4),R=(46+i%5*13)*(.6+f*1.5);g.globalAlpha=jepit((q-.45)*1.5,0,1)*(1-f)*.95;g.drawImage(ASAP,e.x+Math.cos(a)*d-R,e.y+Math.sin(a)*d*.4-f*(90+i*9)-R*.8,R*2,R*1.7)}g.globalAlpha=1;bara(e.x,e.y-20,150,300*(1-f),Math.round(30*(1-f)),e.x)}
 /* letupan kecil bertubi-tubi sebelum meledak */for(const [a,b,m] of LT){const f=(u-m)/.5;if(f<0||f>1)continue;cahayaApi(e.x+a,e.y+b,90*(1-f));for(let i=0;i<6;i++){const q=i*1.05;lidahApi(e.x+a+Math.cos(q)*f*34,e.y+b+Math.sin(q)*f*18+12,(58-i*4)*(1-f),i*.4+m)}}
 return true}
const LOMPAT=1.7;
function letakKota(o,t){const l=o.lompat;if(!l)return null;const u=(t-l.t)/1000;if(!l.halus)return u<0||u>=4.2?null:{muncul:(u-3)/1.2};const f=u/LOMPAT;if(f<0||f>=1)return null;return{x:l.x+(o.x-l.x)*f,y:l.y+(o.y-l.y)*f-Math.sin(f*Math.PI)*(l.halus?0:520),f,putar:l.halus?0:Math.sin(f*Math.PI)*.9,halus:l.halus}}
function kastilTerbang(w,lv,o,l){if(l.halus){/* teleport: menghilang jadi cahaya lalu muncul */const f=l.f,awal=f<.5,x=awal?o.lompat.x:o.x,y=awal?o.lompat.y:o.y,k=awal?1-f*2:f*2-1;g.globalAlpha=k;kastilPeta(w,lv,x,y);g.globalAlpha=1;cahaya(x,y,1-k)}
 else if(l.muncul>0){/* di tempat baru: dibangun lagi dari balik debu */const k=l.muncul;g.globalAlpha=Math.min(1,k*1.6);kastilPeta(w,lv,o.x,o.y+(1-k)*22,.86+k*.14);g.globalAlpha=1;if(!API_FRAME)buatApi();for(let i=0;i<14;i++){const a=i*2.4,R=(40+i%4*14)*(1+k*.5);g.globalAlpha=(1-k)*.9;g.drawImage(ASAP,o.x+Math.cos(a)*(50+k*70)-R,o.y+Math.sin(a)*(20+k*24)-R*.7,R*2,R*1.6)}g.globalAlpha=1}}
function cahaya(x,y,k){g.save();g.globalCompositeOperation='lighter';const q=g.createLinearGradient(0,y-340,0,y);q.addColorStop(0,'#7fd6ff00');q.addColorStop(1,'#bff0ffcc');g.globalAlpha=k;g.fillStyle=q;g.fillRect(x-60*k-14,y-340,120*k+28,344);g.strokeStyle='#d8f6ff';g.lineWidth=4;g.beginPath();g.ellipse(x,y,40+70*k,(40+70*k)*.5,0,0,TAU);g.stroke();g.restore()}
function asap(x,y,k,u=1){if(!API_FRAME)buatApi();for(let i=0;i<10;i++){const q=(jam*.16+i/10)%1,r=(17+q*46)*u;g.globalAlpha=Math.min(1,q*5)*(1-q)*Math.min(1,k*1.5);const X=x+q*52*u+Math.sin(i*3+jam*.6)*9*u-r,Y=y-q*170*u-r;g.drawImage(ASAP,X,Y,r*2,r*2);g.drawImage(ASAP,X+r*.2,Y+r*.1,r*1.8,r*1.8)}g.globalAlpha=1}
function gambarLedak(e){if(e.hancur)return hancur(e);const f=(jam-e.t)/1.9;if(f>=1)return false;g.save();g.translate(e.x,e.y);if(e.kecil){/* percikan kecil saat digempur */for(let i=0;i<6;i++){const q=(f-.55)/.45,a=i*2.4;oval(g,['#ffde6a','#ff8a2a','#d8401a'][i%3],Math.cos(a)*q*22,Math.sin(a)*q*12-q*14,(1-q)*6,(1-q)*6)}g.restore();return true}g.globalCompositeOperation='lighter';const R=g.createRadialGradient(0,-30,5,0,-30,60+f*230);R.addColorStop(0,`rgba(255,240,190,${1-f})`);R.addColorStop(.5,`rgba(255,140,40,${.6*(1-f)})`);R.addColorStop(1,'rgba(255,90,20,0)');g.fillStyle=R;g.beginPath();g.arc(0,-30,60+f*230,0,TAU);g.fill();g.globalCompositeOperation='source-over';
 g.globalAlpha=1-f;g.strokeStyle='#fff0c0';g.lineWidth=9*(1-f)+1;g.beginPath();g.ellipse(0,4,40+f*260,(40+f*260)*.45,0,0,TAU);g.stroke();
 for(let i=0;i<9;i++){const a=i*.7+.3,d=30+f*90;lidahApi(Math.cos(a)*d,Math.sin(a)*d*.45+10,(96-i*3)*(1-f)+10,i*.3)}asap(0,-20,1-f,1.7);
 for(let i=0;i<16;i++){const a=i*2.39,d=(30+(i*37%60))*(.4+f*2.2),X=Math.cos(a)*d,Y=Math.sin(a)*d*.5-Math.sin(Math.min(1,f*1.3)*Math.PI)*(90+i*7);g.save();g.translate(X,Y);g.rotate(f*9+i);g.fillStyle=['#5a3a26','#8a4a32','#6f675e'][i%3];const u=(i%3?5:9);g.fillRect(-u,-u*.6,u*2,u*1.2);g.restore();if(i%2)lidahApi(X,Y+6,24*(1-f)+6,i*.2)}g.restore();return true}
function garisNyawa(x,y,w,f,c,t,sk){if(S.contoh)return;const z=(sk||Math.max(1,.55/kam.dunia.z))/(zL?zL[2]*.72:1);g.save();g.translate(x,y);g.scale(z,z);g.fillStyle='#120a05e0';kotakBulat(g,-w/2-3,-7,w+6,14,5);g.fill();g.fillStyle='#4a1a12';g.fillRect(-w/2,-4,w,8);g.fillStyle=c;g.fillRect(-w/2,-4,w*jepit(f,0,1),8);if(t){g.font='800 10px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.strokeStyle='#000';g.lineWidth=2.5;g.strokeText(t,0,.5);g.fillText(t,0,.5)}g.restore()}
function tempatKepung(i,o){/* kalau kastil di tepi laut, pengepung mencari sisi yang kering */
 const l=118+(i>>1)*56,k=[[l,72],[-l,72],[l+46,14],[-l-46,14],[l,-70],[-l,-70]];for(let n=0;n<k.length;n++){const [a,b]=k[(n+(i%2?0:1))%k.length];if(didarat(o.x+a,o.y+b+18))return[o.x+a,o.y+b+(i>>1)*14]}return[o.x+l,o.y+72]}
/* suasana kastil yang sedang dikepung */
function kepungan(o,ku,t){const L=S.bar.filter(b=>b.fase==='kepung'&&(ku?b.aksi==='serbu':b.ke===o.id&&b.aksi!=='serbu'));if(!L.length)return;const gp=ku?S.gp:o.gp??1,siaga=L.some(b=>diLuar(b));
 const q=1.12,titik=[[-44,-14],[42,-18],[-14,-52],[22,-46],[2,-80],[-30,8],[34,10]].map(([a,b],i)=>[a*q,b*q,(34+(i%3)*9)*q]);
 oval(g,'rgba(30,18,10,.28)',o.x,o.y+20*q,120*q,46*q);if(siaga){lidahApi(o.x-44*q,o.y-6,30*q);lidahApi(o.x+46*q,o.y-10,28*q,.4)}else kobaran(o.x,o.y,titik.slice(0,3+Math.ceil((1-gp)*4)),1+(1-gp)*.45,60*q);
 for(const [i,b] of L.entries()){const [x,y]=tempatKepung(i,o);if(siaga)for(let n=0;n<6;n++)spr(g,'u_'+(ku||o.tunduk?'a':'c')+'_'+['pedang','tombak','panah'][n%3]+'_'+(8+Math.floor((jam*6+n)*1.9)%8),x+(x>o.x?-34:34)+(n%2)*10,y-16+n*6,.5,x<o.x);for(let n=0;n<2;n++)batuApi(x+(n?14:-10),y-26,o.x+(n?26:-24)*q,o.y-(24+n*26)*q,i*.31+n*.5,80,.6);anakPanah(o.x+(x>o.x?50:-50)*q,o.y-70*q,x,y-8,i*.4);anakPanah(o.x,o.y-80*q,x+20,y-4,i*.4+.6)}
 garisNyawa(o.x,o.y-172,130,gp,'#ffb03a',siaga?'⚔ pasukan siaga':'🚪 gerbang '+Math.ceil(gp*100)+'%')}
/* Bastion: pelataran batu, stupa besar, empat menara, dan gapura di depan */
let alasBas=null;
function buatAlasBas(){const c=kanvas(1000,620),x=c.getContext('2d'),r=acakTetap(515);x.scale(1.7,1.7);x.translate(294,170);const D=(q,y=0)=>[[-q,y],[0,y-q*.5],[q,y],[0,y+q*.5]];
 oval(x,'rgba(20,26,12,.32)',8,30,272,134);
 const tingkat=(R,yb,h,W)=>{/* dua sisi depan dari balok batu, lalu lantai atas */for(const s2 of [-1,1]){const n=Math.round(R/17);for(let k=0;k<h/8;k++)for(let i=-1;i<n;i++){const a=Math.max(0,(i+(k%2)*.5)/n),b=Math.min(1,(i+(k%2)*.5+.94)/n);if(b<=a)continue;const p=(t,z)=>[s2*R*(1-t),yb+R*.5*t-z],v=r();segi(x,W[v<.55?0:v<.8?1:2],[p(a,k*8+.8),p(b,k*8+.8),p(b,Math.min(h,k*8+7.4)),p(a,Math.min(h,k*8+7.4))]);if(v>.92)oval(x,'#5d7c3a88',...p((a+b)/2,k*8+3),6,2.6)}segi(x,s2<0?'#0000001c':'#00000040',[[s2*R,yb],[0,yb+R*.5],[0,yb+R*.5-h],[s2*R,yb-h]]);
   /* bingkai relief */for(let i=0;i<n/2;i++){const t=(i+.5)/(n/2),X=s2*R*(1-t),Y=yb+R*.5*t-h*.5;segi(x,'#3a322a66',[[X-6,Y-6-3*s2*.0],[X+6,Y-6],[X+6,Y+5],[X-6,Y+5]]);oval(x,'#c9a24a77',X,Y-1,2.6,3.4)}}
  segi(x,W[3],D(R,yb-h));const u=17;x.save();x.beginPath();D(R-3,yb-h).forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.clip();for(let a=-R;a<R;a+=u)for(let b=-R;b<R;b+=u){const X=(a-b)/2*1,Y=yb-h+(a+b)/4,v=r();segi(x,v<.5?W[4]:v<.78?W[1]:v<.94?W[0]:'#8b9468',[[X,Y-u/4+.5],[X+u/2-.7,Y],[X,Y+u/4-.5],[X-u/2+.7,Y]])}x.restore();x.strokeStyle='#d8b45a';x.lineWidth=2;x.beginPath();D(R-7,yb-h).forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.closePath();x.stroke()};
 tingkat(238,14,20,['#8a5038','#a0624a','#6a3825','#b98a68','#b08a6c']);tingkat(196,-6,22,['#7d776f','#958f86','#5e5953','#aaa398','#a09a8f']);
 /* tangga depan */for(let i=0;i<12;i++){const y=134-i*4.4,w=46-i*.8;x.fillStyle=i%2?'#b9b2a6':'#8d877d';x.fillRect(-w/2,y-8,w,5);x.fillStyle='#5b564f';x.fillRect(-w/2,y-3.4,w,1.6)}for(const d of [-1,1]){x.fillStyle='#6f6961';x.fillRect(d*30-7,76,14,50);x.fillStyle='#a7a095';x.fillRect(d*30-9,72,18,7);oval(x,'#d8b45a',d*30,68,5,6)}
 return c}
/* panji berkibar di tiang tinggi */
function panji(x,y,w,s1=1,b=0){g.save();g.translate(x,y);g.scale(s1,s1);g.strokeStyle='#2f1d10';g.lineWidth=4;g.beginPath();g.moveTo(0,0);g.lineTo(0,-78);g.stroke();oval(g,'#f0cf6a',0,-81,4,5);const G=g.createLinearGradient(0,0,24,0);G.addColorStop(0,w);G.addColorStop(1,'#0005');for(const F of [w,G]){g.fillStyle=F;g.beginPath();g.moveTo(1,-76);for(let i=0;i<=6;i++)g.lineTo(1+i*4,-76+Math.sin(jam*4+b-i*.8)*i*.5);g.lineTo(25+Math.sin(jam*4+b)*2,-34);g.lineTo(13,-24+Math.sin(jam*4+b)*2);g.lineTo(1,-34);g.closePath();g.fill()}oval(g,'#f0cf6a',13,-54,5,5);g.restore()}
const warnaRaja=B=>!B.raja?'#7a2418':B.raja.aku?'#e0a81c':rajaKota(B)?.tunduk?'#3f8fe0':WIL[rajaKota(B)?.w??0].c;
const statusBas=(B,i,t)=>B.fase==='antri'?'⏳ antri · mulai '+dtk((B.mulai-t)/1000):perangBas(B)?(B.fase==='penjaga'?'⚔ Penjaga ':'🚪 Gapura ')+Math.ceil(100*(B.fase==='penjaga'?B.pj/B.pjM:B.gp/B.gpM))+'%':(B.shield>t?'🛡️ ':'')+'dibuka '+dtk((B.mulai-JADWAL(i).antri-t)/1000);
/* ---------- air ---------- */
/* jaring cahaya di air: garis batas sel yang bisa diulang tanpa sambungan */
let _kaus=null;
function kaustik(){if(_kaus)return _kaus;const n=256,c=kanvas(n,n),x=c.getContext('2d'),M=x.createImageData(n,n),r=acakTetap(909),P=[];for(let i=0;i<6;i++)for(let j=0;j<6;j++)P.push([(i+.15+r()*.7)*n/6,(j+.15+r()*.7)*n/6]);
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const wx=i+Math.sin(j/n*TAU*2)*9+Math.sin(j/n*TAU*5+i/n*TAU)*4,wy=j+Math.sin(i/n*TAU*2)*9+Math.sin(i/n*TAU*4+1)*4;let a=1e9,b=1e9;for(const p of P){let dx=Math.abs(p[0]-wx)%n,dy=Math.abs(p[1]-wy)%n;if(dx>n/2)dx=n-dx;if(dy>n/2)dy=n-dy;const d=Math.sqrt(dx*dx+dy*dy);if(d<a){b=a;a=d}else if(d<b)b=d}
  const k=jepit(1-(b-a)/13,0,1)*jepit(.55+.6*Math.sin(i/n*TAU+Math.sin(j/n*TAU)*1.6)*Math.cos(j/n*TAU*2+1)+.25*Math.sin((i+j)/n*TAU*3),.04,1),o=(j*n+i)*4;M.data[o]=226;M.data[o+1]=250;M.data[o+2]=250;M.data[o+3]=k*k*225}
 x.putImageData(M,0,0);return _kaus=c}
/* dua lapis jaring yang bergerak berlawanan, dipipihkan mengikuti sudut pandang */
function kilauAir(x0,y0,x1,y1,s,al){const p=pola(g,kaustik());for(const [k,vx,vy,a] of [[1,9,5,1],[1.7,-7,4,.75]]){const m=new DOMMatrix().translateSelf(jam*vx%(256*s*k),jam*vy%(256*s*k*.55)).scaleSelf(s*k,s*k*.55);p.setTransform(m);g.globalAlpha=al*a;g.fillStyle=p;g.fillRect(x0,y0,x1-x0,y1-y0)}g.globalAlpha=1}
/* ---------- danau, jembatan, dan jalan batu di kawasan bastion ---------- */
const PY=.56,TEPI_L=A=>1+Math.sin(A*3+1)*.022+Math.sin(A*7+2)*.014+Math.sin(A*13+.6)*.008,TEPI_P=A=>1+Math.sin(A*4+2)*.02+Math.sin(A*9+1)*.012,LK=[DANAU[0]*KB,DANAU[1]*KB],PK=[563,290];
let kawasan=null;
/* jalan dari batu pipih; titik-titik t dalam koordinat kanvas */
function batuJalan(a,t,lebar,r,o={}){
 const ps=t.map((p,i)=>{const q=t[Math.min(t.length-1,i+1)],m=t[Math.max(0,i-1)],dx=q[0]-m[0],dy=(q[1]-m[1])/PY,l=Math.hypot(dx,dy)||1;return{x:p[0],y:p[1],nx:-dy/l,ny:dx/l*PY}}),L=[0];for(let i=1;i<ps.length;i++)L.push(L[i-1]+Math.hypot(ps[i].x-ps[i-1].x,(ps[i].y-ps[i-1].y)/PY));
 const T=L[L.length-1],di=(s,u)=>{s=jepit(s,0,T-.01);let i=0;while(i<L.length-2&&L[i+1]<=s)i++;const f=(s-L[i])/((L[i+1]-L[i])||1),A=ps[i],B=ps[i+1],e=(p,q)=>p+(q-p)*f;return[e(A.x,B.x)+e(A.nx,B.nx)*u,e(A.y,B.y)+e(A.ny,B.ny)*u]};
 const pita=(w,c)=>{const k=[];for(let s=0;s<=T;s+=12)k.push(di(s,w+Math.sin(s*.09)*(o.rapi?0:3)));for(let s=T;s>=0;s-=12)k.push(di(s,-w-Math.sin(s*.07+2)*(o.rapi?0:3)));segi(a,c,k)};
 if(!o.rapi){pita(lebar*.5+20,'#8a8f4a40');pita(lebar*.5+13,'#a98f5a88');pita(lebar*.5+7,'#b89a63');pita(lebar*.5+7,pola(a,PASIR))}
 pita(lebar*.5+1.5,'#4e463b');
 const kol=o.kol||5,w=lebar/kol,h=o.h||15,W=o.w||['#a59c8c','#b3aa99','#958b7b','#a89a80','#8f8a7e','#bdb4a2'];
 for(let s=0,b=0;s<T;s+=h,b++){const gs=b%2?w*.5:0;for(let i=-1;i<=kol;i++){let u0=-lebar/2+i*w+gs,u1=u0+w;u0=Math.max(u0,-lebar/2);u1=Math.min(u1,lebar/2);if(u1-u0<4)continue;if(!o.rapi&&r()<.035){const [X,Y]=di(s+h/2,(u0+u1)/2);oval(a,'#77883f',X,Y,w*.34,w*.2);continue}
   const c=1.1,s1=Math.min(T,s+h)-c,q=[di(s+c,u0+c),di(s1,u0+c),di(s1,u1-c),di(s+c,u1-c)];segi(a,W[Math.floor(r()*W.length)],q);
   /* sisi atas kena cahaya, sisi bawah gelap */const Y=[...q].sort((m,n)=>m[1]-n[1]);a.lineWidth=1.1;a.strokeStyle='#e6ddc877';a.beginPath();a.moveTo(...Y[1]);a.lineTo(...Y[0]);a.stroke();a.strokeStyle='#2e281f66';a.beginPath();a.moveTo(...Y[2]);a.lineTo(...Y[3]);a.stroke();
   if(r()<.16){const [X,Z]=di(s+h*r(),u0+(u1-u0)*r());oval(a,['#6f7f3f77','#3a332a44','#d8cfba66'][Math.floor(r()*3)],X,Z,3+r()*4,1.6+r()*2)}}}
 if(!o.rapi)for(let s=6;s<T;s+=9)for(const d of [-1,1]){const [X,Y]=di(s,d*(lebar/2+6+r()*13));if(r()<.45)oval(a,['#8b8272','#a39a89','#6f675a'][Math.floor(r()*3)],X,Y,2+r()*3,1.3+r()*1.6);else rumputKecil(a,X,Y,r)}
 return{di,T}}
function rumputKecil(a,x,y,r){a.lineCap='round';for(let i=0;i<4;i++){a.strokeStyle=['#4f7a2c','#6d9a3c','#8bb04e'][i%3];a.lineWidth=1.3;a.beginPath();a.moveTo(x+i*1.6-2,y);a.lineTo(x+(i-1.5)*3.2,y-4-r()*5);a.stroke()}}
function batuKali(a,x,y,s,r){oval(a,'#0f2a3044',x+s*.15,y+s*.28,s*1.15,s*.55);const c=r()<.5?['#6d6a62','#8d8a80','#b4b0a3']:['#675f52','#8a8070','#b1a68f'];oval(a,c[0],x,y,s,s*.62);oval(a,c[1],x-s*.08,y-s*.12,s*.84,s*.46);oval(a,c[2],x-s*.25,y-s*.25,s*.4,s*.17);if(r()<.4)oval(a,'#5f8a3a99',x+s*.2,y-s*.2,s*.45,s*.2)}
function alang(a,x,y,r){for(let i=0;i<9;i++){const h=16+r()*20,b=(r()-.5)*13,X=x+(i-4)*2.6;a.strokeStyle=['#47702c','#6a9238','#8fae4c'][i%3];a.lineWidth=2;a.beginPath();a.moveTo(X,y+(r()-.5)*4);a.quadraticCurveTo(X+b*.3,y-h*.6,X+b,y-h);a.stroke();if(i%4===1)oval(a,'#7a4d26',X+b,y-h-2,1.9,4.6)}}
function buatKawasan(){if(kawasan)return;const r=acakTetap(4242),RX=1440,RY=760,KA=HEMAT?.62:1,A=kanvas(RX*2*KA,RY*2*KA),a=(A.getContext('2d')),ox=RX-BASTION.x,oy=RY-BASTION.y,X0=RX,Y0=RY+21;a.scale(KA,KA);
 /* tanah yang sering diinjak di sekitar bastion kecil */
 for(const b of BAS.slice(1)){const X=b.x+ox,Y=b.y+oy+16;for(let i=0;i<70;i++){const q=r()*TAU,k=Math.sqrt(r());oval(a,['#b0935c38','#a5894f3a','#c4a86c30'][i%3],X+Math.cos(q)*205*k,Y+Math.sin(q)*118*k,34+r()*46,18+r()*24)}for(let i=0;i<120;i++){const q=r()*TAU,k=.55+r()*.5,x=X+Math.cos(q)*225*k,y=Y+Math.sin(q)*130*k;if(i%3)rumputKecil(a,x,y,r);else oval(a,['#8b8272','#a39a89'][i%2],x,y,2+r()*3,1.2+r()*1.6)}}
 for(const j of JALAN_BAS)batuJalan(a,j.map(p=>[p[0]+ox,p[1]+oy]),64,r);
 /* danau: warna mengikuti kedalaman, dasar pasir terlihat di tepi */
 const sk=HEMAT?4:2,w=1760/sk,h=1080/sk,c=kanvas(w,h),x=c.getContext('2d'),M=x.createImageData(w,h),d=M.data,S0=[[232,214,165],[196,168,112],[150,190,160],[74,160,165],[34,116,140],[17,78,108],[12,62,92]],H0=[-30,-2,3,20,52,95,140];
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const X=(i-w/2)*sk,Y=(j-h/2)*sk,q=Math.atan2(Y/LK[1],X/LK[0]),q2=Math.atan2(Y/PK[1],X/PK[0]),R=Math.hypot(X,Y),e1=Math.hypot(X/LK[0],Y/LK[1])/TEPI_L(q),e2=Math.hypot(X/PK[0],Y/PK[1])/TEPI_P(q2),n=awan(X/62+50,Y/38+50),D1=e1?(1/e1-1)*R:999,D2=e2?(1-1/e2)*R:-999;let t=Math.min(D1,D2);const o=(j*w+i)*4;
  if(t<-52)continue;let al=1;if(t<-22)al=jepit((t+22+(n-.35)*46)/12+.6,0,1);if(t>0)t=Math.max(.5,t+(n-.5)*34*Math.min(1,t/26));let k=0;while(k<H0.length-2&&t>H0[k+1])k++;const f=jepit((t-H0[k])/(H0[k+1]-H0[k]),0,1),P=S0[k],Q=S0[k+1],l=t>0?(awan(X/26,Y/15+30)-.5)*(t<45?34:16):(bising(X/5,Y/4)-.5)*22+(n-.5)*26;
  d[o]=P[0]+(Q[0]-P[0])*f+l;d[o+1]=P[1]+(Q[1]-P[1])*f+l;d[o+2]=P[2]+(Q[2]-P[2])*f+l;d[o+3]=al*255}
 x.putImageData(M,0,0);a.imageSmoothingQuality='high';a.drawImage(c,X0-880,Y0-540,1760,1080);
 /* pulau bastion: rumput, gelanggang tanah tempat bertempur, dan jalan ke pelataran */
 const lk=(rx,ry,T)=>{const p=new Path2D();for(let i=0;i<=120;i++){const q=i/120*TAU,k=T?T(q):1;p[i?'lineTo':'moveTo'](X0+Math.cos(q)*rx*k,Y0+Math.sin(q)*ry*k)}p.closePath();return p};
 a.save();a.clip(lk(PK[0]-34,PK[1]-24,q=>TEPI_P(q)+Math.sin(q*31)*.006+Math.sin(q*53)*.005));a.fillStyle='#6b9140';a.fillRect(X0-600,Y0-320,1200,640);for(let i=0;i<150;i++)oval(a,['#7ea54a55','#54782f55','#93b05a44'][i%3],X0+(r()-.5)*1100,Y0+(r()-.5)*560,24+r()*60,10+r()*24);a.fillStyle=pola(a,RUMPUT);a.fillRect(X0-600,Y0-320,1200,640);
 for(const [k,W,C] of [[1,118,'#8f8a4a55'],[1,100,'#a88c56'],[1,78,'#bb9f68'],[1,46,'#c6ad78']]){a.strokeStyle=C;a.lineWidth=W;a.stroke(lk(425*k,205*k))}a.strokeStyle=pola(a,PASIR);a.lineWidth=104;a.stroke(lk(425,205));
 for(let i=0;i<230;i++){const q=r()*TAU,k=.88+r()*.24,X=X0+Math.cos(q)*425*k,Y=Y0+Math.sin(q)*205*k;if(i%3)oval(a,['#8a7044','#d8c190','#7a6038'][i%3]+'66',X,Y,4+r()*12,1.6+r()*3.4);else batuKali(a,X,Y,2+r()*3,r)}a.restore();
 for(let i=0;i<150;i++){const q=r()*TAU,k=.915+r()*.02;rumputKecil(a,X0+Math.cos(q)*PK[0]*k*TEPI_P(q),Y0+Math.sin(q)*PK[1]*k*TEPI_P(q),r)}
 for(const [s,t] of [[-1,-1],[1,-1],[1,1],[-1,1]])batuJalan(a,[0,.5,1].map(f=>[X0+s*(230+f*150),Y0+t*(110+f*98)]),62,r,{kol:5});
 batuJalan(a,[0,.5,1].map(f=>[X0,Y0+f*95+150]),84,r,{kol:6});
 /* lapisan atas: jembatan, batu kali, dan alang-alang */
 const K=HEMAT?.75:1.25,BX=880,BY=540,B=kanvas(BX*2*K,BY*2*K),b=B.getContext('2d');b.scale(K,K);b.translate(BX,BY);
 const tepi=[];for(let i=0;i<120;i++){const q=r()*TAU,dl=i%3===0,R=dl?PK:LK,T=dl?TEPI_P(q)+.012+r()*.022:TEPI_L(q)-.008-r()*.022,X=Math.cos(q)*R[0]*T,Y=Math.sin(q)*R[1]*T;if(Math.abs(Math.abs(X)*.565-Math.abs(Y))<72)continue;tepi.push([X,Y,r()])}
 for(let i=0;i<90;i++){const q=r()*TAU,T=TEPI_L(q)+.008+r()*.025;tepi.push([Math.cos(q)*LK[0]*T,Math.sin(q)*LK[1]*T,2])}
 tepi.sort((p,q)=>p[1]-q[1]);const batas=(X,Y)=>Math.abs(Math.abs(X)*.565-Math.abs(Y))<56;
 for(const [X,Y,k] of tepi){if(batas(X,Y))continue;if(k===2)rumputKecil(b,X,Y,r);else if(k<.45){for(let i=0;i<4;i++)batuKali(b,X+(i-1.5)*13,Y+(r()-.5)*10,4+r()*8,r)}else alang(b,X,Y,r)}
 for(const [s,t] of [[-1,-1],[1,-1],[1,1],[-1,1]])jembatan(b,s,t,r);
 const lingk=(R,T)=>{const p=new Path2D();for(let i=0;i<=120;i++){const q=i/120*TAU,k=T(q);p[i?'lineTo':'moveTo'](Math.cos(q)*R[0]*k,Math.sin(q)*R[1]*k)}p.closePath();return p},luar=lingk(LK,TEPI_L),dalam=lingk(PK,TEPI_P),air=new Path2D();air.addPath(luar);air.addPath(dalam);
 kawasan={A,B,RX,RY,BX,BY,luar,dalam,air}}
/* jembatan batu melengkung: badan berlubang, lantai batu, pagar, dan tugu di ujungnya */
function jembatan(b,s,t,r){const P0=[s*340,t*188],P1=[s*622,t*350],lb=66,n=16,naik=f=>12+Math.sin(f*Math.PI)*20,dsr=f=>[P0[0]+(P1[0]-P0[0])*f,P0[1]+(P1[1]-P0[1])*f],dx=P1[0]-P0[0],dy=(P1[1]-P0[1])/PY,l=Math.hypot(dx,dy);let nx=-dy/l,ny=dx/l*PY;if(ny<0){nx=-nx;ny=-ny}
 const ti=(f,u,z=0)=>{const [x,y]=dsr(f);return[x+nx*u,y+ny*u-naik(f)-z]},gr=(f,u)=>{const [x,y]=dsr(f);return[x+nx*u,y+ny*u]},F=[...Array(n+1)].map((_,i)=>i/n);
 /* bayangan di air */segi(b,'#06243855',[...F.map(f=>{const p=gr(f,-lb*.5);return[p[0]+12,p[1]+20]}),...F.slice().reverse().map(f=>{const p=gr(f,lb*.5);return[p[0]+14,p[1]+34]})]);
 /* badan sisi depan */segi(b,'#6b6357',[...F.map(f=>ti(f,lb/2)),...F.slice().reverse().map(f=>{const p=gr(f,lb/2);return[p[0],p[1]+16]})]);
 for(let k=0;k<4;k++)for(let i=0;i<22;i++){const f=(i+(k%2)*.5)/22;if(f>.96)continue;const p=ti(f,lb/2),q=ti(f+.04,lb/2),z=gr(f,lb/2)[1]+16,z2=gr(f+.04,lb/2)[1]+16,e=(a,b,v)=>a+(b-a)*v;segi(b,['#80776a','#8d8476','#736a5e'][Math.floor(r()*3)],[[p[0]+.8,e(p[1],z,k/4)+1],[q[0]-.8,e(q[1],z2,k/4)+1],[q[0]-.8,e(q[1],z2,(k+1)/4)-.6],[p[0]+.8,e(p[1],z,(k+1)/4)-.6]])}
 for(const f of [.24,.5,.76]){const [x,y]=gr(f,lb/2),q=(P1[1]-P0[1])/(P1[0]-P0[0]),h=f===.5?34:27;for(const [v,c] of [[4,'#a79d8b'],[0,'#12394c']]){b.fillStyle=c;b.beginPath();for(let i=0;i<=14;i++){const g2=i/14*Math.PI,X=Math.cos(g2)*(22+v);b[i?'lineTo':'moveTo'](x+X,y+17+X*q-Math.sin(g2)*(h+v))}b.closePath();b.fill()}b.fillStyle='#4fa3b055';b.beginPath();b.ellipse(x,y+13,15,3.4,Math.atan(q),0,TAU);b.fill()}
 /* lumut dan garis air di kaki */b.lineWidth=3;b.strokeStyle='#4c6b3a99';b.beginPath();F.forEach((f,i)=>{const p=gr(f,lb/2);b[i?'lineTo':'moveTo'](p[0],p[1]+13)});b.stroke();b.lineWidth=2;b.strokeStyle='#d8f4f299';b.beginPath();F.forEach((f,i)=>{if(f<.1||f>.9)return;const p=gr(f,lb/2);b[f<.15?'moveTo':'lineTo'](p[0],p[1]+17)});b.stroke();
 /* lantai */batuJalan(b,F.map(f=>ti(f,0)),lb,r,{rapi:1,kol:5,h:14,w:['#b1a797','#bfb5a4','#a0968a','#b6a98f','#c8bfae']});
 /* pagar dan tugu */const pagar=u=>{const T=11;segi(b,'#6b6357',[...F.map(f=>ti(f,u)),...F.slice().reverse().map(f=>ti(f,u,T))]);b.lineWidth=4.5;b.strokeStyle='#c3b9a7';b.beginPath();F.forEach((f,i)=>b[i?'lineTo':'moveTo'](...ti(f,u,T)));b.stroke();b.lineWidth=1.2;b.strokeStyle='#3d362c88';b.beginPath();F.forEach((f,i)=>{const p=ti(f,u,T);b[i?'lineTo':'moveTo'](p[0],p[1]+3)});b.stroke();for(let i=1;i<8;i++){const [x,y]=ti(i/8,u);b.fillStyle='#8d8476';b.fillRect(x-3.5,y-17,7,18);b.fillStyle='#d2c8b5';b.fillRect(x-4.5,y-20,9,4);b.fillStyle='#4c443a55';b.fillRect(x+1,y-16,2.5,17)}};
 pagar(-lb/2);pagar(lb/2);for(const f of [0,1])for(const u of [-lb/2,lb/2].sort((p,q)=>p-q)){const [x,y]=ti(f,u);oval(b,'#0004',x+3,y+3,14,6);for(const [w,h,z,c] of [[22,8,0,'#6f675a'],[17,20,8,'#8f8677'],[21,5,28,'#b6ac9a'],[13,6,33,'#8f8677']]){b.fillStyle=c;b.fillRect(x-w/2,y+3-z-h,w,h);b.fillStyle='#0002';b.fillRect(x+w*.12,y+3-z-h,w*.38,h);b.fillStyle='#fff3';b.fillRect(x-w/2,y+3-z-h,w,1.4)}}}
function danau(z){const w=kawasan,{x,y}=BASTION,Y=y+21;g.drawImage(w.A,x-w.RX,y-w.RY,w.RX*2,w.RY*2);g.save();g.translate(x,Y);
 if(z>.22){g.save();g.clip(w.air,'evenodd');kilauAir(-LK[0]-40,-LK[1]-30,LK[0]+40,LK[1]+30,.62,.3);
  /* ombak kecil merayap ke kedua tepi */for(let i=0;i<3;i++){const f=(jam*.13+i/3)%1,s=Math.sin(f*Math.PI);g.strokeStyle=`rgba(236,252,250,${.55*s})`;g.lineWidth=3.4-f*1.4;for(const [p,k] of [[w.luar,1-.05*(1-f)],[w.dalam,1+.07*(1-f)]]){g.save();g.scale(k,k);g.setLineDash([90,16,46,30]);g.lineDashOffset=i*57;g.stroke(p);g.restore()}}
  g.strokeStyle='#f4fffbaa';g.lineWidth=5+Math.sin(jam*1.5)*1.6;g.stroke(w.luar);g.stroke(w.dalam);
  /* kilat matahari dan ikan yang memecah permukaan */
  for(let i=0;i<46;i++){const q=i*2.4,k=.8+(i*37%16)/100,s=Math.sin(jam*1.6+i*1.9);if(s<.1)continue;const X=Math.cos(q)*LK[0]*k,Z=Math.sin(q)*LK[1]*k;g.globalAlpha=s*.8;oval(g,'#fff',X,Z,7*s+2,1.3);oval(g,'#fff',X+9,Z+4,4*s,1)}
  for(let i=0;i<5;i++){const u=jam*.16+i*.37,f=u%1,n=Math.floor(u)+i*7,q=n*2.1,X=Math.cos(q)*LK[0]*.86,Z=Math.sin(q)*LK[1]*.84;g.globalAlpha=1-f;g.strokeStyle='#e8fbfa';g.lineWidth=1.8;for(const m of [1,.55]){g.beginPath();g.ellipse(X,Z,34*f*m+3,17*f*m+1.5,0,0,TAU);g.stroke()}}g.globalAlpha=1;
  /* teratai bergoyang */for(let i=0;i<18;i++){const q=i*1.7+.5,b=Math.sin(jam*1.1+i)*1.6,k=.915+i%3*.012,X=Math.cos(q)*LK[0]*k,Z=Math.sin(q)*LK[1]*k+b;for(const [a,c,s] of [[0,0,1],[17,7,.8],[-14,9,.7]]){oval(g,'#0a344455',X+a+2,Z+c+4,14*s,6.6*s);oval(g,'#356f35',X+a,Z+c,14*s,6.8*s);oval(g,'#5f9f49',X+a-1,Z+c-1,11.5*s,5.2*s);g.strokeStyle='#2f6430';g.lineWidth=1.2;g.beginPath();g.moveTo(X+a,Z+c);g.lineTo(X+a+13*s,Z+c-1);g.stroke()}if(i%2===0){for(const [a,c] of [[-5,0],[5,0],[-3,-4],[3,-4],[0,-2]])oval(g,'#ee9dbd',X+a,Z-4+c,3.6,4.4);oval(g,'#ffe3ee',X,Z-6,3.2,3.8);oval(g,'#ffd35a',X,Z-7,1.6,1.4)}}
  g.restore()}
 g.drawImage(w.B,-w.BX,-w.BY,w.BX*2,w.BY*2);
 if(z>.3)for(const [s,t] of [[-1,-1],[1,-1],[1,1],[-1,1]])for(const [X,Z] of [[622,350],[340,188]])for(const d of [-1,1]){const px=s*X+d*33*.717*-s*t,pz=t*Z+d*33*.697*PY-12;lidahApi(px,pz-34,20,X*.01+d*.3)}
 g.restore()}
function lapisanPerang(o,B,i,t,bar){const n=diBas(i,'jaga').length;if(B.fase!=='tutup')garisNyawa(o.x,o.y-(i?142:232),i?170:230,B.fase==='antri'?1-(B.mulai-t)/JADWAL(i).antri:B.fase==='penjaga'?B.pj/B.pjM:B.gp/B.gpM,B.fase==='antri'?'#4aa3e0':B.fase==='penjaga'?'#e0523a':'#ffb03a',statusBas(B,i,t));
 papan(o.x,o.y+(i?98:158),(i?o.e:'🏯')+' '+o.n,warnaRaja(B),0,i?1:1.15);papan(o.x,o.y+(i?121:182),(B.raja?(i?'🚩 ':'👑 ')+B.raja.n:'dijaga prajurit bayangan')+(B.fase==='tutup'?' · '+statusBas(B,i,t):'')+(n?' · 🤝'+n:''),'#6a5226',0,.85)}
function gambarBastion(t){const B=S.bst[0],{x,y}=BASTION,buka=perangBas(B),r=B.fase==='gapura'?1-B.gp/B.gpM:0,wr=warnaRaja(B);alasBas||(alasBas=buatAlasBas());g.drawImage(alasBas,x-294,y-170,1000/1.7,620/1.7);
 if(B.raja&&!buka)cahayaApi(x,y-40,190,.6);
 spr(g,'menara3',x,y-116,.7);panji(x-92,y-66,wr,.9);panji(x+92,y-66,wr,.9,2);spr(g,'menara3',x-168,y-30,.7);spr(g,'menara3',x+168,y-30,.7);spr(g,'stupa1',x,y-44,1.02);
 for(const [a,b] of [[-112,2],[112,2],[-58,30],[58,30]]){g.fillStyle='#4a443d';g.fillRect(x+a-6,y+b-14,12,14);g.fillStyle='#8c857b';g.fillRect(x+a-9,y+b-18,18,6);lidahApi(x+a,y+b-16,26,a*.01)}
 if(B.fase==='penjaga'||B.fase==='antri')barisPenjaga(x,y-20,138,58,B.fase==='antri'?1:B.pj/B.pjM,18,buka,milikKita(B));
 const gy=y+58;gapura(g,x,gy,.72,'selatan',buka?r>.5?2:1:0);panji(x-52,gy+14,wr,.72,1);panji(x+56,gy+14,wr,.72,3);
 if(B.fase==='gapura')kobaran(x,gy,[[-34,-10,44],[30,-14,46],[-18,-52,42],[20,-60,40],[0,6,36],[-44,8,34],[44,10,36]].slice(0,2+Math.ceil(r*5)),1+r*.6,56);
 if(buka)tembakBas(BASTION,0,B,gy,150,110);lapisanPerang(BASTION,B,0,t)}
function barisPenjaga(x,y,a,b,f,n,aktif,kita){for(let i=0;i<Math.ceil(n*f);i++){const A=(i+.5)/n*TAU,X=x+Math.cos(A)*a,Y=y+Math.sin(A)*b;if(Y<y-4&&Math.abs(X-x)<a*.72)continue;oval(g,'#0003',X,Y,10,4);spr(g,'u_'+(kita?'a':'c')+'_'+['pedang','tombak','panah'][i%3]+'_'+(aktif?8+Math.floor(jam*9+i*3)%8:0),X,Y,.62,Math.cos(A)<0)}}
function tembakBas(o,i,B,gy,lebar,tinggi){const L=diBas(i,'bastion');L.slice(0,9).forEach((b,k)=>{const [X,Y]=tempatBas(k,L.length,i);batuApi(X,Y-28,B.fase==='gapura'?o.x+Math.sin(k*3)*30:o.x+Math.cos(k)*lebar*.7,B.fase==='gapura'?gy-20-(k%3)*18:o.y-24+Math.sin(k)*lebar*.26,k*.137,tinggi,.5);if(k%2)anakPanah(o.x+(X>o.x?lebar:-lebar)*.9,o.y-tinggi*.9,X,Y-8,k*.21)})}
/* empat bastion kecil: pelataran batu lebih kecil dengan bangunan khas masing-masing */
function bastionKecil(o,t){const B=S.bst[o.i],{x,y}=o,buka=perangBas(B),wr=warnaRaja(B),r=B.fase==='gapura'?1-B.gp/B.gpM:0;alasBas||(alasBas=buatAlasBas());g.drawImage(alasBas,x-294*.56,y-170*.56,1000/1.7*.56,620/1.7*.56);
 for(const d of [-1,1])spr(g,'menara3',x+d*94,y-14,.42);panji(x-56,y-26,wr,.62,1);panji(x+56,y-26,wr,.62,2);
 if(o.i===1){spr(g,'barak5',x,y-22,.92);lidahApi(x+34,y+6,26);lidahApi(x-36,y+4,24,.5)}else if(o.i===2){spr(g,'lumbung3',x-24,y-26,.78);spr(g,'lumbung3',x+34,y-14,.74)}else if(o.i===3){spr(g,'x_pendopo',x,y-24,.68);for(const [a,b] of [[-40,12],[38,14],[0,20]])spr(g,'alam2_0',x+a,y+b,.8)}else spr(g,'pos3',x,y-20,1.06);
 if(B.fase==='penjaga'||B.fase==='antri')barisPenjaga(x,y-6,82,36,B.fase==='antri'?1:B.pj/B.pjM,12,buka,milikKita(B));
 const gy=y+36;gapura(g,x,gy,.46,'selatan',buka?r>.5?2:1:0);if(B.fase==='gapura')kobaran(x,gy,[[-22,-8,34],[20,-10,34],[0,-36,32],[0,5,28],[-28,6,26]].slice(0,2+Math.ceil(r*3)),1+r*.6,38);
 if(buka)tembakBas(o,o.i,B,gy,90,80);lapisanPerang(o,B,o.i,t)}
/* yang bertarung melingkari pelataran; yang antri menunggu di luar */
const tempatBas=(k,n,i=0,antri)=>{const o=BAS[i];if(antri){const a=(i?.18:.12)+k/Math.max(1,n)*TAU,[rx,ry]=i?[215,128]:[DANAU[0]+75,DANAU[1]+62];return[o.x+Math.cos(a)*rx,o.y+20+Math.sin(a)*ry]}const a=.35+k/Math.max(1,n)*TAU;return i?[o.x+Math.cos(a)*158,o.y+18+Math.sin(a)*88]:[o.x+Math.cos(a)*250,o.y+22+Math.sin(a)*122]};
/* tanda panah berjalan dari asal ke tujuan */
function panahJalan(b,w,z){const dx=b.x-b.ax,dy=b.y-b.ay,L=Math.hypot(dx,dy);if(L<4)return;const a=Math.atan2(dy,dx),k=1/Math.max(.42,z),j=30*k;g.save();g.translate(b.ax,b.ay);g.rotate(a);g.strokeStyle='#0007';g.lineWidth=11*k;g.lineCap='round';g.beginPath();g.moveTo(0,0);g.lineTo(L,0);g.stroke();g.strokeStyle=w+'66';g.lineWidth=7*k;g.stroke();g.strokeStyle=w;g.lineWidth=3*k;g.lineJoin='round';g.beginPath();for(let q=(jam*46)%j;q<L-16*k;q+=j){g.moveTo(q-5*k,-5.5*k);g.lineTo(q+2*k,0);g.lineTo(q-5*k,5.5*k)}g.stroke();segi(g,w,[[L,0],[L-20*k,-12*k],[L-15*k,0],[L-20*k,12*k]]);oval(g,w,0,0,7*k,7*k);oval(g,'#120a05',0,0,3*k,3*k);g.restore()}
/* kawah yang berpijar dan berasap, uap dari danau kawah, dan kabut tipis di pinggang gunung */
function hidupGunung(u){const k=u.k,by=u.y-k*(u.g===0?262:u.g===2?150:0);if(u.g===0){const p=.75+.25*Math.sin(jam*2.3+u.x);g.save();g.globalCompositeOperation='lighter';for(const [r,a] of [[30,.5],[78,.24]]){const q=g.createRadialGradient(u.x,by,1,u.x,by,r*k);q.addColorStop(0,`rgba(255,150,50,${a*p})`);q.addColorStop(1,'rgba(255,80,20,0)');g.fillStyle=q;g.fillRect(u.x-r*k,by-r*k,r*2*k,r*2*k)}g.restore();for(let i=0;i<7;i++){const f=(jam*.42+i*.143)%1;g.fillStyle=`rgba(255,${200-f*130|0},70,${1-f})`;g.fillRect(u.x+Math.sin(i*2.6)*(5+f*26)*k,by-Math.sin(f*2.4)*42*k+f*16*k,2.4,2.4)}
  for(let i=0;i<9;i++){const f=(jam*.055+i/9)%1,X=u.x+(f*78+Math.sin(f*7+i*2)*9*f)*k,Y=by-18*k-f*190*k,r=(13+f*44)*k;for(const [dx,dy,c] of [[0,0,`rgba(92,84,84,${.5*(1-f)*Math.min(1,f*9)})`],[-r*.25,-r*.25,`rgba(196,186,178,${.38*(1-f)*Math.min(1,f*9)})`]])oval(g,c,X+dx,Y+dy,r*(dx?.7:1),r*.82*(dx?.7:1))}}
 else if(u.g===2)for(let i=0;i<4;i++){const f=(jam*.07+i/4)%1;oval(g,`rgba(232,246,244,${.3*(1-f)*Math.min(1,f*6)})`,u.x+Math.sin(i*2.2)*22*k+f*20,by-f*74*k,(12+f*26)*k,(8+f*17)*k)}
 if(typeof AWAN!=='undefined'&&!langitMati&&u.g!==2)for(let i=0;i<2;i++){const A=AWAN[(u.g+i*2)%5];if(!A)continue;const f=(jam*.0065+i*.5+u.x*.001)%1,X=u.x+(-250+f*500)*k,s=(.52+i*.16)*k;g.globalAlpha=.55*Math.sin(f*Math.PI);g.drawImage(A.c,X-AW*s/2,u.y-(118+i*34)*k-AH*s/2,AW*s,AH*s*.62);g.globalAlpha=1}}
function gambarDunia(){
 if(!bumi)buatBumi();const k=kam.dunia,t=kini(),z=k.z;k.x=jepit(k.x,60,DW-60);k.y=jepit(k.y,60,DH-60);
 g.setTransform(DPR,0,0,DPR,0,0);const lt=g.createLinearGradient(0,0,0,vh);lt.addColorStop(0,'#1f6480');lt.addColorStop(1,'#17506e');g.fillStyle=lt;g.fillRect(0,0,vw,vh);
 g.translate(vw/2,vh/2);g.scale(z,z);g.translate(-k.x,-k.y);const [x0,y0]=wd(0,0),[x1,y1]=wd(vw,vh);
 /* ombak dan perairan dangkal */
 g.strokeStyle='#bfeaf033';g.lineWidth=2;for(let y=Math.floor(y0/70)*70;y<y1;y+=70)for(let x=Math.floor(x0/170)*170;x<x1;x+=170){const o=Math.sin(jam*.8+x*.01+y*.02)*10,X=x+(y/70%2)*85+o;g.beginPath();g.moveTo(X,y);g.quadraticCurveTo(X+13,y-6,X+26,y);g.stroke()}
 if(z>.2&&([[x0,y0],[x1,y0],[x0,y1],[x1,y1]].some(p=>!didarat(p[0],p[1],0))||PANTAI.some(p=>p[0]>x0&&p[0]<x1&&p[1]>y0&&p[1]<y1)))kilauAir(x0,y0,x1,y1,1.15,.13);
 g.lineJoin='round';for(const [l,w] of [[190,'#2f7f9455'],[112,'#4aa0a866'],[50,'#8fd0c899']]){g.strokeStyle=w;g.lineWidth=l;g.stroke(bumi.P)}g.strokeStyle='#ffffffaa';g.lineWidth=9+Math.sin(jam*1.4)*3;g.stroke(bumi.P);
 g.save();g.clip(bumi.P);g.imageSmoothingQuality='high';g.drawImage(bumi.c,0,0,DW,DH);if(z>.45){g.fillStyle=pola(g,RUMPUT);g.fillRect(x0,y0,x1-x0,y1-y0)}g.restore();
 if(BASTION.x>x0-1000&&BASTION.x<x1+1000&&BASTION.y>y0-640&&BASTION.y<y1+640)danau(z);
 label=[];const ada=(x,y,r)=>x>x0-r&&x<x1+r&&y>y0-30&&y<y1+r,it=[],tk=S.titik.filter(o=>ada(o.x,o.y,90)),kt=S.kota.filter(o=>ada(o.x,o.y,230));
 const pg=(S.puing||[]).filter(p=>t-p.t<180e3);
 if(z>.3)for(const p of bumi.pohon){if(p[2]>y1+90)break;if(!ada(p[1],p[2],70)||tk.some(o=>Math.abs(o.x-p[1])<44&&Math.abs(o.y-p[2])<30)||kt.some(o=>Math.abs(o.x-p[1])<158&&o.y-p[2]<84&&p[2]-o.y<112)||Math.abs(S.x-p[1])<168&&S.y-p[2]<88&&p[2]-S.y<120||pg.some(o=>Math.abs(o.x-p[1])<158&&o.y-p[2]<84&&p[2]-o.y<112))continue;it.push([p[2],()=>spr(g,p[0],p[1],p[2],p[3])])}
 for(const u of GUNUNG)if(u.x>x0-460*u.k&&u.x<x1+460*u.k&&u.y>y0-260*u.k&&u.y<y1+400*u.k)it.push([u.y-10,()=>{spr(g,'gunung'+u.g,u.x,u.y,u.k);hidupGunung(u);if(z>.35)papan(u.x,u.y+128*u.k,'Gunung '+u.n,'#0000',0,.95)}]);
 for(const o of tk)it.push([o.y,()=>{const pl=dipilih===o;if(pl)lingkar(o.x,o.y,46);const s=.8+o.lv*.02;
  if(o.j==='beras')spr(g,'sawah3',o.x,o.y,.62*s);else if(o.j==='kayu'){spr(g,'alam11_0',o.x-14,o.y-8,.4*s);spr(g,'alam1_2',o.x+16,o.y,.52*s)}else if(o.j==='batu'){spr(g,'alam4_0',o.x-14,o.y,.95*s);spr(g,'alam4_0',o.x+15,o.y+7,.75*s)}else if(o.j==='emas'){spr(g,'alam2_0',o.x-12,o.y,.95*s);spr(g,'alam2_0',o.x+15,o.y+7,.7*s)}
  else sarangBegal(o.x,o.y,s*.86,o.id)
  const ph=penghuni(o);if(ph)bendera(o.x+20,o.y+2,warnaPihak(ph),.85);if(z>.42)papan(o.x+2,o.y+(o.j==='bandit'?34:27),(o.j==='bandit'?'☠ ':'')+'Lv '+o.lv+(ph&&!ph.musuh?' · '+dtk((ph.sampai-t)/1000):''),ph?warnaPihak(ph):o.j==='bandit'?'#8a1f12':'#8a6a2a',0,.8)}]);
 for(const p of S.puing||[])if(ada(p.x,p.y,200)&&t-p.t<180e3)it.push([p.y-30,()=>gambarPuing(p,t)]);
 const sepak=(o,ku)=>{if(o.asap>t)asap(o.x,o.y-40,Math.min(1,(o.asap-t)/2e4),1.4);kepungan(o,ku,t);if(o.perisai>t)kubah(o.x,o.y,150)};
 for(const o of kt)it.push([o.y,()=>{if(letakKota(o,t))return;if(dipilih===o)lingkar(o.x,o.y,142);kastilPeta(o.w,o.lv,o.x,o.y);sepak(o,0);papan(o.x,o.y+84,(gelarKota(o).map(g=>g.e).join('')+(S.bst[0].raja?.id===o.id&&!S.bst[0].raja.aku?' Raja Jawa · ':o.raja?'👑 ':' ')).trimStart()+(o.tunduk?'🤝 ':'')+o.n,o.tunduk?'#3f9dff':WIL[o.w].c,o.lv)}]);
 for(const o of BAS)if(ada(o.x,o.y,o.utama?620:420))it.push([o.y+(o.utama?70:30),()=>{o.utama?berskala(o,KB,()=>gambarBastion(t)):berskala(o,KBK,()=>bastionKecil(o,t));if(berShield(S.bst[o.i]))kubah(o.x,o.y+(o.utama?20:0),o.utama?520:262)}]);
 if(ada(S.x,S.y,240))it.push([S.y,()=>{if(letakKota(S,t))return;g.strokeStyle='#ffd02e';g.lineWidth=4;g.globalAlpha=.75;g.beginPath();g.ellipse(S.x,S.y+6,150,74,0,0,TAU);g.stroke();g.globalAlpha=1;kastilPeta(S.ri,S.b.keraton,S.x,S.y);sepak(S,1);if(S.amarah>t)papan(S.x,S.y+112,'🔥 Amarah '+dtk((S.amarah-t)/1000),'#ff5a2a',0,.85);{const gl=gelarUtama();if(gl)papan(S.x,S.y+(S.amarah>t?136:112),gl.e+' '+gl.n,'#e0a81c',0,.9)}papan(S.x,S.y+86,S.nama,'#c9951a',S.b.keraton,1.1)}]);
 /* garis perjalanan */
 for(const b of S.bar)if(b.fase==='pergi'||b.fase==='pulang'){const w=warnaPihak(b);panahJalan(b,w,z)}
 for(const b of S.bar){const [x,y]=posisi(b,t);if(!ada(x,y,80))continue;it.push([y+1,()=>rombongan(b,x,y)])}
 it.sort((a,b)=>a[0]-b[0]);for(const q of it)q[1]();dunFx=dunFx.filter(gambarLedak);for(const o of [...S.kota,S]){const l=letakKota(o,t);if(l)o===S?kastilTerbang(S.ri,S.b.keraton,S,l):kastilTerbang(o.w,o.lv,o,l)}langitDunia(x0,y0,x1,y1,z);{const l=label;label=null;for(const a of l)papan0(...a)}
 if(0){g.textAlign='center';g.textBaseline='middle';WIL.forEach((w,i)=>{g.font='700 '+Math.round(30/z*.62)+'px "Palatino Linotype",Georgia,serif';g.fillStyle='#fff';g.strokeStyle='#0009';g.lineWidth=5/z*.6;g.strokeText(w.n,w.x,w.y-110);g.fillText(w.n,w.x,w.y-110)})}
 }
let citraBegal=null;
function sarangBegal(x,y,s,id){if(!citraBegal){const c=citraBegal=kanvas(300,240),q=c.getContext('2d');q.scale(2,2);q.translate(75,74);
  oval(q,'rgba(20,12,6,.4)',2,8,64,27);oval(q,'#6a5236',0,6,58,23);oval(q,'#7d6343',-4,4,44,16);
  const pagar=a=>{for(const [i,A] of a.entries()){const X=Math.cos(A)*56,Y=6+Math.sin(A)*22,h=22+(i%3)*4;segi(q,'#2e1c0e',[[X-4.6,Y+2],[X-4.6,Y-h+5],[X,Y-h-5],[X+4.6,Y-h+5],[X+4.6,Y+2]]);segi(q,i%2?'#6b4526':'#7c5230',[[X-3.4,Y+1],[X-3.4,Y-h+6],[X,Y-h-3],[X+1.4,Y-h+4],[X+1.4,Y+1]])}};
  pagar([...Array(13)].map((_,i)=>Math.PI*(1.02+i*.08)));
  for(const [X,Y,k,w] of [[-22,2,1,'#4a1712'],[20,-2,.86,'#3a2a22']]){q.save();q.translate(X,Y);q.scale(k,k);segi(q,'#120a06',[[-27,5],[0,-37],[27,5],[0,13]]);segi(q,w,[[-25,4],[0,-34],[0,12]]);const G2=q.createLinearGradient(0,0,26,0);G2.addColorStop(0,'#7a2a1c');G2.addColorStop(1,'#3a120c');segi(q,G2,[[0,12],[0,-34],[25,4]]);segi(q,'#0c0604',[[5,10],[8,-10],[15,7]]);q.strokeStyle='#c9a46a66';q.lineWidth=1;for(const a of [-16,-8]){q.beginPath();q.moveTo(0,-34);q.lineTo(a,4+(a+25)*.3);q.stroke()}q.strokeStyle='#2e1c0e';q.lineWidth=2.4;q.beginPath();q.moveTo(-4,-42);q.lineTo(3,-30);q.moveTo(4,-42);q.lineTo(-3,-30);q.stroke();q.restore()}
  /* peti jarahan */q.fillStyle='#3a2010';q.fillRect(-6,9,17,11);q.fillStyle='#8a5a2a';q.fillRect(-5,10,15,4);q.fillStyle='#d8a93c';q.fillRect(1,12,3,5);for(const [a,b] of [[14,17],[18,15],[16,13]])oval(q,'#e8c04a',a,b,2.6,1.7);
  pagar([...Array(4)].map((_,i)=>Math.PI*(.62+i*.085)).concat([...Array(3)].map((_,i)=>Math.PI*(.08+i*.085))))}
 g.drawImage(citraBegal,x-75*s,y-74*s,150*s,120*s);lidahApi(x+34*s,y+14*s,20*s,id*.3);
 /* panji hitam bertengkorak */
 const X=x-2*s,Y=y-24*s;g.strokeStyle='#1e120a';g.lineWidth=3;g.beginPath();g.moveTo(X,Y+14);g.lineTo(X,Y-40);g.stroke();const w=Math.sin(jam*3+id)*2;segi(g,'#17100e',[[X,Y-40],[X+27,Y-37+w],[X+22,Y-29+w],[X+27,Y-20+w],[X,Y-19]]);oval(g,'#efe8d8',X+11,Y-31+w*.5,4.6,4.4);g.fillStyle='#efe8d8';g.fillRect(X+8.6,Y-28+w*.5,5,3.4);oval(g,'#17100e',X+9.4,Y-31+w*.5,1.2,1.4);oval(g,'#17100e',X+12.8,Y-31+w*.5,1.2,1.4)}
function lingkar(x,y,r){g.strokeStyle='#ffe27a';g.lineWidth=3;g.beginPath();g.ellipse(x,y+4,r+Math.sin(jam*5)*3,(r+Math.sin(jam*5)*3)*.5,0,0,TAU);g.stroke()}
function bendera(x,y,w,s=1){g.save();g.translate(x,y);g.scale(s,s);g.strokeStyle='#3a2414';g.lineWidth=4;g.beginPath();g.moveTo(0,0);g.lineTo(0,-62);g.stroke();oval(g,'#e8c45a',0,-64,4,4);g.fillStyle=w;g.beginPath();g.moveTo(1,-60);for(let i=0;i<=6;i++)g.lineTo(1+i*6,-60+Math.sin(jam*5-i*.8)*2.4*(i/6));for(let i=6;i>=0;i--)g.lineTo(1+i*6,-36+Math.sin(jam*5-i*.8)*2.4*(i/6));g.closePath();g.fill();g.strokeStyle='#fff8';g.lineWidth=1.2;g.stroke();g.restore()}
/* kuning: kita, biru: sekutu, merah: musuh */
const warnaPihak=b=>b.sekutu?'#3f9dff':b.musuh?'#f03a24':'#ffd02e';
/* di atas laut atau danau bastion, pasukan otomatis naik perahu */
const diAir=(x,y)=>{if(!didarat(x,y,0))return true;const X=x-BASTION.x,Y=y-BASTION.y-21;if(Math.hypot(X/LK[0],Y/LK[1])>.99||Math.hypot(X/PK[0],Y/PK[1])<1.03)return false;return Math.abs(Math.abs(X)*.565-Math.abs(Y))>44};
function perahu(x,y,w,kiri,naik,sisi,seed){const o=Math.sin(jam*2.3+seed)*2.2,m=Math.sin(jam*1.7+seed)*.035;g.save();g.translate(x,y);if(kiri)g.scale(-1,1);
 /* riak di belakang dan di haluan */for(let i=0;i<5;i++){const f=(jam*.9+i/5)%1;g.strokeStyle=`rgba(235,252,252,${.75*(1-f)})`;g.lineWidth=2.4*(1-f)+.5;g.beginPath();g.moveTo(-34-f*46,5-f*9);g.quadraticCurveTo(-26-f*34,6,-34-f*46,9+f*11);g.stroke()}g.strokeStyle='#f2ffff';g.lineWidth=2.2;g.beginPath();g.moveTo(45,2);g.quadraticCurveTo(34,11,12,12);g.moveTo(45,2);g.quadraticCurveTo(40,-4,26,-6);g.stroke();
 oval(g,'#04253866',-2,9,46,10);g.translate(0,o);g.rotate(m);
 /* cadik seberang */g.lineCap='round';g.strokeStyle='#6a4522';g.lineWidth=2.4;for(const a of [-16,16]){g.beginPath();g.moveTo(a,-3);g.quadraticCurveTo(a+2,-17,a+4,-15);g.stroke()}g.strokeStyle='#c9a15e';g.lineWidth=3.6;g.beginPath();g.moveTo(-26,-14);g.lineTo(34,-16);g.stroke();
 /* tiang dan layar */g.strokeStyle='#4a2f16';g.lineWidth=3;g.beginPath();g.moveTo(2,0);g.lineTo(3,-66);g.stroke();const t=Math.sin(jam*1.9+seed)*3;segi(g,'#f3e6c4',[[4,-64],[4,-12],[34+t,-18],[30+t,-40]]);g.fillStyle='#f3e6c4';g.beginPath();g.moveTo(3,-66);g.quadraticCurveTo(40+t,-46,36+t,-17);g.quadraticCurveTo(20,-13,3,-12);g.closePath();g.fill();g.save();g.clip();g.fillStyle=w;g.fillRect(-2,-38,46,10);g.strokeStyle='#b99c6266';g.lineWidth=1;for(let i=0;i<5;i++){g.beginPath();g.moveTo(3,-58+i*11);g.lineTo(42,-54+i*10);g.stroke()}g.restore();g.strokeStyle='#8a6a3a';g.lineWidth=1.6;g.beginPath();g.moveTo(3,-66);g.quadraticCurveTo(40+t,-46,36+t,-17);g.stroke();
 segi(g,w,[[3,-74],[3,-66],[-13+t,-70]]);
 /* penumpang lalu lambung */naik.forEach((j,i)=>spr(g,'u_'+sisi+'_'+j+'_0',-26+i*(48/Math.max(1,naik.length-1||1)),3-(i%2)*3,.46));
 g.beginPath();g.moveTo(-42,-12);g.quadraticCurveTo(-34,3,-20,8);g.lineTo(22,8);g.quadraticCurveTo(38,4,50,-15);g.quadraticCurveTo(38,-5,24,-3);g.lineTo(-22,-3);g.quadraticCurveTo(-34,-4,-42,-12);g.closePath();const q=g.createLinearGradient(0,-10,0,9);q.addColorStop(0,'#b07a42');q.addColorStop(.5,'#8a5629');q.addColorStop(1,'#4a2a12');g.fillStyle=q;g.fill();g.strokeStyle='#2f1a0a';g.lineWidth=1.6;g.stroke();g.strokeStyle='#3a200e88';g.lineWidth=1.2;for(const d of [0,4]){g.beginPath();g.moveTo(-32+d,-1+d);g.lineTo(34-d,-1+d);g.stroke()}g.strokeStyle='#e0b050';g.lineWidth=2;g.beginPath();g.moveTo(-42,-12);g.quadraticCurveTo(-34,-4,-22,-3);g.lineTo(24,-3);g.quadraticCurveTo(38,-5,50,-15);g.stroke();oval(g,'#fff',40,-7,2.4,2);oval(g,'#1a0f0a',40.6,-7,1.2,1.2);
 for(let i=0;i<4;i++){g.strokeStyle='#efe0bb66';g.lineWidth=2;const a=Math.sin(jam*4+seed+i*.2)*7;g.beginPath();g.moveTo(-20+i*12,0);g.lineTo(-24+i*12+a,14);g.stroke()}
 /* cadik depan */g.strokeStyle='#7a5228';g.lineWidth=2.6;for(const a of [-15,17]){g.beginPath();g.moveTo(a,-2);g.quadraticCurveTo(a+1,10,a-1,17);g.stroke()}g.strokeStyle='#e0bd7a';g.lineWidth=4;g.beginPath();g.moveTo(-32,17);g.quadraticCurveTo(0,20,30,15);g.stroke();g.strokeStyle='#f2ffffaa';g.lineWidth=1.6;g.beginPath();g.moveTo(-34,20);g.quadraticCurveTo(0,23,32,18);g.stroke();g.restore()}
function rombongan(b,x,y){
 if(b.fase==='gali')return;/* tambang cukup ditandai bendera di lahannya */
 const js=b.intai?['kuda']:b.u.length?b.u.map(u=>{const t=u.p.reduce((m,v,i)=>v>0?i:m,0);return TIPE[HERO[u.h].t].s[t]}):['tombak','kuda'],sisi=b.musuh&&!b.sekutu?'c':'a',w=warnaPihak(b),nm=b.musuh?b.n:S.nama;
 if(b.fase==='kemah'){/* perkemahan militer: tiga tenda terang, bendera, dan api unggun */oval(g,'rgba(40,30,14,.25)',x,y+8,74,30);spr(g,'kemah1',x-30,y-8,.5);spr(g,'kemah1',x+32,y-10,.5);spr(g,'kemah1',x,y+10,.6);lidahApi(x+46,y+22,20);bendera(x+4,y-20,w);js.slice(0,2).forEach((j,i)=>spr(g,'u_'+sisi+'_'+j+'_0',x-56+i*20,y+24+i*4,.5));papan(x,y+50,'⛺ '+(b.musuh?b.n:'Kemah '+S.nama),w,0,.85);return}
 let kiri=b.x<b.ax;const tetap=['kepung','bastion','antri','jaga'].includes(b.fase),bi=BAS.findIndex(o=>o.id===b.ke);
 if(b.fase==='jaga'){const sm=S.bar.filter(o=>o.fase==='jaga'&&o.ke===b.ke),i=sm.indexOf(b);x+=(i%2?1:-1)*(bi===0?500:bi>0?230:160)+(i>>1)*34;y+=bi===0?120:80;kiri=i%2===1}
 else if(tetap){const sm=S.bar.filter(o=>o.fase===b.fase&&o.ke===b.ke),i=sm.indexOf(b);if(b.fase==='kepung'){[x,y]=tempatKepung(i,b);kiri=i%2===1}else{[x,y]=tempatBas(i,sm.length,bi,b.fase==='antri');const k=bi?KBK:KB;x=b.x+(x-b.x)*k;y=b.y+(y-b.y)*k;kiri=x>b.x}}
 const tempur=b.fase==='kepung'||b.fase==='bastion',diam=tetap&&!tempur;
 const layar=!tetap&&diAir(x,y);if(layar){const n=b.intai?1:Math.max(1,Math.ceil(js.length/2));for(let i=0;i<n;i++)perahu(x+(n>1?(i?46:-40)*(kiri?-1:1):0),y+(i?10:-8),w,kiri,js.slice(i*2,i*2+2).flatMap(j=>j==='gajah'||j==='kuda'?[j]:[j,j]),sisi,i*2+b.id%7)}
 else js.forEach((j,i)=>{for(let n=0;n<2;n++){const f=diam?0:tempur?8+Math.floor(jam*8+i*3+n*2)%8:Math.floor(jam*13+i*2+n)%8,o=(i-1.5)*17*(kiri?1:-1);spr(g,'u_'+sisi+'_'+j+'_'+f,x+o+n*7,y+(n?9:-3)+(i%2)*4,.5,kiri)}});
 const s=Math.ceil((b.sampai-kini())/1000);if(tetap){if(b.hantam&&kini()-b.hantam<900){oval(g,'#fff2a066',x,y,60,30);if(!b.kilat){b.kilat=1;dunFx.push({x:BAS[bi].x,y:BAS[bi].y+(bi?50:105),t:jam-.5})}}else b.kilat=0;papan(x,y-44,(b.fase==='antri'?'⏳ ':b.fase==='jaga'?'🤝 ':'')+nm+' '+rb(jumlahU(b)),w,0,.75);return}
 papan(x,y-(layar?86:46),b.intai?'🔭 '+(b.fase==='pulang'?'pulang ':'➜ '+b.nB+' ')+dtk(s):(b.fase==='pulang'?'🏠 '+nm+' pulang ':nm+' ➜ '+(b.nB||'')+' ')+dtk(s),w,0,.85)}
const dtk=s=>{s=Math.max(0,Math.ceil(s));return s>=3600?Math.floor(s/3600)+'j '+Math.floor(s%3600/60)+'m':s>=60?Math.floor(s/60)+':'+String(s%60).padStart(2,'0'):s+' dtk'};

/* ---------- layar perang ---------- */
/* tiap prajurit punya posisi sendiri: berlari, bentrok, kembali ke barisan, dan roboh saat gugur */
let P=null;
const MUAT_BARIS={inf:18,pan:18,kav:10,kep:4},RANK={inf:3,pan:3,kav:2,kep:2};
function medan(){const w=Math.min(vw,980),sk=Math.min(1.06,Math.max(.6,Math.min(vh/860,w/470)));return{w,x0:(vw-w)/2,sk}}
function mulaiPerang(l){const r=acakTetap(l.id*97+13);P={l,h:l.h,t:0,laju:1,n:[l.h.k[0].map(u=>u.awal),l.h.k[1].map(u=>u.awal)],st:[[],[]],angka:[],peluru:[],r:-1,fx:[],spanduk:null,goyang:0,bg:null,k:'',debu:[],bekas:[],serbu:{},tembak:{}};P.tunjuk=P.n.map(a=>[...a]);
 P.org=l.h.k.map((k,s)=>k.map((u,i)=>{const n=MUAT_BARIS[u.t],rk=RANK[u.t],fl=Math.ceil(n/rk);return[...Array(n)].map((_,q)=>({rk:q%rk,fl:Math.floor(q/rk),jr:fl,ox:(r()-.5)*5,oy:(r()-.5)*3,d:r()*9,dl:r()*.22,ft:r()*8,x:null,y:null,mati:0}))}))}
const LAMA=2.5;
function tanahPerang(){const k=vw+'x'+vh;if(P.k===k)return P.bg;P.k=k;const c=kanvas(vw*DPR,vh*DPR),x=c.getContext('2d');x.scale(DPR,DPR);const r=acakTetap(17),lb=vh*.8,{w,x0}=medan();
 const L=x.createLinearGradient(0,0,0,lb);L.addColorStop(0,'#7d8a56');L.addColorStop(.25,'#9a8f66');L.addColorStop(1,'#a8946a');x.fillStyle=L;x.fillRect(0,0,vw,vh);x.save();x.beginPath();x.rect(0,0,vw,lb);x.clip();
 /* pelataran batu, pudar ke rumput di pinggir */
 const s=54;for(let j=-2;j<lb/(s*.27)+3;j++)for(let i=-2;i<vw/s+3;i++){const X=i*s+(j&1)*s/2,Y=j*s*.27,q=Math.abs(X-vw/2)/(w*.62),n=awan(i*.35+3,j*.16);if(q+n*.5>1.28||Y<vh*.17+n*24)continue;const b=146+n*42+r()*14;x.globalAlpha=jepit((1.28-q-n*.5)*5,0,1);segi(x,`rgb(${b|0},${b*.92|0},${b*.75|0})`,[[X,Y],[X+s/2-1,Y+s*.27-.6],[X,Y+s*.54-1.2],[X-s/2+1,Y+s*.27-.6]]);if(r()<.07){x.strokeStyle='#5a4c3488';x.lineWidth=1;x.beginPath();x.moveTo(X-9,Y+s*.27);x.lineTo(X-1,Y+s*.27-4);x.lineTo(X+8,Y+s*.27+3);x.stroke()}}x.globalAlpha=1;
 for(let i=0;i<vw/9;i++){const X=r()*vw,Y=r()*lb,q=Math.abs(X-vw/2)/(w*.5);if(q<.95&&r()<.86)continue;for(let k=0;k<6;k++)oval(x,['#6f8f3f55','#88a65055','#5c7a3455'][k%3],X+(r()-.5)*50,Y+(r()-.5)*20,8+r()*16,3+r()*7)}
 x.fillStyle=pola(x,PASIR);x.fillRect(0,0,vw,lb);x.globalAlpha=.55;x.fillStyle=pola(x,RUMPUT);x.fillRect(0,0,vw,lb);x.globalAlpha=1;
 const rg=x.createRadialGradient(vw/2,vh*.5,w*.2,vw/2,vh*.5,Math.max(vw,vh)*.72);rg.addColorStop(0,'#0000');rg.addColorStop(1,'#1a120888');x.fillStyle=rg;x.fillRect(0,0,vw,lb);x.restore();
 /* latar atas mengikuti lebar layar */
 const n=Math.max(5,Math.round(vw/120));for(let i=0;i<n;i++){const X=vw*(i+.5)/n;spr(x,['alam11_0','alam1_2','prasada1','alam1_0','stupa1','alam1_2','alam10_0'][i%7],X,vh*.175-(i%2)*9,.62)}
 x.fillStyle='#4c3626';x.fillRect(0,lb,vw,vh-lb);const W=['#9c5438','#ad6446','#8a4630','#a35c40'];for(let j=0;j<(vh-lb)/11;j++)for(let i=-1;i<vw/26+1;i++){x.fillStyle=W[(i*5+j*3+20)%4];x.fillRect(i*26+(j%2)*13,lb+18+j*11,24.6,9.6)}
 const bb=x.createLinearGradient(0,lb,0,vh);bb.addColorStop(0,'#0000');bb.addColorStop(1,'#0008');x.fillStyle=bb;x.fillRect(0,lb,vw,vh-lb);
 x.fillStyle='#77706a';x.fillRect(0,lb-6,vw,15);x.fillStyle='#a19a92';x.fillRect(0,lb-10,vw,8);for(let i=0;i<vw/20;i++)segi(x,i%2?'#6a625c':'#8c847c',[[i*20,lb+9],[i*20+20,lb+9],[i*20+10,lb+18]]);
 P.pancur=[];const m=Math.max(2,Math.round(vw/260));for(let i=0;i<=m;i++){const X=vw*i/m;x.fillStyle='#8a837b';x.fillRect(X-19,lb-28,38,vh);x.fillStyle='#a8a199';x.fillRect(X-23,lb-32,46,9);segi(x,'#c9a24a',[[X-13,lb-32],[X,lb-56],[X+13,lb-32]]);if(i<m)P.pancur.push(vw*(i+.5)/m)}
 for(const f of P.pancur){for(let i=0;i<14;i++){const a=i/14*TAU;oval(x,i%2?'#8a6420':'#b5852e',f+Math.cos(a)*19,lb+46+Math.sin(a)*20,7,7)}oval(x,'#c99a3a',f,lb+46,17,19);for(const d of [-1,1])segi(x,'#6a4712',[[f+d*2,lb+40],[f+d*13,lb+33],[f+d*11,lb+38]]);oval(x,'#8a6420',f,lb+51,8,8);oval(x,'#1a100a',f,lb+52,5,5);oval(x,'#2a1608',f-6,lb+41,2.4,2.4);oval(x,'#2a1608',f+6,lb+41,2.4,2.4)}
 return P.bg=c}
const barisDi=(s,i,n)=>{const {w,x0}=medan(),at=vh*.275,bw=vh*.715;return[x0+w*(s?.77:.23)+(s?-1:1)*(i%2)*w*.03,at+(bw-at)*(n>1?i/(n-1):.5)]};
function gerakOrang(dt){const {sk}=medan(),h=P.h,D=dt*P.laju;
 for(const s of [0,1])h.k[s].forEach((u,i)=>{const L=P.org[s][i],n=P.tunjuk[s][i],hd=L.filter(o=>!o.mati),mau=n<.5?0:Math.max(1,Math.ceil(L.length*n/u.awal)),[X,Y]=barisDi(s,i,h.k[s].length),ar=s?-1:1,besar=u.t==='kav'||u.t==='kep';
  for(let q=hd.length;q>mau;q--){const o=hd.splice(Math.floor(Math.abs(Math.sin(P.t*91+q*7))*hd.length)%hd.length,1)[0];o.mati=P.t||.01}
  const sb=P.serbu[s+'-'+i],maju=sb&&P.t<sb.sampai,T=maju&&barisDi(1-s,sb.o,h.k[1-s].length);
  for(const o of L){const hx=X+ar*((RANK[u.t]-1)/2-o.rk)*(u.t==='kep'?58:besar?40:25)*sk+o.ox*sk,hy=Y+(o.fl-(o.jr-1)/2)*(u.t==='kep'?30:besar?19:13.5)*sk+o.oy+(o.rk%2)*4*sk;if(o.x===null){o.x=hx-ar*vw*.35;o.y=hy}if(o.mati)continue;
   let tx=hx,ty=hy;const tempur=maju&&P.t>sb.t+o.dl;if(tempur){tx=T[0]-ar*(30+o.rk*13)*sk+o.ox*2;ty=T[1]+(hy-Y)*.92}
   const dx=tx-o.x,dy=ty-o.y,d=Math.hypot(dx,dy),v=(u.t==='kav'?640:u.t==='kep'?170:400)*sk*(maju?1:.85)*D,lk=Math.min(d,Math.min(v,d*9*D+.4));if(d>.5){o.x+=dx/d*lk;o.y+=dy/d*lk}o.jalan=lk>.55*sk*Math.max(.4,P.laju);if(o.jalan){o.d+=lk;o.hd=Math.abs(dx)>4?(dx>0?1:-1):ar;if(u.t==='kav'&&Math.random()<.1)P.debu.push({x:o.x-o.hd*14,y:o.y,t:0})}else o.hd=ar;o.pukul=tempur&&d<34*sk}})}
function gambarOrang(o,s,u,jn,tb,sk){const besar=u.t==='kav'||u.t==='kep',kl=sk*(u.t==='kep'?.94:besar?.86:.88);let f=0,dy=0;
 if(o.mati){const a=(P.t-o.mati)/.55;if(a>7)return;const q=Math.min(1,a);g.save();g.translate(o.x-(s?-1:1)*q*12*sk,o.y);g.globalAlpha=a<4?1:Math.max(0,1-(a-4)/3);g.rotate((s?1:-1)*(1-(1-q)*(1-q))*1.45);spr(g,'u_'+(s?'c':'a')+'_'+jn+'_0',0,0,kl,!!s);g.restore();g.globalAlpha=1;return}
 if(o.jalan){f=Math.floor(o.d/((u.t==='kav'?12:7)*sk))%8;dy=-Math.abs(Math.sin(o.d/((u.t==='kav'?12:7)*sk)*Math.PI/4))*2.4*sk}else if(o.pukul)f=8+Math.floor(P.t*15+o.ft)%8;else if(tb&&P.t>tb+o.dl&&P.t<tb+o.dl+.62)f=8+Math.min(7,Math.floor((P.t-tb-o.dl)/.62*8));else dy=Math.sin(jam*2.6+o.ft)*.7;
 oval(g,'#0000003a',o.x,o.y+1,(besar?17:9)*sk,(besar?6:3.6)*sk);spr(g,'u_'+(s?'c':'a')+'_'+jn+'_'+f,o.x,o.y+dy,kl,o.hd<0)}
function gambarPerang(dt){
 const b=tanahPerang(),h=P.h,{sk}=medan();P.t+=dt*P.laju;const r=Math.floor(P.t/LAMA),f=(P.t%LAMA)/LAMA;
 while(P.r<Math.min(r,h.R.length-1)){P.r++;const R=h.R[P.r];if(P.r>0){P.n=h.R[P.r-1].n.map(a=>[...a]);P.st=h.R[P.r-1].st}P.antre=R.ev.map(e=>({...e,w:e.j?(e.s?.3:.02):.56+e.i*.035+e.s*.02}));$('ronde').innerHTML='RONDE<strong>'+(P.r+1)+'</strong>'}
 P.goyang=Math.max(0,P.goyang-dt*3);g.setTransform(1,0,0,1,0,0);g.drawImage(b,Math.sin(jam*61)*P.goyang*5,Math.cos(jam*53)*P.goyang*4);g.setTransform(DPR,0,0,DPR,0,0);
 const lb=vh*.8;for(const q of P.pancur)for(let i=0;i<9;i++){const a=(jam*1.6+i/9)%1;g.globalAlpha=.7*(1-a*.5);oval(g,'#bfeaf6',q+Math.sin(i*9+jam*6)*2,lb+56+a*(vh-lb-56),4+a*4,9)}g.globalAlpha=1;
 if(P.r===r&&P.antre)for(const e of P.antre)if(!e.sudah&&f>=e.w){e.sudah=1;laku(e)}
 const selesai=r>=h.R.length,tuju=P.r<0?P.n:selesai?h.R[h.R.length-1].n:f>.7?h.R[P.r].n:P.n;P.tunjuk=P.tunjuk.map((a,s)=>a.map((v,i)=>v+(tuju[s][i]-v)*Math.min(1,dt*5*P.laju)));
 gerakOrang(dt);P.debu=P.debu.filter(d=>{d.t+=dt*P.laju;const q=d.t/.7;if(q>=1)return false;g.globalAlpha=.35*(1-q);oval(g,'#c9b288',d.x,d.y-q*9,(4+q*11)*sk,(3+q*6)*sk);g.globalAlpha=1;return true});
 const it=[];for(const s of [0,1])h.k[s].forEach((u,i)=>{const tk=u.p.reduce((m,v,q)=>v+u.mati[q]>0?q:m,0),jn=TIPE[u.t].s[tk],tb=P.tembak[s+'-'+i];for(const o of P.org[s][i])it.push([o.y-(o.mati?200:0),()=>gambarOrang(o,s,u,jn,tb,sk)])});
 it.sort((a,b)=>a[0]-b[0]);for(const q of it)q[1]();
 P.peluru=P.peluru.filter(p=>{p.f+=dt*P.laju/p.l;if(p.f>=1){if(p.jeb)P.fx.push({x:p.x1,y:p.y1,t:0,j:p.jeb});return false}if(p.f<0)return true;const x=p.x0+(p.x1-p.x0)*p.f,y=p.y0+(p.y1-p.y0)*p.f-Math.sin(p.f*Math.PI)*p.t;if(p.k==='panah'){const y2=p.y0+(p.y1-p.y0)*(p.f+.04)-Math.sin((p.f+.04)*Math.PI)*p.t,a=Math.atan2(y2-y,(p.x1-p.x0)*.04);g.strokeStyle='#ffffff30';g.lineWidth=1;g.beginPath();g.moveTo(x-Math.cos(a)*30,y-Math.sin(a)*30);g.lineTo(x,y);g.stroke();g.strokeStyle='#4a2c12';g.lineWidth=2;g.beginPath();g.moveTo(x-Math.cos(a)*13*sk,y-Math.sin(a)*13*sk);g.lineTo(x,y);g.stroke();oval(g,'#eef3f6',x,y,2.2,2.2)}else{for(let i=4;i>0;i--){const u=p.f-i*.025;if(u<0)continue;oval(g,['','#ffd86a99','#ff9a3a77','#e85a1a55','#6a3a2a33'][i],p.x0+(p.x1-p.x0)*u,p.y0+(p.y1-p.y0)*u-Math.sin(u*Math.PI)*p.t,(8-i)*sk,(8-i)*sk)}lidahApi(x,y+10*sk,28*sk,p.x0);oval(g,'#2a2420',x,y,6*sk,6*sk)}return true});
 P.fx=P.fx.filter(e=>{e.t+=dt*P.laju;return efek(e)});
 for(const s of [0,1])h.k[s].forEach((u,i)=>{const [x,y]=barisDi(s,i,h.k[s].length);plat(s,i,u,P.tunjuk[s][i],x,y+14*sk)});
 P.angka=P.angka.filter(a=>{a.t+=dt*P.laju;const q=a.t/1.2;if(q>=1)return false;const k=q<.12?.5+q/.12*.7:1.2-Math.min(.2,(q-.12)*1.4);g.globalAlpha=q<.6?1:1-(q-.6)/.4;g.save();g.translate(a.x,a.y-Math.sqrt(q)*40);g.scale(k,k);g.font=`800 ${a.b?26:17}px system-ui`;g.textAlign='center';g.lineWidth=4;g.lineJoin='round';g.strokeStyle='#2a0a04';g.strokeText(a.m,0,0);g.fillStyle=a.c;g.fillText(a.m,0,0);g.restore();g.globalAlpha=1;return true});
 if(P.spanduk){const q=P.spanduk;q.t+=dt*P.laju;if(q.t>1.05)P.spanduk=null;else spanduk(q)}
 $('nA').textContent=rb(P.tunjuk[0].reduce((a,b)=>a+b,0))+' pasukan';$('nB').textContent=rb(P.tunjuk[1].reduce((a,b)=>a+b,0))+' pasukan';
 if(selesai&&P.t>h.R.length*LAMA+1.1)return true}
function plat(s,i,u,n,x,y){const w=Math.min(150,vw*.36),X=jepit(x-w/2,6,vw-w-6),Y=y+34;g.fillStyle='#120a05d0';kotakBulat(g,X,Y,w,24,5);g.fill();const c=potret(u.h,96),px=s?X+w-24:X;g.drawImage(c,px,Y,24,24);g.strokeStyle='#e0b050';g.lineWidth=1.3;g.strokeRect(px,Y,24,24);const a=s?X+5:X+29,l=w-34;g.fillStyle='#0009';g.fillRect(a,Y+16,l,5);g.fillStyle=s?'#e0523a':'#5ec46a';const f=jepit(n/u.awal,0,1);g.fillRect(s?a+l*(1-f):a,Y+16,l*f,5);g.font='700 11px system-ui';g.fillStyle='#fff';g.textBaseline='middle';g.textAlign=s?'right':'left';g.fillText(rb(n),s?a+l:a,Y+9);(P.st[s]?.[i]||[]).forEach((k,q)=>{g.font='12px system-ui';g.textAlign='center';g.fillText(STATUS[k].i,s?a+7+q*15:a+l-7-q*15,Y+9)})}
function laku(e){const s=e.s,A=barisDi(s,e.i,P.h.k[s].length),u=P.h.k[s][e.i],{sk}=medan(),kn=s+'-'+e.i,dekat=u.t==='inf'||u.t==='kav';
 if(dekat)P.serbu[kn]={o:e.kena[0]?.[0]??0,t:P.t,sampai:P.t+(e.j?.75:.95)};else P.tembak[kn]=P.t;
 for(const [o,hl] of e.kena){const B=barisDi(1-s,o,P.h.k[1-s].length),tunda=e.j?.48:.55;setelah(tunda,()=>P&&P.angka.push({m:'−'+rb(hl),x:B[0]+(Math.random()-.5)*46,y:B[1]-22*sk,t:0,b:e.j,c:e.j?'#ffd23a':s?'#ff9a86':'#fff'}));
  if(e.j)setelah(.42,()=>{if(P){P.fx.push({x:B[0],y:B[1]-8,t:0,j:HERO[u.h].j.efek,besar:1,h:u.h});P.goyang=.8}});
  if(u.t==='pan')for(const o2 of P.org[s][e.i])if(!o2.mati)P.peluru.push({k:'panah',x0:o2.x+(s?-10:10)*sk,y0:o2.y-24*sk,x1:B[0]+(Math.random()-.5)*70*sk,y1:B[1]+(Math.random()-.5)*70*sk,f:-.45-o2.dl*2,l:.5,t:70*sk});
  if(u.t==='kep')for(const o2 of P.org[s][e.i])if(!o2.mati)P.peluru.push({k:'bola',x0:o2.x+(s?-22:22)*sk,y0:o2.y-26*sk,x1:B[0]+(Math.random()-.5)*60*sk,y1:B[1]+(Math.random()-.5)*50*sk,f:-.35-o2.dl*2,l:.6,t:110*sk,jeb:'ledak'});
  if(dekat)for(let q=0;q<4;q++)setelah(.4+q*.11,()=>P&&P.fx.push({x:B[0]-(s?-1:1)*(18+Math.random()*14)*sk,y:B[1]+(Math.random()-.5)*62*sk,t:0,j:'tebas'}))}
 if(e.j){P.spanduk={h:u.h,s,t:0,c:e.combo};KABAR.bunyi('jurus')}else if(e.i===0)KABAR.bunyi('tebas')}
const setelah=(d,f)=>setTimeout(f,d*1000/(P?P.laju:1));
function spanduk(q){const f=q.t<.14?q.t/.14:q.t>.75?1-(q.t-.75)/.2:1,y=vh*.115+4,w=Math.min(vw*.82,420),X=q.s?vw-w*f:-w*(1-f),t=76;g.save();g.globalAlpha=Math.max(0,f);const L=g.createLinearGradient(X,0,X+w,0),wr=TIPE[HERO[q.h].t].c;L.addColorStop(q.s?1:0,wr);L.addColorStop(q.s?0:1,wr+'00');g.fillStyle='#120a05c0';g.fillRect(X,y,w,t);g.fillStyle=L;g.fillRect(X,y,w,t);g.fillStyle='#ffe08a';g.fillRect(X,y,w,2);g.fillRect(X,y+t-2,w,2);const p=potret(q.h,200);g.save();if(q.s){g.translate(X+w-t,y);g.translate(t,0);g.scale(-1,1);g.drawImage(p,0,0,t,t)}else g.drawImage(p,X,y,t,t);g.restore();
 g.textAlign=q.s?'right':'left';g.textBaseline='alphabetic';const a=q.s?X+w-t-12:X+t+12;g.fillStyle='#fff';g.font='700 13px system-ui';g.fillText(HERO[q.h].n,a,y+24);g.font='700 22px "Palatino Linotype",Georgia,serif';g.fillStyle='#ffe9a8';g.fillText(HERO[q.h].j.n+'!',a,y+48);if(q.c){g.font='800 14px system-ui';g.fillStyle='#ff9a4a';g.fillText('COMBO ×'+(q.c+1),a,y+66)}g.restore()}
function efek(e){const f=e.t/(e.besar?.8:.35);if(f>=1)return false;const k=e.besar?1:.6;g.save();g.translate(e.x,e.y);g.globalAlpha=1-f*f;
 if(e.j==='tebas'){g.strokeStyle='#fff8e0';g.lineWidth=5*(1-f);g.beginPath();g.arc(0,0,20,-1.2+f*2,.4+f*2);g.stroke()}
 else if(e.j==='ledak'||e.j==='bakar'){const n=e.besar?9:4;cahayaApi(0,0,(60+f*60)*k);for(let i=0;i<n;i++){const a=i*2.4,r=(6+f*40)*k;lidahApi(Math.cos(a)*r,Math.sin(a)*r*.5+10,(64-i*3)*k*(1-f*.8),i*.37)}for(let i=0;i<8;i++)oval(g,i%2?'#ffd86a':'#5a4030',Math.cos(i*.9)*f*62*k,-Math.sin(f*Math.PI)*(24+i*5)*k+Math.sin(i*.9)*f*20,3*(1-f)+.6,3*(1-f)+.6)}
 else if(e.j==='pental'){for(let i=0;i<3;i++){g.strokeStyle=['#e8f8ff','#8fd0ff','#4a90d0'][i];g.lineWidth=5-i;g.beginPath();g.ellipse(0,8,(20+f*80)*(1-i*.2),(9+f*36)*(1-i*.2),0,0,TAU);g.stroke()}for(let i=0;i<8;i++)oval(g,'#a08a60',Math.cos(i*.8)*f*60,8-Math.sin(f*Math.PI)*(30+i*6)+Math.sin(i*.8)*f*20,4,4)}
 else if(e.j==='darah'){g.lineCap='round';for(let i=0;i<4;i++){g.strokeStyle=i%2?'#fff':'#ff5a4a';g.lineWidth=6*(1-f);g.beginPath();g.moveTo(-34+i*16,-36+f*10);g.quadraticCurveTo(-4+i*14,-4,-24+i*16+f*20,30);g.stroke()}}
 else if(e.j==='kacau'){for(let i=0;i<8;i++){const a=i/8*TAU+f*5,r=36+f*14;g.fillStyle='#e6c0ff';g.font='18px system-ui';g.fillText('✦',Math.cos(a)*r,Math.sin(a)*r*.45-14)}}
 if(e.h==='selo'){g.globalAlpha=Math.random()>.25?1:.3;g.strokeStyle='#dff4ff';g.shadowColor='#7fc8ff';g.shadowBlur=16;g.lineWidth=4;g.beginPath();let x=(Math.random()-.5)*40;g.moveTo(x,-vh*.45);for(let y=-vh*.45;y<0;y+=26){x=x*.75+(Math.random()-.5)*34;g.lineTo(x,y)}g.lineTo(0,6);g.stroke()}
 g.restore();return true}
