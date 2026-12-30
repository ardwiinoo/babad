/* ---------- data permainan: pasukan, hero, bangunan, riset, wilayah ---------- */
const TIPE={
 inf:{n:'Infanteri',i:'🛡️',kuat:'kav',b:'barak',c:'#c4553a',tk:['Prajurit Desa','Prajurit Tombak','Prajurit Pedang','Bhayangkara','Garda Keraton'],s:['tombak','tombak','pedang','pedang','pedang']},
 kav:{n:'Kavaleri',i:'🐎',kuat:'pan',b:'istal',c:'#c58a1c',tk:['Penunggang Desa','Turangga','Kavaleri Tombak','Turangga Seta','Pasukan Gajah'],s:['kuda','kuda','kuda','kuda','gajah']},
 pan:{n:'Pemanah',i:'🏹',kuat:'inf',b:'panahan',c:'#3f8f5a',tk:['Pemburu','Pemanah','Pemanah Jitu','Langkap Sakti','Pemanah Ardhadedali'],s:['panah','panah','panah','panah','panah']},
 kep:{n:'Pengepungan',i:'💣',kuat:'',b:'bengkel',c:'#7a5ab0',tk:['Pelontar Batu','Pelontar Besar','Cetbang','Meriam Lela','Ki Amuk'],s:['lontar','lontar','cetbang','cetbang','cetbang']}};
const JENIS=Object.keys(TIPE);
const TINGKAT=[1,1.28,1.6,2,2.5],DAYA_T=[2,4,8,14,22],BUKA_T=[1,3,6,9,12];

const RES={beras:{n:'Beras',i:'🍚'},kayu:{n:'Kayu',i:'🪵'},batu:{n:'Batu',i:'🪨'},emas:{n:'Emas',i:'🪙'}};
const MAKS=15;
const BANGUN={
 keraton:{n:'Keraton',d:'Pusat kerajaan. Bangunan lain tidak bisa melebihi level keraton. Menambah pasukan yang dibawa tiap hero.',c:[60,120,90,40],w:1.5,p:60},
 tembok:{n:'Tembok Benteng',d:'Menambah pertahanan saat kastilmu diserang.',c:[0,60,140,20],w:1.1,p:25},
 sawah:{n:'Sawah',d:'Menghasilkan beras.',c:[20,70,20,0],w:.8,p:12,h:'beras'},
 hutan:{n:'Penebangan',d:'Menghasilkan kayu.',c:[40,40,20,0],w:.8,p:12,h:'kayu'},
 galian:{n:'Galian Batu',d:'Menghasilkan batu.',c:[40,70,0,0],w:.8,p:12,h:'batu'},
 tambang:{n:'Tambang Emas',d:'Menghasilkan emas.',c:[50,60,60,0],w:.9,p:14,h:'emas'},
 barak:{n:'Barak Infanteri',d:'Melatih infanteri. Unggul lawan kavaleri.',c:[50,90,40,10],w:1,p:22,l:'inf'},
 istal:{n:'Istal Kuda',d:'Melatih kavaleri. Unggul lawan pemanah.',c:[60,80,40,20],w:1,p:22,l:'kav'},
 panahan:{n:'Lapangan Panah',d:'Melatih pemanah. Unggul lawan infanteri.',c:[40,100,40,10],w:1,p:22,l:'pan'},
 bengkel:{n:'Bengkel Cetbang',d:'Merakit senjata pengepungan. Menghantam dua barisan dan merusak tembok.',c:[20,100,70,30],w:1,p:22,l:'kep'},
 padepokan:{n:'Padepokan',d:'Tempat riset. Level padepokan membuka riset yang lebih tinggi.',c:[40,70,60,40],w:1.2,p:26},
 candi:{n:'Candi Pertapaan',d:'Tempat memanggil dan melatih hero. Level hero dibatasi level candi × 4.',c:[40,40,100,40],w:1.1,p:26},
 alun:{n:'Alun-alun',d:'Tempat pasukan berlatih dan berkumpul. Menambah pasukan yang dibawa tiap hero dan jumlah sekali latih.',c:[70,90,60,20],w:1.1,p:28},
 tabib:{n:'Balai Tabib',d:'Menampung dan menyembuhkan prajurit terluka. Yang tidak tertampung akan gugur.',c:[60,60,30,20],w:.9,p:18},
 lumbung:{n:'Lumbung',d:'Menambah batas simpanan dan melindungi sebagian dari jarahan.',c:[20,90,50,0],w:.8,p:14}};
