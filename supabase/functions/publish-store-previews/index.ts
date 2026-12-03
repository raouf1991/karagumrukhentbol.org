const SITE="https://karagumrukhentbol.org";
const PROJECT="https://ukhnlbqjmulasfvgiqgn.supabase.co";
const KEY="sb_publishable_nJDc_QBLF2IIr_we4PDJPQ_64YuLovu";
const headers={"Access-Control-Allow-Origin":SITE,"Access-Control-Allow-Headers":"authorization, apikey, x-client-info, content-type","Access-Control-Allow-Methods":"POST, OPTIONS","Vary":"Origin","Cache-Control":"no-store"};
const reply=(status:number,body:Record<string,unknown>)=>Response.json(body,{status,headers});
Deno.serve(async(req:Request)=>{
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers});
 if(req.method!=="POST")return reply(405,{ok:false,error:"method_not_allowed"});
 const authorization=req.headers.get("Authorization");
 if(!authorization?.startsWith("Bearer "))return reply(401,{ok:false,error:"authentication_required"});
 try{
  const admin=await fetch(PROJECT+"/rest/v1/rpc/store_is_admin",{method:"POST",headers:{apikey:KEY,Authorization:authorization,"Content-Type":"application/json"},body:"{}",signal:AbortSignal.timeout(5000)});
  if(!admin.ok||await admin.json()!==true)return reply(403,{ok:false,error:"store_admin_required"});
  const token=Deno.env.get("GITHUB_STORE_PUBLISH_TOKEN");
  if(!token)return reply(503,{ok:false,error:"publishing_token_not_configured"});
  const response=await fetch("https://api.github.com/repos/raouf1991/karagumrukhentbol.org/actions/workflows/generate-news-pages.yml/dispatches",{method:"POST",headers:{Authorization:"Bearer "+token,Accept:"application/vnd.github+json","Content-Type":"application/json","X-GitHub-Api-Version":"2022-11-28","User-Agent":"Karagumruk-store-publisher"},body:JSON.stringify({ref:"main"}),signal:AbortSignal.timeout(10000)});
  if(!response.ok){console.error("Workflow dispatch rejected",response.status);return reply(502,{ok:false,error:"workflow_dispatch_failed"});}
  return reply(200,{ok:true,status:"queued"});
 }catch(error){console.error("Store publishing request failed",error instanceof Error?error.name:"unknown");return reply(502,{ok:false,error:"publishing_request_failed"});}
});