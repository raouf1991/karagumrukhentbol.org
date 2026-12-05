(() => {
  'use strict';
  const form = document.getElementById('sponsorship-form');
  if (!form) return;
  const copy = JSON.parse(document.getElementById('form-copy').textContent);
  const status = document.getElementById('form-status');
  const button = form.querySelector('button[type="submit"]');
  const original = button.textContent;
  button.disabled = false;
  const types = { financial:'Kulüp sponsorluğu / Club sponsorship', equipment:'Malzeme ve ekipman / Equipment', transport:'Ulaşım ve hizmet / Transport & services', academy:'Altyapı ve akademi / Youth & academy', other:'Diğer / Other' };
  let sending = false;
  document.querySelectorAll('[data-interest]').forEach(link => link.addEventListener('click', () => {
    if (form.hidden) return;
    form.elements.support_type.value = link.dataset.interest;
  }));
  const notice = (text, error = false) => {
    status.textContent = text;
    status.classList.toggle('error', error);
    status.hidden = false;
    status.focus();
  };
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (sending || form.hidden) return;
    if (!form.reportValidity()) return;
    const f = new FormData(form);
    const name = String(f.get('full_name') || '').trim();
    const email = String(f.get('email') || '').trim();
    const message = String(f.get('message') || '').trim();
    const type = String(f.get('support_type') || '');
    if (name.length < 2 || email.length < 5 || message.length < 10 || !types[type] || !f.get('consent') || String(f.get('website') || '').trim()) {
      notice(copy.invalid, true);
      return;
    }
    const payload = {
      full_name: name, email,
      message: ['SPONSORLUK / SPONSORSHIP', `Şirket / Organisation: ${String(f.get('company') || '').trim() || '—'}`, `Telefon / Phone: ${String(f.get('phone') || '').trim() || '—'}`, `Destek / Support: ${types[type]}`, `Dil / Language: ${form.dataset.lang}`, 'İletişim onayı / Contact consent: Yes', '', message].join('\n'),
      source: 'sponsorship', status: 'new'
    };
    sending = true;
    button.disabled = true;
    button.textContent = copy.sending;
    status.hidden = true;
    try {
      // The existing public contact inbox accepts inserts only; no client read is needed.
      const response = await fetch('https://ukhnlbqjmulasfvgiqgn.supabase.co/rest/v1/contact_messages', {
        method: 'POST',
        headers: { 'Content-Type':'application/json', 'apikey':'sb_publishable_nJDc_QBLF2IIr_we4PDJPQ_64YuLovu', 'Prefer':'return=minimal' },
        body: JSON.stringify(payload)
      });
      if (!response.ok) throw new Error('Submission not confirmed');
      form.reset();
      form.hidden = true;
      notice(copy.success);
    } catch {
      notice(copy.error, true);
    } finally {
      sending = false;
      button.disabled = false;
      button.textContent = original;
    }
  });
})();
