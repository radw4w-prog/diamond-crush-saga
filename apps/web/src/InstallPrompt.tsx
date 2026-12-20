import {useEffect,useState} from 'react';
import {useStore} from './store';
import './install-prompt.css';

type BrowserInstallEvent=Event&{prompt:()=>Promise<void>;userChoice:Promise<{outcome:'accepted'|'dismissed';platform:string}>};
declare global {interface Window {__diamondInstallPrompt?:BrowserInstallEvent|null;__diamondInstalledThisSession?:boolean}}
function standalone(){return window.matchMedia('(display-mode: standalone)').matches||window.matchMedia('(display-mode: fullscreen)').matches||(navigator as Navigator&{standalone?:boolean}).standalone===true||document.referrer.startsWith('android-app://')}
function iosSafari(){const u=navigator.userAgent;const ios=/iPhone|iPad|iPod/.test(u)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);return ios&&/Safari/.test(u)&&!/CriOS|FxiOS|EdgiOS|OPiOS/.test(u)}
function dismissed(){try{return sessionStorage.getItem('diamond-install-dismissed')==='1'}catch{return false}}
export function InstallPrompt(){
 const ro=useStore(s=>s.lang==='ro');
 const [visible,setVisible]=useState(false),[manual,setManual]=useState(false),[busy,setBusy]=useState(false);
 useEffect(()=>{
  const update=()=>{if(standalone()||window.__diamondInstalledThisSession||dismissed()){setVisible(false);return}const canPrompt=!!window.__diamondInstallPrompt;setManual(!canPrompt&&iosSafari());setVisible(canPrompt||iosSafari())};
  const hide=()=>setVisible(false);update();window.addEventListener('diamond-install-available',update);window.addEventListener('diamond-install-finished',hide);
  const query=window.matchMedia('(display-mode: standalone)');query.addEventListener?.('change',update);
  return()=>{window.removeEventListener('diamond-install-available',update);window.removeEventListener('diamond-install-finished',hide);query.removeEventListener?.('change',update)};
 },[]);
 function close(){try{sessionStorage.setItem('diamond-install-dismissed','1')}catch{}setVisible(false)}
 async function install(){const event=window.__diamondInstallPrompt;if(!event||busy)return;setBusy(true);try{await event.prompt();await event.userChoice}catch{/* The browser may reject a stale or unsupported prompt. */}finally{window.__diamondInstallPrompt=null;setVisible(false);setBusy(false)}}
 if(!visible)return null;
 return <aside className="install-prompt" aria-label={ro?'Instalează jocul':'Install the game'} data-testid="install-prompt">
  <img src="/icon-192.png" alt="" width="60" height="60"/>
  <div className="install-copy"><strong>{ro?'Instalează Diamond Crush':'Install Diamond Crush'}</strong><span>{manual?(ro?'Apasă Partajare, apoi „Adaugă pe ecranul principal”.':'Tap Share, then Add to Home Screen.'):(ro?'Adaugă jocul pe ecranul principal pentru acces rapid.':'Add the game to your home screen for quick access.')}</span>{!manual&&<button type="button" onClick={()=>void install()} disabled={busy}>{ro?'Instalează':'Install'}</button>}</div>
  <button className="install-close" type="button" onClick={close} aria-label={ro?'Închide':'Close'}>×</button>
 </aside>
}
