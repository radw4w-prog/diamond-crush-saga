const CACHE='diamond-shell-v48';self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(['/','/worlds/ruby-summit-v57.jpg','/worlds/emerald-forest-v57.jpg','/worlds/crystal-garden-v56.jpg','/worlds/sapphire-cove-v56.jpg','/worlds/crystal-garden.jpg','/worlds/sapphire-cove.jpg','/mascot/crystal-mascot.png','/special-gems/royal-atlas.png','/ui/battle-chamber.jpg','/ui/level-frame.png','/ui/level-emblem.png','/royal-powers/crown.png','/royal-powers/amethyst.png','/royal-powers/alchemy.png','/menu-art/menu-main.png','/menu-art/back.png','/menu-art/map.png','/menu-art/shop.png','/menu-art/trophy.png','/menu-art/gift.png','/menu-art/missions.png','/hub-kingdom.jpg','/royal-logo.png','/icon.svg','/icon-192.png','/icon-512.png','/icon-maskable-512.png','/apple-touch-icon.png','/favicon-32.png','/midnight-realm.jpg','/crystal-isles-premium.jpg','/crystal-world-map.jpg','/luminous-map.jpg','/luminous-welcome.jpg','/vip-chamber.jpg','/vip-map.jpg','/vip-gems/purple.png','/vip-gems/blue.png','/vip-gems/red.png','/vip-gems/yellow.png','/vip-gems/green.png','/vip-gems/orange.png','/jewel-amethyst.png','/jewel-cyan.png','/jewel-ruby.png','/jewel-topaz.png','/jewel-emerald.png','/jewel-amber.png','/manifest.webmanifest'])))});
// Limit cleanup to this application's old caches; retain the previous shell for older open tabs.
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>{
 const old=keys.filter(k=>/^diamond-shell-v\d+$/.test(k)&&k!==CACHE).sort((a,b)=>Number(b.match(/\d+$/)[0])-Number(a.match(/\d+$/)[0]));
 return Promise.all(old.slice(1).map(k=>caches.delete(k)));
})));
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=='GET'||url.origin!==location.origin||url.pathname.startsWith('/api/'))return;
 // Navigations must not get yesterday's HTML after a deploy: it can refer to deleted hashed bundles.
 if(request.mode==='navigate'){
  event.respondWith((async()=>{
   const cache=await caches.open(CACHE);
   try{const response=await fetch(request);if(response.ok){try{await cache.put('/',response.clone())}catch{}return response}throw new Error('Navigation failed')}
   catch{const offline=await cache.match('/');return offline||new Response('<!doctype html><meta name="viewport" content="width=device-width"><title>Diamond Crush Saga</title><body style="background:#17102c;color:white;font:16px system-ui;padding:2rem">Nu am putut încărca jocul. Verifică internetul și reîncearcă.<br>Could not load the game. Check your connection and try again.<br><button onclick="location.reload()">Reîncearcă / Retry</button></body>',{status:503,headers:{'Content-Type':'text/html; charset=utf-8'}})}
  })());return;
 }
 // Do not substitute HTML for missing JS/CSS. Reuse versioned files only when their exact URL matches.
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE),cached=await cache.match(request);
  if(cached)return cached;
  const response=await fetch(request);
  if(response.ok&&response.type==='basic')try{await cache.put(request,response.clone())}catch{}
  return response;
 })());
});
self.addEventListener('message',event=>{if(event.data==='SKIP_WAITING')self.skipWaiting()});
