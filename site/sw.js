// L'appli était d'abord publiée à cette adresse ; elle est maintenant dans app/. Ce fichier retire son ancien cache.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.registration.unregister().then(() => self.clients.matchAll()).then(l => l.forEach(c => c.navigate(c.url)))));
