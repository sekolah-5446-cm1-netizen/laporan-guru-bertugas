// Kandungan laporan: satu model untuk pratonton, PDF, Word dan teks, supaya isinya sentiasa sama.
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const HARI=['Ahad','Isnin','Selasa','Rabu','Khamis','Jumaat','Sabtu'],DOT='.'.repeat(20),NAMA='(Nama:                                        )';
const satu=v=>{const n=String(v??'').match(/\d+/g);return n?.length===1?+n[0]:null};
const baris=t=>String(t??'').split('\n').map(x=>x.trim()).filter(Boolean);
const keTarikh=s=>{const p=String(s||'').split('-').map(Number);return p.length===3&&p[0]?new Date(p[0],p[1]-1,p[2]):null};
const iso=t=>`${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,0)}-${String(t.getDate()).padStart(2,0)}`;
const dmy=s=>{const t=keTarikh(s);return t?`${String(t.getDate()).padStart(2,0)}/${String(t.getMonth()+1).padStart(2,0)}/${t.getFullYear()}`:DOT};
const kepalaSurat=(tahun,t)=>['SEKOLAH KEBANGSAAN LB JOHNSON','71760 BANDAR ENSTEK','NEGERI SEMBILAN DARUL KHUSUS','TAHUN '+(String(tahun||'').trim()||(t?t.getFullYear():DOT))];
const bait=u=>Uint8Array.from(atob(u.split(',')[1]),c=>c.charCodeAt(0));
const sigSah=u=>typeof u==='string'&&/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(u)?u:'';

// d ialah laporan; s ialah pengesahan pentadbir yang masih sah untuk laporan itu
function model(d,s){
  const t=keTarikh(d.tarikh),h=t?HARI[t.getDay()]:DOT,th=d.semua?[]:(d.th||[]).filter(g=>g.n.trim()||g.s.trim()),guru=baris(d.guru),a=[],kira=[];
  const ada=k=>String(d[k]??'').trim(),v=k=>ada(k)||DOT;
  if(!t)a.push('Tarikh belum diisi.');else if(t.getDay()%6===0)kira.push(`Tarikh ini jatuh pada hari ${h}.`);
  for(const[k,l]of[['minggu','Minggu'],['guru','Nama guru bertugas'],['hadir','Kehadiran guru'],['jumlah','Jumlah sepatutnya'],['ucapan','Ucapan'],['pelawat','Pelawat'],['lain','Hal-hal lain'],['pelapor','Nama pelapor']])if(!ada(k))a.push(`${l} belum diisi.`);
  if(!d.semua&&!th.length)a.push('Senaraikan guru tidak hadir, atau tandakan semua guru hadir.');
  if(!d.sig)a.push('Tandatangan pelapor belum ada.');
  if(th.some(g=>!g.n.trim()||!g.s.trim()))kira.push('Ada guru tidak hadir tanpa nama atau sebab.');
  if(ada('hadir')&&ada('jumlah')){const x=satu(d.hadir),y=satu(d.jumlah);
    if(x===null||y===null)kira.push('Angka kehadiran tidak jelas, jadi tidak dapat dibandingkan.');
    else if(x>y)kira.push('Kehadiran melebihi jumlah sepatutnya.');
    else if((d.semua||th.length)&&y-x!==th.length)kira.push(`Beza kehadiran ${y-x} orang, tetapi ${th.length} guru disenaraikan tidak hadir.`)}
  if(ada('pelapor')&&guru.length&&!guru.includes(ada('pelapor')))kira.push('Nama pelapor tiada dalam senarai guru bertugas.');
  return{kepala:kepalaSurat(d.tahun,t),minggu:v('minggu'),tarikh:dmy(d.tarikh),hari:h,guru:guru.length?guru:[DOT],hadir:v('hadir'),jumlah:v('jumlah'),
    th:d.semua?[['','- Tiada -','']]:th.length?th.map((g,i)=>[String(i+1),g.n.trim(),g.s.trim()]):[['','','']],tiada:!!d.semua,
    bahagian:[['2. UCAPAN','2.3 Ucapan Guru Besar/ Guru Penolong Kanan :',baris(d.ucapan)],['3. PELAWAT','',baris(d.pelawat)],['4. HAL-HAL LAIN','',baris(d.lain)]],
    sah:[['Tandatangan Guru Bertugas,',ada('pelapor'),''],['Disahkan oleh Guru Besar/ Guru Penolong Kanan',s?.nama||'',s?.jawatan||'']],
    sig:[sigSah(d.sig),sigSah(s?.sig)],kurang:a,semak:kira,
    fail:`Laporan_Guru_Bertugas_${ada('minggu')?'M'+ada('minggu').replace(/[^\w-]/g,'')+'_':''}${d.tarikh||'tanpa_tarikh'}`};
}
const kertas=m=>`<div class="K"><header><img src="logo.png" alt="Lencana sekolah"><div>${m.kepala.map(esc).join('<br>')}</div></header><h3>LAPORAN GURU BERTUGAS</h3>
<div class="d"><p>MINGGU KE - ${esc(m.minggu)}</p><p></p><p>TARIKH : ${m.tarikh}</p><p>HARI : ${m.hari}</p></div>
<h4>NAMA GURU :</h4><div class="g">${m.guru.map((g,i)=>`<p>${i+1}. ${esc(g)}</p>`).join('')}</div>
<h4>A. PERJALANAN SEKOLAH</h4><div class="d"><p>1. Kehadiran Guru : ${esc(m.hadir)}</p><p>Jumlah sepatutnya : ${esc(m.jumlah)}</p></div><p>Guru tidak hadir :</p>
<table><tr><th style="width:9%">Bil</th><th>Nama Guru</th><th>Sebab Tidak Hadir</th></tr>${m.tiada?'<tr><td colspan="3" style="text-align:center">- Tiada -</td></tr>':m.th.map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table>
${m.bahagian.map(([t,s,b])=>`<h4>${t}</h4>${s?`<p><b>${s}</b></p>`:''}<p class="t">${b.map(esc).join('\n')}</p>`).join('')}
<div class="d s">${m.sah.map(([t])=>`<div>${t}</div>`).join('')}${m.sah.map((_,i)=>`<em>${m.sig[i]?`<img src="${m.sig[i]}" alt="Tandatangan">`:''}</em>`).join('')}${m.sah.map(([,n,j])=>`<div><span>${n?`<b>${esc(n)}</b>`:'(Nama: '+'&nbsp;'.repeat(36)+')'}</span>${j?`<div>${esc(j)}</div>`:''}</div>`).join('')}</div></div>`;

