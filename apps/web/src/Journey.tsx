import {requestImmersive} from './immersive';
import {useEffect,useLayoutEffect,useRef,useState,type FormEvent} from 'react';
import {ChevronRight,Lock,Search,UserRound,X} from 'lucide-react';
import {apiUrl} from './api';
import {useStore} from './store';
import './journey.css';

const MAX_LEVEL=1_000_000,SEGMENT_SIZE=20;
// Positions correspond to the stone medallions painted into the map artwork,
// listed from the bottom of one segment to the top.
const platforms:[[number,number],...[number,number][]]=[[53,88.5],[62,84],[73,80.5],[80,75.5],[79,69.5],[64,63],[24,50.5],[18,44],[23,38.5],[39,37],[53,39],[67,43.5],[80,40.5],[83,35],[76,31],[57,27.5],[35,28],[28,23],[35,19],[46,16]];
const avatars=['🦊','🐼','🐱','🦉','🐻','🐲'] as const;
type Avatar=typeof avatars[number];
const AVATAR_KEY='diamond-crush-avatar-v1';
function readAvatar():Avatar{
 try{const value=localStorage.getItem(AVATAR_KEY);return avatars.find(x=>x===value)||avatars[0]}catch{return avatars[0]}
}
function saveAvatar(value:Avatar){try{localStorage.setItem(AVATAR_KEY,value)}catch{/* visual preference only */}}

