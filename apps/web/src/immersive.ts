/** Fullscreen needs a user gesture and is optional; iOS Safari may not support it. */
export function requestImmersive():void{
 try{
  if(!window.matchMedia('(pointer: coarse) and (max-width: 850px)').matches||document.fullscreenElement||!document.fullscreenEnabled)return;
  const root=document.documentElement;
  if(typeof root.requestFullscreen==='function')void root.requestFullscreen().catch(()=>{/* browser refused; fit the available viewport */});
 }catch{/* Some browsers throw rather than reject; continue in the available viewport. */}
}
