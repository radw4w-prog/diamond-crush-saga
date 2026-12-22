import {effectiveLevel} from './level-config';
import {createHash,randomInt} from 'node:crypto';
import {Router,type Request,type Response,type NextFunction} from 'express';
import rateLimit from 'express-rate-limit';
import jwt from 'jsonwebtoken';
import {z,ZodError} from 'zod';
import {PrismaClient} from '@prisma/client';
import {InvalidReplayError,makeBoard,replaySwaps} from '@diamond/shared';

type AuthRequest=Request&{userId?:string};
export const levelSchema=z.object({number:z.number().int().min(1).max(1_000_000),seed:z.number().int().min(0).max(0xffffffff),size:z.number().int().min(6).max(10),moves:z.number().int().min(1).max(100),target:z.number().int().min(1).max(100_000_000),hard:z.boolean(),timeLimit:z.number().int().positive().nullable(),reward:z.number().int().min(0).max(1_000_000),obstacles:z.number().int().min(0).max(50),rulesVersion:z.union([z.literal(2),z.literal(3),z.literal(4),z.literal(5),z.literal(6),z.literal(7),z.literal(8),z.literal(9),z.literal(10),z.literal(11),z.literal(12),z.literal(13),z.literal(14),z.literal(15),z.literal(16),z.literal(17),z.literal(18),z.literal(19),z.literal(20),z.literal(21),z.literal(22)]).optional()}).strict();
const point=z.object({r:z.number().int().min(0).max(9),c:z.number().int().min(0).max(9)}).strict();
const verifyInput=z.object({ticket:z.string().min(1).max(3000),actions:z.array(z.object({from:point,to:point}).strict()).max(100)}).strict();
const tokenData=z.object({sub:z.string().min(1),purpose:z.literal('replay-preview-v1'),level:levelSchema}).passthrough();
const asyncRoute=(f:(req:AuthRequest,res:Response)=>Promise<unknown>)=>(req:AuthRequest,res:Response,next:NextFunction)=>{Promise.resolve(f(req,res)).catch(next)};

/** Experimental non-rewarding endpoints; token is signed, short-lived and NOT a persistent session. */
export function createReplayPreviewRouter(db:PrismaClient,authSecret:string){
 const router=Router();
 // Disabled unless explicitly enabled: this sandbox does not protect the real economy.
 router.use((_req,res,next)=>{if(process.env.REPLAY_PREVIEW_ENABLED!=='true')return res.status(404).json({error:'Not found'});next()});
 // Domain separation: a preview ticket must never be accepted as an account JWT.
 const ticketSecret=createHash('sha256').update('diamond-replay-preview-v1\0').update(authSecret).digest();
 const limit=(max:number)=>rateLimit({windowMs:60_000,limit:max,standardHeaders:true,legacyHeaders:false,keyGenerator:req=>(req as AuthRequest).userId!});
 router.post('/start',limit(8),asyncRoute(async(req,res)=>{
  const {level:n}=z.object({level:z.number().int().min(1).max(1_000_000)}).strict().parse(req.body);
  const user=await db.user.findUnique({where:{id:req.userId},select:{id:true,banned:true,maxLevel:true}});
  if(!user||user.banned)return res.status(401).json({error:'Unauthorized'});
  if(n>user.maxLevel)return res.status(403).json({error:'Level locked'});
  if(n>30&&n<=120){const required=Math.floor((n-1)/30)*30,completed=await db.levelProgress.count({where:{userId:user.id,level:{gte:1,lte:required},stars:{gte:1}}});if(completed!==required)return res.status(403).json({error:'Level locked'})}
  const override=await db.levelOverride.findUnique({where:{level:n}});
  let level;
  try{const data=effectiveLevel(n,override);level=levelSchema.parse(data)}catch{return res.status(422).json({error:'Invalid level configuration'})}
  if(level.number!==n)return res.status(422).json({error:'Invalid level configuration'});
  if(override?.forceHard)level.hard=true;
  if(level.timeLimit!==null)return res.status(422).json({error:'Timed levels are not supported by the preview'});
  level.seed=randomInt(0,0x100000000);
  try{makeBoard(level)}catch{return res.status(422).json({error:'Unable to generate a playable board'})}
  const ticket=jwt.sign({purpose:'replay-preview-v1',level},ticketSecret,{subject:user.id,expiresIn:'20m',issuer:'diamond-api',audience:'replay-preview'});
  return res.json({mode:'preview',ticket,level,expiresInSeconds:1200,rewardsEnabled:false});
 }));
 router.post('/verify',limit(12),asyncRoute(async(req,res)=>{
  const input=verifyInput.parse(req.body);
  const user=await db.user.findUnique({where:{id:req.userId},select:{banned:true}});
  if(!user||user.banned)return res.status(401).json({error:'Unauthorized'});
  let data:z.infer<typeof tokenData>;
  try{data=tokenData.parse(jwt.verify(input.ticket,ticketSecret,{algorithms:['HS256'],issuer:'diamond-api',audience:'replay-preview'}))}catch{return res.status(401).json({error:'Invalid or expired preview ticket'})}
  if(data.sub!==req.userId)return res.status(403).json({error:'Preview ticket belongs to another account'});
  if(data.level.timeLimit!==null)return res.status(422).json({error:'Timed levels are not supported by the preview'});
  try{
   const result=replaySwaps(data.level,input.actions);
   return res.json({mode:'preview',status:result.status,score:result.score,stars:result.stars,movesRemaining:result.movesRemaining,collected:result.collected,iceBroken:result.iceBroken,comboCount:result.comboCount,rewardsEnabled:false});
  }catch(e){if(e instanceof InvalidReplayError)return res.status(422).json({error:'Invalid replay',code:e.code,actionIndex:e.actionIndex});if(e instanceof ZodError)return res.status(400).json({error:'Invalid input'});throw e}
 }));
 return router;
}
