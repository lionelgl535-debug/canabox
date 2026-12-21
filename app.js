(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const U = window.CanalboxPayment;
  const state = { lang: 'fr', step: 0, box: '', offer: 'fit', months: 1, phone: '', provider: null, transitioning: false, paying: false, reference: '', completedAt: null };
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const copy = {
    fr: {
      pageTitle: 'Réabonnez-vous — CANALBOX Congo', skip: 'Aller au formulaire', backSite: 'Retour au site', back: 'Retour', unlimited: 'ILLIMITÉ.', intro: 'Votre connexion continue.', subscriberSpace: 'CANALBOX — ESPACE ABONNÉ', campaignTitle: 'Votre connexion passe à la vitesse supérieure !', renewal: 'RÉABONNEMENT', stepBox: 'Ma box', stepPlan: 'Mon offre', stepPay: 'Paiement', boxTitle: 'Réabonnez-vous.', boxLabel: 'Votre numéro CANALBOX', boxHint: 'Saisissez votre numéro sans le préfixe ALCL / ZTEG.', forgotTitle: 'Numéro d’abonnement oublié ?', boxValidate: 'Continuer', loyalty: 'Remise fidélité (15 %)', stale: 'Le compte a changé. Rechargez la page pour actualiser votre remise.', privacy: 'Vos données restent confidentielles.', planTitle: 'À votre rythme.', planIntro: 'Votre offre. Votre durée. Votre liberté.', edit: 'Modifier', offerLabel: 'Choisissez votre offre', perMonth: '/mois', durationLabel: 'Durée du réabonnement', phoneLabel: 'Votre numéro Mobile Money', phoneHint: '9 chiffres, commençant par 06, 05 ou 04.', providerLabel: 'Moyen de paiement', mtnPrefix: 'Numéros 06', airtelPrefix: 'Numéros 05 / 04', operatorHint: 'L’opérateur est sélectionné automatiquement.', next: 'Suivant', reviewTitle: 'Tout est prêt.', reviewIntro: 'Un dernier regard avant de continuer.', yourOffer: 'VOTRE OFFRE', boxLabelShort: 'Numéro CANALBOX', paymentVia: 'Paiement via', phoneLabelShort: 'Numéro de téléphone', fees: 'Frais', total: 'Total à payer', pay: 'Payez', demoNote: 'Simulation de paiement. Aucun montant ne sera débité.', editDetails: 'Modifier mes informations', simulation: 'SIMULATION', processingTitle: 'Un petit instant.', processingOne: 'Préparation de votre paiement…', processingTwo: 'Simulation de la confirmation Mobile Money…', processingThree: 'Finalisation de votre récapitulatif…', simulationDone: 'SIMULATION TERMINÉE', successTitle: 'Et c’est reparti.', successIntro: 'Votre paiement a été simulé avec succès.', reference: 'Référence de démonstration', successNote: 'Aucun débit ni réabonnement réel n’a été effectué.', restart: 'Nouveau réabonnement', downloadReceipt: 'Télécharger le reçu PDF', receiptPreparing: 'Préparation du reçu…', receiptReady: 'Votre reçu PDF est prêt.', receiptError: 'Le reçu n’a pas pu être préparé. Veuillez réessayer.', footerSignature: 'La fibre nous rapproche.', needHelp: 'Besoin d’un coup de main ?', letsFind: 'RETROUVONS-NOUS', forgotDescription: 'Renseignez le numéro de téléphone associé à votre abonnement.', recoveryPhone: 'Votre numéro de téléphone', findNumber: 'Retrouver mon numéro', sampleNumber: 'Numéro d’exemple pour la démonstration', useNumber: 'Utiliser ce numéro', agencyNote: 'Si vous ne vous souvenez pas du numéro de téléphone fourni, passez en agence.', findAgency: 'Trouver une agence', recoveryDemo: 'Démonstration : aucun compte client n’est consulté.', languageLabel: 'Choisir la langue', languageList: 'Langue', stepsLabel: 'Étapes du réabonnement', close: 'Fermer', boxPlaceholder: 'Ex. B1234567', boxEmpty: 'Entrez votre numéro CANALBOX pour continuer.', boxPrefix: 'Retirez le préfixe ALCL, ZTEG ou ZTE. Saisissez uniquement le numéro qui suit.', boxInvalid: 'Saisissez un numéro de 6 à 16 lettres ou chiffres.', phoneInvalid: 'Saisissez un numéro congolais à 9 chiffres commençant par 06, 05 ou 04.', providerInvalid: 'Sélectionnez l’opérateur correspondant au numéro saisi.', detected: '{provider} sélectionné automatiquement.', checking: 'Préparation…', unlimitedInternet: 'Internet illimité', successSummary: 'Offre {offer} · {months} · Box {box}'
    },
    en: {
      pageTitle: 'Renew your subscription — CANALBOX Congo', skip: 'Skip to the form', backSite: 'Back to website', back: 'Back', unlimited: 'UNLIMITED.', intro: 'Your connection continues.', subscriberSpace: 'CANALBOX — SUBSCRIBER SPACE', campaignTitle: 'Your connection shifts into high gear!', renewal: 'SUBSCRIPTION RENEWAL', stepBox: 'My box', stepPlan: 'My plan', stepPay: 'Payment', boxTitle: 'Stay connected.', boxLabel: 'Your CANALBOX number', boxHint: 'Enter your number without the ALCL / ZTEG prefix.', forgotTitle: 'Forgot your subscription number?', boxValidate: 'Continue', loyalty: 'Loyalty discount (15%)', stale: 'Account changed. Reload the page to refresh your discount.', privacy: 'Your information stays confidential.', planTitle: 'At your own pace.', planIntro: 'Your plan. Your duration. Your freedom.', edit: 'Edit', offerLabel: 'Choose your plan', perMonth: '/month', durationLabel: 'Subscription duration', phoneLabel: 'Your Mobile Money number', phoneHint: '9 digits, starting with 06, 05 or 04.', providerLabel: 'Payment method', mtnPrefix: '06 numbers', airtelPrefix: '05 / 04 numbers', operatorHint: 'Your operator is selected automatically.', next: 'Next', reviewTitle: 'All set.', reviewIntro: 'One last look before you continue.', yourOffer: 'YOUR PLAN', boxLabelShort: 'CANALBOX number', paymentVia: 'Payment via', phoneLabelShort: 'Phone number', fees: 'Fees', total: 'Total to pay', pay: 'Pay', demoNote: 'Payment simulation. No money will be charged.', editDetails: 'Edit my details', simulation: 'SIMULATION', processingTitle: 'Just a moment.', processingOne: 'Preparing your payment…', processingTwo: 'Simulating Mobile Money confirmation…', processingThree: 'Finalising your summary…', simulationDone: 'SIMULATION COMPLETE', successTitle: 'You’re all set.', successIntro: 'Your payment was successfully simulated.', reference: 'Demo reference', successNote: 'No actual charge or subscription renewal has taken place.', restart: 'Start a new renewal', downloadReceipt: 'Download PDF receipt', receiptPreparing: 'Preparing your receipt…', receiptReady: 'Your PDF receipt is ready.', receiptError: 'Your receipt could not be prepared. Please try again.', footerSignature: 'Fibre brings us together.', needHelp: 'Need a hand?', letsFind: 'LET’S RECONNECT', forgotDescription: 'Enter the phone number associated with your subscription.', recoveryPhone: 'Your phone number', findNumber: 'Find my number', sampleNumber: 'Sample number for this demonstration', useNumber: 'Use this number', agencyNote: 'If you do not remember the phone number you provided, please visit a branch.', findAgency: 'Find a branch', recoveryDemo: 'Demonstration: no customer account is accessed.', languageLabel: 'Choose your language', languageList: 'Language', stepsLabel: 'Renewal steps', close: 'Close', boxPlaceholder: 'e.g. B1234567', boxEmpty: 'Enter your CANALBOX number to continue.', boxPrefix: 'Remove the ALCL, ZTEG or ZTE prefix. Enter only the number that follows.', boxInvalid: 'Enter a number containing 6 to 16 letters or digits.', phoneInvalid: 'Enter a 9-digit Congolese number starting with 06, 05 or 04.', providerInvalid: 'Select the operator matching your phone number.', detected: '{provider} selected automatically.', checking: 'Preparing…', unlimitedInternet: 'Unlimited internet', successSummary: '{offer} plan · {months} · Box {box}'
    }
  };
  const t = (key, values = {}) => Object.entries(values).reduce((text, [name, value]) => text.replaceAll(`{${name}}`, value), copy[state.lang][key] || key);
  const monthLabel = (months) => state.lang === 'fr' ? `${months} mois` : `${months} month${months > 1 ? 's' : ''}`;
  const money = (amount) => `${new Intl.NumberFormat(state.lang === 'fr' ? 'fr-FR' : 'en-GB').format(amount)} FCFA`;
  const providerName = (id) => id === 'mtn' ? 'MTN MoMo' : 'Airtel Money';
  const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));
  let processingKey = 'processingOne';
  let recoveryTimer;
  let recoveryBusy = false;
  let lastModalFocus;
  let receiptBusy = false;
  let purchase = null;
  function prefill() {
    const user = Members.user;
    $('#box-number').value = user?.box || '';
    const phone = user?.phone || '';
    $('#phone-number').value = phone.startsWith('+242') && U.validPhone(phone) ? U.formatPhone(phone) : '';
    $('#phone-number').dispatchEvent(new Event('input'));
  }

  function setError(element, key, field) {
    element.dataset.errorKey = key || '';
    element.textContent = key ? t(key) : '';
    element.hidden = !key;
    if (field) {
      if (key) field.setAttribute('aria-invalid', 'true');
      else field.removeAttribute('aria-invalid');
    }
  }

  function updateSummary() {
    const offer = U.offers[state.offer];
    const amounts = U.quote(state.offer, state.months, purchase?.previous ?? Members.user?.count ?? 0);
    $('#loyalty-line').hidden = !amounts.discount;
    $('#review-discount').textContent = '− ' + money(amounts.discount);
    $$('[data-box-display]').forEach(el => el.textContent = state.box);
    $('#review-offer').textContent = offer.name;
    $('#review-speed').textContent = `${offer.speed} Mb/s · ${t('unlimitedInternet')}`;
    $('#review-duration').textContent = monthLabel(state.months);
    $('#review-provider').textContent = state.provider ? providerName(state.provider) : '—';
    $('#review-phone').textContent = `+242 ${U.formatPhone(state.phone)}`;
    $('#review-calculation').textContent = `${money(offer.price)} × ${monthLabel(state.months)}`;
    ['subtotal', 'fees', 'total'].forEach(key => $(`#review-${key}`).textContent = money(amounts[key]));
    $('#success-amount').textContent = money(amounts.total);
    $('#success-summary').textContent = t('successSummary', { offer: offer.name, months: monthLabel(state.months), box: state.box });
    $('#success-reference').textContent = state.reference;
  }

  function updateOperatorStatus() {
    const inferred = U.detectProvider($('#phone-number').value);
    const automatic = state.provider && inferred === state.provider;
    $('#operator-status').textContent = automatic ? t('detected', { provider: providerName(state.provider) }) : t('operatorHint');
    $('#operator-status').classList.toggle('is-detected', Boolean(automatic));
  }

  function translate() {
    document.documentElement.lang = state.lang;
    Members.status();
    document.title = t('pageTitle');
    $$('[data-i18n]').forEach(el => el.textContent = t(el.dataset.i18n));
    $('#language-value').textContent = state.lang.toUpperCase();
    $('#language-button').setAttribute('aria-label', t('languageLabel'));
    $('#language-options').setAttribute('aria-label', t('languageList'));
    $('.flow-progress').setAttribute('aria-label', t('stepsLabel'));
    $('#forgot-close').setAttribute('aria-label', t('close'));
    $('#box-number').placeholder = t('boxPlaceholder');
    $('#duration-value').textContent = monthLabel(state.months);
    $$('[data-month]').forEach(el => el.textContent = monthLabel(Number(el.dataset.month)));
    $$('[data-error-key]').forEach(el => { if (el.dataset.errorKey) el.textContent = t(el.dataset.errorKey); });
    if (recoveryBusy) $('#recovery-submit span').textContent = t('checking');
    if (state.paying) $('#processing-status').textContent = t(processingKey);
    if (receiptBusy) $('#receipt-button span').textContent = t('receiptPreparing');
    if ($('#receipt-status').dataset.statusKey) $('#receipt-status').textContent = t($('#receipt-status').dataset.statusKey);
    updateSummary();
    updateOperatorStatus();
    updateBackNavigation();
  }

  function updateBackNavigation() {
    const link = $('#flow-back');
    $('span:last-child', link).textContent = t(state.step === 4 ? 'restart' : state.step === 1 || state.step === 2 ? 'back' : 'backSite');
    link.href = state.step === 4 ? '#flow-content' : 'https://www.canalbox.cg/';
    if (state.step === 3) link.setAttribute('aria-disabled', 'true');
    else link.removeAttribute('aria-disabled');
  }

  function updateProgress() {
    const current = Math.min(state.step, 2);
    $('.renewal-card').setAttribute('aria-labelledby', $('h2', $(`[data-step="${state.step}"]`)).id);
    updateBackNavigation();
    $('#accountEntry').hidden = state.step !== 0 && !(state.step === 4 && Members.user);
    $$('[data-progress]').forEach(el => {
      const step = Number(el.dataset.progress);
      const completed = step < current || state.step === 4;
      el.classList.toggle('is-current', step === current && state.step !== 4);
      el.classList.toggle('is-complete', completed);
      $('.step-dot', el).textContent = completed ? '✓' : String(step + 1);
      if (step === current) el.setAttribute('aria-current', 'step');
      else el.removeAttribute('aria-current');
    });
  }

  async function transitionTo(target, direction = 1) {
    if (state.transitioning) return;
    state.transitioning = true;
    closeSelects();
    const shell = $('#flow-shell');
    const oldStep = $(`[data-step="${state.step}"]`);
    const newStep = $(`[data-step="${target}"]`);
    const oldHeight = shell.getBoundingClientRect().height;
    shell.style.height = `${oldHeight}px`;
    shell.classList.add('is-transitioning');
    $('#flow-content').setAttribute('aria-busy', 'true');
    if (!reducedMotion.matches) {
      await oldStep.animate([{opacity:1, transform:'translateX(0)'}, {opacity:0, transform:`translateX(${-direction * 16}px)`}], {duration:150, easing:'ease-in', fill:'forwards'}).finished;
    }
    oldStep.hidden = true;
    oldStep.getAnimations().forEach(animation => animation.cancel());
    newStep.hidden = false;
    state.step = target;
    updateProgress();
    const newHeight = newStep.getBoundingClientRect().height;
    if (!reducedMotion.matches) {
      await Promise.all([
        shell.animate([{height:`${oldHeight}px`}, {height:`${newHeight}px`}], {duration:300, easing:'cubic-bezier(.22,1,.36,1)', fill:'forwards'}).finished,
        newStep.animate([{opacity:0, transform:`translateX(${direction * 20}px)`}, {opacity:1, transform:'translateX(0)'}], {duration:310, easing:'cubic-bezier(.22,1,.36,1)'}).finished
      ]);
    }
    shell.getAnimations().forEach(animation => animation.cancel());
    shell.style.height = '';
    shell.classList.remove('is-transitioning');
    $('#flow-content').removeAttribute('aria-busy');
    state.transitioning = false;
    const heading = $('h2', newStep);
    heading.focus({preventScroll:true});
    if (heading.getBoundingClientRect().top < 30 || heading.getBoundingClientRect().bottom > innerHeight - 80) {
      $('.form-panel').scrollIntoView({block:'start', behavior:reducedMotion.matches ? 'instant' : 'smooth'});
    }
  }

  // Custom listboxes: pointer, keyboard, focus return and dismissal.
  function closeSelects(except) {
    $$('.custom-select').forEach(select => {
      if (select === except) return;
      $('.select-trigger', select).setAttribute('aria-expanded', 'false');
      $('.select-options', select).hidden = true;
    });
  }
  $$('.custom-select').forEach(select => {
    const trigger = $('.select-trigger', select);
    const list = $('.select-options', select);
    const options = $$('[role="option"]', list);
    const open = (focusLast = false) => {
      closeSelects(select);
      list.hidden = false;
      trigger.setAttribute('aria-expanded', 'true');
      (focusLast ? options.at(-1) : options.find(option => option.getAttribute('aria-selected') === 'true') || options[0]).focus();
    };
    trigger.addEventListener('click', () => trigger.getAttribute('aria-expanded') === 'true' ? closeSelects() : open());
    trigger.addEventListener('keydown', event => {
      if (['ArrowDown', 'ArrowUp'].includes(event.key)) { event.preventDefault(); open(event.key === 'ArrowUp'); }
    });
    options.forEach(option => option.addEventListener('click', () => {
      options.forEach(item => item.setAttribute('aria-selected', String(item === option)));
      if (select.dataset.select === 'language') state.lang = option.dataset.value;
      else state.months = Number(option.dataset.value);
      closeSelects();
      translate();
      trigger.focus({preventScroll:true});
    }));
    list.addEventListener('keydown', event => {
      const index = options.indexOf(document.activeElement);
      if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
        event.preventDefault();
        const next = event.key === 'Home' ? 0 : event.key === 'End' ? options.length - 1 : (index + (event.key === 'ArrowDown' ? 1 : -1) + options.length) % options.length;
        options[next].focus();
      }
      if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); closeSelects(); trigger.focus(); }
      if (event.key === 'Tab') closeSelects();
    });
    select.addEventListener('focusout', event => { if (!select.contains(event.relatedTarget)) closeSelects(); });
  });
  document.addEventListener('click', event => { if (!event.target.closest('.custom-select')) closeSelects(); });

  $('#renewal-form').addEventListener('submit', event => {
    event.preventDefault();
    if (state.transitioning) return;
    const input = $('#box-number');
    const number = input.value.trim().replace(/[\s-]+/g, '').toUpperCase();
    const error = !number ? 'boxEmpty' : /^(ALCL|ZTEG|ZTE)/.test(number) ? 'boxPrefix' : !/^[A-Z0-9]{6,16}$/.test(number) ? 'boxInvalid' : null;
    setError($('#box-error'), error, input);
    if (error) { input.focus(); return; }
    state.box = input.value = number;
    updateSummary();
    transitionTo(1);
  });
  $('#box-number').addEventListener('input', () => setError($('#box-error'), null, $('#box-number')));

  function bindPhone(input, onChange) {
    input.addEventListener('keydown', event => {
      if (input.selectionStart !== input.selectionEnd) return;
      const caret = input.selectionStart;
      if (event.key === 'Backspace' && input.value[caret - 1] === ' ') input.setSelectionRange(caret - 1, caret - 1);
      if (event.key === 'Delete' && input.value[caret] === ' ') input.setSelectionRange(caret + 1, caret + 1);
    });
    input.addEventListener('input', () => {
      const raw = input.value;
      let digitsBeforeCaret = raw.slice(0, input.selectionStart).replace(/\D/g, '').length;
      const rawDigits = raw.replace(/\D/g, '');
      if (rawDigits.startsWith('00242')) digitsBeforeCaret -= 5;
      else if (rawDigits.startsWith('242')) digitsBeforeCaret -= 3;
      input.value = U.formatPhone(raw);
      let caret = 0;
      let seen = 0;
      while (caret < input.value.length && seen < Math.max(0, digitsBeforeCaret)) { if (/\d/.test(input.value[caret])) seen++; caret++; }
      input.setSelectionRange(caret, caret);
      onChange();
    });
  }
  bindPhone($('#phone-number'), () => {
    state.phone = U.phoneDigits($('#phone-number').value);
    state.provider = U.detectProvider(state.phone);
    $$('input[name="provider"]').forEach(input => input.checked = input.value === state.provider);
    setError($('#phone-error'), null, $('#phone-number'));
    updateOperatorStatus();
  });
  bindPhone($('#recovery-phone'), () => setError($('#recovery-error'), null, $('#recovery-phone')));
  $$('input[name="offer"]').forEach(input => input.addEventListener('change', () => { state.offer = input.value; updateSummary(); }));
  $$('input[name="provider"]').forEach(input => input.addEventListener('change', () => { state.provider = input.value; setError($('#phone-error'), null, $('#phone-number')); updateOperatorStatus(); }));
  $('#plan-form').addEventListener('submit', event => {
    event.preventDefault();
    state.phone = U.phoneDigits($('#phone-number').value);
    const error = !U.validPhone(state.phone) ? 'phoneInvalid' : state.provider !== U.detectProvider(state.phone) ? 'providerInvalid' : null;
    setError($('#phone-error'), error, $('#phone-number'));
    if (error) { $('#phone-number').focus(); return; }
    updateSummary();
    transitionTo(2);
  });
  $$('[data-back]').forEach(button => button.addEventListener('click', () => { if (!state.paying) transitionTo(Number(button.dataset.back), -1); }));
  $('#flow-back').addEventListener('click', event => {
    if (state.transitioning || state.step === 3) { event.preventDefault(); return; }
    if (state.step === 4) { event.preventDefault(); resetRenewal(); return; }
    if (state.step === 1 || state.step === 2) {
      event.preventDefault();
      transitionTo(state.step - 1, -1);
    }
  });

  $('#pay-button').addEventListener('click', async () => {
    if (state.paying || state.transitioning) return;
    state.paying = true;
    $('#account-error').hidden = true;
    document.body.classList.add('checkout-busy');
    const customer = Members.user;
    const previous = customer?.count ?? 0;
    const quoted = U.quote(state.offer, state.months, previous);
    processingKey = 'processingOne';
    $('#processing-status').textContent = t(processingKey);
    await transitionTo(3);
    await sleep(850);
    processingKey = 'processingTwo';
    $('#processing-status').textContent = t(processingKey);
    await sleep(1000);
    processingKey = 'processingThree';
    $('#processing-status').textContent = t(processingKey);
    await sleep(700);
    state.reference = `DEMO-CB-${Date.now().toString(36).toUpperCase()}`;
    state.completedAt = new Date().toISOString();
    purchase = {previous, name:customer ? customer.firstname + ' ' + customer.lastname : ''};
    try {
      if (customer !== Members.user) throw new Error('Account changed');
      if (customer) await Members.record({reference:state.reference, day:Membership.today(),
        months:state.months, offer:state.offer, box:state.box, total:quoted.total, discount:quoted.discount});
    } catch {
      purchase = null;
      state.reference = state.completedAt = '';
      state.paying = false;
      document.body.classList.remove('checkout-busy');
      setError($('#account-error'), 'stale');
      await transitionTo(2, -1);
      return;
    }
    document.body.classList.remove('checkout-busy');
    updateSummary();
    await transitionTo(4);
    state.paying = false;
  });
  async function resetRenewal() {
    if (state.paying || state.transitioning) return;
    purchase = null;
    $('#account-error').hidden = true;
    if (state.transitioning) return;
    state.box = ''; state.phone = ''; state.provider = null; state.offer = 'fit'; state.months = 1; state.reference = ''; state.completedAt = null;
    $('#renewal-form').reset(); $('#plan-form').reset();
    prefill();
    $$('#duration-options [role="option"]').forEach(option => option.setAttribute('aria-selected', String(option.dataset.value === '1')));
    setError($('#box-error'), null, $('#box-number')); setError($('#phone-error'), null, $('#phone-number'));
    translate();
    $('#receipt-status').hidden = true;
    $('#receipt-status').dataset.statusKey = '';
    if (state.step !== 0) await transitionTo(0, -1);
    else updateProgress();
  }

  $('#receipt-button').addEventListener('click', async () => {
    if (receiptBusy || state.step !== 4 || !state.reference || !state.completedAt) return;
    receiptBusy = true;
    const button = $('#receipt-button');
    const status = $('#receipt-status');
    button.disabled = true;
    button.setAttribute('aria-busy', 'true');
    $('span', button).textContent = t('receiptPreparing');
    status.hidden = true;
    const receipt = {
      lang: state.lang, box: state.box, offer: state.offer, months: state.months,
      phone: state.phone, provider: state.provider, reference: state.reference,
      completedAt: state.completedAt, previous: purchase?.previous || 0, name: purchase?.name || ''
    };
    try {
      const bytes = await window.CanalboxReceipt.create(receipt);
      const url = URL.createObjectURL(new Blob([bytes], {type:'application/pdf'}));
      const link = document.createElement('a');
      link.href = url;
      link.download = `CANALBOX-${receipt.reference}.pdf`;
      link.hidden = true;
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
      status.dataset.statusKey = 'receiptReady';
    } catch (error) {
      status.dataset.statusKey = 'receiptError';
    } finally {
      receiptBusy = false;
      button.disabled = false;
      button.removeAttribute('aria-busy');
      $('span', button).textContent = t('downloadReceipt');
      if (state.step === 4 && state.reference === receipt.reference) {
        status.textContent = t(status.dataset.statusKey);
        status.hidden = false;
      }
    }
  });

  async function openRecovery() {
    lastModalFocus = document.activeElement;
    closeSelects();
    const overlay = $('#forgot-modal');
    overlay.hidden = false;
    document.body.classList.add('modal-open');
    $$('.main-stage,.site-footer,.skip-link').forEach(el => el.inert = true);
    $('#forgot-close').focus();
    if (!reducedMotion.matches) {
      overlay.animate([{opacity:0}, {opacity:1}], {duration:180});
      $('.recovery-modal').animate([{opacity:0,transform:'translateY(18px) scale(.98)'}, {opacity:1,transform:'translateY(0) scale(1)'}], {duration:280,easing:'cubic-bezier(.22,1,.36,1)'});
    }
  }
  let closingModal = false;
  async function closeRecovery() {
    if (closingModal) return;
    closingModal = true;
    clearTimeout(recoveryTimer);
    recoveryBusy = false;
    $('#recovery-submit').disabled = false;
    $('#recovery-submit span').textContent = t('findNumber');
    if (!reducedMotion.matches) await $('#forgot-modal').animate([{opacity:1},{opacity:0}],{duration:150}).finished;
    $('#forgot-modal').hidden = true;
    document.body.classList.remove('modal-open');
    $$('.main-stage,.site-footer,.skip-link').forEach(el => el.inert = false);
    lastModalFocus?.focus({preventScroll:true});
    closingModal = false;
  }
  $('#forgot-open').addEventListener('click', openRecovery);
  $('#forgot-close').addEventListener('click', closeRecovery);
  $('#forgot-modal').addEventListener('click', event => { if (event.target === $('#forgot-modal')) closeRecovery(); });
  $('#forgot-modal').addEventListener('keydown', event => {
    if (event.key === 'Escape') { event.preventDefault(); closeRecovery(); }
    if (event.key === 'Tab') {
      const focusable = $$('button:not(:disabled),input,a[href]', $('.recovery-modal')).filter(el => el.getClientRects().length && !el.closest('[hidden]'));
      const first = focusable[0]; const last = focusable.at(-1);
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  });
  $('#recovery-form').addEventListener('submit', event => {
    event.preventDefault();
    if (recoveryBusy) return;
    const input = $('#recovery-phone');
    if (!U.validPhone(input.value)) { setError($('#recovery-error'), 'phoneInvalid', input); input.focus(); return; }
    setError($('#recovery-error'), null, input);
    recoveryBusy = true;
    $('#recovery-submit').disabled = true;
    $('#recovery-submit span').textContent = t('checking');
    recoveryTimer = setTimeout(() => {
      recoveryBusy = false;
      $('#recovery-submit').disabled = false;
      $('#recovery-submit span').textContent = t('findNumber');
      $('#recovery-result').hidden = false;
      if (!reducedMotion.matches) $('#recovery-result').animate([{opacity:0,transform:'translateY(7px)'},{opacity:1,transform:'translateY(0)'}],{duration:220});
    }, 650);
  });
  $('#use-recovery').addEventListener('click', () => { $('#box-number').value = 'B1234567'; setError($('#box-error'), null, $('#box-number')); closeRecovery(); });
  $('#recovery-phone').addEventListener('input', () => {
    clearTimeout(recoveryTimer); recoveryBusy = false;
    $('#recovery-submit').disabled = false;
    $('#recovery-submit span').textContent = t('findNumber');
    $('#recovery-result').hidden = true;
  });

  document.body.classList.toggle('motion-paused', reducedMotion.matches);
  reducedMotion.addEventListener('change', event => { document.body.classList.toggle('motion-paused', event.matches); });
  document.addEventListener('canal-profile', resetRenewal);
  translate(); updateProgress();
  Members.init();
})();