export function Journey({screen,onEnter,onPlay,onResumeGame,facebookEnabled,onFacebook}:{facebookEnabled?:boolean;onFacebook?:()=>void;screen:'welcome'|'map';onEnter:()=>void;onPlay:(level:number)=>Promise<void>;onResumeGame?:()=>void}){
 const store=useStore(),ro=store.lang==='ro',t=(a:string,b:string)=>ro?a:b;
 const [avatar,setAvatar]=useState<Avatar>(readAvatar),[chooseAvatar,setChooseAvatar]=useState(false),[logoError,setLogoError]=useState(false);
 const [auth,setAuth]=useState<'login'|'register'|null>(null),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[username,setUsername]=useState(''),[error,setError]=useState(''),[pending,setPending]=useState(false);
 const [loadingLevel,setLoadingLevel]=useState<number|null>(null),[searchOpen,setSearchOpen]=useState(false),[searchValue,setSearchValue]=useState('');
 const [focusLevel,setFocusLevel]=useState(store.level);
 const levelSegment=Math.floor((Math.max(1,store.level)-1)/SEGMENT_SIZE);
 const [range,setRange]=useState(()=>({low:Math.max(0,levelSegment-1),high:Math.min(Math.floor((MAX_LEVEL-1)/SEGMENT_SIZE),levelSegment+1)}));
 const scrolling=useRef<HTMLDivElement>(null),currentNode=useRef<HTMLDivElement>(null),initialized=useRef(false);
 const pendingAnchor=useRef<{segment:number;top:number}|null>(null),changing=useRef(false);
 useLayoutEffect(()=>{
  const el=scrolling.current;if(screen!=='map'||!el)return;
  const pending=pendingAnchor.current;
  if(pending){const anchor=el.querySelector<HTMLElement>(`[data-segment="${pending.segment}"]`);if(anchor)el.scrollTop+=anchor.getBoundingClientRect().top-pending.top;pendingAnchor.current=null;changing.current=false}
  else if(!initialized.current&&currentNode.current){el.scrollTop+=currentNode.current.getBoundingClientRect().top-el.getBoundingClientRect().top-el.clientHeight*.67;initialized.current=true}
 },[screen,range]);
 useEffect(()=>{if(screen==='map'){initialized.current=false;setFocusLevel(store.level);setRange({low:Math.max(0,levelSegment-1),high:Math.min(Math.floor((MAX_LEVEL-1)/SEGMENT_SIZE),levelSegment+1)})}},[screen,levelSegment]);
 function scrollMap(){
  const el=scrolling.current;if(!el||changing.current)return;
  const maxSegment=Math.min(Math.floor((MAX_LEVEL-1)/SEGMENT_SIZE),Math.floor((store.level+SEGMENT_SIZE-1)/SEGMENT_SIZE));
  const nearTop=el.scrollTop<180,nearBottom=el.scrollHeight-el.scrollTop-el.clientHeight<180;
  if(nearTop&&range.high<maxSegment){
   const node=el.querySelector<HTMLElement>(`[data-segment="${range.high}"]`);if(!node)return;
   pendingAnchor.current={segment:range.high,top:node.getBoundingClientRect().top};changing.current=true;
   setRange({low:range.high-range.low>=4?range.low+1:range.low,high:range.high+1});
  }else if(nearBottom&&range.low>0){
   const node=el.querySelector<HTMLElement>(`[data-segment="${range.low}"]`);if(!node)return;
   pendingAnchor.current={segment:range.low,top:node.getBoundingClientRect().top};changing.current=true;
   setRange({low:range.low-1,high:range.high-range.low>=4?range.high-1:range.high});
  }
 }
 function centerPlayer(){initialized.current=false;setFocusLevel(store.level);setRange({low:Math.max(0,levelSegment-1),high:Math.min(Math.floor((MAX_LEVEL-1)/SEGMENT_SIZE),levelSegment+1)});}
 function jumpToLevel(event:FormEvent){event.preventDefault();const n=Number(searchValue);if(!Number.isInteger(n)||n<1||n>MAX_LEVEL)return;const segment=Math.floor((n-1)/SEGMENT_SIZE);initialized.current=false;setFocusLevel(n);setRange({low:Math.max(0,segment-1),high:Math.min(Math.floor((MAX_LEVEL-1)/SEGMENT_SIZE),segment+1)});setSearchOpen(false)}
 const setLanguage=(value:'ro'|'en')=>store.setLang(value);
 async function signIn(event:FormEvent){
  event.preventDefault();if(pending)return;setError('');setPending(true);
  try{
   const response=await fetch(apiUrl(`/api/auth/${auth}`),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password,username:username||undefined}),signal:AbortSignal.timeout(12000)});
   const data=await response.json() as {token?:string;user?:{username:string};error?:string};
   if(!response.ok||!data.token||!data.user)throw Error(data.error||t('Autentificarea a eșuat.','Could not sign in.'));
   const profile=await fetch(apiUrl('/api/me'),{headers:{Authorization:`Bearer ${data.token}`},signal:AbortSignal.timeout(12000)});
   if(!profile.ok)throw Error(t('Nu am putut încărca progresul contului. Încearcă din nou.','Could not load your account progress. Please retry.'));
   const info=await profile.json() as {coins:number;maxLevel:number;progress:{level:number;stars:number}[]};
   store.login(data.token,data.user.username);store.hydrate(info.coins,info.maxLevel,Object.fromEntries(info.progress.map(p=>[p.level,p.stars])));
   setPassword('');setAuth(null);onEnter();
  }catch(e){setError(e instanceof Error?e.message:t('Conexiune indisponibilă.','Connection unavailable.'))}finally{setPending(false)}
 }
 async function continueAccount(){
  if(pending)return;setPending(true);setError('');
  try{
   const response=await fetch(apiUrl('/api/me'),{headers:{Authorization:`Bearer ${store.token}`},signal:AbortSignal.timeout(12000)});
   if(!response.ok)throw Error(t('Nu am putut încărca progresul contului. Verifică conexiunea sau conectează-te din nou.','Could not load your account progress. Check the connection or sign in again.'));
   const data=await response.json() as {coins:number;maxLevel:number;progress:{level:number;stars:number}[]};
   useStore.setState({coins:data.coins,level:data.maxLevel,stars:Object.fromEntries(data.progress.map(p=>[p.level,p.stars]))});onEnter();
  }catch(e){setError(e instanceof Error?e.message:t('Conexiune indisponibilă.','Connection unavailable.'))}finally{setPending(false)}
 }
 async function playLevel(n:number){
  requestImmersive();
  if(loadingLevel!==null)return;
  useStore.getState().refreshLives(Date.now());
  if(useStore.getState().lives<1){setError(t('Nu mai ai vieți. Revino după regenerare.','No lives left. Wait for regeneration.'));return}
  setError('');setLoadingLevel(n);try{await onPlay(n)}catch{setError(t('Nivelul nu a putut fi pornit. Încearcă din nou.','Could not start the level. Please retry.'))}finally{setLoadingLevel(null)}
 }
 function guest(){
  requestImmersive();
  if(store.token){
   if(!window.confirm(t('Pentru a continua ca invitat trebuie să te deconectezi. Progresul local curent va fi resetat; progresul contului salvat pe server rămâne. Continui?','To continue as a guest you must sign out. Current local progress will reset; account progress saved on the server remains. Continue?')))return;
   store.logout();
  }
  setError('');onEnter();
 }
 const segments=Array.from({length:range.high-range.low+1},(_,i)=>range.high-i);
 return <div className={`journey journey-${screen}`}>
  <div className="journey-languages" role="group" aria-label={t('Limba','Language')}><button type="button" aria-pressed={ro} onClick={()=>setLanguage('ro')}>RO</button><button type="button" aria-pressed={!ro} onClick={()=>setLanguage('en')}>EN</button></div>
  {screen==='welcome'?<main className="welcome-main">
   {logoError&&<><div className="welcome-mark" aria-hidden="true">✦</div><div className="welcome-eyebrow">CRYSTAL ISLES</div></>}
   <h1 className={logoError?'':'welcome-logo-heading'}>{logoError?<>DIAMOND<br/><span>CRUSH SAGA</span></>:<><span className="visually-hidden">DIAMOND CRUSH SAGA</span><img className="royal-welcome-logo" src="/royal-logo.png" alt="" onError={()=>setLogoError(true)}/></>}</h1><p className="welcome-copy">{t('Aventura ta strălucitoare începe aici','Your sparkling adventure starts here')}</p>
   <div className="welcome-actions">
    {store.token&&<button className="welcome-play" disabled={pending} onClick={()=>{requestImmersive();void continueAccount()}}>{pending?t('Se încarcă…','Loading…'):`${t('Continuă ca','Continue as')} ${store.username}`} <ChevronRight size={19}/></button>}
    <button className={store.token?'welcome-secondary':'welcome-play'} onClick={guest}>{t('Joacă drept invitat','Play as guest')} <ChevronRight size={19}/></button>
    <button className="welcome-secondary" onClick={()=>{setError('');setAuth('login')}}><UserRound size={19}/>{store.token?t('Schimbă contul','Switch account'):t('Conectare / Cont nou','Sign in / Create account')}</button>
   </div>{error&&!auth&&<p role="alert" className="journey-error">{error}</p>}{error&&!auth&&store.token&&<button className="journey-link" onClick={onEnter}>{t('Continuă offline cu datele locale','Continue offline with local data')}</button>}<p className="welcome-footnote">{t('Invitat: progresul se păstrează pe acest dispozitiv.','Guest: progress is saved on this device.')}</p>
  </main>:<>
   <header className="journey-header"><div><span>✦ CRYSTAL ISLES</span><h1>{t('Harta aventurii','Adventure map')}</h1><p>{t('Nivel deblocat','Unlocked level')} {store.level} · {store.token?store.username:t('Invitat','Guest')}</p></div><button className="avatar-toggle" aria-label={t('Alege avatarul','Choose avatar')} onClick={()=>setChooseAvatar(true)}>{avatar}</button></header>
   <div className="journey-scroll" ref={scrolling} onScroll={scrollMap} aria-label={t('Harta nivelurilor','Level map')}>
    {segments.map(segment=><div className="island-segment" key={segment} data-segment={segment}>
     {platforms.map(([x,y],i)=>{const n=segment*SEGMENT_SIZE+i+1;if(n>MAX_LEVEL)return null;return <div key={n} ref={n===focusLevel?currentNode:undefined} className="journey-node-wrap" style={{left:`${x}%`,top:`${y}%`}}>
      {n===store.level&&<span className="player-pin" aria-label={t('Poziția ta','Your position')}>{avatar}</span>}
      <button className={`journey-node ${n===store.level?'current':''} ${n>store.level?'locked':''} ${store.stars[n]?'complete':''} ${n>=1000?'large-number':''}`} disabled={n>store.level||loadingLevel!==null} aria-label={`${t('Nivelul','Level')} ${n}${n>store.level?t(' blocat',' locked'):''}`} onClick={()=>{if(n<=useStore.getState().level)void playLevel(n)}}>
       <strong>{n}</strong><small>{n>store.level?<Lock size={10}/>:store.stars[n]?'★'.repeat(store.stars[n]):'✦'}</small>
      </button>
     </div>})}
    </div>)}
   </div>
   <div className="map-controls"><button onClick={()=>{setSearchValue(String(store.level));setSearchOpen(true)}} aria-label={t('Caută nivel','Find level')}><Search size={19}/></button><button onClick={centerPlayer} aria-label={t('Poziția mea','My position')}>◎</button>{onResumeGame&&<button onClick={onResumeGame} aria-label={t('Înapoi la joc','Back to game')}>✕</button>}</div>
   {error&&<div className="journey-map-message" role="alert">{error}</div>}{loadingLevel!==null&&<div className="journey-map-message" role="status">{t('Se pregătește nivelul','Preparing level')} {loadingLevel}…</div>}
  </>}
  {searchOpen&&<div className="journey-overlay" onClick={()=>setSearchOpen(false)}><section className="journey-dialog" role="dialog" aria-modal="true" aria-labelledby="search-heading" onClick={e=>e.stopPropagation()}><button className="journey-close" onClick={()=>setSearchOpen(false)} aria-label={t('Închide','Close')}><X/></button><h2 id="search-heading">{t('Caută nivel','Find level')}</h2><p>{t('Alege orice nivel pentru a-l vedea pe hartă. Cele nedeblocate rămân închise.','Choose a level to view it on the map. Locked levels remain unavailable.')}</p><form className="journey-form" onSubmit={jumpToLevel}><input type="number" aria-label={t('Numărul nivelului','Level number')} min="1" max={MAX_LEVEL} step="1" value={searchValue} onChange={e=>setSearchValue(e.target.value)} required/><button className="welcome-play">{t('Arată pe hartă','Show on map')}</button></form></section></div>}
  {chooseAvatar&&<div className="journey-overlay" onClick={()=>setChooseAvatar(false)}><section className="journey-dialog" role="dialog" aria-modal="true" aria-labelledby="avatar-heading" onClick={e=>e.stopPropagation()}><button className="journey-close" onClick={()=>setChooseAvatar(false)} aria-label={t('Închide','Close')}><X/></button><h2 id="avatar-heading">{t('Alege avatarul','Choose avatar')}</h2><p>{t('Salvat pe acest dispozitiv.','Saved on this device.')}</p><div className="avatar-grid">{avatars.map((a,i)=><button key={a} aria-label={`${t('Avatar','Avatar')} ${i+1}`} aria-pressed={avatar===a} onClick={()=>{setAvatar(a);saveAvatar(a);setChooseAvatar(false)}}>{a}</button>)}</div></section></div>}
  {auth&&<div className="journey-overlay" onClick={()=>{if(!pending)setAuth(null)}}><section className="journey-dialog" role="dialog" aria-modal="true" aria-labelledby="auth-heading" onClick={e=>e.stopPropagation()}><button className="journey-close" onClick={()=>setAuth(null)} disabled={pending} aria-label={t('Închide','Close')}><X/></button><div className="welcome-eyebrow">✦ CRYSTAL ISLES</div><h2 id="auth-heading">{auth==='login'?t('Conectare','Sign in'):t('Creează cont','Create account')}</h2><p>{t('La conectare se încarcă progresul contului și înlocuiește progresul local; progresul de invitat nu se transferă încă.','Signing in loads account progress and replaces local progress; guest progress is not transferred yet.')}</p>{facebookEnabled&&onFacebook&&<button type="button" className="facebook-login-button" onClick={onFacebook}>f &nbsp; {t('Continuă cu Facebook','Continue with Facebook')}</button>}<form onSubmit={signIn} className="journey-form">{auth==='register'&&<input aria-label={t('Nume utilizator','Username')} placeholder={t('Nume utilizator','Username')} value={username} onChange={e=>setUsername(e.target.value)} minLength={2} maxLength={30} autoComplete="username" required/>}<input type="email" aria-label="Email" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email" required/><input type="password" aria-label={t('Parolă','Password')} placeholder={t('Parolă (minimum 8 caractere)','Password (at least 8 characters)')} value={password} onChange={e=>setPassword(e.target.value)} minLength={8} autoComplete={auth==='register'?'new-password':'current-password'} required/>{error&&<p role="alert" className="journey-error">{error}</p>}<button className="welcome-play" disabled={pending}>{pending?t('Se încarcă…','Loading…'):auth==='login'?t('Conectare','Sign in'):t('Creează cont','Create account')}</button></form><button className="journey-link" disabled={pending} onClick={()=>{setError('');setAuth(auth==='login'?'register':'login')}}>{auth==='login'?t('Nu ai cont? Înregistrează-te','No account? Sign up'):t('Ai cont? Conectează-te','Already have an account? Sign in')}</button></section></div>}
 </div>;
}
