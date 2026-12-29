// Sambungan ke Firebase: login, peranan dan data. app.js memanggilnya melalui window.claude.use(...).
{
const K=window.KONFIG||{},el=i=>document.getElementById(i),h=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
// Sistem terbuka: sesiapa boleh melihat, mengisi laporan dan jadual. Login hanya untuk kerja ketua kumpulan dan pentadbir.
const PERANAN={menunggu:'Tiada peranan khas',ketua:'Ketua kumpulan',pentadbir:'Pentadbir'},TETAMU={id:'',peranan:'tetamu'};
const sedia=K.firebase?.projectId&&!/^ISI_/.test(K.firebase.apiKey||'ISI_');
let buka;const masuk=new Promise(r=>buka=r);let saya=null,auth,fs,app,mendaftar=false,mulai=false;
if(sedia){app=FB.initializeApp(K.firebase);auth=FB.getAuth(app);auth.languageCode='ms';fs=FB.initializeFirestore(app,{localCache:FB.memoryLocalCache(),ignoreUndefinedProperties:true});
  if(K.emulator){FB.connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true});FB.connectFirestoreEmulator(fs,'127.0.0.1',8085)}}

// ---------- data ----------
const ralatDb=e=>{const k=e?.code;return Object.assign(new Error(e?.message||'gagal'),{code:k==='permission-denied'?'invalid_argument':k==='resource-exhausted'?'kuota_harian':k||'rangkaian'})};
const tapisData=x=>{if(!x)return undefined;const{_oleh,_masa,...r}=x;return r},ruj=(...p)=>FB.doc(fs,...p);
const rekodDoc=s=>({id:s.id,exists:s.exists(),data:()=>tapisData(s.data()),metadata:s.metadata});
const aktif=x=>x&&!x.padam&&x.tarikh;
const tulis=f=>FB.runTransaction(fs,f).catch(e=>{throw e?.code==='tarikh_berganda'?e:ralatDb(e)});
const db={
  doc(p){const[t,id]=p.split('/'),r=ruj(t,id);return{
    set:data=>tulis(async tx=>{
      const isi={...data,_oleh:auth.currentUser?.uid||'tetamu',_masa:FB.serverTimestamp()};if(t!=='laporan')return void tx.set(r,isi);
      // laporan: kunci tarikh ditulis bersama, supaya dua orang tidak menghantar laporan untuk hari yang sama
      const lama=(await tx.get(r)).data(),tb=aktif(data),tl=aktif(lama),kb=tb?await tx.get(ruj('tarikh',tb)):null,kl=tl&&tl!==tb?await tx.get(ruj('tarikh',tl)):null;
      if(kb?.exists()&&kb.data().laporan!==id&&aktif((await tx.get(ruj('laporan',kb.data().laporan))).data())===tb)throw Object.assign(new Error('tarikh berganda'),{code:'tarikh_berganda'});
      tx.set(r,isi);if(tb&&kb.data()?.laporan!==id)tx.set(kb.ref,{laporan:id});if(kl?.data()?.laporan===id)tx.delete(kl.ref)}),
    delete:()=>tulis(async tx=>{
      if(t!=='laporan')return void tx.delete(r);
      const tl=aktif((await tx.get(r)).data()),k=tl?await tx.get(ruj('tarikh',tl)):null;tx.delete(r);tx.delete(ruj('semakan',id));if(k?.data()?.laporan===id)tx.delete(k.ref)}),
    onSnapshot:(f,g)=>FB.onSnapshot(r,s=>f(rekodDoc(s)),g)}},
  collection:t=>({onSnapshot:(f,g)=>FB.onSnapshot(FB.collection(fs,t),q=>f({docs:q.docs.map(rekodDoc),metadata:q.metadata}),g)})
};

// ---------- apa yang app.js guna ----------
const ada=(...p)=>p.includes(saya?.peranan);
const alat={db,
  user:{canEdit:async()=>ada('pentadbir'),can:async()=>true,bolehJadual:async()=>true,bolehBuang:async()=>ada('ketua','pentadbir'),mintaMasuk:()=>el('b-masuk').onclick()},
  downloads:{save:async({filename,data})=>{const u=URL.createObjectURL(data),a=document.createElement('a');a.href=u;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),6e4)}}};
