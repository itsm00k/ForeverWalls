const root=self.registration.scope, prefix='foreverwalls:'+root+':',version=prefix+'503';
const shell=['index.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-180.png'].map(name=>new URL(name,root).href);
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(version);
 await cache.addAll(shell.map(url=>new Request(url,{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==version)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const request=event.request;
 if(request.method!=='GET')return;
 const url=new URL(request.url);url.search='';url.hash='';
 const key=url.href===root?shell[0]:url.href;
 if(!shell.includes(key))return;
 event.respondWith((async()=>{
  const cache=await caches.open(version);
  if(key!==shell[0]){
   const asset=await cache.match(key);if(asset)return asset;
  }
  try{
   const response=await fetch(request,{cache:'no-cache'});
   if(response.status<500)return response;
   return (await cache.match(key))||response;
  }catch(error){
   const offline=await cache.match(key);if(offline)return offline;throw error;
  }
 })());
});
