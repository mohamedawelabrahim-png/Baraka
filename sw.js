/* Baraka service worker v11 */
self.addEventListener("install",e=>{self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(self.clients.claim())});
function icon(){var s=self.registration.scope||"";return s.endsWith("/assets/")?s+"baraka-icon-192.png":s+"icon-192.png"}
function openUrl(q){var s=self.registration.scope||"./";return s.endsWith("/assets/")?s+"../"+q:s+q}
self.addEventListener("push",function(event){
 var data={};try{data=event.data?event.data.json():{}}catch(e){data={body:event.data?event.data.text():""}}
 var isChat=data.type==="chat"||data.action==="chat"||(data.tag&&String(data.tag).indexOf("baraka-chat")===0);
 var title=data.title||(isChat?"Baraka — Ergaa haaraa":"Baraka — Namni siif bilbilaa jira");
 var url=data.url||openUrl(isChat?("?chat="+(data.from_id||"")):"?call=1");
 event.waitUntil((async()=>{
  var clients=await self.clients.matchAll({type:"window",includeUncontrolled:true});
  if(isChat){
   var visible=clients.find(c=>c.visibilityState==="visible");
   if(visible){try{visible.postMessage({type:"baraka-chat-message",data:data})}catch(e){} return;}
  } else if(isVideo){
   var vis=clients.find(c=>c.visibilityState==="visible");
   if(vis){try{vis.postMessage({type:"baraka-video-push",data:data})}catch(e){} return;}
  } else {
   clients.forEach(c=>{try{c.postMessage({type:"baraka-call-push",data:data})}catch(e){}});
  }
  await self.registration.showNotification(title,{
   body:data.body||(isChat?"💬 Ergaa haaraa":"📞 Bilbila Baraka keessaa simi"),
   icon:icon(),badge:icon(),tag:data.tag||(isChat?"baraka-chat":"baraka-call"),
   renotify:true,silent:false,requireInteraction:!isChat,
   vibrate:isChat?((data.kind==="voice"||/sagalee|voice/i.test(data.body||""))?[120,80,120,80,320]:[200,100,200]):[300,150,300,150,300,150,500],
   timestamp:Date.now(),
   actions:isChat?[]:[{action:"answer",title:"📞 Simi"},{action:"decline",title:"❌ Didi"}],
   data:{url:url,type:isChat?"chat":"call",from_id:data.from_id||"",invite_id:data.invite_id||""}
  });
 })());
});
self.addEventListener("notificationclick",function(event){
 event.notification.close();
 var d=event.notification.data||{};var url=d.url||openUrl("?call=1");
 event.waitUntil((async()=>{
  var clients=await self.clients.matchAll({type:"window",includeUncontrolled:true});
  for(var i=0;i<clients.length;i++){var c=clients[i];if("focus" in c){try{c.postMessage(d.type==="chat"?{type:"baraka-chat-open",from_id:d.from_id}:{type:"baraka-call-open",action:event.action||"",invite_id:d.invite_id})}catch(e){} return c.focus();}}
  if(self.clients.openWindow)return self.clients.openWindow(url);
 })());
});
self.addEventListener("pushsubscriptionchange",function(event){
 var o=event.oldSubscription&&event.oldSubscription.options;if(!o)return;
 event.waitUntil(self.registration.pushManager.subscribe(o).catch(()=>{}));
});
