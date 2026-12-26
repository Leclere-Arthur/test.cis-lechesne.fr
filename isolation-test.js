(function(){'use strict';
const projet='https://dgrslldvxkshepuxylds.supabase.co',ws='wss://dgrslldvxkshepuxylds.supabase.co';
const cdns=new Set(['https://cdn.jsdelivr.net','https://unpkg.com','https://cdnjs.cloudflare.com','https://tessdata.projectnaptha.com']);
function verifier(input,methode='GET',navigation=false){
 const u=new URL(typeof input==='string'||input instanceof URL?String(input):input.url,location.href);
 const get=['GET','HEAD'].includes(String(methode).toUpperCase());
 if(u.protocol==='blob:'||u.protocol==='data:'||u.href==='about:blank')return u;
 if(u.origin===location.origin)return u;
 if(navigation)throw Error('Toute autre application est désactivée dans Test.');
 if(cdns.has(u.origin)&&get)return u;
 if(u.origin===ws&&u.pathname.startsWith('/realtime/v1/'))return u;
 if(u.origin===projet){
  if(/^\/(rest|storage)\/v1(?:\/|$)/.test(u.pathname)){
   if(/^\/rest\/v1\/(push_subscriptions|rpc\/(?:pharmacie_rappels|pilotage_|cis_synchroniser_notifications_recues|cis_lire_suppressions_pilotage))/.test(u.pathname))throw Error('Service externe désactivé dans Test.');
   return u;
  }
  if(/^\/auth\/v1\/(?:token|logout|user|settings)$/.test(u.pathname)&&!(u.pathname.endsWith('/user')&&!get))return u;
 }
 throw Error('Connexion externe interdite dans Test.');
}
const fetchOrigine=window.fetch.bind(window);window.fetch=function(input,options){try{verifier(input,options?.method||input?.method||'GET');}catch(e){return Promise.reject(e);}return fetchOrigine(input,options);};
const openOrigine=XMLHttpRequest.prototype.open;XMLHttpRequest.prototype.open=function(method,url,...suite){verifier(url,method);return openOrigine.call(this,method,url,...suite);};
if(window.WebSocket)window.WebSocket=new Proxy(window.WebSocket,{construct(cible,args){verifier(args[0]);return Reflect.construct(cible,args);}});
if(window.EventSource)window.EventSource=new Proxy(window.EventSource,{construct(cible,args){verifier(args[0]);return Reflect.construct(cible,args);}});
if(navigator.sendBeacon)navigator.sendBeacon=()=>false;
if(window.PushManager)PushManager.prototype.subscribe=function(){return Promise.reject(Error('Push désactivé dans Test.'));};
if(window.Notification)try{Notification.requestPermission=()=>Promise.resolve('denied');}catch(_){}
const openFenetre=window.open.bind(window);window.open=function(url,...suite){if(url)verifier(url,'GET',true);return openFenetre(url,...suite);};
document.addEventListener('click',e=>{const a=e.target.closest?.('a[href]');if(!a)return;try{verifier(a.href,'GET',true);}catch(err){e.preventDefault();e.stopImmediatePropagation();alert(err.message);}},true);
function afficher(){
 const s=document.createElement('style');s.textContent='body{padding-top:calc(30px + env(safe-area-inset-top,0px))!important}#bandeau-version-test{position:fixed;top:0;left:0;right:0;z-index:2147483647;box-sizing:border-box;min-height:30px;padding:calc(7px + env(safe-area-inset-top,0px)) 10px 7px;background:#ffd861;color:#372900;text-align:center;font:700 12px/16px Arial,sans-serif}';document.head.appendChild(s);
 const b=document.createElement('div');b.id='bandeau-version-test';b.textContent='VERSION DE TEST — Données séparées du centre';document.body.appendChild(b);
}
document.addEventListener('DOMContentLoaded',afficher,{once:true});
if(navigator.serviceWorker)navigator.serviceWorker.getRegistrations().then(async rs=>{for(const r of rs){try{const p=await r.pushManager?.getSubscription();if(p)await p.unsubscribe();}catch(_){}}});
})();
