import {useState} from 'react';
import {ArrowLeft,ChevronRight,Gift,Map,ShoppingBag,Trophy,Sparkles} from 'lucide-react';
import {useStore} from './store';
import './adventure-hub.css';

type Destination='map'|'resume'|'shop'|'achievements'|'welcome';
export function AdventureHub({navigate,canResume}:{navigate:(destination:Destination)=>void;canResume:boolean}){
 const store=useStore(),ro=store.lang==='ro',t=(a:string,b:string)=>ro?a:b;
 const [message,setMessage]=useState('');
 const claimed=store.lastDaily===Math.floor(Date.now()/86400000);
 return <main className="adventure-hub">
  <div className="hub-ambient" aria-hidden="true"><i/><i/><i/><i/><i/><i/></div><header className="hub-top"><button onClick={()=>navigate(canResume?'resume':'welcome')} aria-label={canResume?t('Înapoi la joc','Back to game'):t('Cont și conectare','Account and sign in')}><ArrowLeft size={20}/></button><span>✦ DIAMOND <b>CRUSH SAGA</b></span><div>♥ {store.lives}/5 &nbsp; ✦ {store.coins}</div></header>
  <div className="hub-content"><section className="hub-hero"><div className="hub-kicker">✧ {t('LOCUL TĂU DE AVENTURĂ','YOUR ADVENTURE AWAITS')} ✧</div><h1>{t('Bine ai revenit,','Welcome back,')}<br/><em>{store.username}</em></h1><p>{t('Drumul printre cristale te așteaptă.','Your path through the crystals awaits.')}</p><button className="hub-play" onClick={()=>navigate('map')}>{t('Continuă aventura','Continue adventure')} <ChevronRight size={19}/></button><div className="hub-level">✦ {t('Nivel deblocat','Unlocked level')} {store.level}</div></section>
   <section aria-labelledby="hub-explore"><div className="hub-heading"><div><span>✦ {t('DESCOPERĂ','DISCOVER')}</span><h2 id="hub-explore">{t('Aventura ta','Your adventure')}</h2></div></div><div className="hub-grid">
    <button className="hub-card" onClick={()=>navigate('map')}><span className="hub-orb rose"><Map/></span><span><b>{t('Harta nivelurilor','Level map')}</b><small>{t('Explorează lumea','Explore the world')}</small></span><ChevronRight size={17}/></button>
    <button className="hub-card" onClick={()=>navigate('achievements')}><span className="hub-orb gold"><Trophy/></span><span><b>{t('Realizări','Achievements')}</b><small>{t('Vezi provocările existente','See existing challenges')}</small></span><ChevronRight size={17}/></button>
    <button className="hub-card" onClick={()=>navigate('shop')}><span className="hub-orb blue"><ShoppingBag/></span><span><b>{t('Magazin','Shop')}</b><small>{t('Doar monede în joc','In-game coins only')}</small></span><ChevronRight size={17}/></button>
    <button className="hub-card" onClick={()=>navigate(canResume?'resume':'map')}><span className="hub-orb lilac"><Sparkles/></span><span><b>{canResume?t('Înapoi la joc','Back to game'):t('Alege un nivel','Choose a level')}</b><small>{canResume?t('Revino la tabla curentă','Return to the board'):t('Începe aventura','Start your adventure')}</small></span><ChevronRight size={17}/></button>
   </div></section>
   <section className="hub-reward"><span className="hub-orb gold"><Gift/></span><div><span className="hub-kicker">{t('CADOU ZILNIC EXISTENT','EXISTING DAILY GIFT')}</span><h2>{t('Un strop de magie','A little magic')}</h2><p>{t('Recompensa se păstrează local, pe acest dispozitiv.','The reward is saved locally on this device.')}</p></div><button disabled={claimed} onClick={()=>{const ok=store.claimDaily(Date.now());setMessage(ok?t('Ai primit 50 de monede.','You received 50 coins.'):t('Cadoul de azi a fost deja revendicat.','Today’s gift has already been claimed.'))}}>{claimed?t('Revendicat','Claimed'):t('Revendică +50','Claim +50')}</button></section>
   {message&&<p role="status" className="hub-message">{message}</p>}
   <section className="hub-coming"><span>✧</span><div><b>{t('Misiuni zilnice și săptămânale','Daily and weekly missions')}</b><p>{t('În pregătire — nu sunt încă disponibile.','Coming soon — not available yet.')}</p></div></section>
   <button className="hub-account" onClick={()=>navigate('welcome')}>{t('Cont și conectare','Account and sign in')}</button>
  </div>
 </main>
}
