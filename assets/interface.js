(() => {
  'use strict';
  const en = document.documentElement.lang === 'en';
  const header = document.querySelector('.site-header');
  const toggle = header.querySelector('.menu-switch');
  const nav = header.querySelector('.main-nav');
  const language = header.querySelector('.language');
  const compact = matchMedia('(max-width: 639px), (max-height: 480px) and (max-width: 950px) and (orientation: landscape)');
  const panel = document.createElement('div');
  panel.className = 'nav-fold';
  nav.before(panel);
  panel.append(nav);
  const expanded = () => toggle.getAttribute('aria-expanded') === 'true';
  function menu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', en ? (open ? 'Close menu' : 'Open menu') : (open ? 'Cerrar menú' : 'Abrir menú'));
    panel.classList.toggle('is-open',open);
    panel.inert = compact.matches && !open;
  }
  function layout() {
    if (compact.matches) toggle.before(language);
    else panel.after(language);
    menu(false);
    header.classList.toggle('compact',compact.matches);
  }
  layout();
  compact.addEventListener('change',layout);
  toggle.addEventListener('click', () => menu(!expanded()));
  document.addEventListener('click', e => {
    if (expanded() && !toggle.contains(e.target) && (!panel.contains(e.target) || e.target.closest('a'))) menu(false);
  });
  document.addEventListener('focusin', e => {
    if (expanded() && !panel.contains(e.target) && !toggle.contains(e.target)) menu(false);
  });
  document.addEventListener('keydown', e => {
    if (expanded() && e.key === 'Escape') { menu(false); toggle.focus(); }
  });
  window.addEventListener('pageshow', () => menu(false));
  document.querySelectorAll('button.disclosure').forEach(button => {
    const content = document.getElementById(button.getAttribute('aria-controls'));
    if (!content) return;
    button.addEventListener('click', () => {
      const open = button.getAttribute('aria-expanded') !== 'true';
      button.setAttribute('aria-expanded',String(open));
      content.inert = !open;
      content.classList.toggle('is-open',open);
    });
  });
  document.querySelectorAll('.copy-citation').forEach(button => {
    const code = button.closest('.citation-box').querySelector('code');
    const status = button.nextElementSibling;
    let timer;
    button.addEventListener('click', async () => {
      clearTimeout(timer);
      let copied = false;
      try {
        await navigator.clipboard.writeText(code.textContent);
        copied = true;
      } catch {
        const selection = window.getSelection();
        const range = document.createRange();
        range.selectNodeContents(code);
        selection.removeAllRanges();
        selection.addRange(range);
        try { copied = document.execCommand('copy'); } catch {}
        if (copied) selection.removeAllRanges();
      }
      status.textContent = copied ? (en ? 'Copied!' : '¡Copiado!') :
        (en ? 'Text selected. Use Copy.' : 'Texto seleccionado. Usa la opción Copiar.');
      timer = setTimeout(() => { status.textContent = ''; },copied ? 2200 : 5500);
    });
  });
})();
