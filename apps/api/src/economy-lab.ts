import {Router,type Request,type Response,type NextFunction} from 'express';
import rateLimit from 'express-rate-limit';
import {Prisma,PrismaClient} from '@prisma/client';
import {z} from 'zod';

type AuthRequest=Request&{userId?:string};
const itemSchema=z.enum(['hammer','lava','laser','nova']);
type Item=z.infer<typeof itemSchema>;
const price:Record<Item,number>={hammer:40,lava:85,laser:70,nova:100};
const keySchema=z.string().min(16).max(80).regex(/^[A-Za-z0-9_-]+$/);
const wrap=(f:(req:AuthRequest,res:Response)=>Promise<unknown>)=>(req:AuthRequest,res:Response,next:NextFunction)=>{Promise.resolve(f(req,res)).catch(next)};
class LabError extends Error {constructor(readonly code:'NO_WALLET'|'INSUFFICIENT'){super(code)}}

/** Isolated lab only. Not available under NODE_ENV=production, even when flagged on. */
export function createEconomyLabRouter(db:PrismaClient){
 const router=Router();
 router.use((_req,res,next)=>{if(process.env.NODE_ENV==='production'||process.env.ECONOMY_LAB_ENABLED!=='true')return res.status(404).json({error:'Not found'});next()});
 const limit=rateLimit({windowMs:60_000,limit:40,standardHeaders:true,legacyHeaders:false,keyGenerator:req=>(req as AuthRequest).userId!});
 router.use(limit);
 router.post('/initialize',wrap(async(req,res)=>{
  z.object({}).strict().parse(req.body);
  const result=await db.$transaction(async tx=>{
   const user=await tx.user.findUnique({where:{id:req.userId},select:{id:true,banned:true,coins:true}});
   if(!user||user.banned)return null;
   return tx.labWallet.upsert({where:{userId:user.id},create:{userId:user.id,openingBalance:Math.max(0,user.coins),balance:Math.max(0,user.coins)},update:{}});
  });
  if(!result)return res.status(401).json({error:'Unauthorized'});
  return res.json({mode:'lab',openingBalance:result.openingBalance,balance:result.balance,liveBalanceChanged:false});
 }));
 router.get('/',wrap(async(req,res)=>{
  const user=await db.user.findUnique({where:{id:req.userId},select:{id:true,banned:true}});if(!user||user.banned)return res.status(401).json({error:'Unauthorized'});
  const wallet=await db.labWallet.findUnique({where:{userId:user.id}});if(!wallet)return res.status(404).json({error:'Lab wallet not initialized'});
  const [inventory,history]=await Promise.all([db.labInventory.findMany({where:{userId:user.id},orderBy:{item:'asc'}}),db.labTransaction.findMany({where:{userId:user.id},select:{id:true,item:true,delta:true,balanceAfter:true,quantityAfter:true,createdAt:true},orderBy:{createdAt:'desc'},take:25})]);
  return res.json({mode:'lab',openingBalance:wallet.openingBalance,balance:wallet.balance,inventory:inventory.map(({item,quantity})=>({item,quantity})),history,liveBalanceChanged:false});
 }));
 router.post('/purchase',wrap(async(req,res)=>{
  const userId=req.userId!,{item}=z.object({item:itemSchema}).strict().parse(req.body),key=keySchema.parse(req.header('idempotency-key'));
  const user=await db.user.findUnique({where:{id:userId},select:{banned:true}});if(!user||user.banned)return res.status(401).json({error:'Unauthorized'});
  try{
   const receipt=await db.$transaction(async tx=>{
    // Inserting the unique key first serializes concurrent retries in PostgreSQL.
    const entry=await tx.labTransaction.create({data:{userId,idempotencyKey:key,item,delta:-price[item],balanceAfter:0,quantityAfter:0}});
    const wallet=await tx.labWallet.findUnique({where:{userId},select:{userId:true}});if(!wallet)throw new LabError('NO_WALLET');
    const debit=await tx.labWallet.updateMany({where:{userId,balance:{gte:price[item]},user:{banned:false}},data:{balance:{decrement:price[item]}}});
    if(!debit.count)throw new LabError('INSUFFICIENT');
    const updated=await tx.labWallet.findUniqueOrThrow({where:{userId},select:{balance:true}});
    const inventory=await tx.labInventory.upsert({where:{userId_item:{userId,item}},create:{userId,item,quantity:1},update:{quantity:{increment:1}}});
    return tx.labTransaction.update({where:{id:entry.id},data:{balanceAfter:updated.balance,quantityAfter:inventory.quantity}});
   });
   return res.json({mode:'lab',item:receipt.item,charged:-receipt.delta,balance:receipt.balanceAfter,quantity:receipt.quantityAfter,receiptId:receipt.id,replayed:false,liveBalanceChanged:false});
  }catch(e){
   if(e instanceof LabError)return res.status(409).json({error:e.code==='NO_WALLET'?'Lab wallet not initialized':'Insufficient lab balance'});
   if(e instanceof Prisma.PrismaClientKnownRequestError&&e.code==='P2002'){
    const previous=await db.labTransaction.findUnique({where:{userId_idempotencyKey:{userId,idempotencyKey:key}}});
    if(!previous)throw e;
    if(previous.item!==item)return res.status(409).json({error:'Idempotency key already used for another item'});
    return res.json({mode:'lab',item:previous.item,charged:-previous.delta,balance:previous.balanceAfter,quantity:previous.quantityAfter,receiptId:previous.id,replayed:true,liveBalanceChanged:false});
   }
   throw e;
  }
 }));
 return router;
}
