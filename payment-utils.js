(function (root) {
  'use strict';
  const offers = Object.freeze({
    fit: Object.freeze({ name: 'FIT', price: 15000, speed: 50 }),
    start: Object.freeze({ name: 'START', price: 25000, speed: 100 }),
    premium: Object.freeze({ name: 'PREMIUM', price: 45000, speed: 200 })
  });
  function allPhoneDigits(value) {
    let digits = String(value).replace(/\D/g, '');
    if (digits.startsWith('00242')) digits = digits.slice(5);
    else if (digits.startsWith('242')) digits = digits.slice(3);
    return digits;
  }
  function phoneDigits(value) { return allPhoneDigits(value).slice(0, 9); }
  function formatPhone(value) {
    const digits = phoneDigits(value);
    return [digits.slice(0, 2), digits.slice(2, 5), digits.slice(5, 7), digits.slice(7, 9)].filter(Boolean).join(' ');
  }
  function detectProvider(value) {
    const prefix = phoneDigits(value).slice(0, 2);
    return prefix === '06' ? 'mtn' : ['04', '05'].includes(prefix) ? 'airtel' : null;
  }
  function validPhone(value) { return /^0[456]\d{7}$/.test(allPhoneDigits(value)); }
  function calculateFees(subtotal) {
    if (!Number.isSafeInteger(subtotal) || subtotal <= 0) throw new RangeError('Invalid subtotal');
    return Math.round(subtotal * 35 / 1000) + (subtotal < 10000 ? 50 : 100);
  }
  function calculate(offerId, months) {
    if (!offers[offerId] || ![1, 2, 3].includes(months)) throw new RangeError('Invalid offer or duration');
    const subtotal = offers[offerId].price * months;
    const fees = calculateFees(subtotal);
    return { subtotal, fees, total: subtotal + fees };
  }
  function quote(offerId, months, previous = 0) {
    if (!Number.isSafeInteger(previous) || previous < 0) throw new RangeError('Invalid purchase count');
    const { subtotal } = calculate(offerId, months);
    const discount = previous % 6 === 5 ? Math.round(subtotal * 0.15) : 0;
    const net = subtotal - discount;
    const fees = calculateFees(net);
    return { subtotal, discount, net, fees, total: net + fees };
  }
  const api = Object.freeze({ quote, offers, phoneDigits, formatPhone, detectProvider, validPhone, calculateFees, calculate });
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.CanalboxPayment = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