const muatLogo=async()=>new Uint8Array(await(await fetch('logo.png')).arrayBuffer());
// Garis titik tandatangan sama panjang dengan nama di bawahnya (mm, paling panjang 80)
const lebarNama=(doc,n)=>{doc.setFont('times',n?'bold':'normal').setFontSize(10.5);return Math.max(...doc.splitTextToSize(n||NAMA,80).map(l=>doc.getTextWidth(l)))};
async function buatPdf(m){
  const doc=new jspdf.jsPDF({unit:'mm',format:'a4'}),L=20,R=190,T=15,B=282;let y=T;
  const f=(b,s=11)=>doc.setFont('times',b?'bold':'normal').setFontSize(s);
  const ruang=h=>{if(y+h>B){doc.addPage();y=T}};
  const tulis=(t,x,w,o={})=>{f(o.b,o.s);const ls=doc.splitTextToSize(t,w);for(const l of ls){if(!o.kekal)ruang(5);doc.text(l,o.c?x+w/2:x,y+4,{align:o.c?'center':'left'});y+=o.h||4.8}};
  doc.addImage(await muatLogo(),'PNG',22,y,25,25);y+=2;
  for(const k of m.kepala)tulis(k,L,170,{b:1,s:12,c:1,h:5.2});
  y=44;tulis('LAPORAN GURU BERTUGAS',L,170,{b:1,s:14,c:1});const w=doc.getTextWidth('LAPORAN GURU BERTUGAS');doc.line(105-w/2,y,105+w/2,y);y+=4;
  const dua=(a,b)=>{ruang(5);const y0=y;tulis(a,22,80,{kekal:1});const y1=y;y=y0;tulis(b,107,80,{kekal:1});y=Math.max(y,y1)};
  dua('MINGGU KE - '+m.minggu,'');dua('TARIKH : '+m.tarikh,'HARI : '+m.hari);
  y+=3;tulis('NAMA GURU :',L,170,{b:1});
  const n=Math.ceil(m.guru.length/2);
  for(let i=0;i<n;i++){ruang(10);const y0=y;tulis(`${i+1}. ${m.guru[i]}`,22,76,{s:10,h:4.5,kekal:1});const y1=y;y=y0;if(m.guru[i+n])tulis(`${i+n+1}. ${m.guru[i+n]}`,102,86,{s:10,h:4.5,kekal:1});y=Math.max(y,y1)}
  y+=3;tulis('A. PERJALANAN SEKOLAH',L,170,{b:1});dua('1. Kehadiran Guru : '+m.hadir,'Jumlah sepatutnya : '+m.jumlah);
  y+=1;tulis('Guru tidak hadir :',L,170);y+=1;
  const lebar=[15,80,75];
  const brs=(r,b)=>{f(b);const s=r.map((c,i)=>doc.splitTextToSize(c,lebar[i]-4)),h=Math.max(...s.map(x=>x.length))*4.8+1;ruang(h);let x=L;
    s.forEach((c,i)=>{doc.rect(x,y,lebar[i],h);c.forEach((l,j)=>doc.text(l,b||i===0?x+lebar[i]/2:x+2,y+4+j*4.8,{align:b||i===0?'center':'left'}));x+=lebar[i]});y+=h};
  brs(['Bil','Nama Guru','Sebab Tidak Hadir'],1);
  if(m.tiada){ruang(6);doc.rect(L,y,170,6);f();doc.text('- Tiada -',105,y+4.3,{align:'center'});y+=6}else m.th.forEach(r=>brs(r));
  for(const[t,s,b]of m.bahagian){ruang(20);y+=3;tulis(t,L,170,{b:1});if(s)tulis(s,26,164,{b:1});if(b.length)b.forEach(x=>{tulis(x,L,170);y+=.6});else y+=9;
    doc.setLineDashPattern([.4,.6],0);doc.line(L,y+.8,R,y+.8);doc.setLineDashPattern([],0);y+=1}
  ruang(36);y+=5;const y0=y;
  m.sah.forEach(([t,n,j],i)=>{y=y0;const x=L+i*85;tulis(t,x,85,{c:1,s:10.5,kekal:1});if(m.sig[i])doc.addImage(m.sig[i],'PNG',x+21,y0+5.5,43,14.3);y=y0+22;const lw=lebarNama(doc,n);doc.setLineDashPattern([.4,.6],0);doc.line(x+42.5-lw/2,y,x+42.5+lw/2,y);doc.setLineDashPattern([],0);y+=.6;tulis(n||NAMA,x+2.5,80,{c:1,s:10.5,b:!!n,kekal:1});if(j)tulis(j,x,85,{c:1,s:10,kekal:1})});
  return doc.output('blob');
}
async function buatPdfMingguan(w){
  const doc=new jspdf.jsPDF({unit:'mm',format:'a4'});let y=15;
  const tulis=(t,o={})=>{doc.setFont('times',o.b?'bold':'normal').setFontSize(o.s||11);for(const l of doc.splitTextToSize(t,170)){if(y+5>282){doc.addPage();y=15}doc.text(l,o.c?105:20,y+4,{align:o.c?'center':'left'});y+=o.h||4.9}};
  doc.addImage(await muatLogo(),'PNG',22,y,25,25);y+=2;w.kepala.forEach(k=>tulis(k,{b:1,s:12,c:1,h:5.2}));
  y=44;tulis(w.tajuk,{b:1,s:14,c:1,h:7});tulis(w.sub,{c:1});y+=3;
  for(const[t,ls]of w.bahagian){if(y>262){doc.addPage();y=15}y+=3;tulis(t,{b:1});ls.forEach(l=>{tulis(l);y+=.8})}
  return doc.output('blob');
}

