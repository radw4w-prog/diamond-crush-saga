import {useEffect,useRef,useState,type FormEvent} from 'react';
import {ChevronLeft,ChevronRight,Lock,UserRound,X} from 'lucide-react';
import {apiUrl} from './api';
import {useStore} from './store';
import './journey.css';

const MAX_LEVEL=1_000_000,PAGE_SIZE=12;
const avatars=['🦊','🐼','🐱','🦉','🐻','🐲'] as const;
type Avatar=typeof avatars[number];
const AVATAR_KEY='diamond-crush-avatar-v1';
function readAvatar():Avatar{
 try{const value=localStorage.getItem(AVATAR_KEY);return avatars.find(x=>x===value)||avatars[0]}catch{return avatars[0]}
}
function saveAvatar(value:Avatar){try{localStorage.setItem(AVATAR_KEY,value)}catch{/* visual preference only */}}

export function Journey({screen,onEnter,onPlay,onResumeGame}:{screen:'welcome'|'map';onEnter:()=>void;onPlay:(level:number)=>Promise<void>;onResumeGame?:()=>void}){
 const store=useStore(),ro=store.lang==='ro',t=(a:string,b:string)=>ro?a:b;
 const [avatar,setAvatar]=useState<Avatar>(readAvatar),[chooseAvatar,setChooseAvatar]=useState(false);
 const [auth,setAuth]=useState<'login'|'register'|null>(null),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[username,setUsername]=useState(''),[error,setError]=useState(''),[pending,setPending]=useState(false);
 const [loadingLevel,setLoadingLevel]=useState<number|null>(null);
 const [page,setPage]=useState(()=>Math.floor((Math.max(1,store.level)-1)/PAGE_SIZE));
 const scrolling=useRef<HTMLDivElement>(null),currentNode=useRef<HTMLDivElement>(null);
 useEffect(()=>{if(screen==='map')setPage(Math.floor((Math.max(1,store.level)-1)/PAGE_SIZE))},[screen,store.level]);
 useEffect(()=>{if(screen==='map'&&scrolling.current&&currentNode.current){const el=scrolling.current,node=currentNode.current;el.scrollTop=Math.max(0,node.offsetTop-el.clientHeight*.55)}},[screen,page]);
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
  if(loadingLevel!==null)return;
  useStore.getState().refreshLives(Date.now());
  if(useStore.getState().lives<1){setError(t('Nu mai ai vieți. Revino după regenerare.','No lives left. Wait for regeneration.'));return}
  setError('');setLoadingLevel(n);try{await onPlay(n)}catch{setError(t('Nivelul nu a putut fi pornit. Încearcă din nou.','Could not start the level. Please retry.'))}finally{setLoadingLevel(null)}
 }
 function guest(){
  if(store.token){
   if(!window.confirm(t('Pentru a continua ca invitat trebuie să te deconectezi. Progresul local curent va fi resetat; progresul contului salvat pe server rămâne. Continui?','To continue as a guest you must sign out. Current local progress will reset; account progress saved on the server remains. Continue?')))return;
   store.logout();
  }
  setError('');onEnter();
 }
 const maxPage=Math.floor((MAX_LEVEL-1)/PAGE_SIZE),first=page*PAGE_SIZE+1,last=Math.min(MAX_LEVEL,first+PAGE_SIZE-1);
 const nodes=Array.from({length:last-first+1},(_,i)=>last-i);
 const x=[50,31,22,32,50,69,78,68,50,31,22,32];
 const coordinates=nodes.map((n,i)=>({n,x:x[i%12],y:80+i*110}));
 const path=coordinates.map((p,i)=>`${i?'L':'M'} ${p.x} ${p.y}`).join(' ');
 return <div className={`journey journey-${screen}`}>
  <div className="journey-languages" role="group" aria-label={t('Limba','Language')}><button type="button" aria-pressed={ro} onClick={()=>setLanguage('ro')}>RO</button><button type="button" aria-pressed={!ro} onClick={()=>setLanguage('en')}>EN</button></div>
  {screen==='welcome'?<main className="welcome-main">
   <div className="welcome-mark" aria-hidden="true">✦</div><div className="welcome-eyebrow">CRYSTAL ISLES</div>
   <h1>DIAMOND<br/><span>CRUSH SAGA</span></h1><p className="welcome-copy">{t('Aventura ta strălucitoare începe aici','Your sparkling adventure starts here')}</p>
   <div className="welcome-actions">
    {store.token&&<button className="welcome-play" disabled={pending} onClick={()=>void continueAccount()}>{pending?t('Se încarcă…','Loading…'):`${t('Continuă ca','Continue as')} ${store.username}`} <ChevronRight size={19}/></button>}
    <button className={store.token?'welcome-secondary':'welcome-play'} onClick={guest}>{t('Joacă drept invitat','Play as guest')} <ChevronRight size={19}/></button>
    <button className="welcome-secondary" onClick={()=>{setError('');setAuth('login')}}><UserRound size={19}/>{store.token?t('Schimbă contul','Switch account'):t('Conectare / Cont nou','Sign in / Create account')}</button>
   </div>{error&&!auth&&<p role="alert" className="journey-error">{error}</p>}{error&&!auth&&store.token&&<button className="journey-link" onClick={onEnter}>{t('Continuă offline cu datele locale','Continue offline with local data')}</button>}<p className="welcome-footnote">{t('Invitat: progresul se păstrează pe acest dispozitiv.','Guest: progress is saved on this device.')}</p>
  </main>:<>
   <header className="journey-header"><div><span>✦ CRYSTAL ISLES</span><h1>{t('Harta aventurii','Adventure map')}</h1><p>{t('Nivel deblocat','Unlocked level')} {store.level} · {store.token?store.username:t('Invitat','Guest')}</p></div><button className="avatar-toggle" aria-label={t('Alege avatarul','Choose avatar')} onClick={()=>setChooseAvatar(true)}>{avatar}</button></header>
   <div className="journey-scroll" ref={scrolling} aria-label={t('Harta nivelurilor','Level map')}>
    <div className="journey-track" style={{height:coordinates.length*110+55}}>
     <svg className="journey-path" viewBox={`0 0 100 ${coordinates.length*110+55}`} preserveAspectRatio="none" aria-hidden="true"><path d={path} vectorEffect="non-scaling-stroke" className="path-shadow"/><path d={path} vectorEffect="non-scaling-stroke" className="path-gold"/><path d={path} vectorEffect="non-scaling-stroke" className="path-dashes"/></svg>
     {coordinates.map(({n,x:xp,y})=><div key={n} ref={n===store.level?currentNode:undefined} className="journey-node-wrap" style={{left:`${xp}%`,top:y}}>
      {n===store.level&&<span className="player-pin" aria-label={t('Poziția ta','Your position')}>{avatar}</span>}
      <button className={`journey-node ${n===store.level?'current':''} ${n>store.level?'locked':''} ${store.stars[n]?'complete':''}`} disabled={n>store.level||loadingLevel!==null} aria-label={`${t('Nivelul','Level')} ${n}${n>store.level?t(' blocat',' locked'):''}`} onClick={()=>{if(n<=useStore.getState().level)void playLevel(n)}}>
       <strong>{n}</strong><small>{n>store.level?<Lock size={12}/>:store.stars[n]?'★'.repeat(store.stars[n]):'✦'}</small>
      </button>
     </div>)}
    </div>
   </div>
   {error&&<div className="journey-map-message" role="alert">{error}</div>}{loadingLevel!==null&&<div className="journey-map-message" role="status">{t('Se pregătește nivelul','Preparing level')} {loadingLevel}…</div>}<footer className="journey-footer"><button disabled={page===0} onClick={()=>setPage(0)} aria-label={t('Primul grup de niveluri','First level group')}>«</button><button disabled={page===0} onClick={()=>setPage(p=>Math.max(0,p-1))}><ChevronLeft size={16}/>{t('Înapoi','Previous')}</button><span>{first}–{last}</span><button disabled={page===maxPage} onClick={()=>setPage(p=>Math.min(maxPage,p+1))}>{t('Înainte','Next')}<ChevronRight size={16}/></button>{onResumeGame&&<button onClick={onResumeGame} aria-label={t('Înapoi la joc','Back to game')}>✕</button>}</footer>
  </>}
  {chooseAvatar&&<div className="journey-overlay" onClick={()=>setChooseAvatar(false)}><section className="journey-dialog" role="dialog" aria-modal="true" aria-labelledby="avatar-heading" onClick={e=>e.stopPropagation()}><button className="journey-close" onClick={()=>setChooseAvatar(false)} aria-label={t('Închide','Close')}><X/></button><h2 id="avatar-heading">{t('Alege avatarul','Choose avatar')}</h2><p>{t('Salvat pe acest dispozitiv.','Saved on this device.')}</p><div className="avatar-grid">{avatars.map((a,i)=><button key={a} aria-label={`${t('Avatar','Avatar')} ${i+1}`} aria-pressed={avatar===a} onClick={()=>{setAvatar(a);saveAvatar(a);setChooseAvatar(false)}}>{a}</button>)}</div></section></div>}
  {auth&&<div className="journey-overlay" onClick={()=>{if(!pending)setAuth(null)}}><section className="journey-dialog" role="dialog" aria-modal="true" aria-labelledby="auth-heading" onClick={e=>e.stopPropagation()}><button className="journey-close" onClick={()=>setAuth(null)} disabled={pending} aria-label={t('Închide','Close')}><X/></button><div className="welcome-eyebrow">✦ CRYSTAL ISLES</div><h2 id="auth-heading">{auth==='login'?t('Conectare','Sign in'):t('Creează cont','Create account')}</h2><p>{t('La conectare se încarcă progresul contului și înlocuiește progresul local; progresul de invitat nu se transferă încă.','Signing in loads account progress and replaces local progress; guest progress is not transferred yet.')}</p><form onSubmit={signIn} className="journey-form">{auth==='register'&&<input aria-label={t('Nume utilizator','Username')} placeholder={t('Nume utilizator','Username')} value={username} onChange={e=>setUsername(e.target.value)} minLength={2} maxLength={30} autoComplete="username" required/>}<input type="email" aria-label="Email" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email" required/><input type="password" aria-label={t('Parolă','Password')} placeholder={t('Parolă (minimum 8 caractere)','Password (at least 8 characters)')} value={password} onChange={e=>setPassword(e.target.value)} minLength={8} autoComplete={auth==='register'?'new-password':'current-password'} required/>{error&&<p role="alert" className="journey-error">{error}</p>}<button className="welcome-play" disabled={pending}>{pending?t('Se încarcă…','Loading…'):auth==='login'?t('Conectare','Sign in'):t('Creează cont','Create account')}</button></form><button className="journey-link" disabled={pending} onClick={()=>{setError('');setAuth(auth==='login'?'register':'login')}}>{auth==='login'?t('Nu ai cont? Înregistrează-te','No account? Sign up'):t('Ai cont? Conectează-te','Already have an account? Sign in')}</button></section></div>}
 </div>;
}
