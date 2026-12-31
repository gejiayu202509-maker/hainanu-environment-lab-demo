(() => {
  'use strict';

  // Keep the mobile menu independent of all motion enhancements.
  const button = document.querySelector('.nav-toggle');
  const nav = document.getElementById('nav');
  if (button && nav) {
    const setNav = (opened) => {
      nav.classList.toggle('open', opened);
      button.setAttribute('aria-expanded', String(opened));
      button.setAttribute('aria-label', opened ? '收起导航' : '展开导航');
    };
    button.addEventListener('click', () => setNav(!nav.classList.contains('open')));
    nav.addEventListener('click', (event) => {
      if (event.target.closest('a')) setNav(false);
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && nav.classList.contains('open')) {
        setNav(false);
        button.focus();
      }
    });
  }

  // Images are visible by default. This class only controls optional motion.
  // Never gate image rendering or opacity on observer availability.
  const targets = Array.from(document.querySelectorAll('.r-hero-image, .r-study-photo, .r-habitat'))
    .filter((container) => container.querySelector('img'));
  if (!targets.length || !('IntersectionObserver' in window) || !window.matchMedia) return;

  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  const visible = new Set();
  let observer = null;

  const syncMotion = () => {
    const canAnimate = !media.matches && !document.hidden;
    targets.forEach((target) => {
      target.classList.toggle('is-inview', canAnimate && visible.has(target));
    });
  };

  const configureMotion = () => {
    if (observer) observer.disconnect();
    observer = null;
    visible.clear();
    syncMotion();
    if (media.matches) return;
    observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      });
      syncMotion();
    }, { root: null, threshold: 0 });
    targets.forEach((target) => observer.observe(target));
  };

  document.addEventListener('visibilitychange', syncMotion);
  if (media.addEventListener) media.addEventListener('change', configureMotion);
  else if (media.addListener) media.addListener(configureMotion);
  configureMotion();
})();