if(sedia&&K.ai){const m=FB.getGenerativeModel(FB.getAI(app,{backend:new FB.GoogleAIBackend()}),{model:K.ai});alat.sample=async p=>{const{response:r}=await m.generateContent(p);return{text:r.text(),truncated:r.candidates?.[0]?.finishReason==='MAX_TOKENS'}}}
window.claude={use:n=>masuk.then(()=>alat[n]??null)};

// ---------- login ----------
const kata=t=>{el('mk-kata').textContent=t};
const tukar=daftar=>{el('mk-nama-k').hidden=!daftar;el('mk-tajuk').textContent=daftar?'Daftar akaun':'Log masuk';el('mk-hantar').textContent=daftar?'Daftar':'Log masuk';el('mk-lupa').hidden=daftar;el('mk-tukar').textContent=daftar?'Sudah ada akaun? Log masuk':'Belum ada akaun? Daftar';el('mk-laluan').autocomplete=daftar?'new-password':'current-password';el('mk-f').dataset.daftar=daftar?'1':'';kata('')};
const PESAN={'auth/invalid-credential':'Emel atau kata laluan tidak betul.','auth/wrong-password':'Emel atau kata laluan tidak betul.','auth/user-not-found':'Emel atau kata laluan tidak betul.','auth/user-disabled':'Akaun ini telah ditutup. Hubungi pentadbir.','auth/email-already-in-use':'Emel ini sudah berdaftar. Log masuk sahaja.','auth/weak-password':'Kata laluan terlalu lemah. Guna sekurang-kurangnya 8 aksara.','auth/password-does-not-meet-requirements':'Kata laluan terlalu lemah. Guna sekurang-kurangnya 8 aksara.','auth/invalid-email':'Alamat emel tidak sah.','auth/too-many-requests':'Terlalu banyak cubaan. Tunggu beberapa minit.','auth/operation-not-allowed':'Login emel belum dihidupkan dalam Firebase.'};
const gagalMasuk=e=>{console.error(e);kata(PESAN[e?.code]||'Tidak berjaya. Semak internet dan cuba lagi.')};
// Rekod pengguna dibuat selepas akaun login wujud. Orang pertama menjadi pentadbir.
const ciptaPengguna=u=>FB.runTransaction(fs,async tx=>{const r=ruj('pengguna',u.uid),m=ruj('sistem','mula');if((await tx.get(r)).exists())return;const pertama=!(await tx.get(m)).exists();
  tx.set(r,{nama:(u.displayName||u.email.split('@')[0]).slice(0,120),emel:u.email,peranan:pertama?'pentadbir':'menunggu',didaftar:FB.serverTimestamp()});if(pertama)tx.set(m,{uid:u.uid})});
let henti;
function ikut(u){ // ikut peranan sendiri secara langsung
  henti?.();let cuba=false;henti=FB.onSnapshot(ruj('pengguna',u.uid),s=>{
    if(!s.exists()){if(s.metadata.fromCache||cuba)return;cuba=true;return void ciptaPengguna(u).catch(gagalAkaun)}
    if(mulai){if(saya.id!==u.uid||saya.peranan!==s.data().peranan)location.reload();return}
    saya={id:u.uid,...s.data()};mulaSistem()},gagalAkaun)}
const gagalAkaun=e=>{if(!mulai){saya=TETAMU;mulaSistem()}tunjuk(true);gagalMasuk(e)};
function mulaSistem(){
  mulai=true;tunjuk(false);el('akaun').hidden=false;el('akaun-nama').textContent=saya.id?`${saya.nama}, ${PERANAN[saya.peranan]||''}`:'';el('b-masuk').hidden=!!saya.id;el('b-keluar').hidden=!saya.id;el('b-pengguna').hidden=!ada('pentadbir');buka();
  if(ada('pentadbir'))FB.onSnapshot(FB.collection(fs,'pengguna'),q=>{senarai=q.docs.map(x=>({id:x.id,...x.data()}));if(el('pg').open&&!el('pg-isi').contains(document.activeElement))lukisPengguna()},console.error)}