const harga=(id,lv)=>{const o={},k=Math.pow(1.6,lv);Object.keys(RES).forEach((r,i)=>{const v=BANGUN[id].c[i];if(v)o[r]=Math.round(v*k/5)*5});return o};
const lamaBangun=(id,lv)=>Math.round(8*BANGUN[id].w*Math.pow(1.62,lv-1));

const RISET={
 kapasitas:{n:'Panji Besar',i:'🚩',d:'Pasukan yang dibawa tiap hero',v:6,m:10,u:'%'},
 barisan:{n:'Jalur Gerak',i:'🥁',d:'Batas kirim squad bersamaan',v:1,m:4,u:'× kirim',buka:[3,5,8,11]},
 inf:{n:'Ilmu Tombak',i:'🛡️',d:'Serangan infanteri',v:5,m:10,u:'%'},
 kav:{n:'Ilmu Turangga',i:'🐎',d:'Serangan kavaleri',v:5,m:10,u:'%'},
 pan:{n:'Ilmu Panah',i:'🏹',d:'Serangan pemanah',v:5,m:10,u:'%'},
 kep:{n:'Ilmu Mesiu',i:'💣',d:'Serangan pengepungan',v:5,m:10,u:'%'},
 zirah:{n:'Zirah Kere Waja',i:'🥋',d:'Ketahanan semua pasukan',v:5,m:10,u:'%'},
 panen:{n:'Subak & Pranata Mangsa',i:'🌾',d:'Hasil semua produksi',v:8,m:10,u:'%'},
 gali:{n:'Alat Gali',i:'⛏️',d:'Kecepatan menambang di luar kastil',v:12,m:10,u:'%'},
 langkah:{n:'Sepi Angin',i:'💨',d:'Kecepatan jalan pasukan',v:6,m:10,u:'%'},
 latih:{n:'Kanuragan',i:'🥁',d:'Kecepatan melatih dan menyembuhkan',v:8,m:10,u:'%'}};
const hargaRiset=(id,lv)=>{const k=Math.pow(1.65,lv)*(id==='barisan'?6:1);return{beras:Math.round(80*k/5)*5,kayu:Math.round(60*k/5)*5,emas:Math.round(50*k/5)*5}};
const lamaRiset=(id,lv)=>Math.round(14*Math.pow(1.66,lv)*(id==='barisan'?5:1));
const syaratRiset=(id,lv)=>RISET[id].buka?RISET[id].buka[lv]:lv+1;

