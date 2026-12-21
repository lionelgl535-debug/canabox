'use strict';
const Members=(()=>{
 const $=selector=>document.querySelector(selector);
 const dialog=$('#memberDialog');
 const t=(fr,eng)=>document.documentElement.lang==='en'?eng:fr;
 const locale=()=>t('fr-FR','en-GB');
 const money=n=>new Intl.NumberFormat(locale()).format(n)+' FCFA';
 const durationLabel=n=>n+t(' mois',n===1?' month':' months');
 const resetCheckout=()=>document.dispatchEvent(new Event('canal-profile'));
 let member=null,challenge=null,confirmed=null,draft={},locked=false;
 const cityLoads=new Map();
 const store=MemberStore;
 const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const countries=libphonenumber.getCountries();
 const flag=id=>[...id].map(c=>String.fromCodePoint(127397+c.charCodeAt(0))).join('');
 const prefix=id=>'+'+libphonenumber.getCountryCallingCode(id);
 const region=id=>new Intl.DisplayNames([t('fr','en')],{type:'region'}).of(id);
 function countryOptions(selected){
   const names=new Intl.DisplayNames([t('fr','en')],{type:'region'});
   const collator=new Intl.Collator(t('fr','en'));
   return countries.map(id=>[id,names.of(id)]).sort((a,b)=>collator.compare(a[1],b[1]))
     .map(([id,name])=>`<option value="${id}" ${id===selected?'selected':''}>${flag(id)} ${escape(name)}</option>`).join('');
 }
 function load(src){
   return new Promise((resolve,reject)=>{const tag=document.createElement('script');tag.src=src;tag.onload=resolve;tag.onerror=reject;document.head.append(tag)});
 }
 function localNote(){
   return `<p class="sandbox-note">${t('Démo locale. Utilisez des données fictives. Les profils sont accessibles sur ce navigateur. Aucun message ne sera envoyé.','Local demo. Use fictional details. Profiles are accessible in this browser. No messages will be sent.')}</p>`;
 }
 function status(){
   $('#accountEntry').innerHTML=entry();
   $('#memberClose').ariaLabel=t('Fermer','Close');
 }
 function entry(){
   if(!member)return `<div class="join-row"><button type="button" data-member="login">${t('Se connecter','Sign in')}</button><span></span><button type="button" data-member="register">${t('S’inscrire','Sign up')}</button></div>`;
   return `<button type="button" class="member-strip" data-member="profile"><b>${t('Mon compte','My account')} · ${escape(member.firstname)}${Membership.messages(member)[0]?.due===Membership.today()?' 🔔':''}</b><span>${reward()}</span> ›</button>`;
 }
 function reward(){
   const n=member.count%6;
   return n===5?t('Remise de 15 % disponible','15% discount available'):t('Fidélité','Rewards')+' · '+n+'/5';
 }
 function display(title,content){

   $('#modalBody').innerHTML=`<h2 id="dialogTitle" tabindex="-1">${title}</h2>${content}<p id="memberError" class="error" role="alert"></p>`;
   if(!dialog.open)dialog.showModal();
   dialog.scrollTop=0;$('#dialogTitle').focus({preventScroll:true});
 }
 function fail(message){
   const el=$('#memberError');if(el){el.textContent=message;el.scrollIntoView({block:'nearest'})}
 }
 function error(e){
   const messages={
     code:t('Code incorrect. Réessayez.','Incorrect code. Try again.'),
     expired:t('Code expiré. Demandez un nouveau code.','Code expired. Request a new one.'),
     exists:t('Ce contact appartient déjà à un profil sur ce navigateur. Connectez-vous avec ce contact ou modifiez-le.','This contact already has a profile in this browser. Sign in with that contact or change it.')
   };
   fail(messages[e.message]||messages[e.name==='ConstraintError'?'exists':'']||t('Action impossible. Vérifiez vos informations et réessayez.','Unable to proceed. Check your details and try again.'));
 }
 // Keep the entire country searchable without mounting thousands of options at once.
 function bindCities(){
   const input=$('#memberCity'), list=$('#cityChoices'), toggle=$('#cityToggle');
   let items=[],cursor=-1,shown=0;
   const fold=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase();
   function hide(){
     list.hidden=true;cursor=-1;input.setAttribute('aria-expanded','false');
     input.removeAttribute('aria-activedescendant');
   }
   function append(){
     const end=Math.min(shown+100,items.length);
     const fragment=document.createDocumentFragment();
     for(;shown<end;shown++){
       const option=document.createElement('li');
       option.id='city-'+shown;option.dataset.index=shown;
       option.setAttribute('role','option');option.textContent=items[shown];
       fragment.append(option);
     }
     list.append(fragment);
   }
   function show(filter=true){
     const all=window.canalPlaces?.[$('#memberCountry').value]||[];
     const q=filter?fold(input.value.trim()):'';
     items=q?all.filter(c=>fold(c).includes(q)):all;
     hide();shown=0;list.replaceChildren();
     if(!items.length)return;
     append();list.hidden=false;list.scrollTop=0;input.setAttribute('aria-expanded','true');
     if(list.getBoundingClientRect().bottom>dialog.getBoundingClientRect().bottom)
       list.scrollIntoView({block:'nearest'});
   }
   function select(i){input.value=items[i];input.focus();hide()}
   input.addEventListener('input',()=>show());
   input.addEventListener('click',()=>show(false));
   toggle.onclick=()=>{input.focus();if(list.hidden)show(false);else hide()};
   list.addEventListener('scroll',()=>{if(list.scrollTop+list.clientHeight>=list.scrollHeight-100)append()});
   list.addEventListener('mousedown',e=>e.preventDefault());
   list.onclick=e=>{if(e.target.dataset.index!==undefined)select(Number(e.target.dataset.index))};
   input.closest('.city-field').addEventListener('focusout',e=>{if(!e.currentTarget.contains(e.relatedTarget))hide()});
   input.onkeydown=e=>{
     if(e.key==='Escape'&&!list.hidden){e.preventDefault();hide();return}
     if(e.key==='Enter'&&!list.hidden&&cursor>=0){e.preventDefault();select(cursor);return}
     if(!['ArrowUp','ArrowDown'].includes(e.key))return;
     e.preventDefault();if(list.hidden)show();
     if(!items.length)return;
     list.children[cursor]?.removeAttribute('aria-selected');
     cursor=Math.max(0,Math.min(items.length-1,cursor+(e.key==='ArrowDown'?1:-1)));
     if(cursor>=shown)append();
     const option=list.children[cursor];option.setAttribute('aria-selected','true');
     input.setAttribute('aria-activedescendant',option.id);option.scrollIntoView({block:'nearest'});
   };
   input.onCitiesLoaded=()=>{if(document.activeElement===input)show()};
 }
 function cityOptions(clear){
   const id=$('#memberCountry').value;
   $('#dial').textContent=prefix(id);
   if(!$('#memberCity'))return;
   $('#memberForm [name=phoneInput]').placeholder=id==='CG'?'06 123 45 67':'';
   if(clear){
     $('#memberCity').value='';
     $('#memberCity').setAttribute('aria-expanded','false');
     $('#cityChoices').hidden=true;
   }
   const cities=window.canalPlaces?.[id]||[];
   if(!cities.length&&countries.includes(id)){
     $('#cityChoices').replaceChildren();
     $('#memberCity').placeholder=t('Saisir une ville','Enter a city');
     if(!cityLoads.has(id))cityLoads.set(id,load('assets/cities/'+id+'.js'));
     cityLoads.get(id).then(()=>{
       if($('#memberCity')&&$('#memberCountry').value===id&&window.canalPlaces?.[id]?.length)cityOptions(false);
     }).catch(()=>cityLoads.delete(id));
     return;
   }
   $('#memberCity').onCitiesLoaded?.();
   $('#memberCity').placeholder=cities.length?t('Choisir ou saisir une ville','Select or enter a city'):t('Saisir une ville','Enter a city');
 }
 const action=(id,label)=>`<button type="button" class="link secondary" data-member="${id}">${label}</button>`;
 function form(register,via='email'){
   const id=draft.country||'CG';
   const completing=register&&!!confirmed;
   const input=(name,label,type='text',required=true)=>`<label>${label}<input name="${name}" type="${type}" maxlength="${type==='email'?160:45}" value="${escape(draft[name])}" ${required?'required':''}></label>`;
   const country=`<label>${t('Pays','Country')}<select id="memberCountry" name="country">${countryOptions(id)}</select></label>`;
   const phoneInput=`<label>${t('Téléphone','Phone')}<span class="member-tel"><b id="dial">${prefix(id)}</b><input type="tel" name="phoneInput" required maxlength="24" value="${escape(draft.phoneInput)}" placeholder="${id==='CG'?'06 123 45 67':''}"></span></label>`;
   const channel=`<div class="channel-row">${[['email',register?'E-mail':'E-mail / Gmail'],['phone',register?'SMS':t('Téléphone','Phone')]].map(([key,label])=>`<label><input type="radio" name="via" value="${key}" ${key===via?'checked':''}><span>${label}</span></label>`).join('')}</div>`;
   const names=`<div class="member-grid">${input('lastname',t('Nom','Last name'))}${input('firstname',t('Prénom','First name'))}
    ${country}<div class="city-field"><label for="memberCity">${t('Ville','City')}</label><input id="memberCity" name="city" placeholder="${t('Choisir ou saisir une ville','Select or enter a city')}" type="text" autocomplete="off" maxlength="90" value="${escape(draft.city)}" role="combobox" aria-controls="cityChoices" aria-expanded="false" aria-autocomplete="list" required>
    <button type="button" id="cityToggle" aria-label="${t('Afficher les villes','Show cities')}" tabindex="-1">⌄</button><ul id="cityChoices" role="listbox" hidden></ul></div>
    ${phoneInput}${input('email','E-mail','email',via==='email')}
    </div><label>${t('Numéro d’abonnement (facultatif)','Subscription number (optional)')}<input name="box" type="text" autocapitalize="characters" maxlength="16" pattern="[a-zA-Z0-9]{6,16}" value="${escape(draft.box)}" placeholder="B1234567"></label>
    <label class="consent"><input type="checkbox" name="reminders" ${draft.reminders?'checked':''}><span>${t('Simuler un e-mail et un SMS 7 jours avant l’échéance, puis un e-mail chaque semaine à partir de 7 jours après expiration.','Simulate email and SMS 7 days before expiry, then weekly emails starting 7 days after expiry.')}</span></label>`;
   const method=register&&!completing?'<fieldset><legend>'+t('Vérifier mon compte par','Verify my account by')+'</legend>'+channel+'</fieldset>':'';
   const intro=completing
     ? '<p class="sandbox-note">'+t('Code accepté. Ce contact est nouveau sur ce navigateur. Complétez votre profil de démonstration avec des données fictives.','Code accepted. This contact is new to this browser. Complete your demo profile with fictional details.')+'</p>'
     : localNote();
   display(completing?t('Compléter mon profil','Complete my profile'):register?t('S’inscrire','Sign up'):t('Se connecter','Sign in'),
     intro+`<form class="member-form" id="memberForm" autocomplete="off" data-register="${register}">
     ${register?names+method:channel+(via==='email'?input('email',t('Adresse e-mail','Email address'),'email'):country+phoneInput)}
     <button class="primary">${completing?t('Créer mon compte','Create my account'):t('Afficher le code de test','Show test code')}</button>
     </form>`+(completing?action('changeContact',t('Utiliser un autre contact','Use a different contact')):register?action('login',t('Déjà un compte ? Se connecter','Already registered? Sign in')):action('register',t('S’inscrire','Sign up'))));
   if(!register){if(via==='phone')cityOptions(false);return;}
   if(completing){
     const input=$('#memberForm').elements[via==='phone'?'phoneInput':'email'];
     input.readOnly=true;
     if(via==='phone')$('#memberCountry').disabled=true;
   }
   if(!completing&&!draft.firstname)$('#memberForm').insertAdjacentHTML('afterbegin',`<button class="link" type="button" data-member="example">${t('Utiliser un profil fictif','Use sample details')}</button>`);
   bindCities();cityOptions(false);
 }
 function normalized(number,country){
   const raw=number.trim();
   const n=libphonenumber.parsePhoneNumberFromString(raw,country);
   if(!/^[+0-9 ()-]+$/.test(raw)||!n?.isPossible()||'+'+n.countryCallingCode!==prefix(country))return null;
   return n.number;
 }
 function send(field,value,register){
   const data=store.request();
   challenge={...data,field,value,register};
   display(t('Code de confirmation','Confirmation code'),
     `<p class="member-sub">${field==='phone'?'SMS':'E-mail'} · ${escape(value)}</p>`+
     `<p class="sandbox-note">${t('Code de test local, valable 5 minutes. Aucun message envoyé.','Local test code, valid for 5 minutes. No message sent.')} <strong id="previewCode">${data.sample}</strong></p>`+
     `<form id="checkCode" class="member-form" autocomplete="off"><label>${t('Code','Code')}<input name="token" class="otp" required inputmode="numeric" pattern="[0-9]{6}" maxlength="6" autocomplete="off"></label>
     <button class="primary">${t('Confirmer','Confirm')}</button></form>`+action('resend',t('Nouveau code','New code'))+action('back',t('Retour','Back')));
   $('#checkCode input').focus();
 }
 async function createProfile(){
   try{
     const saved=await store.save(draft);
     if(dialog.open)activate(saved);
   }catch(e){
     if(e.name!=='ConstraintError')throw e;
     if(!dialog.open||!confirmed)return;
     const field=confirmed.field==='email'?'phone':'email';
     draft.phoneInput=draft.phone.slice(prefix(draft.country).length);
     form(true,confirmed.field);
     fail(field==='phone'
       ?t('Ce numéro est déjà utilisé. Modifiez-le ou connectez-vous avec ce numéro.','This phone number is in use. Change it or sign in with that number.')
       :t('Cet e-mail est déjà utilisé. Modifiez-le ou connectez-vous avec cette adresse.','This email is in use. Change it or sign in with that address.'));
     $('#memberError').insertAdjacentHTML('beforeend','<br>'+action('useExisting',t('Se connecter au compte existant','Sign in to the existing account')));
   }
 }
 async function submit(formElement){
   const fields=Object.fromEntries(new FormData(formElement));
   if(formElement.id==='checkCode'){
     const c=challenge;if(!c)return;
     let identity;
     try{identity=await store.verify(c,fields.token)}
     catch(e){
       if(e.message!=='exists')throw e;
       if(!dialog.open||challenge!==c)return;
       challenge=null;
       if(c.field==='phone')draft.phoneInput=draft.phone.slice(prefix(draft.country).length);
       form(false,c.field);
       return fail(t('Ce profil existe déjà. Demandez un code pour vous connecter.','This profile already exists. Request a code to sign in.'));
     }
     if(!dialog.open||challenge!==c)return;
     challenge=null;
     if(identity)return activate(identity);
     confirmed={field:c.field,value:c.value};
     if(c.register)return createProfile();
     draft={...draft,box:$('#box-number').value.trim().toUpperCase()};
     if(c.field==='email')draft.email=c.value;
     return form(true,c.field);
   }
   const register=formElement.dataset.register==='true';
   const field=confirmed?.field||fields.via||'email';
   if(confirmed?.field==='phone')fields.country=draft.country;
   const phone=fields.phoneInput&&normalized(fields.phoneInput,fields.country);
   if((register||field==='phone')&&!phone)return fail(t('Vérifiez le numéro et son indicatif.','Check the phone number and dialling code.'));
   const email=(fields.email||'').trim().toLowerCase();
   if(register){
     const firstname=fields.firstname.trim(),lastname=fields.lastname.trim(),city=fields.city.trim();
     if(!firstname||!lastname||!city||/[\x00-\x1f\x7f]/.test(firstname+lastname+city))return fail(t('Complétez le nom, le prénom et la ville.','Enter first name, last name and city.'));
     const box=fields.box.trim().toUpperCase();
     const reminders=!!fields.reminders;
     if(/^(ALCL|ZTEG|ZTE)/.test(box))return fail(t('Retirez le préfixe ALCL, ZTEG ou ZTE.','Remove the ALCL, ZTEG or ZTE prefix.'));
     if(reminders&&!email)return fail(t('Ajoutez un e-mail pour recevoir les rappels.','Add an email address for reminders.'));
     draft={firstname,lastname,country:fields.country,city,phone,email:email||null,reminders,box};
     if(!email)delete draft.email;
     if(confirmed){
       if(confirmed.value!==draft[confirmed.field])return fail(t('Contact modifié. Demandez un nouveau code.','Contact changed. Request a new code.'));
       return createProfile();
     }
   }else draft=fields;
   await send(field,field==='phone'?phone:email,register);
 }
 const day=s=>new Date(s+'T12:00:00Z').toLocaleDateString(locale(),{dateStyle:'medium',timeZone:'Africa/Brazzaville'});
 function reminderPanel(p){
   if(!p.reminders||!p.expiry)return '';
   const dates=Membership.reminders(p.expiry);
   const latest=Membership.messages(p)[0];
   return `<section class="reminder-panel">
     ${latest?'<b>'+t('Dernier rappel simulé','Latest simulated reminder')+' · '+day(latest.due)+'</b><p>'+messageText(latest)+'</p>':''}
     ${dates.before?'E-mail + SMS · '+day(dates.before)+'<br>':''}
     ${t('Relance par e-mail','Follow-up email')} · ${day(dates.after)}
     ${action('preview',t('Voir les messages simulés','View simulated messages'))}
   </section>`;
 }
 function messageText(item){
   const date=day(member.expiry);
   if(item.before)return t('Votre abonnement CANALBOX expire le '+date+'. Réabonnez-vous pour rester connecté.',
      'Your CANALBOX subscription expires on '+date+'. Renew to stay connected.');
   return t('Votre abonnement CANALBOX a expiré le '+date+'. Réabonnez-vous pour retrouver votre connexion.',
      'Your CANALBOX subscription expired on '+date+'. Renew to get connected again.');
 }
 function showReminders(){
   const p=member;
   const previewDate=new Date(Date.parse(p.expiry)+14*86400000).toISOString().slice(0,10);
   const preview=Membership.messages({...p,remindersFrom:null},previewDate).reverse();
   const actual=Membership.messages(p);
   function render(items){
     return items.map(m=>`<article class="reminder-panel"><b>${day(m.due)} · ${m.channel==='phone'?'SMS':'E-mail'}</b>
       <small>${escape(p[m.channel])}</small><p>${messageText(m)}</p></article>`).join('');
   }
   display(t('Rappels simulés','Simulated reminders'),
     (actual.length?'<h3>'+t('Boîte de réception','Inbox')+'</h3>'+render(actual):'')+
     '<p class="hint">'+t('Aperçu de J−7 à J+14. Ensuite, un e-mail chaque semaine jusqu’au réabonnement. Aucun envoi réel.',
       'Preview from 7 days before to 14 days after expiry. Weekly emails continue until renewal. No real messages are sent.')+'</p>'+
     render(preview)+action('menu',t('Retour au compte','Back to account')));
 }
 function profile(){
   const p=member;
   const history=p.history.map(o=>`<div class="purchase"><span>${day(o.day)} · ${durationLabel(o.months)}<small>${escape(o.reference)}</small></span><strong>${money(o.total)}</strong></div>`).join('');
   display(t('Mon compte','My account'),`
    <div class="member-summary"><strong>${escape(p.firstname+' '+p.lastname)}</strong>
    <small>${escape(p.city)} · ${escape(region(p.country))}</small><small>${escape(p.phone)} ${p.email?'· '+escape(p.email):''}</small></div>
    <div class="rewards"><div><b>${t('Achats simulés','Simulated purchases')} · ${p.count}</b><strong>${reward()}</strong></div>
    <div class="track">${Array.from({length:6},(_,i)=>'<i class="'+(i<p.count%6?'earned':'')+'"></i>').join('')}</div>
    <small>${t('15 % sur le 6ᵉ réabonnement de chaque cycle.','15% off every sixth renewal.')}</small></div>
    <p class="member-sub">${p.box?t('Ma box','My box')+' · '+escape(p.box):t('La première box utilisée sera mémorisée.','Your first box will be saved on renewal.')}${p.expiry?'<br>'+t('Échéance simulée','Simulated expiry')+' · '+day(p.expiry):''}</p>
    <label class="consent"><input id="remindMe" type="checkbox" ${p.reminders?'checked':''}><span>${t('Rappels par e-mail et SMS','Email and SMS reminders')}</span></label>
    <p class="hint">${t('7 jours avant l’échéance, puis par e-mail chaque semaine à partir de J+7, jusqu’au renouvellement.','7 days before expiry, then weekly emails from day 7 after expiry until renewal.')}</p>
    ${reminderPanel(p)}
    ${localNote()}
    ${history?'<details><summary>'+t('Derniers achats','Recent purchases')+'</summary>'+history+'</details>':''}
    <button type="button" class="primary" data-member="renew">${t('Me réabonner','Renew')}</button>
    ${action('logout',t('Déconnexion','Sign out'))}${action('delete',t('Supprimer ce profil local','Delete local profile'))}`);
 }
 function activate(p,close=true){
   if(p)store.signIn(p);
   member=p||null;confirmed=challenge=null;draft={};
   if(close&&dialog.open)dialog.close();
   status();resetCheckout();
 }
 async function click(name){
   switch(name){
    case 'profile':
    case 'menu':if(member)return profile();return;
    case 'changeContact':
    case 'useExisting':{
      const via=name==='changeContact'?confirmed.field:confirmed.field==='phone'?'email':'phone';
      if(draft.phone)draft.phoneInput=draft.phone.slice(prefix(draft.country).length);
      confirmed=challenge=null;
      return form(false,via);
    }
    case 'example':draft={firstname:'Aline',lastname:'Exemple',city:'Brazzaville',country:'CG',phoneInput:'060000000',email:'aline@example.com',box:'B1234567'};return form(true);
    case 'preview':return showReminders();
    case 'renew':dialog.close();return resetCheckout();
    case 'resend':return send(challenge.field,challenge.value,challenge.register);
    case 'back':if(draft.phone)draft.phoneInput=draft.phone.slice(prefix(draft.country).length);return form(challenge.register,challenge.field);
    case 'logout':await store.logout();return activate(null);
    case 'delete':return display(t('Supprimer le profil local ?','Delete local profile?'),action('erase',t('Confirmer la suppression','Confirm deletion'))+action('menu',t('Annuler','Cancel')));
    case 'erase':await store.remove(member);return activate(null);
   }

   confirmed=challenge=null;draft={};
   if(name==='register')draft.box=$('#box-number').value.trim().toUpperCase();
   form(name==='register');
 }
 async function guarded(fn){
   if(locked||document.body.classList.contains("checkout-busy"))return;
   locked=true;const old=$('#modalBody');old.setAttribute('aria-busy','true');
   try{await fn()}catch(e){error(e)}finally{locked=false;old.removeAttribute('aria-busy')}
 }
 async function init(){
   status();
   $('#memberClose').onclick=()=>dialog.close();
   dialog.addEventListener('click',event=>{if(event.target===dialog){
     const r=dialog.getBoundingClientRect();
     if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();
   }});
   document.addEventListener('click',e=>{const b=e.target.closest('[data-member]');if(b)guarded(()=>click(b.dataset.member))});
   dialog.addEventListener('close',()=>{if(dialog.open)return;draft={};confirmed=challenge=null;$('#modalBody').replaceChildren()});
   dialog.addEventListener('change',e=>{

     const f=e.target.form;
     if(e.target.id==='memberCountry')cityOptions(true);
     if(e.target.name==='via'){
       if(f.dataset.register==='true')f.elements.email.required=e.target.value==='email'||f.elements.reminders.checked;
       else {draft=Object.fromEntries(new FormData(f));form(false,e.target.value)}
     }
     if(e.target.name==='reminders')f.elements.email.required=e.target.checked||(confirmed?.field||f.elements.via?.value)==='email';
     if(e.target.id==='remindMe')guarded(async()=>{
       if(e.target.checked&&!member.email){e.target.checked=false;return fail(t('Une adresse e-mail est nécessaire pour les rappels.','An email address is required for reminders.'))}
       try{member=await store.setReminders(member,e.target.checked);profile()}catch(err){e.target.checked=!e.target.checked;throw err}
     });
   });
   dialog.addEventListener('submit',e=>{if(e.target.matches('.member-form')){e.preventDefault();guarded(()=>submit(e.target))}});
   try{
     const result=await store.init();
     if(result)activate(result,false);
   }catch{$('#accountEntry').textContent=t('Stockage local indisponible','Local storage unavailable')}
   // Refresh the dashboard when the Brazzaville calendar day changes.
   let lastDay=Membership.today();
   const refresh=()=>{
     if(lastDay===Membership.today())return;
     lastDay=Membership.today();status();
     if(dialog.open&&$('#remindMe'))profile();
   };
   document.addEventListener('visibilitychange',refresh);
   setInterval(refresh,60000);
 }
 async function record(order){if(member){member=await store.purchase(member,order);status()}}
 return {init,status,entry,record,get user(){return member}};
})();
