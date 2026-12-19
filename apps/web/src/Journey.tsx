import {signOutSafely} from './account-logout';
import {requestImmersive} from './immersive';
import {useEffect,useLayoutEffect,useRef,useState,type FormEvent} from 'react';
import {ChevronRight,Lock,Search,UserRound,X} from 'lucide-react';
import {apiUrl} from './api';
import {useStore} from './store';
import './journey.css';

const MAX_LEVEL=30,SEGMENT_SIZE=10;
// Positions correspond to the stone medallions painted into the map artwork,
// listed from the bottom of one segment to the top.
const platforms:[[number,number],...[number,number][]]=[[50,93],[69,84],[76,75],[59,66],[35,57],[24,48],[37,39],[61,30],[73,21],[50,12]];
const avatars=['💎','✦','👑','🔮','⭐','🌙'] as const;
type Avatar=typeof avatars[number];
const AVATAR_KEY='diamond-crush-avatar-v1';
function readAvatar():Avatar{
 try{localStorage.removeItem('diamond-royal-pet-v1')}catch{/* storage unavailable */}
 try{const value=localStorage.getItem(AVATAR_KEY),chosen=avatars.find(x=>x===value);if(value&&!chosen)localStorage.removeItem(AVATAR_KEY);return chosen||avatars[0]}catch{return avatars[0]}
}
function saveAvatar(value:Avatar){try{localStorage.setItem(AVATAR_KEY,value)}catch{/* visual preference only */}}

