import {levelFor,levelForV32,levelForV33,levelForV34,levelForV35,levelForV51,withoutPets,type Level} from '@diamond/shared';

type Override={config:string;forceHard:boolean};
const FIELDS=['number','seed','size','moves','target','hard','timeLimit','reward','obstacles'] as const;
/** The exact unmodified settings produced by the original seeder, before V27. */
export function legacySeedLevel(n:number):Omit<Level,'rulesVersion'>{
 const hard=n%10===0,phase=(n-1)%10,base=25+Math.min(5,Math.floor(n/20))-Math.floor(phase/3);
 return {number:n,seed:(n*2654435761)>>>0,size:n<10?7:hard&&n>=30?9:8,moves:hard?Math.max(12,Math.floor((base+1)*.7)):base,target:900+n*220+(hard?1200:0),hard,timeLimit:hard&&n%20===0?120:null,reward:hard?100:50,obstacles:n<4?0:Math.min(hard?14:8,Math.floor(n/3))};
}
function sameObject(value:Record<string,unknown>,expected:Record<string,unknown>):boolean{
 const a=Object.keys(value),b=Object.keys(expected);return a.length===b.length&&b.every(k=>Object.prototype.hasOwnProperty.call(value,k)&&value[k]===expected[k]);
}
/**
 * Seeded rows are stored in the same table as admin edits. Replace only an exact
 * known historical default, at read time. Never write or delete database rows.
 * An admin override identical to a historical default is indistinguishable from seed.
 */
export function effectiveLevel(n:number,override:Override|null):unknown{
 // Worlds 1 and 2 use curated configurations; later explicit admin overrides remain intact.
 if(n>=1&&n<=60)return levelFor(n);
 if(!override)return levelFor(n);
 const parsed:unknown=JSON.parse(override.config);
 if(!parsed||typeof parsed!=='object'||Array.isArray(parsed))return parsed;
 const value=parsed as Record<string,unknown>;
 if(n>=1&&!override.forceHard&&(n<=30||(n<=50&&(levelForV35(n).rulesVersion===5||levelForV35(n).rulesVersion===6)))){
  const legacy=legacySeedLevel(n);
  const current=levelFor(n);
  // v27-v28 defaults: same stats as today, but no pet and no timed 7/11.
  const previous=levelForV32(n);
  const v2={...previous,rulesVersion:2 as const,timeLimit:null};
  const oldValues=Object.fromEntries(FIELDS.map(k=>[k,legacy[k]]));
  if(sameObject(value,oldValues)||sameObject(value,previous)||sameObject(value,levelForV33(n))||sameObject(value,levelForV34(n))||sameObject(value,levelForV35(n))||sameObject(value,levelForV51(n))||(n<=12&&sameObject(value,v2)))return current;
 }
 return withoutPets({...value,hard:override.forceHard||value.hard} as Level);
}
