/* Ersetzt die Claude-Datenbank durch Firebase Firestore. Die Seite selbst bleibt unverändert. */
(function(){
 if(!window.FIREBASE_CONFIG||!window.FIREBASE_CONFIG.projectId||/DEIN_/.test(window.FIREBASE_CONFIG.apiKey||"")){
  document.addEventListener("DOMContentLoaded",()=>{document.body.innerHTML='<p style="padding:24px;color:#fff;font:16px system-ui">Firebase ist noch nicht eingerichtet. Trage deine Daten in <b>firebase-config.js</b> ein.</p>'});return}
 firebase.initializeApp(window.FIREBASE_CONFIG);
 const fs=firebase.firestore(),FV=firebase.firestore.FieldValue;
 const ready=firebase.auth().signInAnonymously().catch(e=>{console.error("Anonyme Anmeldung fehlgeschlagen",e)});
 const snap=s=>({id:s.id,exists:s.exists,data:()=>s.data()});
 const qsnap=s=>({docs:s.docs.map(snap),empty:s.empty,size:s.size});
 const clean=d=>{const o={};for(const[k,v]of Object.entries(d))o[k]=(v&&typeof v==="object"&&v.__delete__)?FV.delete():v;return o};
 const wrapDoc=ref=>({id:ref.id,
  set:async d=>{await ready;return ref.set(d)},
  update:async d=>{await ready;return ref.update(clean(d))},
  delete:async()=>{await ready;return ref.delete()},
  get:async()=>{await ready;return snap(await ref.get())},
  onSnapshot:(ok,err)=>{let un=()=>{};let dead=false;ready.then(()=>{if(!dead)un=ref.onSnapshot(s=>ok(snap(s)),err||console.error)});return()=>{dead=true;un()}}});
 const wrapQ=(q,col)=>({
  limit:n=>wrapQ(q.limit(n),col),orderBy:(f,d)=>wrapQ(q.orderBy(f,d),col),where:(...a)=>wrapQ(q.where(...a),col),
  doc:id=>wrapDoc(id?col.doc(id):col.doc()),
  get:async()=>{await ready;return qsnap(await q.get())},
  onSnapshot:(ok,err)=>{let un=()=>{};let dead=false;ready.then(()=>{if(!dead)un=q.onSnapshot(s=>ok(qsnap(s)),err||console.error)});return()=>{dead=true;un()}}});
 const db={collection:n=>{const c=fs.collection(n);return wrapQ(c,c)},doc:p=>wrapDoc(fs.doc(p))};
 const user={isOwner:async()=>true,canEdit:async()=>true,can:async()=>true,id:async()=>"web",me:async()=>({id:"web"})};
 window.claude={use:async n=>n==="db"?db:n==="user"?user:null};
})();