/* status yang menyambung combo */
const STATUS={pental:{n:'Terpental',i:'🌀',c:'#8fd0ff'},darah:{n:'Berdarah',i:'🩸',c:'#ff6a6a'},bakar:{n:'Terbakar',i:'🔥',c:'#ffae4a'},kacau:{n:'Kacau',i:'💫',c:'#d9a0ff'}};
/* jurus: k=kekuatan, s=satu/semua, picu=status yang bikin jurus ini lebih sakit, efek=status yang ditinggalkan */
const HERO={
 gatot:{n:'Gatotkaca',g:'Otot Kawat Balung Wesi',t:'inf',a:1.12,h:1.2,j:{n:'Brajamusti',k:1.7,s:'satu',picu:'kacau',efek:'pental'},w:['#d9a441','supit','#2b3f8a'],l:['pandawa']},
 bima:{n:'Bima',g:'Werkudara',t:'inf',a:1.2,h:1.12,j:{n:'Kuku Pancanaka',k:1.8,s:'satu',picu:'pental',efek:'darah'},w:['#2a2320','supit','#7a1f1f'],l:['pandawa']},
 gajahmada:{n:'Gajah Mada',g:'Mahapatih Majapahit',t:'inf',a:1.08,h:1.15,j:{n:'Sumpah Palapa',k:.7,s:'semua',picu:'bakar',efek:'kacau',buff:.25},w:['#b9793f','iket','#7b2f1c'],l:['tanah']},
 arjuna:{n:'Arjuna',g:'Lelananging Jagad',t:'pan',a:1.24,h:1,j:{n:'Pasopati',k:1.9,s:'satu',picu:'pental',efek:'bakar'},w:['#e8c27a','supit','#1f5d4a'],l:['pandawa','panah']},
 srikandi:{n:'Srikandi',g:'Senapati Putri',t:'pan',a:1.15,h:1.05,j:{n:'Hujan Ardhadedali',k:.75,s:'semua',picu:'kacau',efek:'darah'},w:['#e9c795','putri','#8a2a5a'],l:['pandawa','panah']},
 karna:{n:'Karna',g:'Putra Surya',t:'pan',a:1.26,h:.98,j:{n:'Kunta Wijayandanu',k:2,s:'satu',picu:'bakar',efek:'pental'},w:['#e0a85a','makuta','#8f3a12'],l:['kurawa']},
 penangsang:{n:'Arya Penangsang',g:'Adipati Jipang',t:'kav',a:1.22,h:1.02,j:{n:'Terjang Gagak Rimang',k:1.8,s:'belakang',picu:'darah',efek:'kacau'},w:['#9c6238','iket','#23233a'],l:['tanah']},
 baladewa:{n:'Baladewa',g:'Raja Mandura',t:'kav',a:1.18,h:1.1,j:{n:'Nanggala',k:1.75,s:'satu',picu:'kacau',efek:'bakar'},w:['#c23a2e','makuta','#26407a'],l:['kurawa']},
 tingkir:{n:'Jaka Tingkir',g:'Penakluk Buaya',t:'kav',a:1.12,h:1.14,j:{n:'Bajul Putih',k:.75,s:'semua',picu:'bakar',efek:'pental'},w:['#c08a55','iket','#1d6a6a'],l:['tanah']},
 bondowoso:{n:'Bandung Bondowoso',g:'Pembangun Seribu Candi',t:'kep',a:1.16,h:1.05,j:{n:'Seribu Candi',k:.8,s:'semua',picu:'darah',efek:'pental'},w:['#a8703e','makuta','#4a3a5a'],l:['tanah']},
 kumbakarna:{n:'Kumbakarna',g:'Ksatria Pangleburgangsa',t:'kep',a:1.05,h:1.3,j:{n:'Amuk Raksasa',k:1.6,s:'satu',picu:'pental',efek:'kacau',tahan:.25},w:['#8f2f22','raksasa','#3a2a1a'],l:['kurawa']},
 selo:{n:'Ki Ageng Selo',g:'Penangkap Petir',t:'kep',a:1.22,h:1,j:{n:'Tangkap Petir',k:.85,s:'semua',picu:'kacau',efek:'bakar'},w:['#b98a5e','sepuh','#2a3a6a'],l:['tanah']}};
const IKATAN={pandawa:{n:'Darah Pandawa',d:'+10% serangan',a:.1,h:0},panah:{n:'Guru & Murid',d:'+8% serangan',a:.08,h:0},kurawa:{n:'Kubu Seberang',d:'+12% ketahanan',a:0,h:.12},tanah:{n:'Tanah Jawa',d:'+5% serangan, +7% ketahanan',a:.05,h:.07}};

