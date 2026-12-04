/* Boîte noire — navigation, chronomètre, moteur de recherche et journal. */
(() => {
  'use strict';

  const $ = selector => document.querySelector(selector);
  const config = window.LORE;
  const asset = path => window.BN_IMAGES?.[path] || path;
  const standalone = document.body.dataset.standalone === '1';
  const params = new URLSearchParams(location.search);
  const route = standalone ? (params.get('p') || 'debut') : document.body.dataset.route;
  const KEY = 'boite-noire.escape.v17';
  const parcours = window.PARCOURS;
  const isFinal = ['fin', 'ambre'].includes(route);
  const DURATION = 60 * 60 * 1000;
  const first = parcours.stages[0].page;
  const names = { enquete: 'Tableau d’enquête', search: 'Gogol', logs: 'Journaux', terminal: 'Terminal', ambre: 'Ambre', '404': '404' };
  const pageImages = {
    debut: { src: 'assets/soldats-photo.jpg', alt: 'Soldats mécanisés réunis dans une base sous la pluie.', caption: 'DOCUMENT VISUEL / THÉÂTRE D’OPÉRATIONS' },
    rafale: { src: 'assets/drone-blueprint.jpg', alt: 'Plan technique d’un appareil aérien autonome.', caption: 'DOCUMENT TECHNIQUE / SYSTÈME AÉRIEN' },
    uber: { src: 'assets/soldats-photo.jpg', alt: 'Base nocturne et circulation d’unités mécanisées.', caption: 'ARCHIVE VISUELLE / INFRASTRUCTURES ET FLUX' },
    'd-wave': { src: 'assets/printer-blueprint.jpg', alt: 'Schéma technique d’une machine de production avancée.', caption: 'ARCHIVE VISUELLE / SYSTÈME EXPÉRIMENTAL' },
    'dome-de-fer': { src: 'assets/drone-blueprint.jpg', alt: 'Plan d’un appareil aérien et de ses trajectoires.', caption: 'ARCHIVE VISUELLE / DÉFENSE AÉRIENNE' },
    'crispr-cas9': { src: 'assets/soldat-blueprint.jpg', alt: 'Plan anatomique d’une structure humanoïde augmentée.', caption: 'ARCHIVE VISUELLE / MODIFICATION DU VIVANT' },
    'protheses-bioniques': { src: 'assets/soldat-blueprint.jpg', alt: 'Dessin technique d’un corps humanoïde augmenté.', caption: 'ARCHIVE VISUELLE / AUGMENTATION' },
    novitchok: { src: 'assets/soldats-photo.jpg', alt: 'Zone militarisée éclairée de projecteurs.', caption: 'ARCHIVE VISUELLE / MENACE ET CONTAMINATION' },
    'ia-grand-public': { src: 'assets/printer-blueprint.jpg', alt: 'Machine de fabrication avancée dessinée sur parchemin.', caption: 'ARCHIVE VISUELLE / AUTOMATISATION' },
    'drone-automatise': { src: 'assets/drone-blueprint.jpg', alt: 'Études de drones et de configurations de vol.', caption: 'ARCHIVE VISUELLE / DRONES AUTOMATISÉS' },
    metaverse: { src: 'assets/soldats-photo.jpg', alt: 'Scène nocturne artificielle saturée de lumières.', caption: 'ARCHIVE VISUELLE / ENVIRONNEMENT SIMULÉ' },
    'pc-vivant': { src: 'assets/printer-blueprint.jpg', alt: 'Schéma d’une machine expérimentale complexe.', caption: 'ARCHIVE VISUELLE / INFORMATIQUE ORGANIQUE' },
    'interface-cerveau-machine': { src: 'assets/soldat-blueprint.jpg', alt: 'Plan d’un système humanoïde avec noyau énergétique.', caption: 'ARCHIVE VISUELLE / INTERFACE NEURALE' },
    'super-materiaux': { src: 'assets/soldat-blueprint.jpg', alt: 'Plan détaillé d’une armature technologique.', caption: 'ARCHIVE VISUELLE / MATÉRIAUX AVANCÉS' },
    'imprimante-a-armes': { src: 'assets/printer-blueprint.jpg', alt: 'Machine de fabrication d’armes avec convoyeurs et modules.', caption: 'ARCHIVE VISUELLE / IMPRIMANTE D’ARMES' },
    'controle-de-masse': { src: 'assets/soldats-photo.jpg', alt: 'Formation de soldats mécanisés dans un espace surveillé.', caption: 'ARCHIVE VISUELLE / CONTRÔLE DE MASSE' },
    'copie-conscience-humaine': { src: 'assets/soldat-blueprint.jpg', alt: 'Études d’un corps humanoïde mécanisé.', caption: 'ARCHIVE VISUELLE / CONSCIENCE ET SUPPORT' },
    'virus-modifies': { src: 'assets/soldat-blueprint.jpg', alt: 'Dessin technique d’un organisme humanoïde transformé.', caption: 'ARCHIVE VISUELLE / HUMAIN MODIFIÉ' },
    'fusion-nucleaire': { src: 'assets/printer-blueprint.jpg', alt: 'Appareil expérimental complexe et annotations techniques.', caption: 'ARCHIVE VISUELLE / RÉACTEUR ET MATIÈRE' },
    transhumanisme: { src: 'assets/soldat-blueprint.jpg', alt: 'Plan complet d’un soldat mécanisé.', caption: 'ARCHIVE VISUELLE / TRANSHUMANISME' },
    'automatisation-recherche': { src: 'assets/printer-blueprint.jpg', alt: 'Machine avancée dessinée dans un style d’archive.', caption: 'ARCHIVE VISUELLE / RECHERCHE AUTOMATISÉE' },
    'trump-incident': { src: 'assets/soldats-photo.jpg', alt: 'Zone de sécurité fortement militarisée.', caption: 'ARCHIVE VISUELLE / CRISE ET RUPTURE' },
    'humain-pc': { src: 'assets/soldat-blueprint.jpg', alt: 'Schéma d’un humain mécanisé avec noyau central.', caption: 'ARCHIVE VISUELLE / HUMAIN-PC' },
    'soldats-mecanises': { src: 'assets/soldats-photo.jpg', alt: 'Rangées de soldats mécanisés en opération nocturne.', caption: 'ARCHIVE VISUELLE / SOLDATS MÉCANISÉS' },
    antimatiere: { src: 'assets/soldats-photo.jpg', alt: 'Troupe mécanisée dans une base nocturne.', caption: 'ARCHIVE VISUELLE / SATAN V' },
    fin: { src: 'assets/soldats-photo.jpg', alt: 'Base nocturne, projecteurs et soldats mécanisés.', caption: 'DOCUMENT FINAL / FIN' },
    guide: { src: 'assets/printer-blueprint.jpg', alt: 'Schéma technique d’une machine conceptuelle.', caption: 'ARCHIVE VISUELLE / GUIDE' }
  };
  for (const page of config.pages) names[page.slug] = page.title;
  let storageOK = true;
  let renderLogs = () => {};

  function load() {
    try {
      return JSON.parse(localStorage.getItem(KEY) || 'null');
    } catch (error) {
      storageOK = false;
      return null;
    }
  }

  let state = load();
  if (!state) {
    state = {
      id: Date.now().toString(36),
      startedAt: null,
      deadline: null,
      finishedAt: null,
      clockVisible: false,
      status: 'intro',
      progress: 0,
      hintsUsed: 0,
      septClicks: [],
      roulette: null,
      events: []
    };
    try {
      localStorage.removeItem('gogle.cat.dialogue.v1');
      localStorage.removeItem('gogle.cat.appeared.v1');
    } catch {}
  }

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (error) {
      storageOK = false;
    }
  }

  function refresh() {
    const latest = load();
    if (latest && latest.id === state.id) state = latest;
  }

  save();

  function path(target, query) {
    const name = target === 'debut' ? 'index' : target;
    const url = standalone ? '?p=' + encodeURIComponent(target) : name + '.html';
    return query === undefined ? url : url + (standalone ? '&' : '?') + 'q=' + encodeURIComponent(query);
  }

  function navigate(target, query) {
    location.href = path(target, query);
  }

  function el(tag, text, cls) {
    const element = document.createElement(tag);
    if (text !== undefined) element.textContent = text;
    if (cls) element.className = cls;
    return element;
  }

  function link(target, text) {
    const anchor = el('a', text);
    anchor.href = path(target);
    return anchor;
  }

  function button(text, fn) {
    const element = el('button', text);
    element.type = 'button';
    element.addEventListener('click', fn);
    return element;
  }

  function norm(value) {
    return String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .toLowerCase().trim().replace(/[’‘]/g, "'").replace(/\s+/g, ' ');
  }

  function record(type, value = '', extra = {}) {
    refresh();
    const previous = state.events.at(-1);
    const previousVisit = state.events.findLast(event => event.type === 'visit');
    const event = {
      id: state.events.length + 1,
      previous: previous?.id ?? null,
      time: new Date().toISOString(),
      type,
      page: names[route] || route,
      route,
      value: String(value),
      ...extra
    };
    if (type === 'visit') {
      event.from = previousVisit?.to ?? null;
      event.fromId = previousVisit?.id ?? null;
      event.to = extra.to || names[route] || route;
    }
    state.events.push(event);
    save();
    window.dispatchEvent(new CustomEvent('bn:action', { detail: event }));
    return event;
  }

  // Bonus secret : trois occurrences distinctes du mot « sept » dans le journal initial.
  let rouletteUI;
  let rouletteButton;
  function unlocked() { return (state.septClicks || []).length >= 3; }
  function showRouletteButton() {
    if (!unlocked() || rouletteButton) return;
    rouletteButton = button('VII / Roulette', openRoulette);
    rouletteButton.className = 'roulette-entry';
    const footer = $('.footer');
    footer.insertBefore(rouletteButton, footer.lastElementChild);
  }
  function openRoulette() {
    refresh();
    if (!unlocked()) return;
    if (!rouletteUI) rouletteUI = window.BN_MINIGAMES.mountRoulette({
      getBet() { refresh(); return state.roulette; },
      canBet() {
        updateTime();
        return unlocked() && !state.roulette && ['intro','running'].includes(state.status) && storageOK;
      },
      commit(bet) {
        updateTime();
        if (!unlocked() || state.roulette || !['intro','running'].includes(state.status) || !storageOK) return false;
        state.roulette = bet;
        save();
        record('roulette', bet.won ? 'Pari gagné : +1 indice' : 'Pari perdu', { ...bet });
        return true;
      }
    });
    record('roulette_open', 'Ouverture de la roulette');
    rouletteUI.open();
  }
  function clickSept(id) {
    refresh();
    state.septClicks ||= [];
    if (state.septClicks.includes(id)) return;
    const before = unlocked();
    state.septClicks.push(id);
    save();
    record('sept', 'Occurrence distincte ' + state.septClicks.length);
    if (!before && unlocked()) {
      record('roulette_unlock', 'Trois occurrences distinctes trouvées');
      showRouletteButton();
      openRoulette();
    }
  }
  function hintLimit() { return 3 + (state.roulette?.won ? 1 : 0); }

  function start() {
    refresh();
    if (state.status !== 'intro') return;
    state.startedAt = Date.now();
    state.deadline = state.startedAt + DURATION;
    state.status = 'running';
    save();
    record('start', '60 minutes');
  }

  function updateTime() {
    refresh();
    if (state.status === 'running' && Date.now() >= state.deadline) {
      state.status = 'expired';
      state.finishedAt = state.deadline;
      save();
      record('timeout', '60 minutes écoulées');
    }
    if (state.deadline === null) return DURATION;
    return Math.max(0, state.deadline - (state.finishedAt ?? Date.now()));
  }

  // L'entrée SEPT et la victoire sont distinctes des simples visites d'archives.
  const doc = config.pages.find(page => page.slug === (isFinal ? 'fin' : route));
  if (state.status === 'intro' && !['debut', 'logs', 'search', 'terminal', '404', 'enquete'].includes(route)) {
    navigate('debut');
    return;
  }
  if (isFinal && state.status !== 'won') {
    record('denied', 'Transmission inaccessible');
    navigate('404');
    return;
  }

  const main = $('#main');
  if (!storageOK) document.body.prepend(el('p', 'Stockage local indisponible.', 'storage-warning'));
  document.querySelectorAll('a[data-route]').forEach(anchor => {
    const target = anchor.dataset.route;
    anchor.href = path(target === 'archives' ? first : target);
    if (target === 'archives' && state.status === 'intro') anchor.hidden = true;
  });
  const boardNav = link('enquete', 'Enquête');
  boardNav.setAttribute('aria-label', 'Tableau d’enquête');
  if (route === 'enquete') boardNav.setAttribute('aria-current', 'page');
  const logsNav = document.querySelector('.top nav a[data-route="logs"]');
  logsNav.after(boardNav);
  $('#github').href = config.github;
  record('visit', names[route] || route);
  updateTime();
  if (parcours.advance(state, route)) {
    save();
    record('stage', 'Étape validée : ' + names[route], { stage: state.progress });
  }

  // Le chat consulte l'état réel du jeu, et non une liste de répliques fixe.
  window.BOITE_NOIRE = Object.freeze({
    hint() {
      updateTime();
      const index = parcours.count(state);
      const stage = parcours.stages[index - 1];
      const onCurrent = stage && (stage.page === route || (stage.alternatives || []).includes(route));
      const useful = (state.status === 'intro' && route === 'debut') || (state.status === 'running' && onCurrent);
      let message;
      if (state.status === 'expired') {
        message = 'Le temps est écoulé.';
      } else if (route === '404' && state.status === 'intro') {
        message = 'Impasse. Reviens au journal de bord.';
      } else if (state.status === 'intro' && route !== 'debut') {
        message = 'Reviens au journal de bord.';
      } else if (!useful) {
        message = parcours.hint(state, route);
      } else if ((state.hintsUsed || 0) >= hintLimit()) {
        message = 'Je n’ai plus d’indice à te donner.';
      } else {
        message = parcours.hint(state, route);
        state.hintsUsed = (state.hintsUsed || 0) + 1;
        save();
        record('hint', message, { stage: index, used: state.hintsUsed, limit: hintLimit() });
        return message + ' [' + (hintLimit() - state.hintsUsed) + ' indice(s) restant(s)]';
      }
      record('cat_feedback', message, {stage:index});
      return message;
    },
    final: isFinal,
    record
  });

  function capture(event) {
    const target = event.target.closest('a,button,summary,input,select,textarea') || event.target;
    if (!target || target.disabled) return;
    // Ne jamais enregistrer les valeurs des champs sensibles ; seulement l'action.
    const label = target.getAttribute?.('aria-label') || target.textContent?.trim().replace(/\s+/g, ' ').slice(0, 120) || target.tagName;
    record('click', label, { target: target.tagName, href: target.closest?.('a')?.getAttribute('href') || null });
    if (route === 'logs') queueMicrotask(() => renderLogs());
  }

  document.addEventListener('click', capture, true);
  document.addEventListener('auxclick', event => { if (event.button === 1) capture(event); }, true);
  window.addEventListener('pageshow', event => {
    if (event.persisted) {
      // Le cache du navigateur ne doit jamais réafficher une ancienne censure.
      location.reload();
    }
  });

  const clock = $('#clockToggle');
  function tick() {
    const remaining = updateTime();
    clock.hidden = state.status === 'intro';
    const seconds = Math.ceil(remaining / 1000);
    clock.querySelector('span').textContent = String(Math.floor(seconds / 60)).padStart(2, '0') + ':' + String(seconds % 60).padStart(2, '0');
    clock.classList.toggle('expired', state.status === 'expired');
    clock.setAttribute('aria-expanded', String(state.clockVisible));
    clock.setAttribute('aria-label', state.clockVisible ? 'Masquer le chronomètre' : 'Afficher le chronomètre');
  }

  clock.addEventListener('click', () => {
    refresh();
    state.clockVisible = !state.clockVisible;
    save();
    record('timer', state.clockVisible ? 'Affiché' : 'Masqué');
    tick();
  });
  tick();
  setInterval(tick, 500);
  window.addEventListener('storage', event => {
    if (event.key === KEY) {
      const oldProgress = parcours.count(state);
      const oldStatus = state.status;
      refresh();
      if (oldProgress !== parcours.count(state) || oldStatus !== state.status) {
        // Un document ouvert trop tôt doit être revisité explicitement.
        if (route === 'debut' && state.status !== 'intro') {
          document.querySelectorAll('[data-route="archives"]').forEach(a => a.hidden = false);
        }
      }
      tick();
      renderLogs();
    }
  });

  function availablePages() {
    if (state.status === 'intro') return config.pages.filter(page => page.slug === 'debut');
    return config.pages.filter(page => page.slug !== 'fin' || state.status === 'won');
  }

  // Seuls les titres et leurs variantes d'écriture sont indexés.
  // Pas de recherche dans le corps du texte, ni de moteur externe.
  function titleKey(value) {
    return norm(value).replace(/[’'–—-]/g, ' ')
      .replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function terms(page) {
    const title = page.title.replace(/\s*\(\d{4}\)$/, '').replace(/\s+en \d{4}$/, '');
    const tab = page.tab.replace(/^\d{2,4}(?:[-/]\d{2,4})?\s+/, '');
    const variants = {
      rafale: ['Rafale', 'Raffale', 'Dassault Rafale'],
      uber: ['Uber', 'Uber Cab'],
      'd-wave': ['D-Wave', 'Dwave'],
      'crispr-cas9': ['CRISPR-Cas9', 'Crisp cass 9'],
      'protheses-bioniques': ['Prothèse bionique'],
      novitchok: ['N-vitchok', 'Novitchok'],
      'drone-automatise': ['Drone automatique', 'Drone automatisé'],
      'imprimante-a-armes': ['Imprimante d’armes', 'Imprimante à arme'],
      'copie-conscience-humaine': ['Copie de conscience humaine'],
      'virus-modifies': ['Virus pour humain modifié'],
      'controle-de-masse': ['Contrôle de masse'],
      'soldats-mecanises': ['Soldat mécanisé', 'Soldat méchanisé', 'Soldats mécanisés', 'Soldat mécanique', 'Soldats mécaniques'],
      'super-materiaux': ['Supermatériaux', 'Super matériau', 'Supermateriau'],
      antimatiere: ['Antimatière', 'Anti matière', 'Satan V'],
      debut: ['Début', 'Journal de bord', 'Communication officielle']
    };
    return [page.title, page.tab, page.slug, title, tab,
      title.replace(/^(?:le |la |les |l['’])/i, ''),
      ...(variants[page.slug] || [])];
  }

  function search(query) {
    query = String(query || '').trim();
    if (!query) { $('#q').focus(); return; }
    record('search', query);
    tick();
    const key = norm(query);

    if (key === norm(config.entryKeyword)) {
      start();
      record('match', 'Archives', { destination: first });
      navigate(first);
      return;
    }

    if (key === norm(config.winKeyword)) {
      if (state.status === 'won' || parcours.canWin(state)) {
        if (state.status !== 'won') {
          state.finishedAt = Date.now();
          state.status = 'won';
          save();
          record('victory', 'Escape game réussi');
        }
        record('match', 'Dernière transmission', { destination: 'ambre' });
        navigate('ambre');
      } else {
        record('denied', 'Recherche non disponible');
        navigate('404');
      }
      return;
    }

    if (state.status === 'won' && key === 'ambre') {
      navigate('ambre');
      return;
    }

    const match = availablePages().find(page => terms(page).some(term => titleKey(term) === titleKey(query)));
    if (match) {
      record('match', match.title, { destination: match.slug });
      navigate(match.slug);
      return;
    }

    record('not_found', query, { destination: '404' });
    navigate('404', query);
  }

  $('#searchForm').addEventListener('submit', event => {
    event.preventDefault();
    search($('#q').value);
  });
  document.addEventListener('keydown', event => {
    if (event.key === '/' && !event.ctrlKey && !event.metaKey && !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
      event.preventDefault();
      $('#q').focus();
    }
  });

  function utility(title) {
    main.className = 'shell util';
    document.body.dataset.view = 'utility';
    main.append(el('div', 'BOÎTE NOIRE / ' + title, 'folio'), el('h1', title));
  }

  function sidebar() {
    const rail = el('aside', undefined, 'rail');
    if (state.status !== 'intro') {
      const details = el('details');
      details.open = true;
      details.append(el('summary', 'Chronologie des archives'));
      const list = el('div', undefined, 'rail-links');
      const ordered = availablePages().filter(page => page.year !== null).sort((a, b) => a.year - b.year || a.order - b.order);
      let lastYear;
      for (const page of ordered) {
        const year = page.yearLabel || String(page.year);
        if (year !== lastYear) {
          list.append(el('p', year, 'rail-date'));
          lastYear = year;
        }
        const anchor = link(page.slug, page.title);
        if (page.slug === route) anchor.setAttribute('aria-current', 'page');
        list.append(anchor);
      }
      details.append(list);
      rail.append(details);
      const other = el('div', undefined, 'rail-links');
      other.append(link('debut', 'Début'), link('guide', 'Guide'));
      if (state.status === 'won') other.append(link('ambre', 'Dernière transmission'));
      rail.append(el('div', 'Documents', 'rail-heading'), other);
    } else {
      rail.append(el('div', 'Communication officielle', 'rail-heading'), link('debut', 'Journal de bord'));
    }
    const tools = el('div', undefined, 'rail-utilities');
    tools.append(link('enquete', 'Tableau d’enquête'), link('logs', 'Journaux'), link('terminal', 'Terminal'));
    rail.append(el('div', 'Navigation', 'rail-heading'), tools);
    return rail;
  }

  function read() {
    main.className = 'shell layout';
    const reading = el('div', undefined, isFinal ? 'reading reading-final' : 'reading');
    const folio = el('div', undefined, 'folio');
    folio.append(el('span', doc.tab, 'accent'), el('span', doc.yearLabel || (doc.year ?? 'DOCUMENT')));
    reading.append(folio);

    if (isFinal) {
      const notice = el('div', undefined, 'victory-banner');
      notice.append(el('strong', 'CONGRATULATION'));
      notice.append(el('span', 'PROJET CRÉPUSCULE IDENTIFIÉ / CHRONOMÈTRE ARRÊTÉ'));
      const remaining = Math.ceil(updateTime() / 1000);
      const formatted = String(Math.floor(remaining / 60)).padStart(2, '0') + ':' + String(remaining % 60).padStart(2, '0');
      notice.append(el('span', 'TEMPS RESTANT : ' + formatted, 'victory-time'));
      reading.append(notice);
    }

    if (isFinal) {
      renderTransmission(reading);
      main.append(sidebar(), reading);
      return;
    }

    reading.append(el('h1', doc.heading ? doc.paragraphs[0] : doc.title));
    // Consigne d’interface indépendante du texte original.
    if (route === 'debut' && state.status === 'intro') {
      const objective = el('section', undefined, 'mission-intro');
      objective.setAttribute('aria-label', 'Objectif de départ');
      objective.append(
        el('div', '[ TRANSMISSION 001 — EN ATTENTE ]', 'mission-code'),
        el('h2', 'UN SIGNAL EST DISSIMULÉ.'),
        el('p', 'Lisez attentivement la communication. Certains mots ont plus d’importance que d’autres. Utilisez le moteur de recherche pour poursuivre la transmission.'),
        el('div', 'STATUT : CONNEXION INACTIVE', 'mission-status')
      );
      reading.append(objective);
    }
    const locked = parcours.locked(state, route);
    if (locked) {
      const alert = el('p', 'ARCHIVE PARTIELLEMENT CENSURÉE — chaîne documentaire incomplète.', 'censor-notice');
      alert.setAttribute('role', 'status');
      reading.append(alert);
    }

    const media = pageImages[doc.slug];
    if (media) {
      const figure = el('figure', undefined, 'doc-media');
      const img = document.createElement('img');
      img.src = asset(media.src);
      img.alt = media.alt;
      img.loading = 'lazy';
      const caption = el('figcaption', media.caption);
      figure.append(img, caption);
      reading.append(figure);
    }

    const body = el('article', undefined, 'article');
    // Les paragraphes viennent exclusivement du document. Aucune réécriture.
    doc.paragraphs.forEach((text, index) => {
      if (index === 0 && doc.heading) return;
      if (doc.slug === 'debut' && index === 1) {
        body.append(el('h2', text));
        return;
      }
      if (parcours.censor(state, route, index, text)) {
        const redacted = el('p', undefined, 'redacted');
        redacted.setAttribute('aria-label', 'Passage censuré');
        // Longueur indépendante du texte original : aucun indice sur les mots masqués.
        for (let line = 0; line < 3; line++) {
          const bar = el('span');
          bar.setAttribute('aria-hidden', 'true');
          redacted.append(bar);
        }
        body.append(redacted);
      } else {
        const paragraph = el('p');
        if (route === 'debut' && /\bsept\b/i.test(text)) {
          let last = 0;
          let occurrence = 0;
          for (const match of text.matchAll(/\bsept\b/gi)) {
            paragraph.append(document.createTextNode(text.slice(last, match.index)));
            const id = index + ':' + occurrence++;
            const secret = button(match[0], () => clickSept(id));
            secret.className = 'sept-secret';
            secret.dataset.sept = id;
            paragraph.append(secret);
            last = match.index + match[0].length;
          }
          paragraph.append(document.createTextNode(text.slice(last)));
        } else {
          paragraph.textContent = text;
        }
        body.append(paragraph);
      }
    });
    reading.append(body);
    const bottom = el('div', undefined, 'bottomlinks');
    bottom.append(link('logs', 'Journaux ↗'), link('terminal', 'Terminal ↗'));
    if (state.status === 'won') bottom.append(link('ambre', 'Fin ↗'));
    reading.append(bottom);
    main.append(sidebar(), reading);
  }

  function renderTransmission(reading) {
    const letter = el('article', undefined, 'article transmission');
    for (const part of window.TRANSMISSION) {
      const tag = part.type === 'heading' ? 'h1' : 'p';
      const paragraph = el(tag, undefined, 'transmission-' + (part.type || 'body'));
      if (part.emphasis) {
        const start = part.text.indexOf(part.emphasis);
        paragraph.append(document.createTextNode(part.text.slice(0, start)),
          el('strong', part.emphasis),
          document.createTextNode(part.text.slice(start + part.emphasis.length)));
      } else if (['message', 'signature'].includes(part.type)) {
        paragraph.append(el('strong', part.text));
      } else if (['heading', 'date', 'end'].includes(part.type)) {
        paragraph.append(el('em', part.text));
      } else {
        paragraph.textContent = part.text;
      }
      letter.append(paragraph);
      if (part.type === 'reveal') {
        const figure = el('figure', undefined, 'ambre-reveal');
        const image = el('img');
        const initial = asset('assets/ambre-initial.png');
        const final = asset('assets/ambre-final.png');
        const animation = asset('assets/ambre-transformation.gif');
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
        image.alt = 'Le chat.';
        image.width = 126;
        image.height = 351;
        image.src = initial;
        figure.dataset.animation = 'waiting';
        figure.append(image);
        letter.append(figure);

        // Un seul déclenchement, lorsque le joueur atteint réellement la figure.
        let started = false;
        function freeze() {
          image.removeEventListener('load', onAnimationLoad);
          image.removeEventListener('error', freeze);
          image.src = final;
          image.alt = 'Ambre, sous sa forme humaine.';
          figure.dataset.animation = 'finished';
        }
        function onAnimationLoad() {
          // Le GIF ne boucle pas ; le PNG final garantit une pose fixe.
          window.setTimeout(freeze, 2130);
        }
        function reveal() {
          if (started) return;
          started = true;
          if (reducedMotion.matches) {
            freeze();
            return;
          }
          figure.dataset.animation = 'playing';
          image.alt = 'Le chat se transforme en Ambre.';
          image.addEventListener('load', onAnimationLoad, { once: true });
          image.addEventListener('error', freeze, { once: true });
          image.src = animation;
        }
        if ('IntersectionObserver' in window) {
          const observer = new IntersectionObserver(entries => {
            if (entries.some(entry => entry.isIntersecting && entry.intersectionRatio >= 0.25)) {
              observer.disconnect();
              reveal();
            }
          }, { threshold: 0.25 });
          observer.observe(figure);
        } else {
          // Secours pour les navigateurs sans IntersectionObserver.
          const checkVisibility = () => {
            const rect = figure.getBoundingClientRect();
            const visible = Math.max(0, Math.min(rect.bottom, innerHeight) - Math.max(rect.top, 0));
            if (rect.height > 0 && visible >= rect.height * 0.25) {
              window.removeEventListener('scroll', checkVisibility);
              window.removeEventListener('resize', checkVisibility);
              reveal();
            }
          };
          window.addEventListener('scroll', checkVisibility, { passive: true });
          window.addEventListener('resize', checkVisibility);
          requestAnimationFrame(checkVisibility);
        }
      }
    }
    reading.append(letter);

    // L'onglet « fin » d'origine est conservé intégralement, sans reformulation.
    const report = el('section', undefined, 'final-report');
    report.append(el('h2', 'Rapport des archives / 2006—2046'));
    const reportRoutes = ['rafale', 'uber', 'd-wave', 'dome-de-fer', 'crispr-cas9',
      'protheses-bioniques', 'novitchok', 'ia-grand-public', 'drone-automatise', 'metaverse',
      'pc-vivant', 'interface-cerveau-machine', 'imprimante-a-armes', 'controle-de-masse',
      'copie-conscience-humaine', 'virus-modifies', 'fusion-nucleaire', 'transhumanisme',
      'automatisation-recherche', 'trump-incident', 'humain-pc', 'soldats-mecanises', 'antimatiere'];
    const list = el('div', undefined, 'final-report-list');
    doc.paragraphs.forEach((text, index) => {
      if (reportRoutes[index]) list.append(link(reportRoutes[index], text));
      else report.append(el('p', text, 'final-quote'));
    });
    report.insertBefore(list, report.children[1] || null);
    reading.append(report);
    const bottom = el('div', undefined, 'bottomlinks');
    bottom.append(link('logs', 'Journaux ↗'), link('debut', 'Accueil ↗'));
    reading.append(bottom);
  }

  function results() {
    if (params.get('q')) {
      search(params.get('q'));
      return;
    }
    utility('Gogol');
    $('#q').focus();
  }

  // Toute recherche sans résultat mène au mini-jeu, sans interrompre le chronomètre.
  function notFound() {
    document.body.dataset.view = 'runner';
    main.className = 'shell not-found runner-page';
    const query = params.get('q');
    if (query) $('#q').value = query;
    const heading = el('div', undefined, 'runner-heading');
    heading.append(el('div', 'BOÎTE NOIRE / ERREUR DE TRANSMISSION', 'folio'), el('h1', '404'), el('p', 'Aucune archive correspondante. Le signal est perdu.', 'pingo-message'));
    main.append(heading);
    const game = el('section', undefined, 'runner-field');
    game.setAttribute('aria-label', 'Pingo Run — erreur 404');
    main.append(game);
    window.BN_RUNNER(game, record);
    const foot = el('div', undefined, 'runner-footer');
    foot.append(el('span', 'ESPACE / Z : saut · S / ↓ : se baisser · clic ou toucher : saut'), link('debut', 'Retour au journal ↗'));
    main.append(foot);
  }

  const labels = { sept: 'Mot sept', roulette_unlock: 'Roulette débloquée', roulette_open: 'Roulette', roulette: 'Pari', pingo: 'Pingo Run', sound: 'Bande-son', cat_feedback: 'Chat', stage: 'Étape validée', hint: 'Indice du chat', denied: 'Accès refusé', start: 'Début', visit: 'Navigation', click: 'Clic', search: 'Recherche Gogol', not_found: '404', match: 'Résultat direct', timer: 'Chronomètre', command: 'Commande', victory: 'Victoire', timeout: 'Temps écoulé', export: 'Export' };
  const formatEvent = event => [event.id, event.time, labels[event.type] || event.type, event.page, event.value].join(' / ');

  // Cartographie rétrospective : uniquement les événements réellement enregistrés.
  function investigationBoard() {
    utility('Tableau d’enquête');
    const panel = el('section', undefined, 'investigation-board');
    main.append(panel);
    renderLogs = () => {
      refresh();
      panel.replaceChildren();
      const visits = state.events.filter(event => event.type === 'visit');
      const stages = state.events.filter(event => event.type === 'stage');
      const confirmed = new Set(stages.map(event => event.route));
      const known = new Map();
      let previousArchive = null;
      for (const visit of visits) {
        const archive = config.pages.find(page => page.slug === visit.route && page.year !== null);
        if (!archive) continue;
        if (!known.has(archive.slug)) {
          known.set(archive.slug, { archive, from: previousArchive });
        }
        previousArchive = archive;
      }
      panel.append(el('p', 'Les connexions se dessinent au fil de vos découvertes. Les archives restent cliquables.', 'board-description'));
      const chain = el('section', undefined, 'board-section');
      chain.append(el('h2', 'CONNEXIONS VALIDÉES'));
      if (!stages.length) {
        chain.append(el('p', 'Aucune connexion validée pour le moment.', 'board-description'));
      } else {
        const flow = el('div', undefined, 'board-flow');
        stages.forEach((stage, index) => {
          if (index) {
            const arrow = el('span', '→', 'board-arrow');
            arrow.setAttribute('aria-hidden', 'true');
            flow.append(arrow);
          }
          const node = link(stage.route, names[stage.route] || stage.page);
          node.className = 'board-node confirmed';
          node.prepend(el('small', 'FRAGMENT ' + String(index + 1).padStart(2, '0')));
          flow.append(node);
        });
        chain.append(flow);
      }
      panel.append(chain);
      const other = el('section', undefined, 'board-section');
      other.append(el('h2', 'AUTRES ARCHIVES CONSULTÉES'));
      const grid = el('div', undefined, 'board-grid');
      for (const { archive, from } of known.values()) {
        if (confirmed.has(archive.slug)) continue;
        const card = el('div', undefined, 'board-explored');
        const node = link(archive.slug, archive.title);
        node.className = 'board-node explored';
        node.prepend(el('small', archive.yearLabel || String(archive.year)));
        card.append(node);
        if (from) card.append(el('p', 'Depuis : ' + from.title, 'board-origin'));
        grid.append(card);
      }
      if (!grid.children.length) other.append(el('p', 'Aucune autre archive consultée.', 'board-description'));
      else other.append(grid);
      panel.append(other);
      const last = stages.at(-1);
      const actions = el('div', undefined, 'board-actions');
      actions.append(link(last ? last.route : 'debut', 'Reprendre l’enquête ↗'), link('logs', 'Journaux complets ↗'));
      panel.append(actions);
    };
    renderLogs();
  }

  function logs() {
    utility('Journaux');
    main.append(link('enquete', 'Ouvrir le tableau d’enquête ↗'));
    const tools = el('div', undefined, 'tools');
    const filter = el('input');
    filter.type = 'search';
    filter.placeholder = 'Filtrer les actions…';
    filter.setAttribute('aria-label', 'Filtrer les actions');
    tools.append(filter, button('Exporter JSON ↓', () => {
      record('export', 'JSON');
      const anchor = el('a');
      const url = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' }));
      anchor.href = url;
      anchor.download = 'boite-noire-journal.json';
      anchor.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      renderLogs();
    }));
    const chain = el('div', undefined, 'route-path');
    const tally = el('p', undefined, 'notice');
    const wrap = el('div', undefined, 'tablewrap');
    const table = el('table');
    const head = el('thead');
    const row = el('tr');
    for (const title of ['N°', 'Heure', 'Action', 'Page / origine', 'Détail']) row.append(el('th', title));
    head.append(row);
    const tbody = el('tbody');
    table.append(head, tbody);
    wrap.append(table);
    main.append(el('div', 'PARCOURS CHRONOLOGIQUE', 'notice'), chain, tools, tally, wrap);
    if (state.status === 'won') main.append(link('ambre', 'Document final ↗'));
    renderLogs = () => {
      refresh();
      chain.replaceChildren();
      state.events.filter(event => event.type === 'visit').forEach((event, index) => {
        if (index) chain.append(el('b', '→'));
        chain.append(el('span', event.to || event.page));
      });
      tbody.replaceChildren();
      const rows = state.events.filter(event => norm(formatEvent(event)).includes(norm(filter.value)));
      tally.textContent = rows.length + ' / ' + state.events.length + ' actions';
      for (const event of rows) {
        const tr = el('tr');
        tr.append(el('td', String(event.id).padStart(3, '0')), el('td', new Date(event.time).toLocaleTimeString('fr-FR')), el('td', labels[event.type] || event.type), el('td', event.type === 'visit' ? (event.from || '—') + ' → ' + event.to : event.page), el('td', event.value));
        tbody.append(tr);
      }
    };
    filter.addEventListener('input', renderLogs);
    renderLogs();
  }

  function terminal() {
    utility('Terminal');
    const panel = el('section', undefined, 'terminal');
    const output = el('div', undefined, 'terminal-output');
    output.setAttribute('role', 'log');
    output.setAttribute('aria-live', 'polite');
    const form = el('form');
    const input = el('input');
    input.placeholder = 'Commande…';
    input.setAttribute('aria-label', 'Commande');
    input.autocomplete = 'off';
    const submit = el('button', '↵');
    submit.type = 'submit';
    form.append(el('span', '>'), input, submit);
    panel.append(output, form);
    main.append(panel);
    const history = [];
    let position = 0;
    const aliases = { lorem: 'help', ipsum: 'status', dolor: 'latest', consectetur: 'search', adipiscing: 'inspect', elit: 'clear', tempor: 'google' };
    function line(text) { output.append(el('div', text)); output.scrollTop = output.scrollHeight; }
    function run(raw) {
      raw = raw.trim();
      if (!raw) return;
      record('command', raw);
      history.push(raw);
      position = history.length;
      line('> ' + raw);
      const [word, ...args] = raw.split(/\s+/);
      const arg = args.join(' ');
      switch (aliases[norm(word)] || norm(word)) {
        case 'help': line('help / status / latest / inspect … / search … / google … / clear'); break;
        case 'status': line(state.status + ' / ' + state.events.length + ' actions'); break;
        case 'latest': line(state.events.at(-2) ? formatEvent(state.events.at(-2)) : '—'); break;
        case 'inspect': line(state.events.filter(event => norm(formatEvent(event)).includes(norm(arg))).slice(-10).map(formatEvent).join('\n') || '—'); break;
        case 'search': search(arg); break;
        case 'google': search(arg); break;
        case 'clear': output.replaceChildren(); break;
        default: line('Commande inconnue.');
      }
    }
    form.addEventListener('submit', event => { event.preventDefault(); run(input.value); input.value = ''; });
    input.addEventListener('keydown', event => {
      if (!['ArrowUp', 'ArrowDown'].includes(event.key)) return;
      event.preventDefault();
      position = Math.max(0, Math.min(history.length, position + (event.key === 'ArrowUp' ? -1 : 1)));
      input.value = history[position] || '';
    });
    line('Boîte noire / terminal');
    line('> help');
  }

  if (doc) read();
  else if (route === 'search') results();
  else if (route === '404') notFound();
  else if (route === 'logs') logs();
  else if (route === 'enquete') investigationBoard();
  else if (route === 'terminal') terminal();
  else { notFound(); }
  showRouletteButton();
})();
