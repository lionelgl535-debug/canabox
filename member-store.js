'use strict';
const MemberStore=(()=>{
 // Test data only. IndexedDB is shared by pages of this browser origin.
 const key='canalbox.preview.user';
 const db=()=>new Promise((resolve,reject)=>{
   const r=indexedDB.open('canalbox-sample-accounts',1);
   r.onupgradeneeded=()=>{
     const s=r.result.createObjectStore('accounts',{keyPath:'id'});
     s.createIndex('phone','phone',{unique:true});
     s.createIndex('email','email',{unique:true});
   };
   r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);
 });
 async function local(field,value,change){
   const base=await db();
   try{
     return await new Promise((resolve,reject)=>{
       const tx=base.transaction('accounts',change?'readwrite':'readonly');
       const store=tx.objectStore('accounts');
       const request=(field==='id'?store:store.index(field)).get(value);
       let result;
       tx.oncomplete=()=>resolve(result);
       tx.onabort=()=>reject(tx.error||new Error('conflict'));
       request.onsuccess=()=>{
         try{
           result=change?change(request.result):request.result;
           if(change)result?store.put(result):store.delete(value);
         }catch(e){reject(e);tx.abort()}
       };
     });
   }finally{base.close()}
 }
 async function init(){
   const id=sessionStorage.getItem(key);
   return id?local('id',id):null;
 }
 async function request(field,value,register){
   const account=register?null:await local(field,value);
   if(!register&&!account)throw Error('unknown');
   const sample=String(crypto.getRandomValues(new Uint32Array(1))[0]%1000000).padStart(6,'0');
   return {field,value,register,accountId:account?.id,sample,until:Date.now()+300000,attempts:0};
 }
 async function verify(challenge,token){
   const {field,value}=challenge;
   if(Date.now()>challenge.until||++challenge.attempts>5)throw Error('expired');
   if(challenge.sample!==token)throw Error('code');
   challenge.until=0;
   const existing=await local(field,value);
   // A profile may have been removed or replaced in another tab.
   if(!challenge.register&&(!existing||existing.id!==challenge.accountId))throw Error('unknown');
   if(existing&&challenge.register)throw Error('exists');
   return existing;
 }
 function signIn(profile){sessionStorage.setItem(key,profile.id)}
 async function save(profile){
   const id=crypto.randomUUID();
   const result=await local('id',id,()=>({count:0,history:[],...profile,id}));
   return result;
 }
 function setReminders(profile,enabled){
   return local('id',profile.id,p=>{
     if(!p||sessionStorage.getItem(key)!==profile.id)throw Error('conflict');
     return {...p,reminders:enabled,remindersFrom:Membership.today()};
   });
 }
 async function purchase(profile,order){
   return local('id',profile.id,p=>{
     if(!p||p.history.some(o=>o.reference===order.reference)||p.count!==profile.count||sessionStorage.getItem(key)!==profile.id)throw Error('conflict');
     return {...p,box:order.box,count:p.count+1,expiry:Membership.extend(p.expiry,order.months),
       history:[order,...p.history].slice(0,12)};
   });
 }
 function logout(){sessionStorage.removeItem(key)}
 async function remove(profile){
   await local('id',profile.id,()=>null);logout();
 }
 return {init,request,verify,signIn,save,setReminders,purchase,logout,remove};
})();
