import {signOutSafely} from './account-logout';
import {useEffect,useState} from 'react';
import {Journey} from './Journey';
import {requestImmersive} from './immersive';
import {Lock} from 'lucide-react';
import {useMissions} from './mission-progress';
import {ArrowLeft,Gift,Map,ShoppingBag,Trophy,Sparkles,ScrollText,Settings,Heart,Coins,PawPrint,X} from 'lucide-react';
import {useStore} from './store';
import './adventure-hub.css';

type Destination='play'|'resume'|'welcome';
type HubPanel='map'|'shop'|'achievements'|'settings'|'gift'|'missions'|'pets';
export function AdventureHub({navigate,canResume,onPlay,onPlayCurrent,onSurvival}:{navigate:(destination:Destination)=>void;canResume:boolean;onPlay:(level:number)=>Promise<void>;onPlayCurrent:()=>Promise<void>;onSurvival:()=>void}){
 const store=useStore(),ro=store.lang==='ro',t=(a:string,b:string)=>ro?a:b;
 const [message,setMessage]=useState(''),[panel,setPanel]=useState<HubPanel|null>(null),[starting,setStarting]=useState(false);
 const missions=useMissions();
 useEffect(()=>{const refresh=()=>useMissions.getState().refresh(Date.now());refresh();const timer=window.setInterval(refresh,30_000);window.addEventListener('focus',refresh);return()=>{window.clearInterval(timer);window.removeEventListener('focus',refresh)}},[]);
 const claimed=store.lastDaily===Math.floor(Date.now()/86400000);
 return <main className="adventure-hub">
  <section className="kingdom-scene" aria-label={t('Meniul principal','Main menu')}>
   <div className="kingdom-background" aria-hidden="true"/><div className="kingdom-vignette" aria-hidden="true"/>
   <div className="kingdom-stars" aria-hidden="true"><i>✦</i><i>✧</i><i>✦</i><i>✧</i><i>✦</i><i>✧</i><i>✦</i></div>
   <div className="kingdom-header"><img src="/royal-logo.png" alt="Diamond Crush Saga" className="kingdom-logo"/><div className="kingdom-stats"><span><Heart fill="currentColor" size={17}/> {store.lives}/5</span><span><Coins size={17}/> {store.coins}</span><button aria-label={t('Setări','Settings')} onClick={()=>setPanel('settings')}><Settings size={20}/></button></div></div>
   <h1 className="kingdom-welcome">{t('Bine ai revenit,','Welcome back,')} <strong>{store.username}</strong></h1><h2 className="sr-only">{t('Aventura ta','Your adventure')}</h2>
   {message&&!panel&&<p className="kingdom-notice" role="alert">{message}</p>}
   <div className="kingdom-portal-glow" aria-hidden="true"/>
   <div className="kingdom-center"><div className="kingdom-level">✦ &nbsp; {t('Nivel deblocat','Unlocked level')} {store.level}</div><button className="kingdom-play" disabled={starting} onClick={()=>{requestImmersive();store.refreshLives(Date.now());if(useStore.getState().lives<1){setMessage(t('Nu mai ai vieți. Revino după regenerare.','No lives left. Wait for regeneration.'));return}setMessage('');setStarting(true);void onPlayCurrent().finally(()=>setStarting(false))}} aria-label={t('Continuă aventura','Continue adventure')}><span>✦</span> {t('JOACĂ','PLAY')} <span>✦</span></button></div>
   <button className="kingdom-node kingdom-map" onClick={()=>setPanel('map')} aria-label={t('Harta nivelurilor','Level map')}><span className="kingdom-node-icon"><img src="/menu-art/map.png" alt=""/></span><span className="kingdom-plaque">{t('HARTĂ','MAP')}</span></button>
   <button className="kingdom-node kingdom-achievements" onClick={()=>setPanel('achievements')} aria-label={t('Realizări','Achievements')}><span className="kingdom-node-icon gold"><img src="/menu-art/trophy.png" alt=""/></span><span className="kingdom-plaque">{t('REALIZĂRI','ACHIEVEMENTS')}</span></button>
   <button className="kingdom-node kingdom-shop" onClick={()=>setPanel('shop')} aria-label={t('Magazin','Shop')}><span className="kingdom-node-icon"><img src="/menu-art/shop.png" alt=""/></span><span className="kingdom-plaque">{t('MAGAZIN','SHOP')}</span></button>
   <button className="kingdom-node kingdom-gift" onClick={()=>setPanel('gift')} aria-label={t('Cadou zilnic','Daily gift')}><span className="kingdom-node-icon gold"><img src="/menu-art/gift.png" alt=""/></span><span className="kingdom-plaque">{t('CADOU','GIFT')}</span></button>
   <button className="kingdom-node kingdom-missions" onClick={()=>setPanel('missions')} aria-label={t('Misiuni','Missions')}><span className="kingdom-node-icon"><img src="/menu-art/missions.png" alt=""/></span><span className="kingdom-plaque">{t('MISIUNI','MISSIONS')}</span></button>
   <button className="kingdom-node kingdom-pets" onClick={()=>setPanel('pets')} aria-label={t('Peturi','Pets')}><span className="kingdom-node-icon"><img src="/menu-art/pet.png" alt=""/></span><span className="kingdom-plaque">{t('PETURI','PETS')}</span></button>
   <button className="kingdom-return" onClick={()=>canResume?navigate('resume'):setPanel('map')}><ArrowLeft size={15}/>{canResume?t('Înapoi la joc','Back to game'):t('Alege un nivel','Choose a level')}</button>
   {store.token&&<button className="kingdom-logout" onClick={()=>{if(signOutSafely())navigate('welcome')}}>{t('Deconectare','Sign out')}</button>}
   <button className="kingdom-account" onClick={()=>navigate('welcome')}>{t('Cont și conectare','Account and sign in')}</button>
  </section>
  {panel&&<div className="hub-window-backdrop" onClick={()=>setPanel(null)}><section className={`hub-window ${panel==='map'?'hub-window-map':''}`} role="dialog" aria-modal="true" aria-label={t('Secțiune meniu','Menu section')} onClick={e=>e.stopPropagation()}><div className="hub-window-body">
   {panel==='map'&&<Journey screen="map" onEnter={()=>setPanel(null)} onPlay={onPlay}/>}
   {panel==='shop'&&<><h2>{t('Comori strălucitoare','Sparkling treasures')}</h2><p>{t('Fără plăți reale. Folosește doar monede obținute în joc.','No real payments. Use only in-game coins.')}</p><div className="shop-item"><span>🔀</span><div><b>{t('Amestecare automată','Automatic shuffle')}</b><small>{t('Gratuită când nu mai există mutări.','Free when no moves remain.')}</small></div></div><div className="reward-ad-card"><b>{t('Recompensă video','Rewarded video')}</b><p>{t('Reclamele cu recompensă nu sunt încă activate.','Rewarded ads are not active yet.')}</p><button disabled>{t('Indisponibil momentan','Currently unavailable')}</button></div></>}
   {panel==='achievements'&&<><h2>{t('Realizări','Achievements')}</h2><p>{t('Insigne și recompense locale pe acest dispozitiv.','Badges and rewards are stored locally.')}</p><div className="badges">{([{id:'first',icon:'✦',name:t('Primul pas','First steps'),description:t('Finalizează primul nivel.','Complete your first level.'),unlocked:store.level>1},{id:'stars',icon:'★',name:t('Strălucire perfectă','Perfect sparkle'),description:t('Obține 3 stele la un nivel.','Earn 3 stars on a level.'),unlocked:Object.values(store.stars).some(n=>n>=3)},{id:'journey',icon:'♜',name:t('Mare explorator','Great explorer'),description:t('Deblochează nivelul 10.','Unlock level 10.'),unlocked:store.level>=10},{id:'score',icon:'✺',name:t('Ploaie de puncte','Point shower'),description:t('Obține 5.000 de puncte într-un nivel.','Score 5,000 points in a level.'),unlocked:store.bestScore>=5000}] as const).map(b=>{const claimed=store.claimedBadges.includes(b.id);return <div key={b.id} className={`badge-item ${b.unlocked?'unlocked':''}`}><span className="badge-medal">{b.icon}</span><div><b>{b.name}</b><small>{b.description}</small></div><button disabled={!b.unlocked||claimed} onClick={()=>store.claimBadge(b.id)}>{claimed?'✓':b.unlocked?'✦ 50':<Lock size={14}/>}</button></div>})}</div></>}
   {panel==='settings'&&<><h2>{t('Setări','Settings')}</h2><div className="setting"><span>{t('Limbă','Language')}</span><button onClick={()=>store.setLang(ro?'en':'ro')}>{ro?'Română':'English'}</button></div><div className="setting"><span>{t('Efecte sonore','Sound effects')}</span><button onClick={()=>store.setSound(!store.sound)}>{store.sound?'ON':'OFF'}</button></div><div className="setting"><span>{t('Temă','Theme')}</span><button onClick={()=>store.setTheme(store.theme==='dark'?'light':'dark')}>{store.theme==='dark'?'Dark':'Light'}</button></div><div className="setting"><span>Survival · {t('record','best')}: {store.bestSurvival}</span><button onClick={onSurvival}>{t('Joacă','Play')}</button></div></>}
   {panel==='pets'&&<><h2>{t('Animăluțele aventurii','Adventure pets')}</h2><p>{t('Animăluțele apar aleatoriu în nivelurile cu obiectiv de salvare. Adu-le la ieșire ca să le salvezi!','Pets appear randomly in rescue levels. Bring them to the exit to save them!')}</p><p>{t('Nu există încă o colecție de peturi.','A pet collection is not available yet.')}</p></>}
   {panel==='gift'&&<>
   <section className="hub-reward"><span className="hub-orb gold"><Gift/></span><div><span className="hub-kicker">{t('CADOU ZILNIC EXISTENT','EXISTING DAILY GIFT')}</span><h2>{t('Un strop de magie','A little magic')}</h2><p>{t('Recompensa se păstrează local, pe acest dispozitiv.','The reward is saved locally on this device.')}</p></div><button disabled={claimed} onClick={()=>{const ok=store.claimDaily(Date.now());setMessage(ok?t('Ai primit 50 de monede.','You received 50 coins.'):t('Cadoul de azi a fost deja revendicat.','Today’s gift has already been claimed.'))}}>{claimed?t('Revendicat','Claimed'):t('Revendică +50','Claim +50')}</button></section>
   {message&&<p role="status" className="hub-message">{message}</p>}
   </>}
   {panel==='missions'&&<section id="hub-missions" className="hub-missions" aria-labelledby="missions-title"><div className="hub-heading"><span>✦ {t('PROVOCĂRI','CHALLENGES')}</span><h2 id="missions-title">{t('Misiunile tale','Your missions')}</h2><p>{t('Progres local pe acest dispozitiv · fără premii în această etapă','Local progress on this device · no rewards in this stage')}</p></div>
    <div className="missions-grid">{([
     {period:t('ZILNIC','DAILY'),label:t('Câștigă un nivel','Win a level'),value:missions.daily.wins,target:1},
     {period:t('ZILNIC','DAILY'),label:t('Adună 50 de diamante','Collect 50 gems'),value:missions.daily.gems,target:50},
     {period:t('SĂPTĂMÂNAL','WEEKLY'),label:t('Câștigă 5 niveluri','Win 5 levels'),value:missions.weekly.wins,target:5},
     {period:t('SĂPTĂMÂNAL','WEEKLY'),label:t('Adună 300 de diamante','Collect 300 gems'),value:missions.weekly.gems,target:300},
    ]).map((mission,i)=><div key={i} className={`mission-card ${mission.value>=mission.target?'mission-done':''}`}><div className="mission-card-top"><span>{mission.period}</span>{mission.value>=mission.target&&<b>{t('COMPLETĂ','COMPLETE')} ✓</b>}</div><strong>{mission.label}</strong><div className="mission-progress" role="progressbar" aria-label={mission.label} aria-valuemin={0} aria-valuemax={mission.target} aria-valuenow={Math.min(mission.value,mission.target)}><i style={{width:`${Math.min(100,mission.value/mission.target*100)}%`}}/></div><small>{Math.min(mission.value,mission.target)} / {mission.target}</small></div>)}</div><p className="mission-info">{t('Se numără diamantele din nivelurile câștigate, inclusiv rejucările. Ziua și săptămâna se reînnoiesc la 00:00 UTC, săptămâna luni.','Gems count in winning levels, including replays. Day and week reset at 00:00 UTC, week on Monday.')}</p>
   </section>}
   </div><footer className="hub-window-actions"><button className={ro?"hub-window-main-illustrated":""} onClick={()=>setPanel(null)}><span aria-hidden="true">⌂</span> {t('Meniu principal','Main menu')}</button></footer></section></div>}

 </main>
}
