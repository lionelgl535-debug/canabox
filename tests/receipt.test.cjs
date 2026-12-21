const test = require('node:test');
const assert = require('node:assert/strict');
const { PDFDocument } = require('../assets/vendor/pdf-lib.min.js');
const receipt = require('../receipt.js');

const data = {lang:'fr',box:'0123564',offer:'fit',months:1,phone:'068086081',provider:'mtn',reference:'DEMO-CB-TEST2026',completedAt:'2026-12-15T13:30:00.000Z'};

test('French and English receipts are valid single-page A4 PDFs with a stable transaction date', async () => {
  for (const lang of ['fr','en']) {
    const bytes = await receipt.create({...data,lang});
    const pdf = await PDFDocument.load(bytes);
    assert.equal(pdf.getPageCount(),1);
    assert.equal(pdf.getAuthor(), "CANALBOX Congo");
    assert.doesNotMatch(pdf.getTitle(), /Yano|SpeedPay/i);
    assert.ok(Math.abs(pdf.getPage(0).getWidth()-595.28)<.1);
    assert.match(pdf.getTitle(),/DEMO-CB-TEST2026/);
    assert.equal(pdf.getCreationDate().toISOString(),data.completedAt);
  }
});

test('a receipt cannot be generated without a completed demonstration reference', async () => {
  await assert.rejects(receipt.create({...data,reference:''}),TypeError);
  await assert.rejects(receipt.create({...data,completedAt:null}),TypeError);
});