export function Journey({screen,onEnter,onPlay,onResumeGame,facebookEnabled,onFacebook}:{facebookEnabled?:boolean;onFacebook?:()=>void;screen:'welcome'|'map';onEnter:()=>void;onPlay:(level:number)=>Promise<void>;onResumeGame?:()=>void}){
 const store=useStore(),ro=store.lang==='ro',t=(a:string,b:string)=>ro?a:b;
 const [avatar,setAvatar]=useState<Avatar>(readAvatar),[chooseAvatar,setChooseAvatar]=useState(false),[logoError,setLogoError]=useState(false);
 const [auth,setAuth]=useState<'login'|'register'|null>(null),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[username,setUsername]=useState(''),[error,setError]=useState(''),[pending,setPending]=useState(false);
 const [loadingLevel,setLoadingLevel]=useState<number|null>(null),[searchOpen,setSearchOpen]=useState(false),[searchValue,setSearchValue]=useState('');
 const [focusLevel,setFocusLevel]=useState(Math.min(30,store.level));
 const scrolling=useRef<HTMLDivElement>(null);
 useLayoutEffect(()=>{if(screen!=='map')return;const el=scrolling.current,node=el?.querySelector<HTMLElement>(`[data-level="${focusLevel}"]`);if(el&&node)el.scrollTop+=node.getBoundingClientRect().top-el.getBoundingClientRect().top-el.clientHeight*.64},[screen,focusLevel]);
 useEffect(()=>{if(screen==='map')setFocusLevel(Math.min(30,store.level))},[screen,store.level]);
 function centerPlayer(){setFocusLevel(Math.min(30,store.level));const el=scrolling.current,node=el?.querySelector<HTMLElement>(`[data-level="${Math.min(30,store.level)}"]`);if(el&&node)el.scrollTop+=node.getBoundingClientRect().top-el.getBoundingClientRect().top-el.clientHeight*.64;}
 function jumpToLevel(event:FormEvent){event.preventDefault();const n=Number(searchValue);if(!Number.isInteger(n)||n<1||n>MAX_LEVEL)return;setFocusLevel(n);setSearchOpen(false);const el=scrolling.current,node=el?.querySelector<HTMLElement>(`[data-level="${n}"]`);if(el&&node)el.scrollTop+=node.getBoundingClientRect().top-el.getBoundingClientRect().top-el.clientHeight*.64;}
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
   if(!signOutSafely())return;
  }
  setError('');onEnter();
 }
 const segments=[2,1,0];
 const activeLevel=Math.min(30,store.level);
 return <div className={`journey journey-${screen}`}>
  <div className="journey-languages" role="group" aria-label={t('Limba','Language')}><button type="button" aria-pressed={!ro} onClick={()=>setLanguage('en')}>EN</button><button type="button" aria-pressed={ro} onClick={()=>setLanguage('ro')}>RO</button></div>
  {screen==='welcome'?<main className="welcome-main">
   {logoError&&<><div className="welcome-mark" aria-hidden="true">✦</div><div className="welcome-eyebrow">CRYSTAL ISLES</div></>}
   <h1 className={logoError?'':'welcome-logo-heading'}>{logoError?<>DIAMOND<br/><span>CRUSH SAGA</span></>:<><span className="visually-hidden">DIAMOND CRUSH SAGA</span><img className="royal-welcome-logo" src="/royal-logo.png" alt="" onError={()=>setLogoError(true)}/></>}</h1><p className="welcome-copy">{t('Aventura ta strălucitoare începe aici','Your sparkling adventure starts here')}</p>
   <div className="welcome-actions">
    {store.token&&<button className="welcome-play" disabled={pending} onClick={()=>{requestImmersive();void continueAccount()}}>{pending?t('Se încarcă…','Loading…'):`${t('Continuă ca','Continue as')} ${store.username}`} <ChevronRight size={19}/></button>}
    <button className={store.token?'welcome-secondary':'welcome-play'} onClick={guest}>{t('Joacă drept invitat','Play as guest')} <ChevronRight size={19}/></button>
    {store.token&&<button className="welcome-secondary" type="button" onClick={()=>{if(signOutSafely())setError('')}}>{t('Deconectare','Sign out')}</button>}
    <button className="welcome-secondary" onClick={()=>{setError('');setAuth('login')}}><UserRound size={19}/>{store.token?t('Schimbă contul','Switch account'):t('Conectare / Cont nou','Sign in / Create account')}</button>
   </div>{error&&!auth&&<p role="alert" className="journey-error">{error}</p>}{error&&!auth&&store.token&&<button className="journey-link" onClick={onEnter}>{t('Continuă offline cu datele locale','Continue offline with local data')}</button>}<p className="welcome-footnote">{t('Invitat: progresul se păstrează pe acest dispozitiv.','Guest: progress is saved on this device.')}</p>
  </main>:<>
   <header className="journey-header"><div><span>✦ {t('LUMEA 1','WORLD 1')} · 1–30</span><h1>{t('Grădina Cristalelor','Crystal Garden')}</h1><p>{t('Nivel deblocat','Unlocked level')} {activeLevel} · {store.token?store.username:t('Invitat','Guest')}</p></div><button className="avatar-toggle" aria-label={t('Alege avatarul','Choose avatar')} onClick={()=>setChooseAvatar(true)}>{avatar}</button></header>
   <div className="journey-scroll" ref={scrolling} aria-label={t('Harta nivelurilor','Level map')}>
    {segments.map(segment=><div className="island-segment crystal-garden-segment" key={segment} data-segment={segment}>
     {platforms.map(([x,y],i)=>{const n=segment*SEGMENT_SIZE+i+1;if(n>MAX_LEVEL)return null;return <div key={n} data-level={n} className="journey-node-wrap" style={{left:`${x}%`,top:`${y}%`}}>
      {n===activeLevel&&<span className="player-pin" aria-label={t('Poziția ta','Your position')}>{avatar}</span>}
      <button className={`journey-node ${n===activeLevel?'current':''} ${n>activeLevel?'locked':''} ${store.stars[n]?'complete':''} ${n>=1000?'large-number':''}`} disabled={n>activeLevel||loadingLevel!==null} aria-label={`${t('Nivelul','Level')} ${n}${n>activeLevel?t(' blocat',' locked'):''}`} onClick={()=>{if(n<=useStore.getState().level)void playLevel(n)}}>
       <strong>{n}</strong><small>{n>activeLevel?<Lock size={10}/>:store.stars[n]?'★'.repeat(store.stars[n]):'✦'}</small>
      </button>
     </div>})}
    </div>)}
   </div>
   <div className="map-controls"><button onClick={()=>{setSearchValue(String(activeLevel));setSearchOpen(true)}} aria-label={t('Caută nivel','Find level')}><Search size={19}/></button><button onClick={centerPlayer} aria-label={t('Poziția mea','My position')}>◎</button>{onResumeGame&&<button onClick={onResumeGame} aria-label={t('Înapoi la joc','Back to game')}>✕</button>}</div>
   {error&&<div className="journey-map-message" role="alert">{error}</div>}{loadingLevel!==null&&<div className="journey-map-message" role="status">{t('Se pregătește nivelul','Preparing level')} {loadingLevel}…</div>}
  </>}
  {searchOpen&&<div className="journey-overlay" onClick={()=>setSearchOpen(false)}><section className="journey-dialog" role="dialog" aria-modal="true" aria-labelledby="search-heading" onClick={e=>e.stopPropagation()}><button className="journey-close" onClick={()=>setSearchOpen(false)} aria-label={t('Închide','Close')}><X/></button><h2 id="search-heading">{t('Caută nivel','Find level')}</h2><p>{t('Alege orice nivel pentru a-l vedea pe hartă. Cele nedeblocate rămân închise.','Choose a level to view it on the map. Locked levels remain unavailable.')}</p><form className="journey-form" onSubmit={jumpToLevel}><input type="number" aria-label={t('Numărul nivelului','Level number')} min="1" max={MAX_LEVEL} step="1" value={searchValue} onChange={e=>setSearchValue(e.target.value)} required/><button className="welcome-play">{t('Arată pe hartă','Show on map')}</button></form></section></div>}
  {chooseAvatar&&<div className="journey-overlay" onClick={()=>setChooseAvatar(false)}><section className="journey-dialog" role="dialog" aria-modal="true" aria-labelledby="avatar-heading" onClick={e=>e.stopPropagation()}><button className="journey-close" onClick={()=>setChooseAvatar(false)} aria-label={t('Închide','Close')}><X/></button><h2 id="avatar-heading">{t('Alege avatarul','Choose avatar')}</h2><p>{t('Salvat pe acest dispozitiv.','Saved on this device.')}</p><div className="avatar-grid">{avatars.map((a,i)=><button key={a} aria-label={`${t('Avatar','Avatar')} ${i+1}`} aria-pressed={avatar===a} onClick={()=>{setAvatar(a);saveAvatar(a);setChooseAvatar(false)}}>{a}</button>)}</div></section></div>}
  {auth&&<div className="journey-overlay" onClick={()=>{if(!pending)setAuth(null)}}><section className="journey-dialog" role="dialog" aria-modal="true" aria-labelledby="auth-heading" onClick={e=>e.stopPropagation()}><button className="journey-close" onClick={()=>setAuth(null)} disabled={pending} aria-label={t('Închide','Close')}><X/></button><div className="welcome-eyebrow">✦ CRYSTAL ISLES</div><h2 id="auth-heading">{auth==='login'?t('Conectare','Sign in'):t('Creează cont','Create account')}</h2><p>{t('La conectare se încarcă progresul contului și înlocuiește progresul local; progresul de invitat nu se transferă încă.','Signing in loads account progress and replaces local progress; guest progress is not transferred yet.')}</p>{facebookEnabled&&onFacebook&&<button type="button" className="facebook-login-button" onClick={onFacebook}>f &nbsp; {t('Continuă cu Facebook','Continue with Facebook')}</button>}<form onSubmit={signIn} className="journey-form">{auth==='register'&&<input aria-label={t('Nume utilizator','Username')} placeholder={t('Nume utilizator','Username')} value={username} onChange={e=>setUsername(e.target.value)} minLength={2} maxLength={30} autoComplete="username" required/>}<input type="email" aria-label="Email" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email" required/><input type="password" aria-label={t('Parolă','Password')} placeholder={t('Parolă (minimum 8 caractere)','Password (at least 8 characters)')} value={password} onChange={e=>setPassword(e.target.value)} minLength={8} autoComplete={auth==='register'?'new-password':'current-password'} required/>{error&&<p role="alert" className="journey-error">{error}</p>}<button className="welcome-play" disabled={pending}>{pending?t('Se încarcă…','Loading…'):auth==='login'?t('Conectare','Sign in'):t('Creează cont','Create account')}</button></form><button className="journey-link" disabled={pending} onClick={()=>{setError('');setAuth(auth==='login'?'register':'login')}}>{auth==='login'?t('Nu ai cont? Înregistrează-te','No account? Sign up'):t('Ai cont? Conectează-te','Already have an account? Sign in')}</button></section></div>}
 </div>;
}
