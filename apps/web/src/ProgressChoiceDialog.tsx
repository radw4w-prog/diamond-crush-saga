import {useEffect,useRef,useState} from 'react';
import {validSnapshot,type SyncSnapshot} from './progress-sync-queue';
import './progress-choice.css';

export type ProgressChoice='local'|'account';
type Props={local:SyncSnapshot;account:SyncSnapshot;lang:'ro'|'en';onConfirm:(choice:ProgressChoice)=>Promise<void>;onCancel:()=>void};
/** Presentation only. It never writes data itself; the caller must back up both copies before applying a confirmed choice. */
export function ProgressChoiceDialog({local,account,lang,onConfirm,onCancel}:Props){
 const ro=lang==='ro',t=(a:string,b:string)=>ro?a:b;
 const [choice,setChoice]=useState<ProgressChoice|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState(false);
 const first=useRef<HTMLButtonElement>(null),dialog=useRef<HTMLElement>(null),busyRef=useRef(false);
 useEffect(()=>{const old=document.activeElement instanceof HTMLElement?document.activeElement:null;first.current?.focus();return()=>old?.focus()},[]);
 useEffect(()=>{const handler=(e:KeyboardEvent)=>{if(e.key==='Escape'&&!busyRef.current){e.preventDefault();onCancel();return}if(e.key==='Tab'&&dialog.current){const buttons=Array.from(dialog.current.querySelectorAll<HTMLButtonElement>('button:not(:disabled)'));if(!buttons.length){e.preventDefault();return}const index=buttons.indexOf(document.activeElement as HTMLButtonElement);if(e.shiftKey&&index<=0){e.preventDefault();buttons[buttons.length-1].focus()}else if(!e.shiftKey&&(index===-1||index===buttons.length-1)){e.preventDefault();buttons[0].focus()}}};window.addEventListener('keydown',handler);return()=>window.removeEventListener('keydown',handler)},[onCancel]);
 if(!validSnapshot(local)||!validSnapshot(account))return <div className="progress-choice-backdrop"><section ref={dialog} className="progress-choice" role="dialog" aria-modal="true" aria-labelledby="progress-choice-invalid"><h2 id="progress-choice-invalid">{t('Nu putem compara progresul','Unable to compare progress')}</h2><p>{t('Datele nu sunt complete. Nu s-a înlocuit nimic.','The data is incomplete. Nothing was replaced.')}</p><button ref={first} type="button" onClick={onCancel}>{t('Închide','Close')}</button></section></div>;
 const card=(type:ProgressChoice,snapshot:SyncSnapshot,label:string)=>{
  const stars=Object.values(snapshot.game.stars).reduce((sum,n)=>sum+n,0);
  return <button type="button" className={`progress-choice-card ${choice===type?'is-selected':''}`} aria-pressed={choice===type} onClick={()=>{setChoice(type);setError(false)}} disabled={busy}>
   <strong>{label}</strong><span>{t('Nivel','Level')}: {snapshot.game.level}</span><span>{t('Stele','Stars')}: {stars}</span><span>{t('Monede','Coins')}: {snapshot.game.coins}</span><span>{t('Haine deținute','Outfits owned')}: {snapshot.game.outfits.length}</span>
  </button>;
 };
 const confirm=async()=>{if(!choice||busyRef.current)return;busyRef.current=true;setBusy(true);setError(false);try{await onConfirm(choice)}catch{setError(true)}finally{busyRef.current=false;setBusy(false)}};
 return <div className="progress-choice-backdrop"><section ref={dialog} className="progress-choice" role="dialog" aria-modal="true" aria-labelledby="progress-choice-title" aria-describedby="progress-choice-description">
  <h2 id="progress-choice-title">{t('Alege progresul pe care vrei să-l păstrezi','Choose which progress to keep')}</h2>
  <p id="progress-choice-description">{t('Alege una dintre variante. Datele nu se combină automat. Confirmarea va înlocui progresul activ; o copie de rezervă trebuie păstrată înainte.','Choose one version. Data is not merged automatically. Confirmation replaces the active progress; a backup must be kept first.')}</p>
  <div className="progress-choice-cards">{card('local',local,t('Acest dispozitiv','This device'))}{card('account',account,t('Cont','Account'))}</div>
  <p className="progress-choice-selection" aria-live="polite">{choice?t('Ai ales: ','Selected: ')+(choice==='local'?t('acest dispozitiv','this device'):t('contul','the account')):t('Selectează o variantă înainte de confirmare.','Select a version before confirming.')}</p>
  {error&&<p role="alert">{t('Nu am putut finaliza alegerea. Nu închide jocul și încearcă din nou.','Could not complete the choice. Keep the game open and try again.')}</p>}
  <div className="progress-choice-actions"><button ref={first} type="button" onClick={onCancel} disabled={busy}>{t('Anulează','Cancel')}</button><button type="button" onClick={()=>void confirm()} disabled={!choice||busy}>{busy?t('Se verifică…','Checking…'):t('Confirmă alegerea','Confirm choice')}</button></div>
 </section></div>;
}
