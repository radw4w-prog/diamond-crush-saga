import {useEffect,useState} from 'react';
import {useMissions} from './mission-progress';
import {ArrowLeft,Gift,Map,ShoppingBag,Trophy,Sparkles,ScrollText,Settings,Heart,Coins,PawPrint,X} from 'lucide-react';
import {useStore} from './store';
import './adventure-hub.css';

type Destination='map'|'resume'|'shop'|'achievements'|'settings'|'welcome';
export function AdventureHub({navigate,canResume}:{navigate:(destination:Destination)=>void;canResume:boolean}){
 const store=useStore(),ro=store.lang==='ro',t=(a:string,b:string)=>ro?a:b;
 const [message,setMessage]=useState(''),[petInfo,setPetInfo]=useState(false);
 const missions=useMissions();
 useEffect(()=>{const refresh=()=>useMissions.getState().refresh(Date.now());refresh();const timer=window.setInterval(refresh,30_000);window.addEventListener('focus',refresh);return()=>{window.clearInterval(timer);window.removeEventListener('focus',refresh)}},[]);
 const claimed=store.lastDaily===Math.floor(Date.now()/86400000);
 const scrollTo=(id:string)=>document.getElementById(id)?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});
 return <main className="adventure-hub">
  <section className="kingdom-scene" aria-label={t('Meniul principal','Main menu')}>
   <div className="kingdom-background" aria-hidden="true"/><div className="kingdom-vignette" aria-hidden="true"/>
   <div className="kingdom-stars" aria-hidden="true"><i>✦</i><i>✧</i><i>✦</i><i>✧</i><i>✦</i><i>✧</i><i>✦</i></div>
   <div className="kingdom-header"><img src="/royal-logo.png" alt="Diamond Crush Saga" className="kingdom-logo"/><div className="kingdom-stats"><span><Heart fill="currentColor" size={17}/> {store.lives}/5</span><span><Coins size={17}/> {store.coins}</span><button aria-label={t('Setări','Settings')} onClick={()=>navigate('settings')}><Settings size={20}/></button></div></div>
   <h1 className="kingdom-welcome">{t('Bine ai revenit,','Welcome back,')} <strong>{store.username}</strong></h1><h2 className="sr-only">{t('Aventura ta','Your adventure')}</h2>
   <div className="kingdom-portal-glow" aria-hidden="true"/>
   <div className="kingdom-center"><div className="kingdom-level">✦ &nbsp; {t('Nivel deblocat','Unlocked level')} {store.level}</div><button className="kingdom-play" onClick={()=>navigate('map')} aria-label={t('Continuă aventura','Continue adventure')}><span>✦</span> {t('JOACĂ','PLAY')} <span>✦</span></button></div>
   <button className="kingdom-node kingdom-map" onClick={()=>navigate('map')} aria-label={t('Harta nivelurilor','Level map')}><span className="kingdom-node-icon"><Map/></span><span className="kingdom-plaque">{t('HARTĂ','MAP')}</span></button>
   <button className="kingdom-node kingdom-achievements" onClick={()=>navigate('achievements')} aria-label={t('Realizări','Achievements')}><span className="kingdom-node-icon gold"><Trophy/></span><span className="kingdom-plaque">{t('REALIZĂRI','ACHIEVEMENTS')}</span></button>
   <button className="kingdom-node kingdom-shop" onClick={()=>navigate('shop')} aria-label={t('Magazin','Shop')}><span className="kingdom-node-icon"><ShoppingBag/></span><span className="kingdom-plaque">{t('MAGAZIN','SHOP')}</span></button>
   <button className="kingdom-node kingdom-gift" onClick={()=>scrollTo('hub-gift')} aria-label={t('Cadou zilnic','Daily gift')}><span className="kingdom-node-icon gold"><Gift/></span><span className="kingdom-plaque">{t('CADOU','GIFT')}</span></button>
   <button className="kingdom-node kingdom-missions" onClick={()=>scrollTo('hub-missions')} aria-label={t('Misiuni','Missions')}><span className="kingdom-node-icon"><ScrollText/></span><span className="kingdom-plaque">{t('MISIUNI','MISSIONS')}</span></button>
   <button className="kingdom-node kingdom-pets" onClick={()=>setPetInfo(true)} aria-label={t('Peturi','Pets')}><span className="kingdom-node-icon"><PawPrint/></span><span className="kingdom-plaque">{t('PETURI','PETS')}</span></button>
   {petInfo&&<div className="kingdom-dialog-backdrop" onClick={()=>setPetInfo(false)}><section className="kingdom-dialog" role="dialog" aria-modal="true" aria-labelledby="kingdom-pets-title" onClick={e=>e.stopPropagation()}><button className="kingdom-dialog-close" aria-label={t('Închide','Close')} onClick={()=>setPetInfo(false)}><X size={19}/></button><PawPrint size={36}/><h2 id="kingdom-pets-title">{t('Animăluțele aventurii','Adventure pets')}</h2><p>{t('Animăluțele apar aleatoriu în nivelurile cu obiectiv de salvare. Adu-le la ieșire ca să le salvezi!','Pets appear randomly in rescue levels. Bring them to the exit to save them!')}</p><p>{t('Nu există încă o colecție de peturi.','A pet collection is not available yet.')}</p><button className="kingdom-dialog-ok" onClick={()=>setPetInfo(false)}>{t('Am înțeles','Got it')}</button></section></div>}
   <button className="kingdom-return" onClick={()=>navigate(canResume?'resume':'map')}><ArrowLeft size={15}/>{canResume?t('Înapoi la joc','Back to game'):t('Alege un nivel','Choose a level')}</button>
   <button className="kingdom-account" onClick={()=>navigate('welcome')}>{t('Cont și conectare','Account and sign in')}</button>
  </section>
  <div className="hub-content"><div id="hub-gift"></div>
   <section className="hub-reward"><span className="hub-orb gold"><Gift/></span><div><span className="hub-kicker">{t('CADOU ZILNIC EXISTENT','EXISTING DAILY GIFT')}</span><h2>{t('Un strop de magie','A little magic')}</h2><p>{t('Recompensa se păstrează local, pe acest dispozitiv.','The reward is saved locally on this device.')}</p></div><button disabled={claimed} onClick={()=>{const ok=store.claimDaily(Date.now());setMessage(ok?t('Ai primit 50 de monede.','You received 50 coins.'):t('Cadoul de azi a fost deja revendicat.','Today’s gift has already been claimed.'))}}>{claimed?t('Revendicat','Claimed'):t('Revendică +50','Claim +50')}</button></section>
   {message&&<p role="status" className="hub-message">{message}</p>}
   <section id="hub-missions" className="hub-missions" aria-labelledby="missions-title"><div className="hub-heading"><span>✦ {t('PROVOCĂRI','CHALLENGES')}</span><h2 id="missions-title">{t('Misiunile tale','Your missions')}</h2><p>{t('Progres local pe acest dispozitiv · fără premii în această etapă','Local progress on this device · no rewards in this stage')}</p></div>
    <div className="missions-grid">{([
     {period:t('ZILNIC','DAILY'),label:t('Câștigă un nivel','Win a level'),value:missions.daily.wins,target:1},
     {period:t('ZILNIC','DAILY'),label:t('Adună 50 de diamante','Collect 50 gems'),value:missions.daily.gems,target:50},
     {period:t('SĂPTĂMÂNAL','WEEKLY'),label:t('Câștigă 5 niveluri','Win 5 levels'),value:missions.weekly.wins,target:5},
     {period:t('SĂPTĂMÂNAL','WEEKLY'),label:t('Adună 300 de diamante','Collect 300 gems'),value:missions.weekly.gems,target:300},
    ]).map((mission,i)=><div key={i} className={`mission-card ${mission.value>=mission.target?'mission-done':''}`}><div className="mission-card-top"><span>{mission.period}</span>{mission.value>=mission.target&&<b>{t('COMPLETĂ','COMPLETE')} ✓</b>}</div><strong>{mission.label}</strong><div className="mission-progress" role="progressbar" aria-label={mission.label} aria-valuemin={0} aria-valuemax={mission.target} aria-valuenow={Math.min(mission.value,mission.target)}><i style={{width:`${Math.min(100,mission.value/mission.target*100)}%`}}/></div><small>{Math.min(mission.value,mission.target)} / {mission.target}</small></div>)}</div><p className="mission-info">{t('Se numără diamantele din nivelurile câștigate, inclusiv rejucările. Ziua și săptămâna se reînnoiesc la 00:00 UTC, săptămâna luni.','Gems count in winning levels, including replays. Day and week reset at 00:00 UTC, week on Monday.')}</p>
   </section>
   <button className="hub-account" onClick={()=>navigate('welcome')}>{t('Cont și conectare','Account and sign in')}</button>
  </div>
 </main>
}