/* ---------- peta pulau Jawa ---------- */
const SKALA=3.6,DW=18720,DH=7056;/* pulau 3,6 kali lebih besar dari versi pertama */
const lonlat=(o,l)=>[(o-104.98)*536*SKALA,(-l-5.72)*620*SKALA];
const GARIS=[[105.22,-6.78],[105.5,-6.5],[105.82,-6.38],[105.86,-6.05],[106.05,-5.88],[106.4,-5.98],[106.75,-6.08],[107,-5.93],[107.35,-5.98],[107.65,-6.2],[108,-6.28],[108.3,-6.26],[108.55,-6.6],[108.72,-6.8],[109.1,-6.86],[109.6,-6.88],[110,-6.91],[110.4,-6.95],[110.65,-6.66],[110.9,-6.42],[111.08,-6.6],[111.28,-6.7],[111.6,-6.62],[112,-6.8],[112.5,-6.88],[112.75,-7.2],[112.86,-7.55],[113.2,-7.72],[113.7,-7.7],[114,-7.6],[114.35,-7.75],[114.45,-7.95],[114.38,-8.35],[114.58,-8.75],[114.3,-8.65],[113.9,-8.6],[113.4,-8.42],[112.9,-8.38],[112.4,-8.36],[111.9,-8.3],[111.4,-8.35],[111,-8.22],[110.6,-8.12],[110.2,-7.97],[109.8,-7.82],[109.4,-7.74],[109,-7.72],[108.6,-7.77],[108.3,-7.82],[107.8,-7.67],[107.4,-7.52],[106.9,-7.42],[106.5,-7.38],[106.4,-7.02],[106,-6.86],[105.6,-6.86]].map(p=>lonlat(...p));
/* garis pantai dibuat bergerigi dengan membagi tiap ruas; selalu sama tiap kali */
const PANTAI=(()=>{let s=77;const r=()=>(s=(s*16807)%2147483647)/2147483647-.5;let p=GARIS;for(let k=0;k<3;k++){const q=[];p.forEach((a,i)=>{const b=p[(i+1)%p.length],d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=r()*d*.22;q.push(a,[(a[0]+b[0])/2-(b[1]-a[1])/d*n,(a[1]+b[1])/2+(b[0]-a[0])/d*n])});p=q}return p})();
function didarat(x,y,tepi=0){let c=false;for(let i=0,j=PANTAI.length-1;i<PANTAI.length;j=i++){const [a,b]=PANTAI[i],[p,q]=PANTAI[j];if(b>y!==q>y&&x<(p-a)*(y-b)/(q-b)+a)c=!c}
 if(!c||!tepi)return c;return GARIS_DEKAT(x,y)>tepi}
