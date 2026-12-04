/* Gogle — personnage autonome. Les clips sont les sprites originaux fournis.
   La transformation Ambre est réservée à la dernière transmission. */
(async () => {
  'use strict';
  if(!document.querySelector('.top') || window.BOITE_NOIRE?.final) return;
  if(!window.GOGLE_CAT_ASSETS) return;
  const A=window.GOGLE_CAT_ASSETS;
  try { await Promise.all(Object.values(A).map(a=>new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>{a.image=im;resolve()};im.onerror=reject;im.src=a.src;}))); } catch {return;}
  const SEEN='gogle.cat.appeared.v1';
  function seen(){try{return localStorage.getItem(SEEN)==='1';}catch{return false;}}
  function remember(){try{localStorage.setItem(SEEN,'1');}catch{}}
  const dock=document.createElement('div');dock.className='cat-dock';dock.dataset.state='hidden';
  const bubble=document.createElement('div');bubble.className='cat-bubble';bubble.setAttribute('role','status');bubble.setAttribute('aria-live','polite');bubble.hidden=true;
  const button=document.createElement('button');button.type='button';button.className='cat-character';button.setAttribute('aria-label','Demander un indice au chat');button.hidden=true;
  const label=document.createElement('span');label.className='sr';label.textContent='Demander un indice au chat';
  const canvas=document.createElement('canvas');canvas.width=78;canvas.height=68;canvas.setAttribute('aria-hidden','true');button.append(canvas,label);dock.append(bubble,button);dock.classList.add('cat-dock-fixed');document.body.append(dock);
  const ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=false;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const random=(a,b)=>a+Math.random()*(b-a), wait=ms=>new Promise(r=>setTimeout(r,ms));
  let posture='loaf',present=false,busy=false,pending=false,last='',x=0,face=1;
  function state(s){dock.dataset.state=s;}
  function draw(name,i=0){const a=A[name];ctx.clearRect(0,0,78,68);ctx.drawImage(a.image,(i%a.cols)*a.width,Math.floor(i/a.cols)*a.height,a.width,a.height,0,0,78,68);}
  function position(v){x=v;button.style.setProperty('--cat-x',v+'px');}
  function maxX(){return Math.max(0,dock.clientWidth-button.offsetWidth);}
  function orient(v){face=v;canvas.style.transform='scaleX('+v+')';}
  async function clip(name,repeats=1,reverse=false,interrupt=true){const a=A[name],n=a.durations.length;for(let r=0;r<repeats;r++){for(let j=0;j<n;j++){if(interrupt&&pending)return;const i=reverse?n-1-j:j;draw(name,i);await wait(a.durations[i]);}}}
  async function sit(){if(posture==='sit')return;state('rising');await clip('rise',1,false,false);posture='sit';}
  async function loaf(){if(posture==='loaf')return;state('lowering');await clip('rise',1,true,false);posture='loaf';}
  async function move(to){await loaf();state('moving');const from=x;orient(to>=from?1:-1);if(reduced.matches){position(to);draw('loaf');return;}const duration=Math.max(450,Math.abs(to-from)*16);const start=performance.now();while(true){const t=Math.min(1,(performance.now()-start)/duration);position(from+(to-from)*t);draw('rise',1);canvas.style.marginBottom=(Math.floor(t*duration/140)%2)*2+'px';if(t>=1)break;await wait(55);}canvas.style.marginBottom='0';draw('loaf');}
  function choice(list){const filtered=list.filter(v=>v!==last);const result=filtered[Math.floor(Math.random()*filtered.length)]||list[0];last=result;return result;}
  // Le moteur du jeu contrôle le budget d'indices et les réponses contextuelles.
  async function speak() {
    if (!pending) return;
    pending = false;
    busy = true;
    await sit();
    orient(1);
    const message = window.BOITE_NOIRE?.hint() || 'Reviens au journal de bord.';
    bubble.textContent = message;
    bubble.hidden = false;
    dock.classList.add('speaking');
    state('talk');
    await clip('talk', 5, false, false);
    draw('sit');
    await wait(Math.max(8000, message.length * 52));
    bubble.hidden = true;
    dock.classList.remove('speaking');
    busy = false;
  }
  button.addEventListener('click', () => {
    if (!present || busy || pending) return;
    pending = true;
  });
  async function act(){if(pending){await speak();return;}
    if(posture==='loaf'){
      const a=choice(['loaf','loafBreathe','loafBreathe','rise','move']);state(a);
      if(a==='rise')await sit();else if(a==='move')await move(random(0,maxX()));else await clip(a,a==='loafBreathe'?Math.floor(random(1,4)):1);
    }else{
      const a=choice(['sit','sit','sleep','lower']);state(a);
      if(a==='lower')await loaf();else await clip(a,a==='sit'?Math.floor(random(1,4)):1);
    }
  }
  async function cycle(){
    const alreadySeen=seen();
    if(!alreadySeen)await wait(random(4500,11000));
    while(document.hidden&&dock.isConnected)await wait(1000);
    if(!dock.isConnected)return;
    button.hidden=false;dock.classList.add('present');present=true;remember();
    posture='loaf';last='';draw('loaf');
    if(alreadySeen){position(random(0,maxX()));orient(1);}
    else{position(-button.offsetWidth);await move(random(0,maxX()));orient(1);}
    while(dock.isConnected){
      if(document.hidden){await wait(1000);continue;}
      await act();if(!pending)await wait(random(130,450));
    }
  }
  window.addEventListener('resize',()=>{if(present&&x>maxX())position(maxX());});
  cycle();
})();
