(() => {
  const update = () => {
    const english = document.documentElement.lang === 'en';
    document.querySelectorAll('[data-sponsorship-link]').forEach(link => { link.href = english ? 'sponsorship-en.html' : 'sponsorship.html'; });
  };
  update();
  new MutationObserver(update).observe(document.documentElement, { attributes:true, attributeFilter:['lang'] });
})();
