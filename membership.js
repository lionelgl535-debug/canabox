'use strict';
// A purchase is one renewal, irrespective of the number of months purchased.
const Membership = (() => {
  function today(now=Date.now()){
    return new Date(now+3600000).toISOString().slice(0,10); // Brazzaville, UTC+1
  }
  function extend(expiry,months,day=today()){
    const date=new Date((expiry>day?expiry:day)+'T00:00:00Z');
    const original=date.getUTCDate();
    date.setUTCMonth(date.getUTCMonth()+months+1,0);
    date.setUTCDate(Math.min(original,date.getUTCDate()));
    return date.toISOString().slice(0,10);
  }
  function reminders(expiry,day=today()){
    if(!expiry)return {};
    const shift=n=>new Date(Date.parse(expiry)+n*86400000).toISOString().slice(0,10);
    const weeks=Math.max(1,Math.ceil((Date.parse(day)-Date.parse(expiry))/604800000));
    return {before:shift(-7)>=day?shift(-7):null,after:shift(7*weeks)};
  }
  // Compute the local inbox from the current expiry. Renewal replaces the schedule.
  function messages(profile,day=today()){
    if(!profile?.reminders || !profile.expiry)return [];
    const start=profile.remindersFrom || '0001-01-01';
    const expiry=Date.parse(profile.expiry);
    const at=days=>new Date(expiry+days*86400000).toISOString().slice(0,10);
    const messages=[];
    const add=(due,channel,before)=>{
      if(due>=start && due<=day && profile[channel])messages.push({due,channel,before});
    };
    add(at(-7),'email',true);
    add(at(-7),'phone',true);
    const weeks=Math.floor((Date.parse(day)-expiry)/604800000);
    for(let i=Math.max(1,weeks-11);i<=weeks;i++)add(at(7*i),'email',false);
    return messages.reverse();
  }
  return {today,extend,reminders,messages};
})();
if(typeof module!=='undefined')module.exports=Membership;
