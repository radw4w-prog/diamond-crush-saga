import {effectiveLevel} from './level-config';
import {randomInt} from 'node:crypto';
import {Router,type Request,type Response,type NextFunction} from 'express';
import rateLimit from 'express-rate-limit';
import {PrismaClient} from '@prisma/client';
import {z} from 'zod';
import {InvalidReplayError,makeBoard,replaySwaps,replayActions} from '@diamond/shared';
import {levelSchema} from './replay-preview';

type AuthRequest=Request&{userId?:string};
class SettlementError extends Error {constructor(readonly reason:string){super(reason)}}
const ENGINE_VERSION=1,TTL_MS=30*60*1000;
const point=z.object({r:z.number().int().min(0).max(9),c:z.number().int().min(0).max(9)}).strict();
const finishInput=z.object({actions:z.array(z.object({from:point,to:point}).strict()).max(100)}).strict();
const extendedAction=z.discriminatedUnion('type',[
 z.object({type:z.literal('swap'),from:point,to:point}).strict(),
 z.object({type:z.literal('booster'),booster:z.enum(['hammer','lava','laser','nova']),target:point}).strict(),
 z.object({type:z.literal('shuffle'),seed:z.number().int().min(0).max(0xffffffff)}).strict(),
 z.object({type:z.literal('undo')}).strict(),
]);
const extendedInput=z.object({actions:z.array(extendedAction).max(100)}).strict();
const runId=z.string().min(1).max(128).regex(/^[a-z0-9]+$/);
const wrap=(f:(req:AuthRequest,res:Response)=>Promise<unknown>)=>(req:AuthRequest,res:Response,next:NextFunction)=>{Promise.resolve(f(req,res)).catch(next)};

