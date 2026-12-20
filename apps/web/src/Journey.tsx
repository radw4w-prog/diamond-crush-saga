import {signOutSafely} from './account-logout';
import {requestImmersive} from './immersive';
import {useEffect,useLayoutEffect,useRef,useState,type FormEvent} from 'react';
import {ChevronRight,Lock,Search,UserRound,X} from 'lucide-react';
import {apiUrl} from './api';
import {useStore,OUTFIT_PRICES,type Outfit} from './store';
import {currentPlayableLevel,playableLevel,worldUnlocked} from '@diamond/shared';
import {motion,useReducedMotion} from 'framer-motion';
import './journey.css';

const MAX_LEVEL=120;
type World=1|2|3|4;
// X coordinates sampled at each marker's Y on the painted stone paths.
const garden=[42,37,34,34,40,51,58,65,72,73,68,58,48,39,36,41,52,57,43,35,35,47,65,66,43,52,59,42,48,55];
const pathX:Record<World,number[]>={
 1:garden,
 2:[52,42,45,54,66,62,65,78,85,78,62,58,50,56,47,45,55,70,71,55,46,49,42,39,55,59,51,50,50,50],
 3:garden,
 4:[67,74,65,51,56,67,31,20,22,42,72,80,78,60,32,24,28,43,40,34,40,29,27,41,52,35,31,55,67,70]
};
const worldNames:Record<World,[string,string]>={1:['Grădina Cristalelor','Crystal Garden'],2:['Golful Safirelor','Sapphire Cove'],3:['Culmile Rubinelor','Ruby Summit'],4:['Pădurea Smaraldelor','Emerald Forest']};
const outfitList:Outfit[]=['classic','scarf','cape','glasses'];
export function CrystalMascot({outfit='classic'}:{outfit?:Outfit}){return <span className={`crystal-mascot outfit-${outfit}`}><img src="/mascot/crystal-mascot.png" alt=""/>{outfit!=='classic'&&<svg className="mascot-accessory" viewBox="0 0 100 100" aria-hidden="true">{outfit==='scarf'?<><path d="M20 70 Q50 80 80 70 L78 82 Q50 91 22 82 Z" fill="#ed3d75" stroke="#ffca88" strokeWidth="3"/><path d="M61 79 L66 99 L78 98 L72 78" fill="#ed3d75" stroke="#ffca88" strokeWidth="2"/></>:outfit==='cape'?<><path d="M25 68 Q9 76 8 97 Q29 91 38 83 M75 68 Q91 76 92 97 Q71 91 62 83" fill="#e3335f" stroke="#ffd891" strokeWidth="3"/><path d="M36 73 Q50 80 64 73" fill="none" stroke="#ffd891" strokeWidth="4"/></>:<><path d="M16 48 Q29 43 43 48 L43 56 Q29 64 19 56 Z M57 48 Q71 43 84 48 L81 56 Q71 64 57 56 Z" fill="#202a56" fillOpacity=".9" stroke="#ffe2a0" strokeWidth="3"/><path d="M43 50 Q50 46 57 50" fill="none" stroke="#ffe2a0" strokeWidth="3"/></>}</svg>}</span>}

