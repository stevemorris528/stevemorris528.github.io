/* Website language support. English text lives in the HTML; each other language is in lang/xx.js and is loaded only when needed.
   Elements carry data-i="key" (text/HTML) or data-ph="key" (placeholder). */
(function(){
const LANGS=[['en','English'],['de','Deutsch'],['es','Español'],['fr','Français'],['it','Italiano'],['nl','Nederlands'],['pl','Polski'],['pt','Português'],['ro','Română'],['ru','Русский'],['hu','Magyar']];

const D={
en:{
"fb.e1":"Please type your message first.","fb.e2":"Please enter email","fb.e3":"Invalid email","fb.sending":"Sending…",
"fb.ok":"Thank you — your message has been sent.","fb.fail":"Sorry, it could not be sent{x}. Please try again later.",
"fb.noconn":"Sorry, it could not be sent (no connection). Your message is kept here — please try again.",
"lang":"Language","gp.loading":"Loading…","gp.err":"Sorry, this page could not be loaded","gp.dl":"Download PDF"
}
};
const LV="4"; // bump when a file in lang/ changes

const ok=c=>LANGS.some(l=>l[0]===c);
function detect(){
  const p=document.documentElement.dataset.lang;
  if(p&&ok(p))return p;
  const q=new URLSearchParams(location.search).get('lang');
  if(q&&ok(q.toLowerCase()))return q.toLowerCase();
  try{const s=localStorage.getItem('lang');if(s&&ok(s))return s}catch(e){}
  for(const l of (navigator.languages||[navigator.language||'en'])){const c=String(l).slice(0,2).toLowerCase();if(ok(c))return c}
  return 'en';
}
const orig=new Map();
const wait={};
function load(c){
  if(D[c]||c==='en')return Promise.resolve();
  return wait[c]||(wait[c]=new Promise(res=>{const s=document.createElement('script');s.src='lang/'+c+'.js?v='+LV;s.onload=s.onerror=()=>res();document.head.appendChild(s)}));
}
const I18N={LANGS,lang:detect(),
  add(c,d){D[c]=d},
  t(k){return (D[I18N.lang]&&D[I18N.lang][k])||D.en[k]||k},
  apply(){
    const want=I18N.lang;
    if(!D[want]&&want!=='en'){load(want).then(()=>{if(I18N.lang===want&&D[want])I18N.apply()});return}
    const d=D[want]||{};
    document.documentElement.lang=I18N.lang;
    document.querySelectorAll('[data-i]').forEach(el=>{
      if(!orig.has(el))orig.set(el,el.innerHTML);
      const v=d[el.dataset.i];el.innerHTML=(I18N.lang!=='en'&&v)?v:orig.get(el);
    });
    document.querySelectorAll('[data-ph]').forEach(el=>{
      if(!orig.has(el))orig.set(el,el.placeholder);
      const v=d[el.dataset.ph];el.placeholder=(I18N.lang!=='en'&&v)?v:orig.get(el);
    });
    // Guide links open the guide in the same language
    document.querySelectorAll('a[href^="guide-"]').forEach(a=>{
      if(a.closest('.langs')||a.closest('#out'))return;
      const u=new URL(a.getAttribute('href'),location.href);
      a.setAttribute('href','guide-'+I18N.lang+'.html'+u.hash);
    });
    const sel=document.getElementById('langsel');
    if(sel){sel.value=I18N.lang;sel.setAttribute('aria-label',I18N.t('lang'))}
  },
  set(c){if(!ok(c))return;I18N.lang=c;try{localStorage.setItem('lang',c)}catch(e){}I18N.apply()}
};
window.I18N=I18N;

const sel=document.getElementById('langsel');
if(sel){
  sel.innerHTML=LANGS.map(([c,n])=>'<option value="'+c+'">'+n+'</option>').join('');
  sel.addEventListener('change',()=>{
    if(sel.dataset.page==='guide'){
      try{localStorage.setItem('lang',sel.value)}catch(e){}
      location.href='guide-'+sel.value+'.html'+location.hash;
    }else if(sel.dataset.page==='changelog'){
      try{localStorage.setItem('lang',sel.value)}catch(e){}
      const q=new URLSearchParams(location.search);q.set('lang',sel.value);location.search=q.toString();
    }else I18N.set(sel.value);
  });
}
if(document.getElementById('langs'))document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('.langs a[href^="guide-"]');const m=a&&a.getAttribute('href').match(/^guide-([a-z]{2})\.html/);if(m){try{localStorage.setItem('lang',m[1])}catch(err){}}});
I18N.apply();
})();
