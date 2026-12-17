import 'dotenv/config';
import {PrismaClient} from '@prisma/client';
import bcrypt from 'bcryptjs';
import {randomBytes} from 'node:crypto';
import {levelFor} from '@diamond/shared';
const p=new PrismaClient();
async function main(){
 const found=await p.user.findUnique({where:{email:'admin@diamond.local'}});
 if(!found){
  const configured=process.env.ADMIN_PASSWORD;
  if(process.env.NODE_ENV==='production'&&(!configured||configured.length<12))throw new Error('ADMIN_PASSWORD must be set to at least 12 characters for the first production seed');
  const pass=configured||randomBytes(12).toString('base64url');
  await p.user.create({data:{email:'admin@diamond.local',username:'Administrator',role:'ADMIN',passwordHash:await bcrypt.hash(pass,12)}});
  if(!configured)console.log('ADMIN PASSWORD (save now):',pass);else console.log('Administrator created using ADMIN_PASSWORD (not printed).');
 }
 if(process.env.NODE_ENV!=='production'&&!await p.user.findUnique({where:{email:'demo@diamond.local'}})){
  await p.user.create({data:{email:'demo@diamond.local',username:'Demo',passwordHash:await bcrypt.hash('Demo12345!',12)}});
  console.log('Development demo: demo@diamond.local / Demo12345!');
 }
 await p.gameConfig.upsert({where:{id:1},update:{},create:{id:1}});
 for(let i=1;i<=50;i++)await p.levelOverride.upsert({where:{level:i},update:{},create:{level:i,config:JSON.stringify(levelFor(i))}});
 console.log('Seed complete: config and 50 levels.');
}
main().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>p.$disconnect());
