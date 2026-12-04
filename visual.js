/* Alphabet polygonal dessiné pour Gogle, sans police ni image externe. */
(() => {
if(!document.querySelector('.top'))return;
const glyph={
A:'M0 100V22L10 0H30L40 22V100H29V65H11V100ZM11 23V52H29V23L25 13H15Z',
B:'M0 0H28L40 15V40L33 48L40 59V85L28 100H0ZM11 13V42H24L29 36V19L24 13ZM11 55V87H24L29 81V61L24 55Z',
C:'M0 18L11 0H30L40 18V33H29V23L23 13H17L11 23V77L17 87H23L29 77V66H40V82L30 100H11L0 82Z',
D:'M0 0H27L40 20V80L27 100H0ZM11 13V87H22L29 76V24L22 13Z',
E:'M0 0H40V13H11V43H32V56H11V87H40V100H0Z',
G:'M0 18L11 0H30L40 18V32H29V23L23 13H17L11 23V77L17 87H29V60H21V47H40V100H11L0 82Z',
I:'M0 0H26V13H18V87H26V100H0V87H8V13H0Z',
L:'M0 0H11V87H40V100H0Z',
M:'M0 0H12L24 37L36 0H48V100H36V42L24 72L12 42V100H0Z',
N:'M0 0H11L29 65V0H40V100H29L11 35V100H0Z',
O:'M0 19L10 0H30L40 19V81L30 100H10L0 81ZM11 24V76L17 87H23L29 76V24L23 13H17Z',
P:'M0 0H28L40 18V44L28 61H11V100H0ZM11 13V48H23L29 39V22L23 13Z',
R:'M0 0H28L40 18V43L29 58L40 100H28L16 60H11V100H0ZM11 13V47H23L29 38V22L23 13Z',
S:'M0 18L10 0H30L40 18V32H29V23L23 13H17L11 23V32L40 64V82L30 100H10L0 82V67H11V77L17 87H23L29 77V68L0 36Z',
T:'M0 0H40V13H25V100H15V13H0Z',
U:'M0 0H11V76L17 87H23L29 76V0H40V82L30 100H10L0 82Z',
V:'M0 0H11L20 73L29 0H40L26 100H14Z',
X:'M0 0H12L20 35L28 0H40L27 50L40 100H28L20 65L12 100H0L13 50Z'
};
function title(node,txt){let x=0,paths=[];for(const c of txt.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase()){if(c===' '){x+=30;continue;}if(!glyph[c])return;paths.push(`<path transform="translate(${x} 0)" d="${glyph[c]}" fill-rule="evenodd" style="--delay:${paths.length*34}ms"/>`);x+=(c==='I'?26:c==='M'?48:40)+7;}const h=node.tagName==='H1';node.classList.add('display-title');node.setAttribute(h?'aria-label':'aria-hidden',h?txt:'true');node.innerHTML=(h?'<span class="sr"></span>':'')+`<svg viewBox="0 0 ${x-7} 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">${paths.join('')}</svg>`;if(h)node.querySelector('.sr').textContent=txt;}
const hero=document.querySelector('#matrix-title');if(hero)title(hero,'BOÎTE NOIRE');
const util=document.querySelector('.util h1');if(util){document.body.dataset.view='utility';title(util,util.textContent);}
const top=document.querySelector('.top-inner');const note=document.createElement('span');note.className='top-note';note.textContent='';note.setAttribute('aria-hidden','true');if(top&&note.textContent)top.append(note);
const primary=document.querySelector('.search-form .primary');primary.innerHTML='<span class="sr">Rechercher</span><svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" fill="none" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 7 7"/></svg>';
const nav=document.querySelector('.top');if('ResizeObserver'in window)new ResizeObserver(()=>document.documentElement.style.setProperty('--nav-height',nav.offsetHeight+'px')).observe(nav);
})();