const GARIS_DEKAT=(x,y)=>{let m=1e9;for(const [a,b] of PANTAI){const d=Math.hypot(a-x,b-y);if(d<m)m=d}return m};
const GUNUNG=[['Salak',106.72,-6.74,3,.6],['Gede',107.06,-6.85,1,.72],['Papandayan',107.72,-7.22,2,.7],['Ciremai',108.42,-6.98,1,.8],['Slamet',108.93,-7.2,1,.95],['Merapi',110.86,-7.42,0,.95],['Muria',110.88,-6.68,2,.6],['Lawu',111.2,-7.62,1,.85],['Wilis',111.72,-7.86,3,.65],['Kelud',112.3,-8.1,2,.65],['Semeru',113.05,-8.08,1,1],['Argopuro',113.6,-7.98,3,.7],['Raung',114.02,-8.12,0,.85]].map(([n,o,l,g,k])=>{const [x,y]=lonlat(o,l);return{n,x,y,g,k:k*1.5}});
/* kaki gunung berbentuk elips; p menambah jarak untuk benda yang lebar seperti kastil */
const RG=330,diGunung=(x,y,p=0)=>GUNUNG.some(g=>{const X=Math.abs(g.x-x),Y=g.y-y;if(Math.hypot(X,Y/.56)<RG*g.k+p)return true;/* daerah di belakang yang tertutup puncaknya */const t=Y/((g.g===2?270:375)*g.k+p*.45);return p>=0&&t>0&&t<1&&X<RG*g.k*Math.pow(1-t,1.25)+p*.62});
const WIL=[
 {n:'Banten',p:[106.02,-6.36],c:'#c4432f',raja:'Sultan Banten',ad:['Tirtayasa','Lebak','Pandeglang','Serang','Anyer','Caringin'],b:'emas'},
 {n:'Pajajaran',p:[107.3,-6.55],c:'#2f7a4a',raja:'Prabu Pajajaran',ad:['Pakuan','Sumedang Larang','Cianjur','Karawang','Purwakarta','Tanjungsari'],b:'beras'},
 {n:'Mataram',p:[110.5,-7.82],c:'#c58a1c',raja:'Panembahan Mataram',ad:['Kotagede','Bagelen','Pajang','Kedu','Wonogiri','Mangir'],b:'beras'},
 {n:'Kediri',p:[111.75,-7.55],c:'#7a4a9a',raja:'Sri Aji Kediri',ad:['Ponorogo','Madiun','Tulungagung','Nganjuk','Pacitan','Trenggalek'],b:'kayu'},
 {n:'Majapahit',p:[112.42,-7.22],c:'#b8332f',raja:'Bhre Majapahit',ad:['Tuban','Lamongan','Surabaya','Gresik','Jombang','Trowulan'],b:'emas'},
 {n:'Blambangan',p:[114.05,-8.42],c:'#2f66a8',raja:'Adipati Blambangan',ad:['Jember','Panarukan','Macan Putih','Banyuwangi','Bondowoso','Puger'],b:'kayu'},
 {n:'Demak',p:[110.75,-7.02],c:'#0f8a8a',raja:'Sunan Demak',ad:['Jepara','Pati','Semarang','Kudus','Rembang','Grobogan'],b:'kayu'},
 {n:'Galuh',p:[108.5,-7.42],c:'#c8641e',raja:'Maharesi Galuh',ad:['Kawali','Cirebon','Tegal','Ciamis','Banyumas','Brebes'],b:'batu'},
 {n:'Singhasari',p:[112.72,-7.86],c:'#c94f8c',raja:'Sang Amurwa',ad:['Tumapel','Pasuruan','Lumajang','Probolinggo','Blitar','Kepanjen'],b:'batu'}].map(w=>{const [x,y]=lonlat(...w.p);return{...w,x,y}});
/* Bastion utama di tengah Jawa, di pulau kecil yang dikelilingi danau, dijaga empat bastion kecil */
const BAS=(()=>{const [x,y]=lonlat(109.88,-7.4);return[
 {id:'bas0',i:0,utama:1,n:'Bastion Tanah Jawa',e:'👑',b:'Produksi +25% dan serangan +10%',x,y},
 {id:'bas1',i:1,n:'Bastion Pandai Besi',e:'⚒️',b:'Serangan +8%',x:x-1180,y:y-560,c:'#c8641e'},
 {id:'bas2',i:2,n:'Bastion Lumbung',e:'🌾',b:'Beras & kayu +15%',x:x+1180,y:y-560,c:'#5a9a3a'},
 {id:'bas3',i:3,n:'Bastion Tambang',e:'🪙',b:'Emas & batu +15%',x:x-1090,y:y+455,c:'#c9a227'},
 {id:'bas4',i:4,n:'Bastion Perisai',e:'🛡️',b:'Ketahanan +8%',x:x+1180,y:y+590,c:'#3f7fb0'}]})(),BASTION=BAS[0],DANAU=[455,262],KB=1.75,KBK=1.55;/* pembesaran bastion utama dan bastion kecil */
