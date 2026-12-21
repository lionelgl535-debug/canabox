(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = factory(require('./assets/vendor/pdf-lib.min.js'), require('./payment-utils.js'));
  } else root.CanalboxReceipt = factory(root.PDFLib, root.CanalboxPayment);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (PDFLib, payment) {
  'use strict';
  // Embedded for offline downloads, including when index.html is opened via file://.
  // Original vector paths from assets/canalbox-logo.svg (viewBox 0 0 131.051 62).
  const logoPaths = [
    "M78.356 62c-.227-1.255-.458-2.508-.68-3.763q-1.079-6.107-2.153-12.214l-2.09-11.844-2.1-11.875-2.15-12.214-.139-.788c.461-.085.914-.173 1.368-.253q10.38-1.827 20.761-3.652 9.807-1.729 19.614-3.467 5.265-.929 10.531-1.856a1.5 1.5 0 0 0 .217-.074h.205q.308 1.714.614 3.429 1.011 5.719 2.018 11.438l2.088 11.84 2.089 11.841 2.089 11.841c.124.7.272 1.4.41 2.1v.2c-.089.021-.177.045-.267.061q-3.97.7-7.94 1.394-6.9 1.217-13.791 2.438-7.469 1.318-14.937 2.628-6.745 1.187-13.489 2.381c-.691.122-1.377.271-2.066.405zm19.551-39.779a20.073 20.073 0 0 0-2.16.3 7.877 7.877 0 0 0-6.209 6.1 7.883 7.883 0 0 0 2.744 8.475 8.85 8.85 0 0 0 6.123 1.915 8.307 8.307 0 0 0 8.251-8.268 8 8 0 0 0-3.374-6.826 9.278 9.278 0 0 0-5.375-1.696zm-13.044 7.892c.1-.072.154-.121.216-.163a3.019 3.019 0 0 0 1.358-2.162 7.548 7.548 0 0 0 .049-1.567 3.365 3.365 0 0 0-3-3.3 8.516 8.516 0 0 0-1.427-.126c-1.893-.014-3.787-.006-5.68 0-.11 0-.221.009-.33.015v15.687c.093.006.16.016.227.016 2.122 0 4.243.019 6.364-.014a8.453 8.453 0 0 0 1.993-.254 4.108 4.108 0 0 0 3.2-2.956 5 5 0 0 0 .039-2.405 3.149 3.149 0 0 0-2.32-2.569c-.216-.07-.432-.129-.689-.203zm28.822-3.267c-.088-.142-.155-.244-.216-.351-.665-1.156-1.331-2.31-1.989-3.47a.4.4 0 0 0-.4-.243c-1.505.011-3.01 0-4.516.007a1.8 1.8 0 0 0-.242.036c.117.175.211.316.307.457q2.245 3.272 4.494 6.537a.422.422 0 0 1 0 .591q-2.845 3.851-5.665 7.72c-.076.1-.145.213-.255.376h.413c1.392 0 2.783-.006 4.174.007a.561.561 0 0 0 .527-.281c1.026-1.508 2.063-3.008 3.1-4.51.067-.1.138-.19.225-.309.095.141.166.243.234.347.986 1.493 1.975 2.986 2.953 4.484a.512.512 0 0 0 .5.267c1.4-.011 2.8 0 4.208 0 .109 0 .218-.012.392-.021-.1-.146-.168-.246-.237-.344q-2.736-3.866-5.478-7.728a.425.425 0 0 1 0-.591q2.35-3.343 4.68-6.7c.066-.095.125-.194.213-.334-1.654 0-3.238 0-4.822.01a.447.447 0 0 0-.3.209c-.511.836-1.008 1.681-1.509 2.522-.256.422-.513.847-.792 1.312z",
    "M0 30.796c.113-.7.177-1.4.345-2.082a8.036 8.036 0 0 1 7.647-6.207 10.538 10.538 0 0 1 4.994.9c1.035.475 1.034.486.835 1.594-.137.76-.284 1.521-.43 2.281-.025.129-.074.254-.128.436-.2-.123-.366-.225-.529-.32a6.192 6.192 0 0 0-5.267-.775 4.1 4.1 0 0 0-2.953 3.58 4.042 4.042 0 0 0 1.332 3.922 4.407 4.407 0 0 0 3.629.936 17.86 17.86 0 0 0 2.295-.631c.1-.029.206-.07.38-.129-.092.568-.172 1.07-.257 1.572-.11.65-.225 1.3-.34 1.951-.041.229-.094.434-.363.523a8.653 8.653 0 0 1-8.429-1.131 6.951 6.951 0 0 1-2.62-4.756c-.059-.393-.1-.789-.143-1.184z",
    "M40.838 31.88c.05-.283.108-.565.149-.851q.527-3.636 1.049-7.273c.024-.165.026-.336.286-.335 1.231.01 2.463 0 3.694.008a1.061 1.061 0 0 1 .2.05c-.087.637-.17 1.266-.259 1.895l-1.278 8.965c-.183 1.286-.37 2.571-.546 3.857-.03.218-.133.277-.34.276a203.005 203.005 0 0 0-3.49 0 .418.418 0 0 1-.413-.274q-2.176-3.872-4.359-7.742a9.1 9.1 0 0 0-.791-1.236c-.06.381-.123.76-.178 1.142q-.553 3.894-1.1 7.785c-.029.214-.109.292-.324.291a238.998 238.998 0 0 0-3.387 0c-.283 0-.357-.114-.32-.377q.5-3.5.982-7.006.5-3.571.995-7.143c.068-.494.068-.5.563-.5 1.187 0 2.372.009 3.558-.007a.533.533 0 0 1 .537.315q2.221 3.927 4.46 7.843c.065.114.14.221.21.331z",
    "M12.553 38.376c.06-.139.1-.252.158-.361l7.113-14.316a.464.464 0 0 1 .492-.3c1.438.012 2.874.014 4.311 0 .3 0 .41.107.47.391q1.5 7.116 3.021 14.232c.093.434.09.436-.35.438-1.049 0-2.1-.008-3.146 0a.333.333 0 0 1-.391-.312c-.152-.689-.33-1.373-.488-2.061a.3.3 0 0 0-.342-.279q-2.377.015-4.754 0a.516.516 0 0 0-.522.352c-.31.672-.619 1.346-.95 2.006a.5.5 0 0 1-.334.262c-1.38.016-2.759.008-4.139.006a.718.718 0 0 1-.149-.058zm7.394-5.854h3.219c-.356-1.6-.707-3.17-1.058-4.74h-.073z",
    "m45.708 38.452.5-1.335q2.559-6.661 5.113-13.324a.507.507 0 0 1 .565-.4c1.185.021 2.372.012 3.558 0a.366.366 0 0 1 .4.275q2.741 7.285 5.494 14.567c.019.051.028.106.054.2-.127.011-.233.026-.339.026-1.151 0-2.3-.008-3.454.008a.435.435 0 0 1-.489-.352c-.227-.655-.492-1.3-.726-1.951a.406.406 0 0 0-.449-.316q-2.376.013-4.754 0a.414.414 0 0 0-.456.31c-.246.661-.521 1.312-.764 1.974a.426.426 0 0 1-.467.336c-1.151-.014-2.3 0-3.454-.008-.091.011-.19-.001-.332-.01zm9.483-5.584-1.561-4.651-.082.008-1.589 4.644z",
    "M67.066 22.87v11.4c0 .44 0 .441.456.441 1.4 0 2.806.007 4.208 0 .289 0 .375.095.372.374a131.675 131.675 0 0 0 0 3.079c0 .259-.069.362-.349.362q-4.414-.012-8.828 0c-.278 0-.348-.105-.348-.363q.008-7.493 0-14.987c0-.205.018-.352.286-.35 1.312.008 2.623 0 3.935.006a1.819 1.819 0 0 1 .268.038z",
    "M97.957 35.041a4.363 4.363 0 0 1-4.4-4.44 4.408 4.408 0 0 1 4.4-4.354 4.371 4.371 0 0 1 4.422 4.389 4.4 4.4 0 0 1-4.422 4.405z",
    "M80.124 31.957c.878.068 1.708.092 2.522.213a1.328 1.328 0 0 1 1.19 1.26 1.333 1.333 0 0 1-.947 1.58 12.013 12.013 0 0 1-1.972.307 6.616 6.616 0 0 1-.793.006v-3.366z",
    "M80.141 29.017v-3.148a13.638 13.638 0 0 1 1.694.215 1.241 1.241 0 0 1 .922 1.387 1.228 1.228 0 0 1-.939 1.34 13.875 13.875 0 0 1-1.677.206z"
  ];
  // Static QR for https://www.canalbox.cg/ (error correction M, no customer data).
  const websiteQR = [
    "1111111010110000101111111",
    "1000001011000110001000001",
    "1011101001101100001011101",
    "1011101011101110001011101",
    "1011101001001111101011101",
    "1000001001100010001000001",
    "1111111010101010101111111",
    "0000000011111000000000000",
    "1011011100001010101001011",
    "1101100110001110110100010",
    "1111101010100010000100000",
    "0101110010101101011001100",
    "1011001001000100011110111",
    "0000010010110111101110001",
    "0110101110001010010010110",
    "1001100000101001010110001",
    "0001001111010100111111111",
    "0000000010001100100010101",
    "1111111011011100101010111",
    "1000001010001001100010010",
    "1011101001010010111111001",
    "1011101011101000101011111",
    "1011101010111100011010110",
    "1000001000011110011010100",
    "1111111011011100000111111"
  ];

  const clean = value => String(value).replace(/[\u00a0\u202f]/g, ' ').replace(/[\u2010-\u2015]/g, '-').replace(/[‘’]/g, "'");

  async function create(data) {
    const lang = data.lang === 'en' ? 'en' : 'fr';
    const locale = lang === 'fr' ? 'fr-FR' : 'en-GB';
    const t = (fr, en) => lang === 'fr' ? fr : en;
    const date = new Date(data.completedAt);
    if (!/^[A-Z0-9]{6,16}$/.test(data.box) || !/^DEMO-(?:CB|YANO)-[A-Z0-9-]+$/.test(data.reference) || !payment.validPhone(data.phone) || !['mtn','airtel'].includes(data.provider) || typeof data.completedAt !== 'string' || !Number.isFinite(date.getTime())) {
      throw new TypeError('Incomplete receipt data');
    }
    const amount = payment.quote(data.offer, data.months, data.previous ?? 0);
    const offer = payment.offers[data.offer];
    const months = lang === 'fr' ? `${data.months} mois` : `${data.months} month${data.months > 1 ? 's' : ''}`;
    const money = value => clean(`${new Intl.NumberFormat(locale).format(value)} FCFA`);
    const doc = await PDFLib.PDFDocument.create();
    doc.setTitle(t('Reçu de démonstration', 'Demo receipt') + ' · ' + data.reference);
    doc.setAuthor('CANALBOX Congo');
    doc.setSubject(t('Simulation de réabonnement fibre', 'Simulated fibre renewal'));
    doc.setCreator('CANALBOX Congo');
    doc.setCreationDate(date);
    doc.setModificationDate(date);
    doc.setLanguage(lang);

    const page = doc.addPage(PDFLib.PageSizes.A4);
    const { width, height } = page.getSize();
    const book = await doc.embedFont(PDFLib.StandardFonts.TimesRoman);
    const bold = await doc.embedFont(PDFLib.StandardFonts.TimesRomanBold);
    const black = PDFLib.rgb(0, 0, 0);
    const gray = PDFLib.rgb(.91, .92, .94);
    const light = PDFLib.rgb(.967, .97, .975);
    const left = 48, right = width - left, inner = left + 10, end = right - 10;

    // Coordinates follow the reference receipt, measured down to each baseline.
    function text(value, x, top, size = 12, font = book, align = 'left', color = black) {
      const str = clean(value);
      const w = font.widthOfTextAtSize(str, size);
      const offset = align === 'right' ? w : align === 'center' ? w / 2 : 0;
      page.drawText(str, { x: x - offset, y: height - top, size, font, color });
    }
    function rule(top, thickness = .65) {
      page.drawLine({start:{x:left,y:height-top}, end:{x:right,y:height-top}, thickness, color:black});
    }
    function shade(x, top, w, h, color) {
      page.drawRectangle({x, y:height-top-h, width:w, height:h, color});
    }

    const logoWidth = 154;
    for (const path of logoPaths) {
      page.drawSvgPath(path, {x:end-logoWidth, y:height-55, scale:logoWidth/131.051, color:black});
    }
    text(t('REÇU','RECEIPT'),inner,109,54,bold);
    text(t('N° ','No. ')+data.reference,inner,162,13,bold);
    const localDate = new Intl.DateTimeFormat('en-GB', {
      timeZone:'Africa/Brazzaville', day:'2-digit', month:'2-digit', year:'numeric',
      hour:'2-digit', minute:'2-digit', second:'2-digit', hourCycle:'h23'
    }).format(date).replace(',', '');
    text(localDate+' (Brazzaville)',end,162,11.5,book,'right');
    rule(184,1.2);

    text(t('ÉMETTEUR','ISSUER'),inner,225,12,bold);
    text('CANALBOX Congo',inner,250,14,bold);
    text(t('Réabonnement fibre','Fibre renewal'),inner,270);
    text(t('Internet illimité','Unlimited internet'),inner,288);
    text(t('DESTINATAIRE','RECIPIENT'),end,225,12,bold,'right');
    const name = String(data.name || '').replace(/[\u0000-\u001f\u007f]/g,' ').trim().slice(0,100);
    if (name) {
      try {
        const size = Math.min(14, 238 / bold.widthOfTextAtSize(name, 1));
        if (size < 9) throw new Error('Wide name');
        text(name,end,249,size,bold,'right');
      } catch {
        // Keep scripts outside WinAnsi intact, using the browser's font fallback.
        const canvas = document.createElement('canvas');
        canvas.width = 1440; canvas.height = 126;
        const ctx = canvas.getContext('2d');
        ctx.font = 'bold 78px Georgia, serif';
        ctx.textAlign = 'right';
        ctx.fillText(name,1430,88,1420);
        const image = await doc.embedPng(canvas.toDataURL());
        page.drawImage(image,{x:end-240,y:height-255,width:240,height:21});
      }
    }
    const offset = name ? 18 : 0;
    text(t('Abonné n° ','Subscriber No. ')+data.box,end,250+offset,name?12:14,bold,'right');
    text(t('Offre ','Plan · ')+offer.name,end,270+offset,12,book,'right');
    text(t('Durée','Duration')+' · '+months,end,288+offset,12,book,'right');

    const monthly = 291, period = 389;
    shade(left,337,right-left,33,gray);
    shade(left,370,351-left,72,light);
    shade(430,370,right-430,72,light);
    text('Description',inner,358,11.5,bold);
    text(t('Prix mensuel','Monthly price'),monthly,358,11.5,bold,'center');
    text(t('Durée','Duration'),period,358,11.5,bold,'center');
    text('Total',end,358,11.5,bold,'right');
    rule(370);
    text('CANALBOX '+offer.name,inner,401,13.5,bold);
    text(t('Internet illimité','Unlimited internet')+' · '+offer.speed+' Mb/s',inner,420,11);
    text(money(offer.price),monthly,411,12,book,'center');
    text(months,period,411,12,book,'center');
    text(money(amount.subtotal),end,411,12.5,bold,'right');
    rule(442);

    text(t('RÈGLEMENT SIMULÉ','SIMULATED PAYMENT'),inner,490,13,bold);
    text(data.provider==='mtn' ? 'MTN MoMo' : 'Airtel Money',inner,516,13,bold);
    text('+242 '+payment.formatPhone(data.phone),inner,536);
    const totalsLeft = 268;
    text(t('Abonnement','Subscription'),totalsLeft,490,12,bold);
    text(money(amount.subtotal),end,490,12,book,'right');
    const shift = amount.discount ? 26 : 0;
    if (amount.discount) {
      text(t('Remise fidélité (15 %)','Loyalty discount (15%)'),totalsLeft,516,12,bold);
      text('- '+money(amount.discount),end,516,12,book,'right');
    }
    text(t('Frais','Fees'),totalsLeft,516+shift,12,bold);
    text(money(amount.fees),end,516+shift,12,book,'right');
    shade(totalsLeft-10,535+shift,right-totalsLeft+10,40,gray);
    text(t('TOTAL PAYÉ (SIMULATION)','TOTAL PAID (SIMULATION)'),totalsLeft,560+shift,11.5,bold);
    text(money(amount.total),end,560+shift,14,bold,'right');
    text(t('Démonstration uniquement. Aucun débit ni réabonnement réel.',
           'Demonstration only. No charge or actual renewal.'),inner,628,10,book,'left',PDFLib.rgb(.32,.32,.32));

    rule(674);
    text(t('Service client','Customer service'),inner,731,13,bold);
    text('5500',inner,764,28,bold,'left',PDFLib.rgb(88/255,52/255,199/255));
    const cell = 3, qrSize = (websiteQR.length + 8) * cell, qrX = right - qrSize;
    text('CANALBOX Congo',qrX-8,732,13,bold,'right');
    text('canalbox.cg',qrX-8,752,12,book,'right');
    // Four blank modules on each side keep the QR readable when printed.
    websiteQR.forEach((row, y) => {
      for (const run of row.matchAll(/1+/g)) {
        shade(qrX+(4+run.index)*cell,690+(4+y)*cell,run[0].length*cell,cell,black);
      }
    });
    return doc.save();
  }
  return Object.freeze({create});
});
