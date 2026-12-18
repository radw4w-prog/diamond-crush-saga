/** Cosmetic only: pet selection never changes game rules, seed or saved progress. */
export const royalPets=[
 {file:'pisica',ro:'Pisică',en:'Cat'}, {file:'corgi',ro:'Cățel',en:'Puppy'},
 {file:'dragon',ro:'Dragon',en:'Dragon'}, {file:'iepure',ro:'Iepuraș',en:'Bunny'},
 {file:'bufnita',ro:'Bufniță',en:'Owl'}, {file:'urs',ro:'Ursuleț',en:'Bear'},
 {file:'panda-rosu',ro:'Panda roșu',en:'Red panda'}, {file:'unicorn',ro:'Unicorn',en:'Unicorn'},
 {file:'pinguin',ro:'Pinguin',en:'Penguin'}, {file:'fenec',ro:'Vulpiță',en:'Fox'}
] as const;
const KEY='diamond-royal-pet-v1';
export const petImages:(HTMLImageElement|undefined)[]=[];
export function readPetChoice():number{try{const raw=localStorage.getItem(KEY);if(raw===null)return 0;const n=Number(raw);return Number.isInteger(n)&&n>=0&&n<royalPets.length?n:0}catch{return 0}}
export function savePetChoice(n:number):void{if(!Number.isInteger(n)||n<0||n>=royalPets.length)return;try{localStorage.setItem(KEY,String(n))}catch{/* selection still works until refresh */}}
export async function preparePetArt():Promise<void>{
 await Promise.all(royalPets.map((pet,index)=>new Promise<void>(resolve=>{
  const image=new Image();let completed=false;
  const finish=(ok:boolean)=>{if(completed)return;completed=true;clearTimeout(timer);if(ok)petImages[index]=image;resolve()};
  const timer=setTimeout(()=>finish(false),3000);image.onload=()=>finish(true);image.onerror=()=>finish(false);image.src=`/royal-pets/${pet.file}.png`;
 })));
}
