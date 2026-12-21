const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('../membership.js');
const profile = {expiry:'2027-01-21',reminders:true,email:'a@example.com',phone:'+242060000000'};

test('a calendar month extends the current term, capping the last day',()=>{
  assert.equal(M.today(Date.parse('2026-12-31T23:15Z')),'2027-01-01');
  assert.equal(M.extend(null,1,'2028-01-31'),'2028-02-29');
  assert.equal(M.extend('2027-01-31',1,'2027-01-20'),'2027-02-28');
  assert.equal(M.extend('2027-01-01',3,'2027-01-20'),'2027-04-20');
});

test('local reminders are due by both channels at -7, then email weekly from +7',()=>{
  const due=day=>M.messages(profile,day).filter(m=>m.due===day).map(m=>m.channel).sort();
  assert.deepEqual(due('2027-01-13'),[]);
  assert.deepEqual(due('2027-01-14'),['email','phone']);
  assert.deepEqual(due('2027-01-27'),[]);
  assert.deepEqual(due('2027-01-28'),['email']);
  assert.deepEqual(due('2027-02-04'),['email']);
  assert.deepEqual(due('2027-02-05'),[]);
  assert.deepEqual(M.reminders(profile.expiry,'2027-02-05'),{before:null,after:'2027-02-11'});
  assert.deepEqual(M.messages({...profile,reminders:false},'2027-02-04'),[]);
  assert.deepEqual(M.messages({...profile,expiry:M.extend(profile.expiry,1,'2027-01-28')},'2027-02-04'),[]);
  assert.deepEqual(M.messages({...profile,remindersFrom:'2027-02-05'},'2027-02-05'),[]);
});
