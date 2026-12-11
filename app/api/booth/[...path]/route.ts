import { env } from "cloudflare:workers";
import { checkoutQr } from "../../../../lib/booth-qr";

type PaymentEnv = Cloudflare.Env & { BOOTH_API_KEY?: string; PAYPAL_CLIENT_ID?: string; PAYPAL_CLIENT_SECRET?: string; PAYPAL_MODE?: string };
type Row = { id: string; copies: number; cents: number; expires_at: number; mode: string; status: string; order_id: string | null; approval_url: string | null; capture_id: string | null };
type PayPalOrder = {id: string; status: string; links?: {rel: string; href: string}[]; purchase_units?: {reference_id?: string; payments?: {captures?: {id:string;status:string;amount:{currency_code:string;value:string}}[]}}[]};
const e=env as PaymentEnv;
const origin="https://snowyrangeparty.com";
const prefix="/api/booth/";
const noCache={"Cache-Control":"no-store","Referrer-Policy":"no-referrer","X-Content-Type-Options":"nosniff"};
const json=(value:unknown,status=200)=>Response.json(value,{status,headers:noCache});
const page=(message:string,status=200)=>new Response('<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Snowy Range Party | Photo booth</title><body style="font:20px system-ui;background:#f8f4e9;color:#17382d;padding:32px;max-width:36rem;margin:auto"><h1>Snowy Range Party</h1><p>'+message+'</p></body></html>',{status,headers:{...noCache,"Content-Type":"text/html; charset=utf-8","Content-Security-Policy":"default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'"}});
const read=(id:string)=>e.DB.prepare("SELECT * FROM booth_payments WHERE id=?").bind(id).first<Row>();
const amount=(cents:number)=>(cents/100).toFixed(2);
const now=()=>Date.now();
const configured=()=>Boolean(e.BOOTH_API_KEY&&e.BOOTH_API_KEY.length>=32&&e.PAYPAL_CLIENT_ID&&e.PAYPAL_CLIENT_SECRET&&["sandbox","live"].includes(e.PAYPAL_MODE||""));
async function authorized(req:Request){
  if(!e.BOOTH_API_KEY)return false;
  const value=req.headers.get("Authorization")||"";
  const hash=async(s:string)=>new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s)));
  const a=await hash(value), b=await hash("Bearer "+e.BOOTH_API_KEY);
  let diff=0;for(let i=0;i<a.length;i++)diff|=a[i]^b[i];return diff===0;
}
async function paypal(mode:string,path:string,method="GET",body?:unknown,key?:string):Promise<PayPalOrder>{
  if(mode!==e.PAYPAL_MODE)throw new Error("Payment mode changed; reconcile before switching");
  const base=mode==="live"?"https://api-m.paypal.com":"https://api-m.sandbox.paypal.com";
  const auth=await fetch(base+"/v1/oauth2/token",{method:"POST",headers:{Authorization:"Basic "+btoa(e.PAYPAL_CLIENT_ID+":"+e.PAYPAL_CLIENT_SECRET),"Content-Type":"application/x-www-form-urlencoded"},body:"grant_type=client_credentials"});
  if(!auth.ok)throw new Error("PayPal authentication unavailable");
  const {access_token}=await auth.json() as {access_token:string};
  const response=await fetch(base+path,{method,headers:{Authorization:"Bearer "+access_token,"Content-Type":"application/json",Prefer:"return=representation",...(key?{"PayPal-Request-Id":key}:{})},...(body!==undefined?{body:JSON.stringify(body)}:{})});
  if(!response.ok)throw new Error("PayPal request failed: "+response.status);
  return response.json() as Promise<PayPalOrder>;
}
async function update(id:string,from:string,to:string){
  return e.DB.prepare("UPDATE booth_payments SET status=?,updated_at=? WHERE id=? AND status=?").bind(to,now(),id,from).run();
}
function result(row:Row){
  return {id:row.id,status:row.status,copies:row.copies,cents:row.cents,mode:row.mode,expires_at:row.expires_at,capture_id:row.capture_id,
    ...(row.status==="open"?{qr:checkoutQr(origin+prefix+"pay/"+row.id)}:{})};
}
async function create(req:Request){
  const raw=await req.text();if(raw.length>2048)return json({error:"Invalid request"},400);
  const v=JSON.parse(raw);
  if(!v||typeof v.id!=="string"||!/^[a-f0-9]{32}$/.test(v.id)||!Number.isInteger(v.copies)||v.copies<1||v.copies>10||
      !Number.isInteger(v.unit_cents)||v.unit_cents<100||v.unit_cents>10000||
      !Number.isInteger(v.timeout)||v.timeout<60||v.timeout>300)return json({error:"Invalid order"},400);
  const cents=v.copies*v.unit_cents;
  await e.DB.prepare("INSERT OR IGNORE INTO booth_payments(id,copies,cents,expires_at,mode,status,updated_at) VALUES(?,?,?,?,?,'creating',?)")
    .bind(v.id,v.copies,cents,now()+v.timeout*1000,e.PAYPAL_MODE,now()).run();
  let row=(await read(v.id))!;
  if(row.copies!==v.copies||row.cents!==cents||row.mode!==e.PAYPAL_MODE)return json({error:"Order mismatch"},409);
  if(row.status!=="creating")return json(result(row));
  if(row.expires_at<=now()){await update(row.id,"creating","expired");return json(result((await read(row.id))!));}
  const checkout=origin+prefix+"pay/"+row.id;
  const order=await paypal(row.mode,"/v2/checkout/orders","POST",{
    intent:"CAPTURE",purchase_units:[{reference_id:row.id,invoice_id:"booth-"+row.id,description:row.copies+" photo booth print(s)",amount:{currency_code:"USD",value:amount(cents)}}],
    payment_source:{paypal:{experience_context:{brand_name:"Snowy Range Party",shipping_preference:"NO_SHIPPING",user_action:"PAY_NOW",return_url:checkout+"/return",cancel_url:checkout+"/cancel"}}}
  },row.id+"-c");
  const approval=order.links?.find(x=>["payer-action","approve"].includes(x.rel))?.href;
  if(!approval||!order.id||!/^https:\/\/www\.(sandbox\.)?paypal\.com\//.test(approval))throw new Error("Invalid approval link");
  await e.DB.prepare("UPDATE booth_payments SET order_id=?,approval_url=?,status='open',updated_at=? WHERE id=? AND status='creating' AND expires_at>?")
    .bind(order.id,approval,now(),row.id,now()).run();
  row=(await read(row.id))!;
  if(row.status==="creating"&&row.expires_at<=now()){await update(row.id,"creating","expired");row=(await read(row.id))!;}
  return json(result(row));
}
async function verify(row:Row,order:PayPalOrder){
  if(order.id!==row.order_id)throw new Error("Order identity mismatch");
  const units=order.purchase_units||[];
  const captures=units.flatMap(u=>u.payments?.captures||[]);
  if(captures.length===0)return;
  if(captures.some(c=>c.status==="PENDING"))return;
  const c=captures[0];
  if(order.status==="COMPLETED"&&units.length===1&&units[0].reference_id===row.id&&captures.length===1&&c.status==="COMPLETED"&&c.id&&c.amount.currency_code==="USD"&&c.amount.value===amount(row.cents)){
    await e.DB.prepare("UPDATE booth_payments SET status='paid',capture_id=?,updated_at=? WHERE id=? AND status='capturing'").bind(c.id,now(),row.id).run();
  }else await update(row.id,"capturing","review");
}
async function reconcile(row:Row):Promise<Row>{
  if(row.status==="creating"&&row.expires_at<=now())await update(row.id,"creating","expired");
  if(row.status==="open"&&row.expires_at<=now()){
    await e.DB.prepare("UPDATE booth_payments SET status='expired',updated_at=? WHERE id=? AND status='open' AND expires_at<=?").bind(now(),row.id,now()).run();
  }
  row=(await read(row.id))!;
  if(!row.order_id||!["open","capturing"].includes(row.status))return row;
  let order=await paypal(row.mode,"/v2/checkout/orders/"+encodeURIComponent(row.order_id));
  if(row.status==="open"&&order.status==="APPROVED"){
    // Atomically reserve capture before taking money; expiry cannot win afterward.
    await e.DB.prepare("UPDATE booth_payments SET status='capturing',updated_at=? WHERE id=? AND status='open' AND expires_at>?").bind(now(),row.id,now()).run();
  }
  row=(await read(row.id))!;
  if(row.status!=="capturing")return row;
  if(order.status==="APPROVED"){
    try {order=await paypal(row.mode,"/v2/checkout/orders/"+encodeURIComponent(row.order_id!)+"/capture","POST",{},row.id+"-p");}
    catch {return (await read(row.id))!;} // Retry the same idempotency key; do not guess whether funds moved.
  }
  await verify(row,order);
  if(order.status==="VOIDED")await update(row.id,"capturing","review");
  return (await read(row.id))!;
}
export async function POST(req:Request){
  if(!configured())return json({error:"Payment service is not configured"},503);
  if(!await authorized(req))return json({error:"Unauthorized"},401);
  if(new URL(req.url).pathname!==prefix+"orders")return json({error:"Not found"},404);
  try{return await create(req);}catch{return json({error:"Could not create payment; retry same order"},503);}
}
export async function GET(req:Request){
  if(!configured())return json({error:"Payment service is not configured"},503);
  const url=new URL(req.url), parts=url.pathname.slice(prefix.length).split("/");
  const [kind,id,action]=parts;
  if(!["orders","pay"].includes(kind)||!id||!/^[a-f0-9]{32}$/.test(id)||parts.length>3)return json({error:"Not found"},404);
  if(kind==="orders"&&!await authorized(req))return json({error:"Unauthorized"},401);
  try{
    const row=await read(id);if(!row)return page("This checkout is not available.",404);
    if(kind==="orders"&&!action)return json(result(await reconcile(row)));
    if(kind!=="pay")return json({error:"Not found"},404);
    if(action==="cancel")return page("Checkout cancelled. No new charge has been requested. Return to the booth or ask the operator.");
    if(action==="return"){
      if(url.searchParams.get("token")!==row.order_id)return page("Checkout could not be verified.",400);
      const settled=await reconcile(row);
      if(settled.status==="paid")return page("Payment received! Your booth will print the purchased copies.");
      if(settled.status==="expired")return page("This checkout expired before payment was captured. Please return to the booth.",410);
      return page("Payment is being checked. Return to the booth. Do not pay twice.");
    }
    if(action)return page("Not found.",404);
    if(row.status!=="open"||row.expires_at<=now()||!row.approval_url)return page("This checkout is no longer open. Return to the booth.",410);
    return new Response(null,{status:303,headers:{...noCache,Location:row.approval_url}});
  }catch{return kind==="orders"?json({error:"Payment status unavailable; retry"},503):page("Payment status is temporarily unavailable. Return to the booth; do not pay twice.",503);}
}
