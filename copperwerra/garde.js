/* Copperwerra : télécharge les fichiers du jeu, plusieurs à la fois, sans ralentir la page */
onmessage=async e=>{
  const L=e.data.L,c=await caches.open('copperwerra');let rat=0;
  const un=async()=>{while(L.length){
    const f=L.shift();let ok=false;
    for(let n=0;n<3&&!ok;n++)try{const r=await fetch(f.u+'&d=1');if(r.status!==200)throw 0;await c.put(f.u,r);ok=true}catch(x){await new Promise(k=>setTimeout(k,900*(n+1)))}
    if(ok)postMessage({o:f.o});else if(++rat>5)L.length=0;
  }};
  await Promise.all(Array.from({length:8},un));
  postMessage({fin:1,rat});
};
