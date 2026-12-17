import * as THREE from 'three';
import {gemSprites} from './gemCache';
/** One WebGL context creates tiny rotating 3D sprites, then Canvas 2D reuses them. */
const gemColors=[0xa75bff,0x35d9ff,0xff5b99,0xffca4b,0x43e2a1,0xff8b44];
function gemGeometry(sides:number,stretch:number):THREE.BufferGeometry{
 const vertices:number[]=[],colors:number[]=[];
 const top=new THREE.Vector3(0,.43,0),bottom=new THREE.Vector3(0,-.78,0);
 const p=(r:number,y:number,i:number)=>new THREE.Vector3(Math.sin(i*2*Math.PI/sides)*r,y,Math.cos(i*2*Math.PI/sides)*r*stretch);
 const tri=(a:THREE.Vector3,b:THREE.Vector3,c:THREE.Vector3,shade:number)=>{for(const v of [a,b,c]){vertices.push(v.x,v.y,v.z);colors.push(shade,shade,shade)}};
 for(let i=0;i<sides;i++){const j=(i+1)%sides,inner=p(.34,.38,i+.5),inner2=p(.34,.38,j+.5),outer=p(.72,.05,i),outer2=p(.72,.05,j);tri(top,inner,inner2,.98);tri(inner,outer,outer2,.83+(i%3)*.07);tri(inner,outer2,inner2,.91);tri(outer,bottom,outer2,.69+(i%3)*.08)}
 const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geometry.computeVertexNormals();return geometry;
}
export async function prepareGems(progress:(n:number)=>void):Promise<boolean>{
 let renderer:THREE.WebGLRenderer|undefined;const geometries:THREE.BufferGeometry[]=[];const materials:THREE.Material[]=[];
 try{const canvas=document.createElement('canvas');renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true,powerPreference:'low-power'});renderer.setSize(150,150,false);renderer.setPixelRatio(1);renderer.setClearColor(0x000000,0);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.55;
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(34,1,.1,30);camera.position.set(1.6,1.55,3.3);camera.lookAt(0,-.04,0);scene.add(new THREE.AmbientLight(0xd7d3ff,1.9));const light=new THREE.DirectionalLight(0xffffff,4.5);light.position.set(-3,5,6);scene.add(light);const rim=new THREE.DirectionalLight(0x7adfff,2.8);rim.position.set(4,1,-3);scene.add(rim);const warm=new THREE.DirectionalLight(0xffa7d7,1.3);warm.position.set(-4,-1,-3);scene.add(warm);
 const variants=[{s:6,z:1},{s:4,z:1.35},{s:5,z:1},{s:8,z:.82},{s:3,z:1},{s:5,z:1.25}];
 for(let k=0;k<6;k++){const v=variants[k],geometry=gemGeometry(v.s,v.z);geometries.push(geometry);const material=new THREE.MeshPhysicalMaterial({color:gemColors[k],vertexColors:true,metalness:.36,roughness:.18,clearcoat:1,clearcoatRoughness:.08,side:THREE.DoubleSide});materials.push(material);const mesh=new THREE.Mesh(geometry,material);scene.add(mesh);const frames:HTMLCanvasElement[]=[];for(let f=0;f<4;f++){mesh.rotation.set(.08,Math.sin(f*Math.PI/2)*.19,.06);renderer.render(scene,camera);const sprite=document.createElement('canvas');sprite.width=150;sprite.height=150;sprite.getContext('2d')?.drawImage(canvas,0,0);frames.push(sprite)}gemSprites[k]=frames;scene.remove(mesh);progress((k+1)/6);await new Promise<void>(resolve=>setTimeout(resolve,0));}return true;
 }catch(e){console.warn('WebGL unavailable, using 2D gem fallback',e);gemSprites.length=0;progress(1);return false}finally{geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());renderer?.dispose();renderer?.forceContextLoss()}
}
