import {Router,type Request,type Response,type NextFunction} from 'express';
import rateLimit from 'express-rate-limit';
import {Prisma,PrismaClient} from '@prisma/client';
import {z} from 'zod';

type AuthRequest=Request&{userId?:string};
const wrap=(fn:(req:AuthRequest,res:Response)=>Promise<unknown>)=>(req:AuthRequest,res:Response,next:NextFunction)=>{Promise.resolve(fn(req,res)).catch(next)};
const int=(min:number,max:number)=>z.number().int().min(min).max(max);
const outfit=z.enum(['classic','scarf','cape','glasses']);
const stars=z.record(z.string().regex(/^(?:[1-9]|[1-9]\d|1[01]\d|120)$/),int(1,3)).refine(s=>Object.keys(s).length<=120);
const counters=z.object({wins:int(0,1000000),gems:int(0,100000000)}).strict();
/** Only known gameplay fields; no token, password, unbounded JSON, or arbitrary client data. */
const snapshot=z.object({
 schemaVersion:z.literal(1),game:z.object({level:int(1,121),coins:int(0,100000000),stars,
  outfits:z.array(outfit).min(1).max(4).refine(a=>new Set(a).size===a.length),outfit,
  lives:int(0,5),lifeAt:int(0,8640000000000000),lastDaily:int(-1,100000000),streak:int(0,1000000),
  bestSurvival:int(0,100000000),bestScore:int(0,100000000),claimedBadges:z.array(z.string().regex(/^[a-zA-Z0-9_-]{1,40}$/)).max(100)
 }).strict().refine(g=>g.outfits.includes(g.outfit),{message:'Outfit is not owned'}),
 missions:z.object({day:int(0,100000000),week:int(0,100000000),daily:counters,weekly:counters}).strict().nullable()
}).strict();
const writeSchema=z.object({expectedRevision:int(0,2147483646),operationId:z.string().regex(/^[A-Za-z0-9_-]{1,100}$/),snapshot}).strict();
// Stable representation avoids treating JSON property order as a different operation.
function stable(value:unknown):string {if(Array.isArray(value))return '['+value.map(stable).join(',')+']';if(value&&typeof value==='object'){const obj=value as Record<string,unknown>;return '{'+Object.keys(obj).sort().map(k=>JSON.stringify(k)+':'+stable(obj[k])).join(',')+'}'}return JSON.stringify(value)}
type Result={kind:'saved'|'replayed';appliedRevision:number}|{kind:'conflict';revision:number;snapshot:unknown|null}|{kind:'operation-reused'}|{kind:'unauthorized'};
export function createProgressSnapshotRouter(db:PrismaClient){
 const router=Router();
 // Never expose or write this experimental backup without an explicit environment opt-in.
 router.use((_req,res,next)=>{if(process.env.PROGRESS_SNAPSHOT_EXPERIMENTAL!=='true')return res.status(404).json({error:'Not found'});res.setHeader('Cache-Control','no-store');next()});
 router.use(rateLimit({windowMs:60_000,limit:30,standardHeaders:true,legacyHeaders:false,keyGenerator:req=>(req as AuthRequest).userId||req.ip||'unknown'}));
 router.get('/',wrap(async(req,res)=>{const user=await db.user.findUnique({where:{id:req.userId!},select:{banned:true}});if(!user||user.banned)return res.status(401).json({error:'Unauthorized'});const row=await db.progressSnapshot.findUnique({where:{userId:req.userId!}});return res.json({revision:row?.revision??0,snapshot:row?JSON.parse(row.payload):null,experimental:true})}));
 router.put('/',wrap(async(req,res)=>{
  const input=writeSchema.parse(req.body),userId=req.userId!,payload=stable(input.snapshot),operationId=input.operationId;
  const run=()=>db.$transaction(async tx=>{
   const user=await tx.user.findUnique({where:{id:userId},select:{banned:true}});if(!user||user.banned)return {kind:'unauthorized'} as Result;
   const prior=await tx.progressSnapshotOp.findUnique({where:{userId_operationId:{userId,operationId}}});
   if(prior){if(prior.expectedRevision!==input.expectedRevision||prior.payload!==payload)return {kind:'operation-reused'} as Result;return {kind:'replayed',appliedRevision:prior.appliedRevision} as Result}
   const row=await tx.progressSnapshot.findUnique({where:{userId}}),revision=row?.revision??0;
   if(revision!==input.expectedRevision)return {kind:'conflict',revision,snapshot:row?JSON.parse(row.payload):null} as Result;
   if(!row)await tx.progressSnapshot.create({data:{userId,revision:1,payload}});
   else{const changed=await tx.progressSnapshot.updateMany({where:{userId,revision:input.expectedRevision},data:{revision:{increment:1},payload}});if(changed.count!==1){const newer=await tx.progressSnapshot.findUnique({where:{userId}});return {kind:'conflict',revision:newer?.revision??0,snapshot:newer?JSON.parse(newer.payload):null} as Result}}
   await tx.progressSnapshotOp.create({data:{userId,operationId,expectedRevision:input.expectedRevision,appliedRevision:revision+1,payload}});
   return {kind:'saved',appliedRevision:revision+1} as Result;
  });
  let out:Result;try{out=await run()}catch(err){
   // A concurrent create or transaction conflict may have committed the same operation.
   if(!(err instanceof Prisma.PrismaClientKnownRequestError)||!['P2002','P2034'].includes(err.code))throw err;
   const prior=await db.progressSnapshotOp.findUnique({where:{userId_operationId:{userId,operationId}}});
   if(prior)out=prior.expectedRevision===input.expectedRevision&&prior.payload===payload?{kind:'replayed',appliedRevision:prior.appliedRevision}:{kind:'operation-reused'};
   else{const row=await db.progressSnapshot.findUnique({where:{userId}});out={kind:'conflict',revision:row?.revision??0,snapshot:row?JSON.parse(row.payload):null}}
  }
  if(out.kind==='unauthorized')return res.status(401).json({error:'Unauthorized'});
  if(out.kind==='operation-reused')return res.status(409).json({error:'Operation id reused with different data'});
  if(out.kind==='conflict')return res.status(409).json({error:'Revision conflict',revision:out.revision,snapshot:out.snapshot});
  return res.json({status:out.kind,appliedRevision:out.appliedRevision,experimental:true});
 }));
 return router;
}
