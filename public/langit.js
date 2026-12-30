/* ---------- langit: awan bertekstur dan burung yang melintas di atas peta ---------- */
let langitMati=false;try{langitMati=localStorage.getItem('babad-langit')==='0'}catch(e){}
const AWAN=[],AW=480,AH=300;
/* tiap awan disusun dari puluhan gumpalan bulat; ketinggiannya dipakai untuk menghitung sisi terang dan teduh */
function buatAwan(n){const r=acakTetap(311+n*97),B=[],lebar=136+n%3*12,inti=4+n%2;
 for(let i=0;i<inti;i++){const f=(i+.5)/inti;B.push([AW/2+(f-.5)*lebar*1.75,AH*.54+(r()-.5)*24,46+Math.sin(f*Math.PI)*34+r()*12])}
 for(const [a,b,R] of B.slice(0,inti))for(let k=0;k<13;k++){const q=r()*TAU,d=R*(.62+r()*.42),p=R*(.26+r()*.3);B.push([a+Math.cos(q)*d*1.25,b+Math.sin(q)*d*.8,p]);for(let m=0;m<3;m++){const w=q+(r()-.5)*1.7;B.push([a+Math.cos(q)*d*1.25+Math.cos(w)*p*.85,b+Math.sin(q)*d*.8+Math.sin(w)*p*.72,p*(.34+r()*.28)])}}
 const H=new Float32Array(AW*AH);for(const [a,b,R] of B){const x0=Math.max(0,a-R|0),x1=Math.min(AW-1,a+R+1|0),y0=Math.max(0,b-R|0),y1=Math.min(AH-1,b+R+1|0);for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const d=1-((x-a)**2+((y-b)*1.12)**2)/R/R;if(d<=0)continue;const z=Math.sqrt(d)*R+R*.22,o=y*AW+x,h=H[o];/* gabung halus supaya antar gumpalan tidak bergaris */const m=Math.max(h,z),k=jepit(1-Math.abs(h-z)/9,0,1);H[o]=h?m+k*k*2.2:z}}
 const kabur=(A,R)=>{for(const [dx,dy] of [[1,0],[0,AW]]){const st=dx||dy,T=new Float32Array(A.length);for(let o=st*R;o<A.length-st*R;o++){let q=0;for(let k=-R;k<=R;k++)q+=A[o+k*st];T[o]=q/(R*2+1)}A.set(T)}return A};
 const S1=kabur(Float32Array.from(H),2),S2=kabur(kabur(Float32Array.from(H),14),14),ox=n*41,c=kanvas(AW,AH),x=c.getContext('2d'),M=x.createImageData(AW,AH),b=kanvas(AW,AH),bx=b.getContext('2d'),N=bx.createImageData(AW,AH);
 for(let y=3;y<AH-3;y++)for(let i=3;i<AW-3;i++){const o=y*AW+i,h=S1[o];if(h<.4)continue;const w=awan(i/26+ox,y/22),w2=bising(i/6+ox,y/5),nx=(S1[o-2]-S1[o+2])*.25+(bising(i/9+ox,y/8)-bising((i+3)/9+ox,y/8))*1.1,ny=(S1[o-2*AW]-S1[o+2*AW])*.25+(bising(i/9+ox,y/8)-bising(i/9+ox,(y+3)/8))*1.1,L=Math.hypot(nx,ny,1),
  /* cahaya dari kiri atas, lekukan lebih teduh, puncak lebih terang */terang=(-nx*.55-ny*.62+.62)/L,lekuk=(h-S2[o])/34;let l=jepit(.5+terang*.42+lekuk*.42-(y/AH-.5)*.34+(w-.5)*.12,0,1);l=l*l*(3-2*l);const tepi=jepit((h-3-(w*.7+w2*.3)*13)/15,0,1),a=tepi*tepi*(3-2*tepi)*jepit((Math.min(i,AW-i,y,AH-y)-4)/30,0,1);
  M.data[o*4]=158+l*97;M.data[o*4+1]=174+l*78;M.data[o*4+2]=203+l*42;M.data[o*4+3]=a*(.8+.2*jepit(h/40,0,1))*250;N.data[o*4+3]=a*255;N.data[o*4]=8;N.data[o*4+1]=20;N.data[o*4+2]=34}
 x.putImageData(M,0,0);bx.putImageData(N,0,0);/* bayangan cukup kecil dan lembut */const s=kanvas(AW/4,AH/4),sx=s.getContext('2d');sx.imageSmoothingQuality='high';sx.drawImage(b,0,0,AW/4,AH/4);AWAN[n]={c,s}}
