/* l'ancien jeu gardait ses fichiers ici : on rend la place, et ce gardien s'en va */
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{await caches.delete('steamrobots');await self.registration.unregister()})()));
