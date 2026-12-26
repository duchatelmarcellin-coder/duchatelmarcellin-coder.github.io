/* Copperwerra : garde les fichiers du jeu dans l'appareil. Chaque fichier est rangé avec son empreinte (?h=) : quand il change, la page efface l'ancien. */
const R='copperwerra',B=self.registration.scope,CH=new URL(B).pathname;
let L=null;
const cle=(p,h)=>B+p+'?h='+h,json=o=>new Response(JSON.stringify(o),{headers:{'Content-Type':'application/json'}});
/* la liste des fichiers et de leurs empreintes ; neuf : on la redemande au site */
async function liste(neuf){
  if(L&&!neuf)return L;
  const c=await caches.open(R);
  if(neuf)try{const r=await fetch(B+'fichiers.json',{cache:'no-store'});if(r.ok){L=await r.clone().json();await c.put(B+'fichiers.json',r);return L}}catch(e){}
  if(!L){const r=await c.match(B+'fichiers.json');if(r)L=await r.json()}
  return L;
}
/* la page : la plus récente si internet répond vite, sinon celle qu'on a gardée */
async function page(e){
  const c=await caches.open(R),g=await c.match(B+'index.html');
  const net=(async()=>{const[r]=await Promise.all([fetch(B+'index.html',{cache:'no-store'}),liste(true)]);if(!r.ok)throw new Error(r.status);await c.put(B+'index.html',r.clone());return r})();
  if(!g)return net;
  e.waitUntil(net.catch(()=>0));
  return Promise.race([net.catch(()=>g.clone()),new Promise(k=>setTimeout(()=>k(g.clone()),4000))]);
}
async function fichier(e,p,h){
  const c=await caches.open(R);
  if(!h){const l=await liste(),f=l&&l.f[p];h=f?f[0]:''}
  if(h){const g=await c.match(cle(p,h));if(g)return g}
  try{
    const r=await fetch(h?cle(p,h):B+p,h?{}:{cache:'no-cache'});
    if(r.status===200&&h){const d=r.clone();e.waitUntil(c.put(cle(p,h),d).catch(()=>0))}
    return r;
  }catch(x){const a=await c.match(B+p,{ignoreSearch:true});if(a)return a;throw x}
}
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil((async()=>{const c=await caches.open(R);await Promise.all([liste(true),fetch(B+'index.html',{cache:'no-store'}).then(r=>r.ok?c.put(B+'index.html',r):0)])})().catch(()=>0))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const q=e.request,u=new URL(q.url);
  if(q.method!=='GET'||!u.href.startsWith(B)||q.headers.has('range')||u.searchParams.has('d'))return;
  const p=decodeURIComponent(u.pathname.slice(CH.length));
  if(p===''||p==='index.html'){e.respondWith(page(e));return}
  if(p==='sw.js'||q.mode==='navigate')return;
  if(p==='fichiers.json'){e.respondWith(liste(true).then(l=>l?json(l):Response.error()));return}
  e.respondWith(fichier(e,p,u.searchParams.get('h')));
});