/* dicicil supaya tidak membuat layar tersendat */
function siapkanLangit(n=0){if(n<5){buatAwan(n);setTimeout(()=>siapkanLangit(n+1),90)}else buatBurung()}

/* ----- burung, dilihat dari atas dan menghadap ke kanan ----- */
const BURUNG={},FK=12;
const JENIS_BURUNG={
 /* s=lebar rentang sayap, b=panjang badan */
 kuntul:{s:25,b:15,sayap:['#ffffff','#dfe5ea','#b9c3cc'],badan:['#ffffff','#d5dce2'],ujung:'#eef2f5',paruh:'#e8b23a',leher:1,kaki:'#2e2a28'},
 camar:{s:23,b:11,sayap:['#b9c4ce','#98a5b2','#7d8b99'],badan:['#ffffff','#dfe6ec'],ujung:'#23262b',paruh:'#e8932a',ekor:'#ffffff'},
 elang:{s:33,b:15,sayap:['#7a5230','#5b3a20','#3d2614'],badan:['#8a5e38','#5e3d22'],ujung:'#2a1a0e',paruh:'#f0c04a',ekor:'#8a6440',belang:'#d9bd92',jambul:1,jari:1},
 merpati:{s:15,b:9,sayap:['#c9d2dc','#a3b0be','#78879a'],badan:['#8f9db0','#6b7a8e'],ujung:'#3f4a58',paruh:'#d98a6a',ekor:'#7d8b9c',belang:'#4a5564'},
 pipit:{s:10,b:7,sayap:['#a8713e','#855428','#5f3a1a'],badan:['#c08a52','#8a5a2e'],ujung:'#4a2c14',paruh:'#4a4540',ekor:'#6e4722'}};
