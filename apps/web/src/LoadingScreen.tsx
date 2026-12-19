import React,{useEffect,useState} from 'react';
import {useStore} from './store';

/** Present only measured asset preparation, never a simulated percentage. */
export function LoadingScreen({progress}:{progress:number}){
 const [logoFailed,setLogoFailed]=useState(false);const lang=useStore(s=>s.lang),ro=lang==='ro';useEffect(()=>{document.documentElement.lang=lang},[lang]);const t=(a:string,b:string)=>ro?a:b;const value=Math.max(0,Math.min(100,Math.round(progress*100)));
 return <div className="loading-royal" data-testid="loading-screen">
  <div className="loading-royal-shade" aria-hidden="true"/>
  <div className="loading-royal-stars" aria-hidden="true"><i>✦</i><i>✧</i><i>✦</i><i>✧</i><i>✦</i><i>✧</i></div>
  <main className="loading-royal-content">
   <div className="loading-royal-kicker"><span/> {t('O LUME PLINĂ DE MAGIE','A WORLD FULL OF MAGIC')} <span/></div>
   <div className="loading-royal-brand">{logoFailed?<div className="loading-logo-fallback">DIAMOND<small>CRUSH SAGA</small></div>:<img src="/royal-logo.png" alt="Diamond Crush Saga" onError={()=>setLogoFailed(true)}/>}</div>
   <div className="loading-royal-copy"><span>✦</span><p>{t('Aventura ta începe aici','Your adventure begins here')}</p><span>✦</span></div>
   <div className="loading-royal-gems" aria-hidden="true"><img src="/vip-gems/blue.png" alt=""/><img src="/vip-gems/purple.png" alt=""/><img src="/vip-gems/red.png" alt=""/></div>
   <div className="loading-royal-progress"><div className="loading-progress-label"><span>{t('Pregătim magia','Preparing the magic')}</span><b>{value}%</b></div><div className="loading-progress-track" role="progressbar" aria-label={t('Se încarcă jocul','Loading the game')} aria-valuemin={0} aria-valuemax={100} aria-valuenow={value}><div className="loading-progress-fill" style={{width:`${value}%`}}/></div><div className="loading-progress-caption">{t('O CLIPĂ ȘI PORNIM LA DRUM','YOUR ADVENTURE AWAITS')} <span>✧</span></div></div>
  </main>
  <div className="loading-royal-footer" aria-hidden="true">✧ &nbsp; {t('POTRIVEȘTE · DESCOPERĂ · SALVEAZĂ','MATCH · DISCOVER · RESCUE')} &nbsp; ✧</div>
 </div>
}
