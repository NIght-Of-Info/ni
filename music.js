/* Partition originale procédurale : cinq ambiances et bruitages Web Audio. */
(() => {
  'use strict';
  const top = document.querySelector('.top-inner');
  if (!top) return;
  const key = 'boite-noire.music.v1';
  let enabled = true;
  try { enabled = JSON.parse(localStorage.getItem(key) || '{}').enabled !== false; } catch {}
  const route = document.body.dataset.standalone === '1' ? new URLSearchParams(location.search).get('p') || 'debut' : document.body.dataset.route;
  const themes = {
    intro: { tempo: 58, chords: [[38,45,50,53],[34,41,46,50],[36,43,48,51],[33,40,45,48]], notes: [62,69,65,57,60,65,63,57], rhythm: false },
    archives: { tempo: 72, chords: [[40,47,52,55],[36,43,48,52],[38,45,50,53],[35,42,47,50]], notes: [64,67,71,62,60,67,65,59], rhythm: true },
    terminal: { tempo: 84, chords: [[36,43,48,51],[37,44,49,52],[34,41,46,49],[35,42,47,50]], notes: [60,63,67,61,58,65,59,62], rhythm: true },
    runner: { tempo: 108, chords: [[33,40,45,48],[36,43,48,51],[38,45,50,53],[31,38,43,46]], notes: [57,60,64,67,65,62,58,55], rhythm: true },
    final: { tempo: 54, chords: [[38,45,53,57],[34,41,50,53],[41,48,53,57],[36,43,52,55]], notes: [65,69,74,72,69,65,64,62], rhythm: false },
    roulette: { tempo: 96, chords: [[35,42,47,50],[36,43,48,51],[34,41,46,49],[33,40,45,48]], notes: [59,62,66,60,58,61,65,57], rhythm: true }
  };
  const mainTheme = ['ambre','fin'].includes(route) ? 'final' : route === 'debut' ? 'intro' : route === '404' ? 'runner' : ['logs','terminal','search','enquete'].includes(route) ? 'terminal' : 'archives';
  let context, master, musicBus, fxBus, timer, themeName = mainTheme, beat = 0, next = 0;
  let started = false, activating = false;
  const hz = n => 440 * Math.pow(2, (n-69)/12);
  function voice(note, time, duration, level, type='sine', bus=musicBus, attack=.03, cutoff=0) {
    if (!context || !bus) return;
    const o = context.createOscillator();
    const g = context.createGain();
    o.type = type; o.frequency.value = hz(note);
    g.gain.setValueAtTime(.0001,time);
    g.gain.exponentialRampToValueAtTime(Math.max(.0002,level), time+attack);
    g.gain.exponentialRampToValueAtTime(.0001, time+duration);
    if (cutoff) {
      const filter = context.createBiquadFilter(); filter.type='lowpass'; filter.frequency.value=cutoff;
      o.connect(filter); filter.connect(g);
    } else o.connect(g);
    g.connect(bus); o.start(time); o.stop(time+duration+.03);
    o.onended = () => {o.disconnect(); g.disconnect();};
  }
  function pulse(time, frequency, volume, duration) {
    const o=context.createOscillator(), g=context.createGain();
    o.frequency.setValueAtTime(frequency,time); o.frequency.exponentialRampToValueAtTime(35,time+duration);
    g.gain.setValueAtTime(volume,time);g.gain.exponentialRampToValueAtTime(.0001,time+duration);
    o.connect(g);g.connect(musicBus);o.start(time);o.stop(time+duration+.02);
    o.onended=()=>{o.disconnect();g.disconnect();};
  }
  function schedule() {
    if (!started || !enabled || context.state!=='running') return;
    // Ne jamais rattraper une longue période de suspension de l'onglet.
    if (next < context.currentTime-.3) next=context.currentTime+.04;
    const t=themes[themeName], unit=60/t.tempo;
    while(next<context.currentTime+.25) {
      const chord=t.chords[Math.floor(beat/8)%t.chords.length], i=beat%8;
      if(i===0) {
        chord.forEach((n,j)=>voice(n,next,unit*8.15,.034/(1+j*.2),'triangle',musicBus,unit*.85,650));
        voice(chord[0]-12,next,unit*7.9,.055,'sine',musicBus,unit*.7);
      }
      if(i===0||i===3||i===6) voice(t.notes[(Math.floor(beat/8)*3+i)%t.notes.length],next,unit*1.7,.035,'sine',musicBus,.035);
      if(t.rhythm) {
        if(i%2===0) voice(chord[i%4],next,unit*.75,.043,'triangle',musicBus,.02,420);
        if(i===0||i===4) pulse(next,74,.065,.28);
      }
      beat++;next+=unit;
    }
  }
  function init() {
    if(context) return true;
    const AudioCtx=window.AudioContext||window.webkitAudioContext;
    if(!AudioCtx) return false;
    context=new AudioCtx(); master=context.createGain(); musicBus=context.createGain();fxBus=context.createGain();
    master.gain.value=.65; musicBus.gain.value=.55;fxBus.gain.value=.75;
    musicBus.connect(master);fxBus.connect(master);
    const limiter=context.createDynamicsCompressor(); limiter.threshold.value=-16;limiter.ratio.value=5;
    master.connect(limiter);limiter.connect(context.destination);
    return true;
  }
  async function activate() {
    if(!enabled || activating) return;
    activating=true;
    try {
      if(!init()) return;
      if(context.state!=='running') await context.resume();
      if(!enabled||context.state!=='running') return;
      master.gain.setTargetAtTime(.65,context.currentTime,.08);
      if(!started){started=true;next=context.currentTime+.05;timer=setInterval(schedule,100);schedule(); if(mainTheme==='final') effect('victory');}
    } catch {} finally {activating=false;}
  }
  function changeTheme(name) {
    if(name===themeName)return;themeName=name;beat=0;
    if(context) {next=context.currentTime+.1;}
  }
  function effect(name) {
    if(!enabled||!context||context.state!=='running')return;
    const now=context.currentTime+.005;
    const patterns={
      click:[[76,.07,.022]], search:[[60,.12,.08],[67,.17,.06]], stage:[[60,.25,.10],[67,.3,.085],[72,.4,.065]],
      hint:[[72,.23,.07],[76,.26,.055]], denied:[[47,.22,.07],[42,.25,.045]], unlock:[[55,.18,.09],[62,.2,.08],[67,.35,.075]],
      win:[[60,.4,.10],[64,.4,.075],[67,.5,.07],[72,.65,.065]], loss:[[50,.25,.075],[44,.4,.07]],
      victory:[[50,.6,.11],[57,.7,.08],[65,.8,.075],[69,1.3,.07]], jump:[[69,.10,.045],[76,.09,.03]], crash:[[35,.28,.12],[29,.35,.08]],
      timeout:[[35,.5,.11],[31,.7,.085]], timer:[[72,.1,.04]]
    };
    (patterns[name]||[]).forEach(([n,d,v],i)=>voice(n,now+i*(name==='victory'?.19:.075),d,v,name==='crash'?'triangle':'sine',fxBus,.008));
  }
  window.BN_AUDIO=Object.freeze({effect});
  const toggle=document.createElement('button');toggle.type='button';toggle.className='music-toggle';
  function render(){toggle.textContent=enabled?'♫ SON':'♫ OFF';toggle.setAttribute('aria-pressed',String(enabled));toggle.setAttribute('aria-label',enabled?'Couper le son':'Activer le son');}
  toggle.addEventListener('click',()=>{
    enabled=!enabled;
    try{localStorage.setItem(key,JSON.stringify({enabled}));}catch{}
    if(enabled)activate();else if(context) master.gain.setTargetAtTime(.0001,context.currentTime,.04);
    render();window.BOITE_NOIRE?.record('sound',enabled?'Activée':'Coupée');
  });
  // La première interaction autorise l'audio, y compris au clavier.
  document.addEventListener('pointerdown', e=>{if(!toggle.contains(e.target))activate();},true);
  document.addEventListener('keydown', e=>{if(!toggle.contains(e.target))activate();},true);
  window.addEventListener('bn:action', e=>{
    const {type,value}=e.detail;
    const effects={click:'click',search:'search',stage:'stage',hint:'hint',denied:'denied',not_found:'denied',roulette_unlock:'unlock',victory:'victory',timeout:'timeout',timer:'timer',start:'stage'};
    if(type==='roulette_open'){changeTheme('roulette');effect('unlock');}
    else if(type==='roulette'){setTimeout(()=>effect(e.detail.won?'win':'loss'),5100);}
    else if(effects[type])effect(effects[type]);
  });
  document.addEventListener('close',e=>{if(e.target.classList.contains('roulette-dialog'))changeTheme(mainTheme);},true);
  window.addEventListener('pagehide',()=>{clearInterval(timer);started=false;context?.close().catch(()=>{});context=null;});
  top.insertBefore(toggle,top.querySelector('.clock-toggle'));render();
  // Pas d'autoplay forcé : le navigateur peut autoriser ou non la reprise.
  if (enabled) {
    try { if (init() && (context.state === 'running' || navigator.userActivation?.hasBeenActive)) activate(); } catch {}
  }
})();
