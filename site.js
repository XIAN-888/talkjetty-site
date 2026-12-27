(() => {
  'use strict';
  const strings = JSON.parse(document.getElementById('strings').textContent);
  const privacy = document.body.dataset.page === 'privacy';
  const selector = document.getElementById('language');
  const page = privacy ? 'privacy' : 'help';
  const base = privacy ? '../' : './';
  const file = location.protocol === 'file:';

  function language(input) {
    if (!input) return undefined;
    const [first, ...rest] = input.toLowerCase().replaceAll('_', '-').split('-');
    if (first === 'zh') {
      if (rest.includes('hans')) return 'zh-Hans';
      if (rest.some(part => ['hant', 'mo', 'hk', 'tw'].includes(part))) return 'zh-Hant';
      return 'zh-Hans';
    }
    if (first === 'pt') return 'pt-BR';
    if (Object.prototype.hasOwnProperty.call(strings, first)) return first;
  }

  function display() {
    const requested = new URL(location.href).searchParams.get('lang');
    const user = [...(navigator.languages || []), navigator.language];
    const code = language(requested) || user.map(language).find(Boolean) || 'en';
    const copy = strings[code];
    document.documentElement.lang = code;
    document.title = 'TalkJetty · ' + copy[page];
    document.querySelector('meta[name="description"]').content = copy[privacy ? 'summary' : 'intro'];
    document.querySelectorAll('[data-text]').forEach(el => { el.textContent = copy[el.dataset.text]; });
    document.querySelectorAll('[data-alt]').forEach(el => { el.alt = copy[el.dataset.alt]; });
    document.querySelectorAll('[data-label]').forEach(el => {
      const key = el.dataset.label;
      el.setAttribute('aria-label', (key === 'home' ? 'TalkJetty · ' : '') + copy[key]);
    });
    document.querySelectorAll('[data-link]').forEach(el => {
      const link = el.dataset.link;
      const directory = base + (link === 'privacy' ? 'privacy/' : '');
      el.href = directory + (file ? 'index.html' : '') + '?lang=' + code + (link === 'help' ? '#support' : '');
    });
    selector.value = code;
    selector.parentElement.hidden = false;
  }

  selector.addEventListener('change', () => {
    const url = new URL(location.href);
    url.searchParams.set('lang', selector.value);
    if (file) return location.assign(url.href);
    history.replaceState(history.state, '', url);
    display();
  });
  window.addEventListener('pageshow', event => { if (event.persisted) display(); });
  window.addEventListener('popstate', display);
  display();
})();
