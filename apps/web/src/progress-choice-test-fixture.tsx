// Test fixture only; not referenced by the production application.
import React,{useState} from 'react';import {createRoot} from 'react-dom/client';
import {ProgressChoiceDialog,type ProgressChoice} from './ProgressChoiceDialog';
import {applyConfirmedChoice} from './progress-choice-transaction';import type {SyncSnapshot} from './progress-sync-queue';
const create=(level:number,coins:number):SyncSnapshot=>({schemaVersion:1,game:{level,coins,stars:{'1':3},outfits:['classic','scarf'],outfit:'classic',lives:5,lifeAt:1700000000000,lastDaily:-1,streak:0,bestSurvival:0,bestScore:0,claimedBadges:[]},missions:null});
function Harness(){
 const [open,setOpen]=useState(true),[output,setOutput]=useState('none'),[failure,setFailure]=useState(location.search.includes('failure=1')),[slow,setSlow]=useState(location.search.includes('slow=1'));
 return <><button type="button" onClick={()=>setOpen(true)}>Reopen</button><button type="button" onClick={()=>setFailure(v=>!v)}>Toggle failure</button><button type="button" onClick={()=>setSlow(v=>!v)}>Toggle slow</button><output data-testid="selection">{output}</output>{open&&<ProgressChoiceDialog local={create(8,120)} account={create(15,300)} lang="en" onCancel={()=>{setOutput('cancelled');setOpen(false)}} onConfirm={async(choice:ProgressChoice)=>{
  const result=await applyConfirmedChoice({accountId:'fixture-account',verifiedAccountId:'fixture-account',operationId:'fixture-op',serverRevision:3,choice,confirmed:true,local:create(8,120),account:create(15,300),createdAt:100,storage:{read:k=>localStorage.getItem(k),write:(k,v)=>localStorage.setItem(k,v)},apply:async()=>{if(slow)await new Promise(resolve=>setTimeout(resolve,1500));if(failure){setFailure(false);throw Error('test failure')}return {status:'applied'}}});
  if(result.status!=='applied')throw Error('not applied');setOutput(choice);setOpen(false);
 }}/>}</>;
}
createRoot(document.getElementById('root')!).render(<Harness/>);