function gambarBurung(x,J,f){const kepak=Math.sin(f/FK*TAU),L=J.s*(.62+.38*Math.abs(Math.cos(f/FK*TAU*.5+.4)))*(J.jari?1.02:1),mundur=kepak*J.s*.16,{b}=J;x.lineCap=x.lineJoin='round';
 /* ekor berbentuk kipas */if(J.ekor){x.fillStyle=J.ekor;x.beginPath();x.moveTo(-b*.42,-1.6);x.lineTo(-b*1.12,-b*.27);x.quadraticCurveTo(-b*1.24,0,-b*1.12,b*.27);x.lineTo(-b*.42,1.6);x.closePath();x.fill();x.strokeStyle='#0003';x.lineWidth=.5;for(const k of [-.5,0,.5]){x.beginPath();x.moveTo(-b*.5,k*2);x.lineTo(-b*1.14,k*b*.4);x.stroke()}if(J.belang){x.strokeStyle=J.belang;x.lineWidth=.9;for(const k of [.72,.92]){x.beginPath();x.moveTo(-b*k,-b*.2*k);x.lineTo(-b*k,b*.2*k);x.stroke()}}}
 if(J.kaki){x.strokeStyle=J.kaki;x.lineWidth=1;for(const k of [-1,1]){x.beginPath();x.moveTo(-b*.45,k*.9);x.lineTo(-b*1.28,k*1.3);x.lineTo(-b*1.42,k*2);x.stroke()}}
 for(const s of [-1,1]){/* sayap: tulang depan, bulu tengah, dan bulu ujung satu per satu */const P=(u,v)=>[b*.24-mundur*u*u-v,s*(1.4+L*u)];const tp=x.createLinearGradient(0,0,0,s*L);tp.addColorStop(0,J.sayap[0]);tp.addColorStop(.6,J.sayap[1]);tp.addColorStop(1,J.ujung);x.fillStyle=tp;x.beginPath();x.moveTo(...P(0,-b*.12));x.quadraticCurveTo(...P(.42,-b*.4),...P(.98,b*.06));const n=J.jari?6:5;for(let i=0;i<=n;i++){const u=1-i*.07,d=b*(.3+i*.062);x.lineTo(...P(u,d));if(i<n)x.lineTo(...P(u-.034,d*(J.jari?.62:.86)))}x.quadraticCurveTo(...P(.34,b*.74),...P(0,b*.56));x.closePath();x.fill();
  x.strokeStyle='#0000002e';x.lineWidth=.45;for(let i=1;i<9;i++){const u=i/9.4;x.beginPath();x.moveTo(...P(u,b*.12));x.lineTo(...P(Math.max(0,u-.04),b*(.62-u*.2)));x.stroke()}
  x.strokeStyle=J.sayap[2];x.globalAlpha=.55;x.lineWidth=.9;x.beginPath();x.moveTo(...P(.03,b*.3));x.quadraticCurveTo(...P(.4,b*.22),...P(.78,b*.26));x.stroke();x.globalAlpha=1;if(J.belang){x.strokeStyle=J.belang;x.globalAlpha=.5;x.lineWidth=.8;x.beginPath();x.moveTo(...P(.16,b*.46));x.quadraticCurveTo(...P(.45,b*.42),...P(.72,b*.34));x.stroke();x.globalAlpha=1}
  x.strokeStyle='#ffffff66';x.lineWidth=.7;x.beginPath();x.moveTo(...P(.02,-b*.1));x.quadraticCurveTo(...P(.42,-b*.34),...P(.9,-b*.02));x.stroke()}
 /* badan, leher, kepala */const q=x.createLinearGradient(0,-b*.22,0,b*.24);q.addColorStop(0,J.badan[0]);q.addColorStop(1,J.badan[1]);x.fillStyle=q;x.beginPath();x.ellipse(0,0,b*.56,b*.19,0,0,TAU);x.fill();const kx=J.leher?b*.86:b*.58;if(J.leher){x.strokeStyle=J.badan[0];x.lineWidth=b*.13;x.beginPath();x.moveTo(b*.4,0);x.quadraticCurveTo(b*.66,1.2,kx,0);x.stroke();x.strokeStyle='#8d99a566';x.lineWidth=.5;x.beginPath();x.moveTo(b*.4,1);x.quadraticCurveTo(b*.66,2,kx,.9);x.stroke()}
 x.fillStyle=q;x.beginPath();x.ellipse(kx,0,b*.17,b*.14,0,0,TAU);x.fill();x.fillStyle=J.paruh;x.beginPath();x.moveTo(kx+b*.12,-b*.06);x.lineTo(kx+b*(J.leher?.5:.34),0);x.lineTo(kx+b*.12,b*.06);x.fill();if(J.jambul){x.strokeStyle='#1e120a';x.lineWidth=1.1;x.beginPath();x.moveTo(kx,0);x.lineTo(kx-b*.36,-1.1);x.moveTo(kx,0);x.lineTo(kx-b*.34,1.1);x.stroke()}x.fillStyle='#1a120c';for(const s of [-1,1])x.fillRect(kx+b*.05,s*b*.08-.4,.9,.9)}