// Independent, keyboard-accessible controls for the research landscape and
// pathway. With JavaScript disabled, the authored panels remain readable.
(() => {
  'use strict';

  function connectGroup(buttonSelector, panelSelector, buttonKey, panelKey, idPrefix, onActivate) {
    const panels = Array.from(document.querySelectorAll(panelSelector));
    const panelByValue = new Map(panels.map((panel) => [panel.dataset[panelKey], panel]));
    const buttons = Array.from(document.querySelectorAll(buttonSelector))
      .filter((button) => panelByValue.has(button.dataset[buttonKey]));
    if (!buttons.length || !panels.length) return null;

    let selected = null;
    const reduceMotion = () => window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    buttons.forEach((button) => {
      const value = button.dataset[buttonKey];
      const panel = panelByValue.get(value);
      if (!panel.id) panel.id = idPrefix + '-' + value;
      button.setAttribute('aria-controls', panel.id);
    });

    function activate(value, { moveFocus = false, animate = true } = {}) {
      const activeButton = buttons.find((button) => button.dataset[buttonKey] === value);
      const activePanel = panelByValue.get(value);
      if (!activeButton || !activePanel) return false;

      // Preserve focus on the activating control; no focus moves on initial
      // load or hash navigation unless explicitly requested by keyboard.
      if (value === selected) {
        if (moveFocus) activeButton.focus({ preventScroll: true });
        return true;
      }
      selected = value;
      buttons.forEach((button) => {
        const active = button === activeButton;
        button.setAttribute('aria-pressed', String(active));
        button.classList.toggle('is-active', active);
      });
      panels.forEach((panel) => {
        panel.classList.remove('is-active');
        panel.hidden = panel !== activePanel;
      });

      // Removing then synchronously applying the animation class restarts a
      // short, optional CSS fade; no timers or automatic slide changes.
      if (animate && !reduceMotion()) {
        void activePanel.offsetWidth;
        activePanel.classList.add('is-active');
      }
      if (onActivate) onActivate(value);
      if (moveFocus) activeButton.focus({ preventScroll: true });
      return true;
    }

    buttons.forEach((button, index) => {
      button.addEventListener('click', () => activate(button.dataset[buttonKey]));
      button.addEventListener('keydown', (event) => {
        let next;
        switch (event.key) {
          case 'ArrowRight':
          case 'ArrowDown':
            next = (index + 1) % buttons.length;
            break;
          case 'ArrowLeft':
          case 'ArrowUp':
            next = (index - 1 + buttons.length) % buttons.length;
            break;
          case 'Home':
            next = 0;
            break;
          case 'End':
            next = buttons.length - 1;
            break;
          default:
            return;
        }
        event.preventDefault();
        activate(buttons[next].dataset[buttonKey], { moveFocus: true });
      });
    });

    activate(buttons[0].dataset[buttonKey], { animate: false });
    return { activate, panelByValue };
  }

  const mobileScene = document.querySelector('.r-mobile-habitat-scene');
  const evidence = document.querySelector('.r-evidence');
  const caseArticles = Array.from(document.querySelectorAll('[data-case-habitat]'));
  const habitatByPaper = Object.fromEntries(caseArticles.map((article) => [article.id, article.dataset.caseHabitat]));

  const habitats = connectGroup('.r-habitat[data-habitat]', '.r-habitat-detail[data-habitat-panel]',
    'habitat', 'habitatPanel', 'habitat-panel', (value) => {
      if (mobileScene) mobileScene.dataset.active = value;
      let hasCase = false;
      caseArticles.forEach((article) => {
        const active = article.dataset.caseHabitat === value;
        article.hidden = !active;
        if (active) hasCase = true;
      });
      if (evidence) {
        evidence.dataset.selectedHabitat = value;
        const title = document.getElementById('r-evidence-habitat');
        const label = { farm: '农田', mangrove: '红树林', seagrass: '海草床', coast: '近岸海洋' };
        if (title) title.textContent = label[value] || '';
        evidence.hidden = !hasCase;
      }
    });

  // Activate the corresponding habitat before a linked paper is scrolled to.
  // This also handles links from another research direction.
  function openLinkedPaper() {
    const id = window.location.hash.slice(1);
    const habitat = habitatByPaper[id];
    if (!habitat || !habitats) return;
    const target = document.getElementById(id);
    const wasHidden = target.hidden || (evidence && evidence.hidden);
    habitats.activate(habitat, { animate: false });
    if (wasHidden) window.requestAnimationFrame(() => {
      if (window.location.hash === '#' + id) target.scrollIntoView({ block: 'start' });
    });
  }

  document.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest('a[href^="#paper-"]');
    if (!link || !habitats) return;
    const id = link.getAttribute('href').slice(1);
    if (habitatByPaper[id]) habitats.activate(habitatByPaper[id], { animate: false });
  });
  openLinkedPaper();
  window.addEventListener('hashchange', openLinkedPaper);

  const steps = connectGroup('.r-step[data-step]', 'article.r-direction[data-step-panel]',
    'step', 'stepPanel', 'direction');

  // Accept links to a specific research direction without altering the
  // address when a reader merely switches between research topics.
  function openLinkedDirection() {
    if (!steps) return;
    const match = /^#direction-([1-4])$/.exec(window.location.hash);
    if (!match) return;
    const panel = steps.panelByValue.get(match[1]);
    if (!panel) return;
    const wasHidden = panel.hidden;
    steps.activate(match[1], { animate: false });
    if (wasHidden) {
      // The browser may have attempted to jump while the panel was hidden.
      // Correct that jump only for an explicitly requested deep link.
      window.requestAnimationFrame(() => {
        if (window.location.hash === match[0] && !panel.hidden) {
          panel.scrollIntoView({ block: 'start' });
        }
      });
    }
  }

  openLinkedDirection();
  window.addEventListener('hashchange', openLinkedDirection);
})();