async function mula(){
  if(!sedia){el('mk').hidden=false;el('mk-f').hidden=true;return kata('Sistem belum disambungkan ke Firebase. Isi fail konfig.js dahulu.')}
  FB.onAuthStateChanged(auth,u=>{if(mendaftar)return;if(u)ikut(u);else if(!mulai){saya=TETAMU;mulaSistem()}else if(saya.id)location.reload()})}
// login menutup sistem sementara; isian yang belum dihantar kekal
function tunjuk(login){document.body.classList.toggle('belum',login);el('mk').hidden=!login;el('mk-f').hidden=!login;kata('')}
el('mk-tukar').onclick=()=>tukar(!el('mk-f').dataset.daftar);
el('mk-f').onsubmit=async e=>{e.preventDefault();const daftar=!!el('mk-f').dataset.daftar,email=el('mk-emel').value.trim(),password=el('mk-laluan').value,nama=el('mk-nama').value.trim();
  if(!email||!password||daftar&&!nama)return kata('Isi semua ruang dahulu.');if(daftar&&password.length<8)return kata(PESAN['auth/weak-password']);
  el('mk-hantar').disabled=true;kata('Sebentar...');
  try{if(daftar){mendaftar=true;const{user}=await FB.createUserWithEmailAndPassword(auth,email,password);await FB.updateProfile(user,{displayName:nama.slice(0,120)});await ciptaPengguna(user);ikut(user)}
    else await FB.signInWithEmailAndPassword(auth,email,password);el('mk-laluan').value='';kata('')}catch(x){if(auth.currentUser&&mendaftar)ikut(auth.currentUser);gagalMasuk(x)}
  mendaftar=false;el('mk-hantar').disabled=false};
el('mk-lupa').onclick=async()=>{const email=el('mk-emel').value.trim();if(!email)return kata('Tulis emel anda dahulu, kemudian tekan Lupa kata laluan.');try{await FB.sendPasswordResetEmail(auth,email);kata('Kalau emel ini berdaftar, pautan untuk menukar kata laluan sudah dihantar. Semak folder spam juga.')}catch(e){gagalMasuk(e)}};
async function keluar(){
  const draf=['laporan-guru-bertugas','jadual-guru-bertugas-draf'];henti?.();for(const k of draf)localStorage.removeItem(k);await FB.signOut(auth).catch(()=>{});location.reload()}
el('b-keluar').onclick=()=>keluar();el('b-masuk').onclick=()=>{tunjuk(true);el('mk-emel').focus()};el('mk-balik').onclick=()=>tunjuk(false);

// ---------- pengguna (pentadbir) ----------
let senarai=[];
function lukisPengguna(){el('pg-isi').innerHTML=[...senarai].sort((a,b)=>a.nama.localeCompare(b.nama)).map(p=>`<div class="pg"><span><b>${h(p.nama)}</b><small>${h(p.emel)}</small></span><select data-id="${h(p.id)}" aria-label="Peranan ${h(p.nama)}"${p.id===saya.id?' disabled title="Peranan sendiri hanya boleh ditukar oleh pentadbir lain"':''}>${Object.entries(PERANAN).map(([k,v])=>`<option value="${k}"${k===p.peranan?' selected':''}>${v}</option>`).join('')}</select></div>`).join('')}
el('b-pengguna').onclick=()=>{el('pg-kata').textContent='';lukisPengguna();if(!el('pg').open)el('pg').showModal()};el('pg-tutup').onclick=()=>el('pg').close();
el('pg-isi').onchange=async e=>{const s=e.target,r=ruj('pengguna',s.dataset.id);s.disabled=true;
  try{await FB.runTransaction(fs,async tx=>{tx.update(r,{peranan:s.value})});el('pg-kata').textContent='Peranan sudah ditukar.'}catch(x){console.error(x);s.value=senarai.find(p=>p.id===s.dataset.id)?.peranan;el('pg-kata').textContent='Peranan tidak dapat ditukar. Cuba lagi.'}s.disabled=false};
tukar(false);
addEventListener('DOMContentLoaded',()=>mula().catch(e=>{console.error(e);tunjuk(true);el('mk-f').hidden=true;kata('Tidak dapat menyambung. Semak internet dan muat semula halaman.')}));
}