// Jadual mingguan: satu model untuk paparan dan PDF. Nama disimpan penuh, dan dipaparkan dengan nama pendek.
const STESEN=[['dewan','DEWAN TERBUKA\n( PAGI / REHAT )'],['c','PINTU PAGAR C'],['a1','PINTU PAGAR A1'],['a2','PINTU PAGAR A2'],['pelapor','BUKU LAPORAN'],['rmt','RMT/KANTIN']];
const BULAN=['JAN','FEB','MAC','APR','MEI','JUN','JUL','OGOS','SEPT','OKT','NOV','DIS'];
const CATATAN=['Guru bertugas dikehendaki datang awal ke sekolah sebelum 7.00 am setiap hari.','Guru bertugas di pintu pagar dikehendaki berada di pintu pagar pada pukul 7.00 untuk sambut murid.','Guru bertugas hendaklah sama-sama memantau pergerakan murid di kantin.','Guru bertugas hendaklah sama-sama memantau pergerakan murid pada waktu balik (Pintu pagar A2 - Rabu/Jumaat)','Guru bertugas dikehendaki menulis laporan mengikut giliran yang ditetapkan.','Guru bertugas dewan hendaklah bertugas pada waktu perhimpunan pagi dan waktu rehat murid.'].join('\n');
const pendekkan=n=>{const p=n.trim().toUpperCase().split(/\s+(?:BIN|BINTI|BT|BTE|A\/L|A\/P)\s+/)[0].split(/\s+/),g={ENCIK:'EN',PUAN:'PN',EN:'EN',PN:'PN',CIK:'CIK'}[p[0]],s=g?p.slice(1):p;if(s.length>1&&/^(MUHAMMAD|MOHAMMAD|MOHAMAD|MUHAMAD|MOHD)$/.test(s[0]))s.shift();return[g,...s].filter(Boolean).join(' ')};
const S=v=>typeof v==='string'||typeof v==='number'?String(v):'',senaraiS=v=>Array.isArray(v)?v.map(S):[],lima=v=>[0,1,2,3,4].map(i=>S(Array.isArray(v)?v[i]:''));
const normal=j=>{const guru=senaraiS(j?.guru);return{minggu:S(j?.minggu),kumpulan:S(j?.kumpulan),guru,pendek:guru.map((g,i)=>S(j.pendek?.[i])||pendekkan(g)),pelapor:lima(j?.pelapor),mingguan:S(j?.mingguan),dewan:lima(j?.dewan),c:lima(j?.c),a1:lima(j?.a1),a2:lima(j?.a2),rmt:lima(j?.rmt),nilam:S(j?.nilam),nilamhari:S(j?.nilamhari)||'Selasa',bersih1:S(j?.bersih1),bersih2:S(j?.bersih2)}};
function modelJadual(id,j,tet){
  const t=keTarikh(id),h=i=>new Date(t.getFullYear(),t.getMonth(),t.getDate()+i),tk=x=>`${x.getDate()} ${BULAN[x.getMonth()]} ${x.getFullYear()}`,p=n=>baris(n).map(x=>{const i=j.guru.indexOf(x);return i<0?x:j.pendek[i]}),n=Math.floor(j.guru.length/2),th=S(tet.tahun).trim()||t.getFullYear();
  const g=j.guru.map((x,i)=>`${i+1}. ${x}`);
  return{unit:`PENGURUSAN HAL EHWAL MURID SK LB JOHNSON ${th}`,tajuk:`JADUAL GURU BERTUGAS${j.kumpulan?` KUMPULAN ${j.kumpulan}`:''} - SESI ${th}`,minggu:j.minggu,tarikh:`${tk(h(0))} \u2013 ${tk(h(4))}`,guru:[g.slice(0,n),g.slice(n)],
    kepala:['HARI',...STESEN.map(x=>x[1])],hari:[0,1,2,3,4].map(i=>[[HARI[i+1].toUpperCase(),`${h(i).getDate()}/${h(i).getMonth()+1}`],...STESEN.map(([k])=>p(j[k][i]))]),
    bawah:[[`KEBERSIHAN DAN KECERIAAN TAHAP 1 : ${j.bersih1||'-'}`,`LAPORAN MINGGUAN : ${p(j.mingguan)[0]||'-'}`,`PROGRAM NILAM (${j.nilamhari.toUpperCase()}) : ${p(j.nilam).join(', ')||'-'}`],[`KEBERSIHAN DAN KECERIAAN TAHAP 2 : ${j.bersih2||'-'}`]],
    catatan:baris(tet.catatan??CATATAN)};
}
const TENGAH=[0,6]; // lajur Hari dan RMT/Kantin ditulis di tengah
function kertasJadual(m){
  const b=l=>l.map(x=>`<span>${esc(x)}</span>`).join('');
  return`<div class="J"><div class="u"><i>${esc(m.unit)}</i><img src="logo.png" alt=""></div><h3>${esc(m.tajuk)}</h3>
<table class="a"><colgroup><col style="width:11.7%"><col style="width:8.6%"><col style="width:13.6%"><col style="width:18.8%"><col></colgroup><tr class="b"><td colspan="2">MINGGU</td><td>${esc(m.minggu)}</td><td>TARIKH</td><td>${esc(m.tarikh)}</td></tr><tr><td class="c">GURU BERTUGAS</td><td colspan="3">${b(m.guru[0])}</td><td>${b(m.guru[1])}</td></tr></table>
<table><colgroup>${LEBAR.map(x=>`<col style="width:${x/2.47}%">`).join('')}</colgroup><thead><tr>${m.kepala.map(x=>`<th scope="col">${b(x.split('\n'))}</th>`).join('')}</tr></thead><tbody>${m.hari.map(r=>`<tr>${r.map((c,i)=>i?`<td${TENGAH.includes(i)?' class="c"':''}>${b(c)}</td>`:`<th scope="row">${b(c)}</th>`).join('')}</tr>`).join('')}<tr><td colspan="4">${b(m.bawah[0])}</td><td colspan="3">${b(m.bawah[1])}</td></tr></tbody></table>
${m.catatan.length?`<div class="n"><b>CATATAN :</b><ol>${m.catatan.map(x=>`<li>${esc(x)}</li>`).join('')}</ol></div>`:''}</div>`;
}
const LEBAR=[19,40,39,36,37,39,37]; // mm, jumlah 247
// senarai ialah [[tarikh Isnin, jadual]]; setiap minggu bermula pada halaman baharu
async function buatPdfJadual(senarai,tet){
  const doc=new jspdf.jsPDF({unit:'mm',format:'a4',orientation:'landscape'}),logo=await muatLogo(),X=25,H=4.1;let y;
  const f=(gaya,s)=>doc.setFont('times',gaya).setFontSize(s),muat=h=>{if(y+h>200){doc.addPage();y=14}};
  // sel: [lebar, baris teks, di tengah]
  const deret=(sel,s=10,tinggi=0)=>{f('bold',s);const l=sel.map(([w,t])=>t.flatMap(x=>doc.splitTextToSize(String(x),w-4))),g=H*s/10,h=Math.max(tinggi,Math.max(...l.map(x=>x.length))*g+2);muat(h);let x=X;
    sel.forEach(([w,,c],i)=>{doc.rect(x,y,w,h);l[i].forEach((t,k)=>doc.text(t,c?x+w/2:x+2,y+3.9*s/10+k*g+(tinggi&&c?(h-2-l[i].length*g)/2:0),{align:c?'center':'left'}));x+=w});y+=h};
  doc.setLineWidth(.2);
  senarai.forEach(([id,r],k)=>{
    if(k)doc.addPage();const m=modelJadual(id,normal(r),tet);
    doc.addImage(logo,'PNG',262,9,10,10);f('bolditalic',10);doc.text(m.unit,260,17.5,{align:'right'});
    y=20;doc.setLineWidth(.6);deret([[247,[m.tajuk],1]],13,9);doc.setLineWidth(.2);y+=2;
    deret([[50,['MINGGU'],1],[34,[m.minggu],1],[46,['TARIKH'],1],[117,[m.tarikh],1]],13,9);
    const n=Math.max(...m.guru.map(x=>x.length),2);deret([[29,['GURU','BERTUGAS'],1],[101,m.guru[0]],[117,m.guru[1]]],10,n*H+2);y+=4;
    deret(LEBAR.map((w,i)=>[w,m.kepala[i].split('\n'),1]));
    m.hari.forEach(h=>deret(LEBAR.map((w,i)=>[w,h[i],TENGAH.includes(i)])));
    deret([[134,m.bawah[0]],[113,m.bawah[1]]]);y+=5;
    if(m.catatan.length){muat(8);f('bold',10);doc.text('CATATAN :',X,y);f('normal',10);m.catatan.forEach((c,i)=>doc.splitTextToSize(`${i+1}. ${c}`,220).forEach(l=>{muat(4);doc.text(l,X+22,y);y+=4}))}
  });
  return doc.output('blob');
}