export function Journey({screen,onEnter,onPlay,onResumeGame,facebookEnabled,onFacebook}:{facebookEnabled?:boolean;onFacebook?:()=>void;screen:'welcome'|'map';onEnter:()=>void;onPlay:(level:number)=>Promise<void>;onResumeGame?:()=>void}){
 const store=useStore(),ro=store.lang==='ro',t=(a:string,b:string)=>ro?a:b;
 const [chooseAvatar,setChooseAvatar]=useState(false),[outfitError,setOutfitError]=useState(''),[logoError,setLogoError]=useState(false);
 const reduced=useReducedMotion();const actualLevel=currentPlayableLevel(store.level,store.stars);const [world,setWorld]=useState<World>(Math.ceil(actualLevel/30) as World);const route=useRef<HTMLDivElement>(null);const [mascotPos,setMascotPos]=useState<{fromX:number;fromY:number;toX:number;toY:number;hop:boolean}|null>(null);
 useEffect(()=>{try{localStorage.removeItem('diamond-royal-pet-v1');localStorage.removeItem('diamond-crush-avatar-v1')}catch{/* storage unavailable */}},[]);
 const [auth,setAuth]=useState<'login'|'register'|null>(null),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[username,setUsername]=useState(''),[error,setError]=useState(''),[pending,setPending]=useState(false);
 const [loadingLevel,setLoadingLevel]=useState<number|null>(null),[searchOpen,setSearchOpen]=useState(false),[searchValue,setSearchValue]=useState('');
 const [focusLevel,setFocusLevel]=useState(actualLevel);
 const scrolling=useRef<HTMLDivElement>(null);
 const activeLevel=Math.max((world-1)*30+1,Math.min(world*30,actualLevel));
 useLayoutEffect(()=>{if(screen!=='map')return;const el=scrolling.current,node=el?.querySelector<HTMLElement>(`[data-level="${focusLevel}"]`);if(el&&node)el.scrollTop+=node.getBoundingClientRect().top-el.getBoundingClientRect().top-el.clientHeight*.64},[screen,focusLevel,world]);
 useLayoutEffect(()=>{if(screen!=='map'||!route.current)return;const root=route.current,destination=root.querySelector<HTMLElement>(`[data-level="${activeLevel}"]`);if(!destination)return;let from=destination,hop=false;try{const previous=Number(sessionStorage.getItem('diamond-map-hop'));if(previous>0&&previous+1===activeLevel&&Math.ceil(previous/30)===world){const node=root.querySelector<HTMLElement>(`[data-level="${previous}"]`);if(node){from=node;hop=true}sessionStorage.removeItem('diamond-map-hop')}else if(previous>0&&Math.ceil(previous/30)!==world)sessionStorage.removeItem('diamond-map-hop')}catch{}const base=root.getBoundingClientRect(),a=from.getBoundingClientRect(),b=destination.getBoundingClientRect();setMascotPos({fromX:a.left-base.left+a.width/2,fromY:a.top-base.top-27,toX:b.left-base.left+b.width/2,toY:b.top-base.top-27,hop:hop&&!reduced})},[screen,world,activeLevel,reduced]);
 function centerPlayer(){setFocusLevel(activeLevel);const el=scrolling.current,node=el?.querySelector<HTMLElement>(`[data-level="${activeLevel}"]`);if(el&&node)el.scrollTop+=node.getBoundingClientRect().top-el.getBoundingClientRect().top-el.clientHeight*.64;}
 function changeWorld(next:World){if(!worldUnlocked(next,store.stars))return;setMascotPos(null);setWorld(next);setFocusLevel(Math.max((next-1)*30+1,Math.min(next*30,actualLevel)));}
 function jumpToLevel(event:FormEvent){event.preventDefault();const n=Number(searchValue),next=Math.ceil(n/30) as World;if(!Number.isInteger(n)||n<1||n>MAX_LEVEL||!worldUnlocked(next,store.stars))return;setWorld(next);setFocusLevel(n);setSearchOpen(false);}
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

 return <div className={`journey journey-${screen} ${screen==='map'?`journey-world-${world}`:''}`}>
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
   <header className="journey-header"><div><span>✦ {t('LUMEA','WORLD')} {world} · {`${(world-1)*30+1}–${world*30}`}</span><h1>{t(...worldNames[world])}</h1><p>{t('Nivel deblocat','Unlocked level')} {activeLevel} · {store.token?store.username:t('Invitat','Guest')}</p></div><button className="avatar-toggle" aria-label={t('Garderoba personajului','Character wardrobe')} onClick={()=>{setOutfitError('');setChooseAvatar(true)}}><CrystalMascot outfit={store.outfit}/></button></header>
   <nav className="world-selector" aria-label={t('Alege lumea','Choose world')}>{([1,2,3,4] as World[]).map(w=><button key={w} aria-label={`${t('Lumea','World')} ${w}`} aria-pressed={world===w} disabled={!worldUnlocked(w,store.stars)} onClick={()=>changeWorld(w)}>{w>1&&!worldUnlocked(w,store.stars)?'🔒 ':''}{t('Lumea','World')} {w}</button>)}</nav>
   <div className="journey-scroll" ref={scrolling} aria-label={t('Harta nivelurilor','Level map')}>
    <div className="world-route" ref={route}><div className={`island-segment crystal-garden-segment continuous-world world-path-${world} ${world===2?'sapphire-cove-segment':''}`} data-world={world}>
     {pathX[world].map((x,i)=>{const n=(world-1)*30+i+1,y=94-i*(84/29);return <div key={n} data-level={n} className="journey-node-wrap" style={{left:`${x}%`,top:`${y}%`}}>
      <button className={`journey-node ${n===activeLevel?'current':''} ${!playableLevel(n,store.level,store.stars)?'locked':''} ${store.stars[n]?'complete':''} ${n>=1000?'large-number':''}`} disabled={!playableLevel(n,store.level,store.stars)||loadingLevel!==null} aria-label={`${t('Nivelul','Level')} ${n}${!playableLevel(n,store.level,store.stars)?t(' blocat',' locked'):''}`} onClick={()=>{if(playableLevel(n,useStore.getState().level,useStore.getState().stars))void playLevel(n)}}>
       <strong>{n}</strong><small>{!playableLevel(n,store.level,store.stars)?<Lock size={10}/>:store.stars[n]?'★'.repeat(store.stars[n]):'✦'}</small>
      </button>
     </div>})}
    </div>
    {mascotPos&&<motion.div style={{x:'-50%',y:'-55%'}} className="map-mascot" data-testid="map-mascot" data-hopping={mascotPos.hop?'true':'false'} aria-label={t('Personajul tău','Your character')} initial={false} animate={mascotPos.hop?{left:[mascotPos.fromX,(mascotPos.fromX+mascotPos.toX)/2,mascotPos.toX],top:[mascotPos.fromY,Math.min(mascotPos.fromY,mascotPos.toY)-45,mascotPos.toY],scale:[1,1.14,1]}:{left:mascotPos.toX,top:mascotPos.toY,scale:1}} transition={{duration:mascotPos.hop?.85:0,ease:'easeInOut'}}><CrystalMascot outfit={store.outfit}/></motion.div>}
    </div>
   </div>
   <div className="map-controls"><button onClick={()=>{setSearchValue(String(activeLevel));setSearchOpen(true)}} aria-label={t('Caută nivel','Find level')}><Search size={19}/></button><button onClick={centerPlayer} aria-label={t('Poziția mea','My position')}>◎</button>{onResumeGame&&<button onClick={onResumeGame} aria-label={t('Înapoi la joc','Back to game')}>✕</button>}</div>
   {error&&<div className="journey-map-message" role="alert">{error}</div>}{loadingLevel!==null&&<div className="journey-map-message" role="status">{t('Se pregătește nivelul','Preparing level')} {loadingLevel}…</div>}
  </>}
  {searchOpen&&<div className="journey-overlay" onClick={()=>setSearchOpen(false)}><section className="journey-dialog" role="dialog" aria-modal="true" aria-labelledby="search-heading" onClick={e=>e.stopPropagation()}><button className="journey-close" onClick={()=>setSearchOpen(false)} aria-label={t('Închide','Close')}><X/></button><h2 id="search-heading">{t('Caută nivel','Find level')}</h2><p>{t('Alege un nivel dintr-o lume deblocată.','Choose a level in an unlocked world.')}</p><form className="journey-form" onSubmit={jumpToLevel}><input type="number" aria-label={t('Numărul nivelului','Level number')} min="1" max={MAX_LEVEL} step="1" value={searchValue} onChange={e=>setSearchValue(e.target.value)} required/><button className="welcome-play">{t('Arată pe hartă','Show on map')}</button></form></section></div>}
  {chooseAvatar&&<div className="journey-overlay" onClick={()=>setChooseAvatar(false)}><section className="journey-dialog wardrobe" role="dialog" aria-modal="true" aria-labelledby="wardrobe-heading" onClick={e=>e.stopPropagation()}><button className="journey-close" onClick={()=>setChooseAvatar(false)} aria-label={t('Închide','Close')}><X/></button><h2 id="wardrobe-heading">{t('Garderoba cristalului','Crystal wardrobe')}</h2><p>{t('Personaj gratuit. Hainele și monedele sunt locale, doar pentru test; pot fi pierdute la schimbarea dispozitivului sau sincronizarea contului.','Free character. Outfits and coins are local test items; they may be lost when switching devices or syncing an account.')}</p><div className="wardrobe-balance">✪ {store.coins}</div><div className="wardrobe-grid">{outfitList.map(item=>{const owned=(store.outfits||['classic','scarf']).includes(item),price=OUTFIT_PRICES[item],name=item==='classic'?t('Clasic','Classic'):item==='scarf'?t('Fular','Scarf'):item==='cape'?t('Pelerină','Cape'):t('Ochelari','Glasses');return <button key={item} aria-pressed={(store.outfit||'classic')===item} onClick={()=>{if(store.wear(item))setOutfitError('');else setOutfitError(t('Nu ai suficiente monede.','Not enough coins.'))}}><CrystalMascot outfit={item}/><b>{name}</b><small>{owned?t('Deținut','Owned'):price===0?t('Gratuit','Free'):`✪ ${price}`}</small></button>})}</div>{outfitError&&<p role="alert" className="journey-error">{outfitError}</p>}</section></div>}

  {auth&&<div className="journey-overlay" onClick={()=>{if(!pending)setAuth(null)}}><section className="journey-dialog" role="dialog" aria-modal="true" aria-labelledby="auth-heading" onClick={e=>e.stopPropagation()}><button className="journey-close" onClick={()=>setAuth(null)} disabled={pending} aria-label={t('Închide','Close')}><X/></button><div className="welcome-eyebrow">✦ CRYSTAL ISLES</div><h2 id="auth-heading">{auth==='login'?t('Conectare','Sign in'):t('Creează cont','Create account')}</h2><p>{t('La conectare se încarcă progresul contului și înlocuiește progresul local; progresul de invitat nu se transferă încă.','Signing in loads account progress and replaces local progress; guest progress is not transferred yet.')}</p>{facebookEnabled&&onFacebook&&<button type="button" className="facebook-login-button" onClick={onFacebook}>f &nbsp; {t('Continuă cu Facebook','Continue with Facebook')}</button>}<form onSubmit={signIn} className="journey-form">{auth==='register'&&<input aria-label={t('Nume utilizator','Username')} placeholder={t('Nume utilizator','Username')} value={username} onChange={e=>setUsername(e.target.value)} minLength={2} maxLength={30} autoComplete="username" required/>}<input type="email" aria-label="Email" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email" required/><input type="password" aria-label={t('Parolă','Password')} placeholder={t('Parolă (minimum 8 caractere)','Password (at least 8 characters)')} value={password} onChange={e=>setPassword(e.target.value)} minLength={8} autoComplete={auth==='register'?'new-password':'current-password'} required/>{error&&<p role="alert" className="journey-error">{error}</p>}<button className="welcome-play" disabled={pending}>{pending?t('Se încarcă…','Loading…'):auth==='login'?t('Conectare','Sign in'):t('Creează cont','Create account')}</button></form><button className="journey-link" disabled={pending} onClick={()=>{setError('');setAuth(auth==='login'?'register':'login')}}>{auth==='login'?t('Nu ai cont? Înregistrează-te','No account? Sign up'):t('Ai cont? Conectează-te','Already have an account? Sign in')}</button></section></div>}
 </div>;
}
