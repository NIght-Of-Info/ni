/* Mini-jeux : Roulette à une tentative. */
(() => {
  'use strict';
  const numbers = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
  const redNumbers = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
  const colors = { red: 'Rouge', black: 'Noir', green: 'Vert' };
  const ns = 'http://www.w3.org/2000/svg';
  const colorOf = n => n === 0 ? 'green' : redNumbers.has(n) ? 'red' : 'black';

  function element(tag, text, cls) {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  }

  function makeWheel() {
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 400 400');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'Roulette européenne, 37 cases');
    const wheel = document.createElementNS(ns, 'g');
    wheel.classList.add('roulette-wheel');
    const a = 360 / numbers.length;
    function svgEl(tag, attrs, parent) {
      const item = document.createElementNS(ns, tag);
      for (const [k,v] of Object.entries(attrs)) item.setAttribute(k, v);
      parent.append(item);
      return item;
    }
    function point(deg, r) {
      const rad = (deg - 90) * Math.PI / 180;
      return [200 + r * Math.cos(rad), 200 + r * Math.sin(rad)];
    }
    svgEl('circle', {cx:200,cy:200,r:188,fill:'#170e1b',stroke:'#a47bce','stroke-width':3}, wheel);
    numbers.forEach((n, i) => {
      const start = i*a-a/2, end = start+a;
      const p1=point(start,178), p2=point(end,178), p3=point(end,95), p4=point(start,95);
      svgEl('path', {d:`M${p1} A178 178 0 0 1 ${p2} L${p3} A95 95 0 0 0 ${p4} Z`, fill:{red:'#b91b25',black:'#191719',green:'#167245'}[colorOf(n)],stroke:'#b7aa99','stroke-width':0.7},wheel);
      const [x,y]=point(i*a,151);
      svgEl('text',{x,y,fill:'#f2e7d7','font-size':11,'font-family':'monospace','text-anchor':'middle','dominant-baseline':'central',transform:`rotate(${i*a},${x},${y})`},wheel).textContent=n;
    });
    svgEl('circle',{cx:200,cy:200,r:94,fill:'#0a080c',stroke:'#a47bce','stroke-width':2},wheel);
    svgEl('circle',{cx:200,cy:200,r:48,fill:'#390205',stroke:'#e71419','stroke-width':2},wheel);
    svgEl('text',{x:200,y:206,fill:'#ded0bb','font-family':'monospace','font-size':18,'text-anchor':'middle'},wheel).textContent='VII';
    svg.append(wheel);
    svgEl('path',{d:'M189 3 L211 3 L200 29 Z',fill:'#ded0bb',stroke:'#000','stroke-width':1},svg);
    return {svg,wheel};
  }

  function chooseNumber() {
    return numbers[Math.floor(Math.random() * numbers.length)];
  }

  function mountRoulette(api) {
    const dialog = element('dialog', undefined, 'roulette-dialog');
    dialog.setAttribute('aria-labelledby','roulette-title');
    const close = element('button','×','roulette-close');
    close.type = 'button';
    close.setAttribute('aria-label','Fermer la roulette');
    close.addEventListener('click', () => dialog.close());
    const title = element('h2','ROULETTE'); title.id='roulette-title';
    const description = element('p','Un seul pari. Si la couleur est correcte, le chat t’accordera un indice supplémentaire. Aucun argent en jeu.');
    const {svg,wheel}=makeWheel();
    const stage = element('div', undefined, 'roulette-stage'); stage.append(svg);
    const status = element('p', '', 'roulette-status'); status.setAttribute('role','status');
    const controls = element('div', undefined, 'roulette-controls');
    const buttons = Object.entries(colors).map(([choice,label]) => {
      const b=element('button',label,'roulette-bet bet-'+choice); b.type='button';
      b.addEventListener('click', () => play(choice)); controls.append(b); return b;
    });
    let spinning=false;
    function render() {
      const bet=api.getBet();
      const disabled=!!bet || !api.canBet();
      buttons.forEach(b=>b.disabled=disabled);
      if (bet) {
        wheel.style.transition='none';
        wheel.style.transform=`rotate(${360-numbers.indexOf(bet.number)*360/numbers.length}deg)`;
        status.textContent=`${bet.number} / ${colors[bet.color]} — ${bet.won ? 'Gagné ! +1 indice.' : 'Perdu. Tentative épuisée.'}`;
      } else {
        status.textContent=disabled ? 'La partie est terminée.' : 'Choisis ta couleur.';
      }
    }
    function play(choice) {
      if (spinning || !api.canBet()) return;
      const number=chooseNumber(), color=colorOf(number);
      const bet={choice,number,color,won:choice===color};
      // Résultat et tentative enregistrés AVANT l'animation : aucun nouveau tirage au rechargement.
      if (!api.commit(bet)) { render(); return; }
      spinning=true; buttons.forEach(b=>b.disabled=true);
      status.textContent='La roulette tourne…';
      const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
      wheel.style.transition=reduced?'none':'transform 5s cubic-bezier(.12,.75,.15,1)';
      wheel.style.transform=`rotate(${360*6 + 360-numbers.indexOf(number)*360/numbers.length}deg)`;
      setTimeout(()=>{spinning=false;render();},reduced?30:5100);
    }
    dialog.append(close,title,description,stage,controls,status);
    document.body.append(dialog);
    return { open() { if (!dialog.open) { if (!spinning) render(); dialog.showModal(); } }, dialog };
  }
  window.BN_MINIGAMES=Object.freeze({mountRoulette});
})();
