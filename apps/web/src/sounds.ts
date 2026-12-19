import {Howl} from 'howler';

type EffectType='swap'|'match'|'win'|'invalid'|'laser'|'bomb'|'nova'|'birth'|'fall'|'land'|'reward';
// Compact synthesized chimes: generated once per type, with no external requests.
function tone(type:EffectType):string{
 const frequencies:Record<EffectType,number>={swap:440,match:660,win:523,invalid:170,laser:940,bomb:125,nova:880,birth:740,fall:430,land:260,reward:710};
 const duration=type==='win'?.38:type==='nova'?.28:type==='bomb'?.22:type==='fall'?.18:type==='land'?.10:type==='reward'?.38:.15;
 const rate=22050,length=Math.floor(rate*duration),buffer=new ArrayBuffer(44+length*2),v=new DataView(buffer);
 const text=(offset:number,s:string)=>Array.from(s).forEach((c,i)=>v.setUint8(offset+i,c.charCodeAt(0)));
 text(0,'RIFF');v.setUint32(4,36+length*2,true);text(8,'WAVE');text(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,rate,true);v.setUint32(28,rate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);text(36,'data');v.setUint32(40,length*2,true);
 const hz=frequencies[type];
 for(let i=0;i<length;i++){
  const t=i/rate,attack=Math.min(1,t/.008),decay=Math.pow(1-i/length,2);
  const glide=type==='laser'?1+.35*(t/duration):type==='bomb'?1-.32*(t/duration):type==='fall'?1-.55*(t/duration):1;
  const note=type==='win'||type==='reward'?(t>.24?1.5:t>.12?1.25:1):1;
  const main=Math.sin(2*Math.PI*hz*note*glide*t),shimmer=Math.sin(2*Math.PI*hz*note*2.01*t);
  const signal=(main+.22*shimmer)*attack*decay;
  v.setInt16(44+i*2,Math.max(-1,Math.min(1,signal*.32))*32767,true);
 }
 let raw='';for(const byte of new Uint8Array(buffer))raw+=String.fromCharCode(byte);
 return 'data:audio/wav;base64,'+btoa(raw);
}
const cache=new Map<EffectType,Howl>();
export function playEffect(type:EffectType,enabled:boolean){
 if(!enabled)return;
 let sound=cache.get(type);
 if(!sound){sound=new Howl({src:[tone(type)],format:['wav'],volume:.22,pool:3});cache.set(type,sound)}
 sound.play();
}