async function buatWord(m){
  const D=docx,mm=x=>Math.round(x*56.693),none={style:D.BorderStyle.NONE,size:0,color:'auto'},nb={top:none,bottom:none,left:none,right:none,insideHorizontal:none,insideVertical:none};
  const P=(t,o={})=>new D.Paragraph({alignment:o.c?D.AlignmentType.CENTER:undefined,keepNext:!!o.k,indent:o.i?{left:mm(o.i)}:undefined,spacing:{before:(o.x||0)*20,after:(o.y||0)*20},border:o.g?{bottom:{style:D.BorderStyle.DOTTED,size:6,space:2,color:'000000'}}:undefined,children:o.img?[o.img]:t.split('\n').map((l,i)=>new D.TextRun({text:l,bold:!!o.b,size:(o.s||11)*2,break:i?1:0,underline:o.u?{}:undefined}))});
  const J=(ls,rows,g)=>new D.Table({width:{size:mm(ls.reduce((a,b)=>a+b)),type:D.WidthType.DXA},columnWidths:ls.map(mm),alignment:D.AlignmentType.CENTER,layout:D.TableLayoutType.FIXED,borders:g?undefined:nb,
    rows:rows.map(r=>new D.TableRow({cantSplit:true,children:r.map((c,i)=>new D.TableCell({columnSpan:c.span,width:{size:mm(c.span?170:ls[i]),type:D.WidthType.DXA},margins:{left:100,right:100},verticalAlign:c.bawah?D.VerticalAlign.BOTTOM:undefined,children:c.p}))}))});
  const ukur=new jspdf.jsPDF({unit:'mm'}),titik=ukur.setFont('times','normal').setFontSize(11).getTextWidth('.'.repeat(100))/100;
  const s=(t,o)=>({p:[P(t,o)]}),n=Math.ceil(m.guru.length/2);
  const logo=new D.ImageRun({type:'png',data:await muatLogo(),transformation:{width:94,height:94}});
  const isi=[J([30,110,30],[[s('',{img:logo}),s(m.kepala.join('\n'),{b:1,c:1,s:12}),s('')]]),P('LAPORAN GURU BERTUGAS',{b:1,c:1,s:14,x:6,y:6,u:1}),
    J([85,85],[[s('MINGGU KE - '+m.minggu),s('')],[s('TARIKH : '+m.tarikh),s('HARI : '+m.hari)]]),P('NAMA GURU :',{b:1,x:8,y:2}),
    J([78,92],Array.from({length:n},(_,i)=>[s(`${i+1}. ${m.guru[i]}`,{s:10}),s(m.guru[i+n]?`${i+n+1}. ${m.guru[i+n]}`:'',{s:10})])),
    P('A. PERJALANAN SEKOLAH',{b:1,x:9,y:2}),J([85,85],[[s('1. Kehadiran Guru : '+m.hadir),s('Jumlah sepatutnya : '+m.jumlah)]]),P('Guru tidak hadir :',{x:5,y:3}),
    J([15,80,75],[['Bil','Nama Guru','Sebab Tidak Hadir'].map(t=>s(t,{b:1,c:1})),...(m.tiada?[[{...s('- Tiada -',{c:1}),span:3}]]:m.th.map(r=>r.map((t,i)=>s(t,{c:i===0}))))],true)];
  for(const[t,u,b]of m.bahagian){isi.push(P(t,{b:1,x:9,k:1}));if(u)isi.push(P(u,{b:1,i:6,k:1}));const l=b.length?b:['',''];l.forEach((x,i)=>isi.push(P(x,{x:2,g:i===l.length-1})))}
  isi.push(P('',{x:8,k:1}),J([85,85],[m.sah.map(([t])=>({p:[P(t,{c:1,s:10.5,k:1})]})),
    m.sah.map(([,n],i)=>({bawah:1,p:[...(m.sig[i]?[P('',{c:1,k:1,img:new D.ImageRun({type:'png',data:bait(m.sig[i]),transformation:{width:150,height:50}})})]:[]),P('.'.repeat(Math.round(lebarNama(ukur,n)/titik)),{c:1,k:1,x:m.sig[i]?0:38})]})),
    m.sah.map(([,n,j])=>({p:[P(n||NAMA,{c:1,s:10.5,b:!!n}),...(j?[P(j,{c:1,s:10})]:[])]}))]),P('',{s:1}));
  return D.Packer.toBlob(new D.Document({styles:{default:{document:{run:{font:'Times New Roman',size:22}}}},sections:[{properties:{page:{size:{width:mm(210),height:mm(297)},margin:{top:mm(15),bottom:mm(15),left:mm(20),right:mm(20)}}},children:isi}]}));
}
const teks=m=>[...m.kepala,'','LAPORAN GURU BERTUGAS','MINGGU KE - '+m.minggu,`TARIKH : ${m.tarikh}   HARI : ${m.hari}`,'','NAMA GURU :',...m.guru.map((g,i)=>`${i+1}. ${g}`),'','A. PERJALANAN SEKOLAH',`1. Kehadiran Guru : ${m.hadir}   Jumlah sepatutnya : ${m.jumlah}`,'Guru tidak hadir :',...m.th.map(r=>r[0]?`${r[0]}. ${r[1]}${r[2]?' - '+r[2]:''}`:r[1]),...m.bahagian.flatMap(([t,s,b])=>['',t,...(s?[s]:[]),...b]),'','Pelapor : '+(m.sah[0][1]||DOT),'Disahkan oleh : '+[m.sah[1][1]||DOT,m.sah[1][2]].filter(Boolean).join(', ')].join('\n');