function buatBurung(){const Z=3;for(const k in JENIS_BURUNG){const J=JENIS_BURUNG[k],u=Math.ceil(J.s*2.3+6),c=kanvas(u*Z*FK,u*Z),x=c.getContext('2d'),b=kanvas(u*FK,u),y=b.getContext('2d');for(let f=0;f<FK;f++){x.save();x.beginPath();x.rect(f*u*Z,0,u*Z,u*Z);x.clip();x.translate((f+.5)*u*Z,u*Z/2);x.scale(Z,Z);gambarBurung(x,J,f);x.restore()}y.drawImage(c,0,0,u*FK,u);y.globalCompositeOperation='source-in';y.fillStyle='#0a1a14';y.fillRect(0,0,u*FK,u);BURUNG[k]={c,b,u,Z}}}
/* tinggi = jarak bayangannya di tanah */
function terbangkan(k,x,y,a,f,s,tinggi,al=1){const B=BURUNG[k];if(!B)return;const i=((Math.floor(f)%FK)+FK)%FK,u=B.u*s;g.save();g.globalAlpha=.2*al;g.translate(x+tinggi*.55,y+tinggi);g.scale(1,.8);g.rotate(a);g.drawImage(B.b,i*B.u,0,B.u,B.u,-u*.42,-u*.42,u*.84,u*.84);g.restore();g.save();g.globalAlpha=al;g.translate(x,y);g.scale(1,.88);g.rotate(a);g.drawImage(B.c,i*B.u*B.Z,0,B.u*B.Z,B.u*B.Z,-u/2,-u/2,u,u);g.restore()}
/* kepakan diselingi melayang, tiap burung sedikit berbeda */
const irama=(i,v,lama=5)=>{const t=(jam+i*1.73)%lama;return t<lama*.62?(jam+i*.41)*v:3};
/* kawanan membentuk huruf V */
function kawananV(k,x,y,a,n,s,tinggi,benih=0){for(let i=0;i<n;i++){const b=Math.ceil(i/2),sd=i%2?1:-1,d=b*27*s+Math.sin(jam*.7+i*2+benih)*3,l=b*21*s*sd+Math.sin(jam*.9+i*1.7+benih)*4,X=x-Math.cos(a)*d-Math.sin(a)*l,Y=y-Math.sin(a)*d+Math.cos(a)*l;terbangkan(k,X,Y,a+Math.sin(jam*.8+i+benih)*.05,irama(i*.35+benih,15,6),s,tinggi)}}
/* kawanan kecil yang berputar dan bergerombol */
function gerombol(k,x,y,r,n,s,tinggi,benih=0){for(let i=0;i<n;i++){const w=.75+(i*37%10)*.018,q=jam*w+i*.5+benih,R=r*(.72+.28*Math.sin(jam*.5+i*1.9)),p=t=>[x+Math.cos(t)*R+Math.sin(t*2.3+i)*r*.2,y+Math.sin(t)*R*.56+Math.cos(t*1.9+i)*r*.14],[X,Y]=p(q),[U,V]=p(q+.05);terbangkan(k,X,Y,Math.atan2(V-Y,U-X),irama(i*.2+benih,26,3.4),s,tinggi)}}
const ulang=(v,n)=>((v%n)+n)%n;
/* isi petak langit yang berulang; bergeser sedikit lebih cepat dari tanah supaya terasa tinggi */
function petak(x0,y0,x1,y1,TW,TH,par,bx,by,m,fn){const k=kam.dunia,ax=bx-k.x*par,ay=by-k.y*par,sx=ulang(ax-(x0-m-k.x),TW)+x0-m,sy=ulang(ay-(y0-m-k.y),TH)+y0-m;for(let X=sx;X<x1+m;X+=TW)for(let Y=sy;Y<y1+m;Y+=TH)fn(X,Y)}
const LANGIT=[[0,300,380,1.5,.1],[1,1500,150,1.15,1.7],[2,2500,900,1.75,3.1],[3,900,1350,1.3,4.6],[4,3350,1700,1.6,5.4],[1,2050,2150,1.45,2.2],[0,3700,520,1.1,.9],[2,250,2050,1.2,3.9]];
function langitDunia(x0,y0,x1,y1,z){if(langitMati)return;const TW=4300,TH=2700,cx=(x0+x1)/2,cy=(y0+y1)/2,rx=(x1-x0)/2,ry=(y1-y0)/2,m=560;
 /* awan menipis di tengah layar dan saat diperbesar supaya peta tetap terbaca */
 const tebal=(X,Y)=>jepit(1.12-z*.62,.3,.9)*jepit(Math.max(Math.abs(X-cx)/rx,Math.abs(Y-cy)/ry)*1.3-.2,.14,1),lis=(fn)=>{for(const [n,a,b,s,h] of LANGIT)petak(x0,y0,x1,y1,TW,TH,.14,a+jam*(9+h),b+Math.sin(jam*.03+h)*40,m,(X,Y)=>AWAN[n]&&fn(AWAN[n],X,Y,s*(1+.03*Math.sin(jam*.12+h)),h))};
 g.imageSmoothingQuality='low';lis((A,X,Y,s)=>{g.globalAlpha=.26;g.drawImage(A.s,X-AW*s/2+150,Y-AH*s/2+215,AW*s,AH*s*.86)});g.globalAlpha=1;
 /* burung terbang di bawah awan */
 if(BURUNG.kuntul&&z>.3){const s=jepit(.62/z,.8,1.35);
  for(const [a,b,h,n,v] of [[400,500,.28,9,64],[2300,1900,2.86,7,58],[3300,900,-.42,5,70]]){const ar=h+Math.sin(jam*.11+a)*.16;petak(x0,y0,x1,y1,TW,TH,.06,a+Math.cos(h)*jam*v,b+Math.sin(h)*jam*v*.8,260,(X,Y)=>kawananV('kuntul',X,Y,ar,n,s,78,a))}
  for(const [a,b,R] of [[1200,1200,150],[3000,300,190]])petak(x0,y0,x1,y1,TW,TH,.06,a+Math.sin(jam*.05+a)*260,b+Math.cos(jam*.04+a)*160,340,(X,Y)=>{const q=jam*.34+a;terbangkan('elang',X+Math.cos(q)*R,Y+Math.sin(q)*R*.6,Math.atan2(Math.cos(q)*.6,-Math.sin(q)),irama(a,9,9)|0,s*1.18,120)});
  /* camar hanya di atas laut dan pantai */
  for(let i=0;i<5;i++)petak(x0,y0,x1,y1,1500,1100,.04,i*320+Math.sin(jam*.13+i)*130+jam*(i%2?16:-13),i*430%1100+Math.cos(jam*.17+i*2)*90,120,(X,Y)=>{if(didarat(X,Y,60))return;const q=jam*.5+i*1.4;for(let n=0;n<3;n++){const p=q+n*2.1,R=60+n*16;terbangkan('camar',X+Math.cos(p)*R,Y+Math.sin(p)*R*.6,Math.atan2(Math.cos(p)*.6,-Math.sin(p)),irama(i+n,13,5),s*.95,48)}});
  /* pipit mengitari sebagian sawah */
  if(z>.5)for(const o of S.titik)if(o.j==='beras'&&o.id%2===0&&o.x>x0-120&&o.x<x1+120&&o.y>y0-120&&o.y<y1+120)gerombol('pipit',o.x,o.y-30,66,6,.72,24,o.id)}
 lis((A,X,Y,s)=>{g.globalAlpha=tebal(X,Y);g.drawImage(A.c,X-AW*s/2,Y-AH*s/2,AW*s,AH*s)});g.globalAlpha=1}
/* di dalam kastil: bayangan awan lewat, merpati keraton, dan kawanan kuntul sesekali melintas */
function langitKastil(serang){if(langitMati)return;for(const [n,b,s,v] of [[0,-380,1.5,13],[2,120,1.75,10],[3,520,1.3,16]])if(AWAN[n]){const X=ulang(jam*v+n*900,3600)-1800;g.globalAlpha=.24;g.drawImage(AWAN[n].s,X-AW*s/2,b-AH*s/2,AW*s,AH*s);g.globalAlpha=1}
 if(!BURUNG.kuntul||serang)return;const [x,y]=kpos(1.5,1.5);gerombol('merpati',x,y-150,175,9,1.25,120);const f=(jam*.021)%1;if(f<.55)kawananV('kuntul',-1500+f/.55*3000,-520+f/.55*560+Math.sin(jam*.3)*30,.18,7,1.25,130);const q=jam*.3;terbangkan('elang',430+Math.cos(q)*240,-430+Math.sin(q)*120,Math.atan2(Math.cos(q)*.5,-Math.sin(q)),irama(2,9,9),1.35,170)}
