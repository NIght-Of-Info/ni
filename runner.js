/* Pingo : l'erreur 404 est le terrain de jeu. Aucun iframe. */
(() => {
  'use strict';
  window.BN_RUNNER = function mountRunner(container, record) {
    const W = innerWidth <= 700 ? 480 : 960, H = 270, GROUND = 220;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    canvas.tabIndex = 0;
    canvas.setAttribute('aria-label', 'Pingo Run. Espace ou flèche haute pour sauter, flèche basse pour se baisser.');
    const ctx = canvas.getContext('2d');
    const hud = document.createElement('div');
    hud.className = 'runner-hud';
    const stateLabel = document.createElement('span');
    const scoreLabel = document.createElement('span');
    hud.append(stateLabel, scoreLabel);
    const controls = document.createElement('div');
    controls.className = 'runner-controls';
    const jumpButton = document.createElement('button');
    jumpButton.textContent = '↑ SAUTER / DÉMARRER';
    const duckButton = document.createElement('button');
    duckButton.textContent = '↓ SE BAISSER';
    controls.append(jumpButton, duckButton);
    container.append(hud, canvas, controls);
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const shieldActive = false, easterTimer = 0;
    let player, frame, distance, obstacles, spawnIn, score, running, dead, duckHeld, jumpHeld, last;
    let best = 0;
    try { best = Number(localStorage.getItem('bn.runner.best')) || 0; } catch {}
    function sfx(name) { window.BN_AUDIO?.effect(name); }
    function reset() {
      player = {x: W < 700 ? 60 : 100, y: GROUND, standingHeight: 68, duckHeight: 39, velocityY: 0, onGround: true, squash: 0, blink: 0};
      frame = distance = score = 0;
      obstacles = [];
      spawnIn = 115;
      running = dead = duckHeld = jumpHeld = false;
      last = 0;
      stateLabel.textContent = 'SIGNAL PERDU / EN ATTENTE';
      updateHUD();
    }
    function updateHUD() {
      scoreLabel.textContent = `HI ${String(best).padStart(5,'0')}   ${String(Math.floor(score)).padStart(5,'0')}`;
    }
    function jump() {
      if (!running) {
        reset(); running = true; stateLabel.textContent = '404 / SIGNAL EN COURS';
        record('pingo', 'Départ');
      }
      if (player.onGround) {
        player.velocityY = -12.7; player.onGround = false; player.squash = -3;
        sfx('jump'); record('pingo', 'Saut');
      }
      jumpHeld = true;
    }
    function duck(value) {
      if (value && !duckHeld && running) record('pingo', 'Se baisser');
      duckHeld = value;
    }
    function end() {
      running = false; dead = true;
      best = Math.max(best, Math.floor(score));
      try { localStorage.setItem('bn.runner.best', String(best)); } catch {}
      stateLabel.textContent = 'SIGNAL INTERROMPU / RECOMMENCER';
      updateHUD(); sfx('crash'); record('pingo', 'Fin de course', {score: Math.floor(score)});
    }
    function step(dt) {
      const speed = Math.min(12.5, 6.2 + distance / 2200);
      frame += dt; distance += speed * dt; score = distance / 10;
      player.velocityY += (duckHeld ? 1.18 : jumpHeld && player.velocityY < 0 ? .43 : .72) * dt;
      player.y += player.velocityY * dt;
      if (player.y >= GROUND) {
        if (!player.onGround) player.squash = 6;
        player.y = GROUND; player.velocityY = 0; player.onGround = true;
      }
      player.squash *= Math.pow(.84, dt);
      player.blink = frame % 210 < 6 ? 1 : 0;
      spawnIn -= dt;
      if (spawnIn <= 0) {
        const aerial = score > 180 && Math.random() < .25;
        const width = aerial ? 65 : 28 + Math.random() * 20;
        const height = aerial ? 24 : 34 + Math.random() * 25;
        obstacles.push({x: W + 30, y: aerial ? GROUND - 79 : GROUND - height, width, height, aerial, kind: Math.random() < .6 ? 'cactus' : 'barrier'});
        spawnIn = Math.max(75, 110 + Math.random() * 52 - speed * 2);
      }
      const box = {x: player.x + 12, y: player.y - (duckHeld && player.onGround ? 33 : 60), width: 28, height: duckHeld && player.onGround ? 29 : 54};
      for (const o of obstacles) {
        o.x -= speed * dt;
        if (box.x < o.x + o.width - 4 && box.x + box.width > o.x + 4 && box.y < o.y + o.height - 3 && box.y + box.height > o.y + 3) { end(); break; }
      }
      obstacles = obstacles.filter(o => o.x + o.width > -10);
      updateHUD();
    }
    function drawScene() {
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
      // Ruines, pylônes et lignes de transmission, inspirés de l'interface d'archives.
      ctx.fillStyle = '#100a14';
      ctx.font = `bold ${W < 700 ? 136 : 184}px monospace`; ctx.textAlign = 'center'; ctx.fillText('404', W / 2, 170);
      ctx.textAlign = 'left';
      const shift = distance * .12;
      for (let i = -1; i < 13; i++) {
        const x = i * 95 - shift % 95;
        const h = 20 + ((i + Math.floor(shift / 95) + 99) * 31 % 67);
        ctx.fillStyle = '#110e13'; ctx.fillRect(x, GROUND - h, 65, h);
        ctx.strokeStyle = '#2c1a34'; ctx.strokeRect(x, GROUND - h, 65, h);
        ctx.fillStyle = '#3e263d'; ctx.fillRect(x + 10, GROUND - h + 8, 3, 5);
      }
      ctx.strokeStyle = '#8d2027'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(0, GROUND + 4); ctx.lineTo(W, GROUND + 4); ctx.stroke();
      ctx.fillStyle = '#130a0b'; ctx.fillRect(0, GROUND + 5, W, H - GROUND);
      for (let x = -(distance % 44); x < W; x += 44) { ctx.fillStyle = '#4a2228'; ctx.fillRect(x, GROUND + 15, 15, 1); }
      ctx.font = '11px monospace'; ctx.fillStyle = '#a47bce';
      ctx.fillText('RÉSEAU HORS SERVICE  //  SECTEUR ' + String(1 + Math.floor(score/500)).padStart(2,'0'), 16, 20);
      for (const o of obstacles) drawObstacle(o);
      drawPenguin();
      if (!running) {
        ctx.textAlign = 'center'; ctx.font = 'bold 17px monospace'; ctx.fillStyle = '#ded0bb';
        ctx.fillText(dead ? 'ESPACE — RECOMMENCER' : 'ESPACE — RÉTABLIR LE SIGNAL', W/2, 108);
        ctx.textAlign = 'left';
      }
    }
    function drawObstacle(o) {
      ctx.save(); ctx.translate(o.x, o.y);
      ctx.fillStyle = '#260d13'; ctx.strokeStyle = '#e71419'; ctx.lineWidth = 1.5;
      if (o.aerial) {
        ctx.beginPath(); ctx.moveTo(0, 5); ctx.lineTo(22, 5); ctx.lineTo(31, 0); ctx.lineTo(43, 5); ctx.lineTo(65, 5); ctx.lineTo(49, 18); ctx.lineTo(39, 18); ctx.lineTo(32, 24); ctx.lineTo(20, 18); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#a47bce'; ctx.fillRect(30, 12, 6, 3);
      } else if (o.kind === 'cactus') {
        const w = o.width, h = o.height;
        ctx.beginPath(); ctx.moveTo(w*.37,h); ctx.lineTo(w*.37,h*.58); ctx.lineTo(w*.07,h*.58); ctx.lineTo(w*.07,h*.28); ctx.lineTo(w*.25,h*.28); ctx.lineTo(w*.25,h*.43); ctx.lineTo(w*.37,h*.43); ctx.lineTo(w*.37,0); ctx.lineTo(w*.62,0); ctx.lineTo(w*.62,h*.28); ctx.lineTo(w*.83,h*.28); ctx.lineTo(w*.83,h*.1); ctx.lineTo(w,h*.1); ctx.lineTo(w,h*.44); ctx.lineTo(w*.62,h*.44); ctx.lineTo(w*.62,h); ctx.closePath(); ctx.fill(); ctx.stroke();
      } else {
        ctx.fillRect(0,0,o.width,o.height); ctx.strokeRect(0,0,o.width,o.height);
        ctx.strokeStyle = '#a47bce'; ctx.beginPath(); ctx.moveTo(3,o.height-3); ctx.lineTo(o.width-3,3); ctx.moveTo(3,3); ctx.lineTo(o.width-3,o.height-3); ctx.stroke();
      }
      ctx.restore();
    }

    // Dessin original fourni par le créateur : conservé à l’identique.
function drawPenguin(){
  const ducking=duckHeld&&player.onGround;
  const height=ducking?player.duckHeight:player.standingHeight;
  const sx=ducking?1.24:1+player.squash*.014;
  const sy=ducking?.65:1-player.squash*.018;
  const x=player.x,y=player.y;
  ctx.save();
  ctx.fillStyle="rgba(24,42,76,.18)";ctx.beginPath();
  ctx.ellipse(x+26,GROUND+3,ducking?29:24,7,0,0,Math.PI*2);ctx.fill();
  ctx.translate(x+26,y);ctx.scale(sx,sy);

  if(shieldActive||easterTimer>0){
    const sg=ctx.createRadialGradient(0,-34,10,0,-34,46);
    sg.addColorStop(0,"rgba(84,215,255,.05)");sg.addColorStop(.72,"rgba(84,215,255,.10)");
    sg.addColorStop(1,easterTimer>0?"rgba(255,86,192,.55)":"rgba(84,215,255,.55)");
    ctx.fillStyle=sg;ctx.strokeStyle=easterTimer>0?"#ff63be":"#54d7ff";ctx.lineWidth=3;
    ctx.beginPath();ctx.ellipse(0,-height*.52,37+Math.sin(frame*.08)*2,44,0,0,Math.PI*2);ctx.fill();ctx.stroke();}

  const step=player.onGround&&!ducking?Math.sin(frame*.37)*6:0;
  ctx.strokeStyle="#f5a63b";ctx.lineWidth=6;ctx.lineCap="round";
  ctx.beginPath();ctx.moveTo(-11,-2);ctx.lineTo(-18+step,2);
  ctx.moveTo(11,-2);ctx.lineTo(18-step,2);ctx.stroke();

  const bodyGradient=ctx.createLinearGradient(-25,-65,25,0);
  bodyGradient.addColorStop(0,"#24345f");bodyGradient.addColorStop(.5,"#16203d");bodyGradient.addColorStop(1,"#3155c6");
  ctx.fillStyle=bodyGradient;ctx.strokeStyle="#10182f";ctx.lineWidth=2.5;
  ctx.beginPath();ctx.moveTo(-17,-5);ctx.quadraticCurveTo(-31,-39,-16,-57);
  ctx.quadraticCurveTo(0,-77,17,-57);ctx.quadraticCurveTo(31,-37,17,-5);
  ctx.quadraticCurveTo(0,6,-17,-5);ctx.closePath();ctx.fill();ctx.stroke();

  ctx.fillStyle="#f8fcff";ctx.beginPath();ctx.ellipse(0,-27,15,23,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle="#f5f8ff";ctx.beginPath();ctx.ellipse(0,-51,17,14,0,0,Math.PI*2);ctx.fill();

  const armSwing=player.onGround?Math.sin(frame*.37)*.28:-.55;
  ctx.strokeStyle="#22325c";ctx.lineWidth=8;ctx.lineCap="round";
  ctx.save();ctx.translate(-18,-37);ctx.rotate(-.25+armSwing);
  ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-10,21);ctx.stroke();ctx.restore();
  ctx.save();ctx.translate(18,-37);ctx.rotate(.25-armSwing);
  ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(10,21);ctx.stroke();ctx.restore();

  const blinking=player.blink>0;
  ctx.strokeStyle="#17213f";ctx.fillStyle="#17213f";ctx.lineWidth=2.6;ctx.lineCap="round";
  if(blinking){ctx.beginPath();ctx.moveTo(-9,-53);ctx.lineTo(-4,-53);
    ctx.moveTo(4,-53);ctx.lineTo(9,-53);ctx.stroke();}
  else{ctx.beginPath();ctx.arc(-7,-53,3,0,Math.PI*2);ctx.arc(7,-53,3,0,Math.PI*2);ctx.fill();
    ctx.fillStyle="#fff";ctx.beginPath();ctx.arc(-6,-54,1,0,Math.PI*2);ctx.arc(8,-54,1,0,Math.PI*2);ctx.fill();}

  ctx.fillStyle="#ffbd3e";ctx.beginPath();ctx.moveTo(-7,-46);ctx.lineTo(8,-46);ctx.lineTo(0,-38);
  ctx.closePath();ctx.fill();
  ctx.fillStyle="rgba(255,105,120,.35)";ctx.beginPath();ctx.arc(-13,-45,3,0,Math.PI*2);
  ctx.arc(13,-45,3,0,Math.PI*2);ctx.fill();

  ctx.strokeStyle="#e6424f";ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(-15,-36);
  ctx.quadraticCurveTo(0,-30,16,-36);ctx.stroke();
  ctx.fillStyle="#e6424f";const scarfWave=reducedMotion?0:Math.sin(frame*.14)*5;
  ctx.beginPath();ctx.moveTo(13,-36);ctx.quadraticCurveTo(30,-30+scarfWave,38,-20+scarfWave);
  ctx.lineTo(30,-14+scarfWave);ctx.quadraticCurveTo(21,-25+scarfWave,11,-30);ctx.closePath();ctx.fill();

  if(easterTimer>0)drawCrownAndGlasses();
  ctx.restore();}

function drawCrownAndGlasses(){
  ctx.fillStyle="#ffda45";ctx.strokeStyle="#fff3a1";ctx.lineWidth=2;
  ctx.beginPath();ctx.moveTo(-15,-67);ctx.lineTo(-12,-82);ctx.lineTo(-4,-72);ctx.lineTo(1,-86);
  ctx.lineTo(7,-72);ctx.lineTo(15,-81);ctx.lineTo(13,-65);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle="#ff4c8f";ctx.beginPath();ctx.arc(1,-76,2.5,0,Math.PI*2);ctx.fill();
  ctx.fillStyle="#171837";roundedPath(-15,-59,13,8,3);ctx.fill();roundedPath(2,-59,13,8,3);ctx.fill();
  ctx.strokeStyle="#171837";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-2,-56);ctx.lineTo(2,-56);ctx.stroke();
  ctx.strokeStyle="#62e8ff";ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(-12,-57);ctx.lineTo(-6,-57);
  ctx.moveTo(5,-57);ctx.lineTo(11,-57);ctx.stroke();}

    function roundedPath(x,y,w,h,r) {
      ctx.beginPath(); ctx.roundRect(x,y,w,h,r);
    }
    function loop(t) {
      const dt = last ? Math.min((t-last)/16.667, 2) : 1;
      last = t;
      if (running) { step(dt); drawScene(); }
      requestAnimationFrame(loop);
    }
    document.addEventListener('keydown', e => {
      if (e.target.closest?.('input, textarea, select, dialog, button') || document.querySelector('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey) return;
      if ([' ', 'ArrowUp', 'z', 'Z'].includes(e.key)) { e.preventDefault(); if (!e.repeat) jump(); }
      if (['ArrowDown', 's', 'S'].includes(e.key)) { e.preventDefault(); duck(true); }
    });
    document.addEventListener('keyup', e => {
      if ([' ', 'ArrowUp', 'z', 'Z'].includes(e.key)) jumpHeld = false;
      if (['ArrowDown', 's', 'S'].includes(e.key)) duck(false);
    });
    for (const target of [canvas, jumpButton]) {
      target.addEventListener('pointerdown', e => { e.preventDefault(); canvas.focus({preventScroll:true}); jump(); });
      target.addEventListener('pointerup', () => jumpHeld = false);
      target.addEventListener('pointercancel', () => jumpHeld = false);
    }
    jumpButton.addEventListener('click', e => { if (e.detail === 0) { canvas.focus({preventScroll:true}); jump(); jumpHeld = false; } });
    duckButton.addEventListener('pointerdown', e => { e.preventDefault(); duckButton.setPointerCapture(e.pointerId); duck(true); });
    duckButton.addEventListener('pointerup', () => duck(false));
    duckButton.addEventListener('pointercancel', () => duck(false));
    window.addEventListener('blur', () => { jumpHeld = false; duck(false); });
    reset(); drawScene(); requestAnimationFrame(loop);
  };
})();