/* gelar: tiap bastion memberi satu gelar beserta buff-nya, dan memegang beberapa sekaligus menambah gelar kehormatan */
const GELAR=[{n:'Raja Tanah Jawa',e:'👑',f:{panen:25,serang:10}},{n:'Empu Pandai Besi',e:'⚒️',f:{serang:8}},{n:'Demang Lumbung',e:'🌾',f:{beras:15,kayu:15}},{n:'Juragan Tambang',e:'🪙',f:{emas:15,batu:15}},{n:'Senapati Benteng',e:'🛡️',f:{tahan:8}}];
const HORMAT=[{min:2,n:'Adipati Agung',e:'🎖️',f:{latih:12}},{min:3,n:'Tumenggung Agung',e:'🏵️',f:{langkah:12}},{min:4,n:'Panglima Empat Penjuru',e:'🔱',f:{serang:6,tahan:6}}];
/* jabatan yang bisa dibagikan Raja Tanah Jawa. Yang terakhir hukuman untuk musuh */
const JABATAN=[{id:'patih',n:'Mahapatih',e:'📯',f:{serang:6},d:'Sekutu yang mengatur siasat perang'},{id:'senapati',n:'Senapati Agung',e:'🗡️',f:{tahan:6},d:'Sekutu yang memimpin pertahanan'},{id:'bendahara',n:'Bendahara Keraton',e:'📜',f:{panen:8},d:'Sekutu yang mengurus upeti'},{id:'berontak',n:'Pemberontak',e:'⛓️',musuh:1,d:'Musuh yang dicap pemberontak: serangan dan ketahanannya turun 15%'}];
/* titah Raja Tanah Jawa untuk seluruh pulau */
const UPETI=[{id:0,n:'Upeti ringan',e:'🪙',k:.12,d:'Semua kerajaan setor sedikit. Tidak ada yang tersinggung.'},{id:1,n:'Upeti berat',e:'💰',k:.3,d:'Setoran dua setengah kali lipat, tapi kerajaan lain dendam dan lebih sering menyerbumu.'}];
const BERKAH=[{id:'panen',n:'Panen raya',e:'🌾',f:{panen:30},d:'Produksi +30% untukmu, dan harta semua kerajaan pulih, jadi rampasan ikut besar.'},{id:'genderang',n:'Genderang perang',e:'🥁',f:{serang:12},d:'Serangan +12% untuk semua kerajaan, termasuk kamu.'},{id:'damai',n:'Damai agung',e:'🕊️',f:{latih:25},d:'Tidak ada yang menyerbu kastil siapa pun, dendam mereda, dan latihanmu 25% lebih cepat. Batal kalau kamu menyerang kastil.'}];
const NAMA_BUFF={panen:'semua produksi',serang:'serangan',tahan:'ketahanan',latih:'kecepatan latih',langkah:'kecepatan jalan',beras:'beras',kayu:'kayu',batu:'batu',emas:'emas'};
const tulisBuff=f=>Object.entries(f).map(([k,v])=>NAMA_BUFF[k]+' +'+v+'%').join(', ');
/* daerah bastion tidak boleh ditempati kastil atau tambang */
const zonaInti=(x,y,p=0)=>((x-BASTION.x)/(DANAU[0]*KB+50+p))**2+((y-BASTION.y-20)/(DANAU[1]*KB+50+p))**2<1||BAS.some(b=>!b.utama&&Math.hypot(b.x-x,(b.y-y)*1.25)<265+p);
/* jalan batu dari ujung jembatan danau ke tiap bastion kecil */
const JALAN_BAS=BAS.slice(1).map(b=>{const s=Math.sign(b.x-BASTION.x),t=Math.sign(b.y-BASTION.y),A=[BASTION.x+s*612,BASTION.y+21+t*346],C=[A[0]+s*210,A[1]+t*118],E=[b.x,b.y+26],P=[(C[0]+E[0])/2+s*30,E[1]-t*70],o=[];for(let i=0;i<=22;i++){const f=i/22,u=1-f;o.push([0,1].map(k=>u*u*u*A[k]+3*u*u*f*C[k]+3*u*f*f*P[k]+f*f*f*E[k]))}return o});
const dekatJalan=(x,y,r)=>Math.abs(x-BASTION.x)<1500&&Math.abs(y-BASTION.y)<1000&&JALAN_BAS.some(j=>j.some(p=>Math.hypot(p[0]-x,(p[1]-y)*1.5)<r));
const zonaBas=(x,y,p=0)=>zonaInti(x,y,p)||dekatJalan(x,y,165+p);
const TITIK={beras:{n:'Lahan Padi',i:'🌾'},kayu:{n:'Hutan Jati',i:'🌳'},batu:{n:'Bukit Batu',i:'🪨'},emas:{n:'Urat Emas',i:'🪙'},bandit:{n:'Sarang Begal',i:'🗡️'}};

