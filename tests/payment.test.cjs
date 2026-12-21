const test = require('node:test');
const assert = require('node:assert/strict');
const payment = require('../payment-utils.js');

test('all nine offer and duration totals include 3.5 percent plus the applicable fixed fee', () => {
  const expected = {
    fit: [[15000, 625, 15625], [30000, 1150, 31150], [45000, 1675, 46675]],
    start: [[25000, 975, 25975], [50000, 1850, 51850], [75000, 2725, 77725]],
    premium: [[45000, 1675, 46675], [90000, 3250, 93250], [135000, 4825, 139825]]
  };
  for (const [offer, durations] of Object.entries(expected)) {
    durations.forEach(([subtotal, fees, total], index) => assert.deepEqual(payment.calculate(offer, index + 1), {subtotal, fees, total}));
  }
  assert.throws(() => payment.calculate('fit', 4), RangeError);
  assert.throws(() => payment.calculate('unknown', 1), RangeError);
});

test('fixed fees change from 50 to 100 FCFA at exactly 10,000 FCFA', () => {
  assert.equal(payment.calculateFees(5000), 225);
  assert.equal(payment.calculateFees(9999), 400);
  assert.equal(payment.calculateFees(10000), 450);
  assert.equal(payment.calculateFees(10001), 450);
  for (const invalid of [0,-1,NaN,Infinity,'10000',1.5]) assert.throws(() => payment.calculateFees(invalid), RangeError);
});

test('Congolese numbers accept national and international paste and detect requested operators', () => {
  for (const input of ['068086081', '06 808 60 81', '+242 06 808 60 81', '00242 06 808 60 81']) {
    assert.equal(payment.formatPhone(input), '06 808 60 81');
    assert.equal(payment.validPhone(input), true);
    assert.equal(payment.detectProvider(input), 'mtn');
  }
  for (const input of ['058086081', '048086081']) {
    assert.equal(payment.validPhone(input), true);
    assert.equal(payment.detectProvider(input), 'airtel');
  }
  for (const input of ['', '06', '06808608', '078086081', '0680860811']) assert.equal(payment.validPhone(input), false);
  assert.equal(payment.detectProvider('078086081'), null);
});

test('loyalty applies once every six purchases before rounding fees, not per month', () => {
  for (let previous = 0; previous < 13; previous++) {
    const reward = previous === 5 || previous === 11;
    for (const [id, plan] of Object.entries(payment.offers)) {
      for (const months of [1, 2, 3]) {
        const q = payment.quote(id, months, previous);
        assert.equal(q.subtotal, plan.price * months);
        assert.equal(q.discount, reward ? Math.round(q.subtotal * .15) : 0);
        assert.equal(q.net, q.subtotal - q.discount);
        assert.equal(q.total, q.net + payment.calculateFees(q.net));
      }
    }
  }
  assert.equal(payment.quote('fit',1,5).total,13296);
  assert.throws(()=>payment.quote('fit',1,-1), RangeError);
});
