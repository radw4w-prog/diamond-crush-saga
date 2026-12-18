import {useEffect,useState} from 'react';
import {useMissions} from './mission-progress';
import {ArrowLeft,ChevronRight,Gift,Map,ShoppingBag,Trophy,Sparkles} from 'lucide-react';
import {useStore} from './store';
import './adventure-hub.css';

type Destination='map'|'resume'|'shop'|'achievements'|'welcome';
export function AdventureHub({navigate,canResume}:{navigate:(destination:Destination)=>void;canResume:boolean}){
 const store=useStore(),ro=store.lang==='ro',t=(a:string,b:string)=>ro?a:b;
 const [message,setMessage]=useState('');
 const missions=useMissions();
 useEffect(()=>{const refresh=()=>useMissions.getState().refresh(Date.now());refresh();const timer=window.setInterval(refresh,30_000);window.addEventListener('focus',refresh);return()=>{window.clearInterval(timer);window.removeEventListener('focus',refresh)}},[]);
 const claimed=store.lastDaily===Math.floor(Date.now()/86400000);
 return <main className="adventure-hub">
  <div className="hub-ambient" aria-hidden="true"><i/><i/><i/><i/><i/><i/></div><header className="hub-top"><button onClick={()=>navigate(canResume?'resume':'welcome')} aria-label={canResume?t('Înapoi la joc','Back to game'):t('Cont și conectare','Account and sign in')}><ArrowLeft size={20}/></button><span>✦ DIAMOND <b>CRUSH SAGA</b></span><div>♥ {store.lives}/5 &nbsp; ✦ {store.coins}</div></header>
  <div className="hub-content"><section className="hub-hero"><img className="hub-royal-logo" src="/royal-logo.png" alt="" onError={e=>{e.currentTarget.style.display='none'}}/><div className="hub-kicker">✧ {t('LOCUL TĂU DE AVENTURĂ','YOUR ADVENTURE AWAITS')} ✧</div><h1>{t('Bine ai revenit,','Welcome back,')}<br/><em>{store.username}</em></h1><p>{t('Drumul printre cristale te așteaptă.','Your path through the crystals awaits.')}</p><button className="hub-play" onClick={()=>navigate('map')}>{t('Continuă aventura','Continue adventure')} <ChevronRight size={19}/></button><div className="hub-level">✦ {t('Nivel deblocat','Unlocked level')} {store.level}</div></section>
   <section aria-labelledby="hub-explore"><div className="hub-heading"><div><span>✦ {t('DESCOPERĂ','DISCOVER')}</span><h2 id="hub-explore">{t('Aventura ta','Your adventure')}</h2></div></div><div className="hub-grid">
    <button className="hub-card" onClick={()=>navigate('map')}><span className="hub-orb rose"><Map/></span><span><b>{t('Harta nivelurilor','Level map')}</b><small>{t('Explorează lumea','Explore the world')}</small></span><ChevronRight size={17}/></button>
    <button className="hub-card" onClick={()=>navigate('achievements')}><span className="hub-orb gold"><Trophy/></span><span><b>{t('Realizări','Achievements')}</b><small>{t('Vezi provocările existente','See existing challenges')}</small></span><ChevronRight size={17}/></button>
    <button className="hub-card" onClick={()=>navigate('shop')}><span className="hub-orb blue"><ShoppingBag/></span><span><b>{t('Magazin','Shop')}</b><small>{t('Doar monede în joc','In-game coins only')}</small></span><ChevronRight size={17}/></button>
    <button className="hub-card" onClick={()=>navigate(canResume?'resume':'map')}><span className="hub-orb lilac"><Sparkles/></span><span><b>{canResume?t('Înapoi la joc','Back to game'):t('Alege un nivel','Choose a level')}</b><small>{canResume?t('Revino la tabla curentă','Return to the board'):t('Începe aventura','Start your adventure')}</small></span><ChevronRight size={17}/></button>
   </div></section>
   <section className="hub-reward"><span className="hub-orb gold"><Gift/></span><div><span className="hub-kicker">{t('CADOU ZILNIC EXISTENT','EXISTING DAILY GIFT')}</span><h2>{t('Un strop de magie','A little magic')}</h2><p>{t('Recompensa se păstrează local, pe acest dispozitiv.','The reward is saved locally on this device.')}</p></div><button disabled={claimed} onClick={()=>{const ok=store.claimDaily(Date.now());setMessage(ok?t('Ai primit 50 de monede.','You received 50 coins.'):t('Cadoul de azi a fost deja revendicat.','Today’s gift has already been claimed.'))}}>{claimed?t('Revendicat','Claimed'):t('Revendică +50','Claim +50')}</button></section>
   {message&&<p role="status" className="hub-message">{message}</p>}
   <section className="hub-missions" aria-labelledby="missions-title"><div className="hub-heading"><span>✦ {t('PROVOCĂRI','CHALLENGES')}</span><h2 id="missions-title">{t('Misiunile tale','Your missions')}</h2><p>{t('Progres local pe acest dispozitiv · fără premii în această etapă','Local progress on this device · no rewards in this stage')}</p></div>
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