const MISI=[
 {t:'Naikkan Sawah ke level 2',f:S=>S.b.sawah>=2,ke:['b','sawah'],h:{permata:10}},
 {t:'Latih 40 infanteri di Barak',f:S=>(S.dilatih?.inf||0)>=40,ke:['b','barak'],h:{beras:300,kayu:300}},
 {t:'Kalahkan Sarang Begal level 1',f:S=>S.maksBegal>=2,ke:['cari','bandit'],h:{wahyu:5,permata:10}},
 {t:'Panggil hero di Candi Pertapaan',f:S=>Object.keys(S.hero).length>4||S.panggil>0,ke:['panel','hero'],h:{permata:20}},
 {t:'Kirim squad menambang di luar kastil',f:S=>S.nambang>0,ke:['cari','kayu'],h:{batu:400,emas:200}},
 {t:'Naikkan Keraton ke level 3',f:S=>S.b.keraton>=3,ke:['b','keraton'],h:{wahyu:5,permata:20}},
 {t:'Naikkan Alun-alun ke level 3',f:S=>S.b.alun>=3,ke:['b','alun'],h:{wahyu:3,permata:10}},
 {t:'Riset Panji Besar level 1',f:S=>(S.riset.kapasitas||0)>=1,ke:['panel','riset'],h:{beras:600,emas:400}},
 {t:'Latih pasukan T2',f:S=>(S.tierMaks||0)>=1,ke:['b','barak'],h:{wahyu:5}},
 {t:'Kalahkan Sarang Begal level 4',f:S=>S.maksBegal>=5,ke:['cari','bandit'],h:{wahyu:10,permata:30}},
 {t:'Kirim squad ke perang Bastion',f:S=>S.ikutBas>0,ke:['panel','bastion'],h:{wahyu:5,permata:30}},
 {t:'Riset Jalur Gerak (2× kirim)',f:S=>(S.riset.barisan||0)>=1,ke:['panel','riset'],h:{permata:50}},
 {t:'Menangkan serangan ke kastil adipati',f:S=>S.menangKota>0,ke:['peta'],h:{wahyu:10,permata:50}},
 {t:'Naikkan Keraton ke level 6',f:S=>S.b.keraton>=6,ke:['b','keraton'],h:{wahyu:15,permata:50}},
 {t:'Latih pasukan T3',f:S=>(S.tierMaks||0)>=2,ke:['b','barak'],h:{wahyu:10,emas:3000}},
 {t:'Taklukkan 1 wilayah lain',f:S=>S.wil.filter(w=>w===-1).length>=2,ke:['peta'],h:{wahyu:20,permata:100}},
 {t:'Satukan seluruh Jawa',f:S=>S.wil.every(w=>w===-1),ke:['peta'],h:{wahyu:50,permata:500}}];
const hitung=a=>a.reduce((n,v)=>n+v,0);
