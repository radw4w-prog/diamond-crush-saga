import {useStore} from './store';

/** Sign out of this game on this browser, not the Meta account or other sessions. */
export function signOutSafely():boolean{
 const state=useStore.getState();if(!state.token)return true;
 const ro=state.lang==='ro';
 if(!window.confirm(ro?'Te deconectezi din joc pe acest dispozitiv. Progresul nesincronizat poate să nu existe pe server. Vom păstra o copie locală fără token, dar nu există încă restaurare din interfață. Continui?':'Sign out of this game on this device? Unsynced progress may not be on the server. A local copy without the token will be kept, but there is no restore screen yet. Continue?'))return false;
 try{
  const serialized=JSON.stringify({state:{...state,token:''},version:0});
  localStorage.setItem(`diamond-account-backup-${Date.now()}`,serialized);
 }catch{
  window.alert(ro?'Nu am putut salva copia locală. Nu te-am deconectat.':'Could not save the local backup. You are still signed in.');return false;
 }
 state.logout();return true;
}
