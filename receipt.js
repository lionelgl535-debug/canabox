(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = factory(require('./assets/vendor/pdf-lib.min.js'), require('./payment-utils.js'));
  } else root.CanalboxReceipt = factory(root.PDFLib, root.CanalboxPayment);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (PDFLib, payment) {
  'use strict';
  const labels = {
    fr: {
      header: 'RÉABONNEMENT - CONGO', title: 'Reçu de paiement', subtitle: 'Votre connexion continue.', badge: 'SIMULATION', reference: 'RÉFÉRENCE', date: 'DATE ET HEURE - CONGO', offer: 'VOTRE OFFRE', box: 'NUMÉRO CANALBOX', duration: 'DURÉE', method: 'MOYEN DE PAIEMENT', phone: 'NUMÉRO DE TÉLÉPHONE', status: 'STATUT', simulated: 'Simulé, sans débit', fees: 'Frais', total: 'Total à payer', disclaimer: 'DOCUMENT DE DÉMONSTRATION', noteOne: 'Ce reçu correspond uniquement à une simulation de paiement.', noteTwo: 'Aucun montant débité. Aucun réabonnement réel effectué.', powered: 'Propulsé par Yano', subject: 'Reçu de démonstration CANALBOX - Yano'
    },
    en: {
      header: 'SUBSCRIPTION RENEWAL - CONGO', title: 'Payment receipt', subtitle: 'Your connection continues.', badge: 'SIMULATION', reference: 'REFERENCE', date: 'DATE AND TIME - CONGO', offer: 'YOUR PLAN', box: 'CANALBOX NUMBER', duration: 'DURATION', method: 'PAYMENT METHOD', phone: 'PHONE NUMBER', status: 'STATUS', simulated: 'Simulated, no charge', fees: 'Fees', total: 'Total to pay', disclaimer: 'DEMONSTRATION DOCUMENT', noteOne: 'This receipt records a simulated payment only.', noteTwo: 'No money was charged. No actual subscription was renewed.', powered: 'Powered by Yano', subject: 'CANALBOX - Yano demonstration receipt'
    }
  };
  const clean = value => String(value).replace(/[\u00a0\u202f]/g, ' ').replace(/[\u2010-\u2015]/g, '-').replace(/[‘’]/g, "'");

  async function create(data) {
    const lang = data.lang === 'en' ? 'en' : 'fr';
    const locale = lang === 'fr' ? 'fr-FR' : 'en-GB';
    const t = labels[lang];
    const date = new Date(data.completedAt);
    if (!/^[A-Z0-9]{6,16}$/.test(data.box) || !/^DEMO-YANO-[A-Z0-9-]+$/.test(data.reference) || !payment.validPhone(data.phone) || !['mtn','airtel'].includes(data.provider) || typeof data.completedAt !== 'string' || !Number.isFinite(date.getTime())) {
      throw new TypeError('Incomplete receipt data');
    }
    const amount = payment.calculate(data.offer, data.months);
    const offer = payment.offers[data.offer];
    const months = lang === 'fr' ? `${data.months} mois` : `${data.months} month${data.months > 1 ? 's' : ''}`;
    const money = value => clean(`${new Intl.NumberFormat(locale).format(value)} FCFA`);
    const doc = await PDFLib.PDFDocument.create();
    doc.setTitle(`${t.title} - ${data.reference}`);
    doc.setAuthor('Yano / CANALBOX Congo');
    doc.setSubject(t.subject);
    doc.setCreator('CANALBOX x Yano');
    doc.setCreationDate(date);
    doc.setModificationDate(date);
    doc.setLanguage(lang);
    const page = doc.addPage(PDFLib.PageSizes.A4);
    const {width, height} = page.getSize();
    const regular = await doc.embedFont(PDFLib.StandardFonts.Helvetica);
    const bold = await doc.embedFont(PDFLib.StandardFonts.HelveticaBold);
    const black = PDFLib.rgb(.06,.06,.06);
    const gray = PDFLib.rgb(.47,.47,.43);
    const light = PDFLib.rgb(.87,.87,.83);
    const white = PDFLib.rgb(1,1,1);
    const margin = 44;
    const rightEdge = width - margin;
    function text(value, x, top, size = 11, font = regular, color = black) {
      page.drawText(clean(value), {x, y:height-top-size, size, font, color});
    }
    function right(value, top, size = 11, font = regular, color = black) {
      const string = clean(value);
      text(string, rightEdge-font.widthOfTextAtSize(string,size), top, size, font, color);
    }
    function rect(x, top, w, h, color) {
      page.drawRectangle({x,y:height-top-h,width:w,height:h,color});
    }
    function rule(top) {
      page.drawLine({start:{x:margin,y:height-top},end:{x:rightEdge,y:height-top},thickness:.7,color:light});
    }
    function field(label, value, x, top, valueSize = 14) {
      text(label,x,top,8,regular,gray);
      text(value,x,top+19,valueSize,bold);
    }

    // Editorial black and white layout, drawn as vector text and shapes.
    rect(0,0,width,139,black);
    text('CANALBOX',margin,43,25,bold,white);
    right('Yano.',43,25,bold,white);
    text(t.header,margin,91,8.5,regular,PDFLib.rgb(.73,.73,.69));
    for (let i=0;i<4;i++) rect(rightEdge-45+i*13,89,5,16,white);

    text(t.title,margin,172,28,bold);
    text(t.subtitle,margin,213,10,regular,gray);
    const badgeWidth = 96;
    page.drawRectangle({x:rightEdge-badgeWidth,y:height-184-25,width:badgeWidth,height:25,borderColor:light,borderWidth:.8});
    text(t.badge,rightEdge-badgeWidth+17,192,8,bold);

    field(t.reference,data.reference,margin,251,10);
    right(t.date,251,8,regular,gray);
    const dateLabel = new Intl.DateTimeFormat(locale, {timeZone:'Africa/Brazzaville',day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(date);
    right(dateLabel,270,10,bold);
    rule(303);

    field(t.offer,`${offer.name} / ${offer.speed} Mb/s`,margin,328,15);
    field(t.box,data.box,315,328,15);
    field(t.duration,months,margin,389);
    field(t.method,data.provider==='mtn' ? 'MTN MoMo' : 'Airtel Money',315,389);
    field(t.phone,`+242 ${payment.formatPhone(data.phone)}`,margin,450,13);
    field(t.status,t.simulated,315,450,13);
    rule(505);

    text(`${money(offer.price)} x ${months}`,margin,530,11,regular,gray);
    right(money(amount.subtotal),530,12,bold);
    text(t.fees,margin,564,11,regular,gray);
    right(money(amount.fees),564,12,bold);
    rect(margin,604,width-2*margin,70,black);
    text(t.total,margin+20,633,12,regular,white);
    const total = money(amount.total);
    text(total,rightEdge-20-bold.widthOfTextAtSize(total,25),624,25,bold,white);

    text(t.disclaimer,margin,708,8,bold,gray);
    text(t.noteOne,margin,729,9,regular,gray);
    text(t.noteTwo,margin,745,9,regular,gray);
    rule(788);
    text('CANALBOX Congo',margin,804,8,regular,gray);
    right(t.powered,804,8,regular,gray);
    return doc.save();
  }
  return Object.freeze({create});
});
