import {gemSprites} from './gemCache';
/** Load static, accessible, differently shaped original jewel artwork. */
export async function prepareJewels(progress:(value:number)=>void):Promise<void>{
 const names=['amethyst','cyan','ruby','topaz','emerald','amber'];let completed=0;
 const images=await Promise.all(names.map(name=>new Promise<HTMLImageElement>((resolve,reject)=>{const image=new Image();image.onload=()=>{progress(++completed/names.length);resolve(image)};image.onerror=()=>reject(new Error(`Could not load jewel ${name}`));image.src=`/jewel-${name}.png`})));
 for(let i=0;i<images.length;i++){const canvas=document.createElement('canvas');canvas.width=256;canvas.height=256;canvas.getContext('2d')?.drawImage(images[i],0,0);gemSprites[i]=[canvas]}
}
