import React,{useEffect,useRef,useState} from 'react';
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import type {Pet3DName} from './pets-3d';

/** One short-lived WebGL context per celebration, never one per cell. */
export default function PetRescue3D({name,count,onDone}:{name:Pet3DName;count:number;onDone:()=>void}){
 const canvas=useRef<HTMLCanvasElement>(null),[rendered,setRendered]=useState(false);
 useEffect(()=>{const timeout=window.setTimeout(onDone,5000);return()=>window.clearTimeout(timeout)},[onDone]);
 useEffect(()=>{let active=true,raf=0,renderer:THREE.WebGLRenderer|undefined,mixer:THREE.AnimationMixer|undefined,model:THREE.Object3D|undefined;const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  try{if(!canvas.current)return;renderer=new THREE.WebGLRenderer({canvas:canvas.current,alpha:true,antialias:true,powerPreference:'low-power'});renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));renderer.setSize(180,180,false);renderer.outputColorSpace=THREE.SRGBColorSpace;
   const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-1.12,1.12,1.12,-1.12,.01,100);camera.position.set(3,2.2,4);camera.lookAt(0,0,0);scene.add(new THREE.HemisphereLight(0xffffff,0x72627c,2));const light=new THREE.DirectionalLight(0xffe6cf,2.3);light.position.set(3,5,4);scene.add(light);const clock=new THREE.Clock(),loader=new GLTFLoader();
   loader.load(`/pets-3d/${name}.gltf`,gltf=>{if(!active)return;model=gltf.scene;const box=new THREE.Box3().setFromObject(model),center=box.getCenter(new THREE.Vector3()),size=box.getSize(new THREE.Vector3()),scale=1.8/Math.max(size.x,size.y,size.z);model.position.sub(center);model.scale.setScalar(scale);model.position.multiplyScalar(scale);scene.add(model);mixer=new THREE.AnimationMixer(model);const clip=gltf.animations.find(a=>/jump.toidle/i.test(a.name))||gltf.animations.find(a=>a.name==='Idle');if(clip&&!reduce){const action=mixer.clipAction(clip);action.setLoop(THREE.LoopRepeat,Infinity);action.play()}setRendered(true);const tick=()=>{if(!active||!renderer)return;const dt=Math.min(clock.getDelta(),.05);mixer?.update(dt);renderer.render(scene,camera);if(!reduce)raf=requestAnimationFrame(tick)};tick()},undefined,()=>{if(active)setRendered(false)});
  }catch{setRendered(false)}
  return()=>{active=false;cancelAnimationFrame(raf);mixer?.stopAllAction();model?.traverse(node=>{const mesh=node as THREE.Mesh;if(mesh.isMesh){mesh.geometry?.dispose();const materials=Array.isArray(mesh.material)?mesh.material:[mesh.material];materials.forEach(m=>m?.dispose())}});renderer?.dispose();renderer?.forceContextLoss()};
 },[name]);
 return <div className="pet-rescue-celebration" role="status" data-testid="pet-rescue-celebration" data-model={name} data-rendered={rendered?'3d':'fallback'}><div className="pet-rescue-glow"><img src={`/pets-3d/${name}.png`} alt="" style={{visibility:rendered?'hidden':'visible'}}/><canvas ref={canvas} aria-hidden="true"/></div><b>✦ {count>1?`${count} prieteni salvați!`:'Un prieten salvat!'} ✦</b></div>;
}