/** Experimental persistent attempts; no rewards or leaderboard updates. The v1 client has optional shadow integration only. */
export function createReplayRunRouter(db:PrismaClient){
 const router=Router();
 router.use((_req,res,next)=>{if(process.env.PERSISTENT_REPLAY_ENABLED!=='true')return res.status(404).json({error:'Not found'});next()});
 const limit=(n:number)=>rateLimit({windowMs:60_000,limit:n,standardHeaders:true,legacyHeaders:false,keyGenerator:req=>(req as AuthRequest).userId!});
 const start=(engineVersion:number)=>wrap(async(req,res)=>{
  const {level:n}=z.object({level:z.number().int().min(1).max(1_000_000)}).strict().parse(req.body);
  const u=await db.user.findUnique({where:{id:req.userId},select:{id:true,banned:true,maxLevel:true}});
  if(!u||u.banned)return res.status(401).json({error:'Unauthorized'});
  if(n>u.maxLevel)return res.status(403).json({error:'Level locked'});
  if(n>30&&n<=120){const required=Math.floor((n-1)/30)*30,completed=await db.levelProgress.count({where:{userId:u.id,level:{gte:1,lte:required},stars:{gte:1}}});if(completed!==required)return res.status(403).json({error:'Level locked'})}
  const override=await db.levelOverride.findUnique({where:{level:n}});
  let level;
  try{level=levelSchema.parse(effectiveLevel(n,override))}catch{return res.status(422).json({error:'Invalid level configuration'})}
  if(level.number!==n)return res.status(422).json({error:'Invalid level configuration'});
  if(override?.forceHard)level.hard=true;
  if(level.timeLimit!==null)return res.status(422).json({error:'Timed levels are not supported'});
  level.seed=randomInt(0,0x100000000);
  try{makeBoard(level)}catch{return res.status(422).json({error:'Unable to generate a playable board'})}
  const run=await db.replayRun.create({data:{userId:u.id,level:n,engineVersion,config:JSON.stringify(level),expiresAt:new Date(Date.now()+TTL_MS)}});
  return res.status(201).json({id:run.id,level,engineVersion:run.engineVersion,expiresAt:run.expiresAt,rewardsEnabled:false});
 });
 router.post('/start',limit(8),start(ENGINE_VERSION));
 // v2 is an isolated test, never available in production. The real client remains on v1.
 const extendedEnabled=(_req:Request,res:Response,next:NextFunction)=>{if(process.env.NODE_ENV==='production'||process.env.EXTENDED_REPLAY_LAB_ENABLED!=='true')return res.status(404).json({error:'Not found'});next()};
 router.post('/start-actions',extendedEnabled,limit(8),start(2));
 router.get('/:id',limit(30),wrap(async(req,res)=>{
  const id=runId.parse(req.params.id),u=await db.user.findUnique({where:{id:req.userId},select:{banned:true}});
  if(!u||u.banned)return res.status(401).json({error:'Unauthorized'});
  const run=await db.replayRun.findFirst({where:{id,userId:req.userId}});
  if(!run)return res.status(404).json({error:'Run not found'});
  const status=run.status==='OPEN'&&run.expiresAt<=new Date()?'EXPIRED':run.status;
  return res.json({id:run.id,level:run.level,engineVersion:run.engineVersion,status,score:run.score,stars:run.stars,result:run.result,createdAt:run.createdAt,expiresAt:run.expiresAt,completedAt:run.completedAt,rewardsEnabled:false});
 }));
 router.post('/:id/cancel',limit(12),wrap(async(req,res)=>{
  const id=runId.parse(req.params.id),u=await db.user.findUnique({where:{id:req.userId},select:{banned:true}});
  if(!u||u.banned)return res.status(401).json({error:'Unauthorized'});
  const run=await db.replayRun.findFirst({where:{id,userId:req.userId}});if(!run)return res.status(404).json({error:'Run not found'});
  const updated=await db.replayRun.updateMany({where:{id,userId:req.userId,status:'OPEN',expiresAt:{gt:new Date()},user:{banned:false}},data:{status:'CANCELLED',completedAt:new Date()}});
  if(!updated.count)return res.status(409).json({error:'Run is no longer open'});
  return res.json({id,status:'CANCELLED',rewardsEnabled:false});
 }));
 router.post('/:id/finish',limit(12),wrap(async(req,res)=>{
  const id=runId.parse(req.params.id),{actions}=finishInput.parse(req.body);
  const u=await db.user.findUnique({where:{id:req.userId},select:{banned:true}});if(!u||u.banned)return res.status(401).json({error:'Unauthorized'});
  const run=await db.replayRun.findFirst({where:{id,userId:req.userId}});if(!run)return res.status(404).json({error:'Run not found'});
  if(run.status!=='OPEN'||run.expiresAt<=new Date())return res.status(409).json({error:'Run is no longer open'});
  if(run.engineVersion!==ENGINE_VERSION)return res.status(409).json({error:'Unsupported replay engine version'});
  let level;try{level=levelSchema.parse(JSON.parse(run.config) as unknown)}catch{return res.status(500).json({error:'Stored run is invalid'})}
  if(level.number!==run.level||level.timeLimit!==null)return res.status(500).json({error:'Stored run is invalid'});
  let result;try{result=replaySwaps(level,actions)}catch(e){if(e instanceof InvalidReplayError)return res.status(422).json({error:'Invalid replay',code:e.code,actionIndex:e.actionIndex});throw e}
  if(result.status!=='won'&&result.status!=='lost')return res.status(422).json({error:'Run is not finished',status:result.status});
  const completedAt=new Date();
  const update=await db.replayRun.updateMany({where:{id,userId:req.userId,status:'OPEN',expiresAt:{gt:completedAt},user:{banned:false}},data:{status:'FINISHED',completedAt,score:result.score,stars:result.stars,result:result.status.toUpperCase()}});
  if(!update.count)return res.status(409).json({error:'Run is no longer open'});
  return res.json({id,status:'FINISHED',result:result.status.toUpperCase(),score:result.score,stars:result.stars,movesRemaining:result.movesRemaining,rewardsEnabled:false});
 }));

 router.post('/:id/finish-actions',extendedEnabled,limit(12),wrap(async(req,res)=>{
  const id=runId.parse(req.params.id),{actions}=extendedInput.parse(req.body);
  const user=await db.user.findUnique({where:{id:req.userId},select:{banned:true}});if(!user||user.banned)return res.status(401).json({error:'Unauthorized'});
  const run=await db.replayRun.findFirst({where:{id,userId:req.userId}});if(!run)return res.status(404).json({error:'Run not found'});
  if(run.status!=='OPEN'||run.expiresAt<=new Date())return res.status(409).json({error:'Run is no longer open'});
  if(run.engineVersion!==2)return res.status(409).json({error:'Unsupported replay engine version'});
  let level;try{level=levelSchema.parse(JSON.parse(run.config) as unknown)}catch{return res.status(500).json({error:'Stored run is invalid'})}
  if(level.number!==run.level||level.timeLimit!==null)return res.status(500).json({error:'Stored run is invalid'});
  let result;try{result=replayActions(level,actions)}catch(e){if(e instanceof InvalidReplayError)return res.status(422).json({error:'Invalid replay',code:e.code,actionIndex:e.actionIndex});throw e}
  if(result.status!=='won'&&result.status!=='lost')return res.status(422).json({error:'Run is not finished',status:result.status});
  const completedAt=new Date();
  const updated=await db.replayRun.updateMany({where:{id,userId:req.userId,status:'OPEN',engineVersion:2,expiresAt:{gt:completedAt},user:{banned:false}},data:{status:'FINISHED',completedAt,score:result.score,stars:result.stars,result:result.status.toUpperCase()}});
  if(!updated.count)return res.status(409).json({error:'Run is no longer open'});
  return res.json({id,status:'FINISHED',result:result.status.toUpperCase(),score:result.score,stars:result.stars,movesRemaining:result.movesRemaining,simulatedCoinsSpent:result.coinsSpent,undoUsed:result.undoUsed,rewardsEnabled:false});
 }));

 // This endpoint is deliberately lab-only. It cannot spend User.coins or grant progress.
 router.post('/:id/settle-economy-lab',extendedEnabled,limit(12),wrap(async(req,res)=>{
  if(process.env.ECONOMY_LAB_ENABLED!=='true')return res.status(404).json({error:'Not found'});
  const id=runId.parse(req.params.id),{actions}=extendedInput.parse(req.body),userId=req.userId!;
  const user=await db.user.findUnique({where:{id:userId},select:{banned:true}});if(!user||user.banned)return res.status(401).json({error:'Unauthorized'});
  const run=await db.replayRun.findFirst({where:{id,userId}});if(!run)return res.status(404).json({error:'Run not found'});
  if(run.status!=='OPEN'||run.expiresAt<=new Date())return res.status(409).json({error:'Run is no longer open'});
  if(run.engineVersion!==2)return res.status(409).json({error:'Unsupported replay engine version'});
  let level;try{level=levelSchema.parse(JSON.parse(run.config) as unknown)}catch{return res.status(500).json({error:'Stored run is invalid'})}
  if(level.number!==run.level||level.timeLimit!==null)return res.status(500).json({error:'Stored run is invalid'});
  let result;try{result=replayActions(level,actions)}catch(e){if(e instanceof InvalidReplayError)return res.status(422).json({error:'Invalid replay',code:e.code,actionIndex:e.actionIndex});throw e}
  if(result.status!=='won'&&result.status!=='lost')return res.status(422).json({error:'Run is not finished',status:result.status});
  const items=['hammer','lava','laser','nova'] as const;
  const used=items.map(item=>({item,count:actions.filter(a=>a.type==='booster'&&a.booster===item).length})).filter(x=>x.count>0);
  const shuffleCount=actions.filter(a=>a.type==='shuffle').length,shuffleCost=shuffleCount*50;
  try{
   const settlement=await db.$transaction(async tx=>{
    const completedAt=new Date();
    const claim=await tx.replayRun.updateMany({where:{id,userId,status:'OPEN',engineVersion:2,expiresAt:{gt:completedAt},user:{banned:false}},data:{status:'FINISHED',completedAt,score:result.score,stars:result.stars,result:result.status.toUpperCase()}});
    if(!claim.count)throw new SettlementError('Run is no longer open');
    const wallet=await tx.labWallet.findUnique({where:{userId}});if(!wallet)throw new SettlementError('Lab wallet not initialized');
    const debit=await tx.labWallet.updateMany({where:{userId,balance:{gte:shuffleCost},user:{banned:false}},data:{balance:{decrement:shuffleCost}}});
    if(!debit.count)throw new SettlementError('Insufficient lab balance');
    const after=await tx.labWallet.findUniqueOrThrow({where:{userId},select:{balance:true}});
    const consumed:{item:string;count:number;remaining:number}[]=[];
    // Stable order avoids cross-run inventory lock-order inversions.
    for(const {item,count} of used){
     const change=await tx.labInventory.updateMany({where:{userId,item,quantity:{gte:count}},data:{quantity:{decrement:count}}});
     if(!change.count)throw new SettlementError('Insufficient lab inventory');
     const inv=await tx.labInventory.findUniqueOrThrow({where:{userId_item:{userId,item}}});
     consumed.push({item,count,remaining:inv.quantity});
     await tx.labTransaction.create({data:{userId,idempotencyKey:`replay:${id}:${item}`,item:`consume:${item}`,delta:0,balanceAfter:after.balance,quantityAfter:inv.quantity}});
    }
    await tx.labTransaction.create({data:{userId,idempotencyKey:`replay:${id}:settlement`,item:'replay:settlement',delta:-shuffleCost,balanceAfter:after.balance,quantityAfter:shuffleCount}});
    return {balance:after.balance,consumed};
   });
   return res.json({id,status:'FINISHED',result:result.status.toUpperCase(),score:result.score,stars:result.stars,shuffleCost,shuffleCount,...settlement,undoRefunded:false,rewardsEnabled:false,liveBalanceChanged:false,mode:'lab'});
  }catch(e){if(e instanceof SettlementError)return res.status(409).json({error:e.reason});throw e}
 }));
 return router;
}
