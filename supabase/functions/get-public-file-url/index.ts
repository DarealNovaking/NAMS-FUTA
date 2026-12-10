import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
const supabaseUrl=Deno.env.get("SUPABASE_URL")!,serviceKey=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const admin=createClient(supabaseUrl,serviceKey,{auth:{autoRefreshToken:false,persistSession:false}});
const cors={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS"};
const json=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{...cors,"Content-Type":"application/json"}});
Deno.serve(async(req:Request)=>{
 if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
 if(req.method!=="POST")return json({error:"Method not allowed"},405);
 try{
  const {document_id,bucket,path,expires_in=900}=await req.json();
  if(!document_id||!bucket||!path)return json({error:"document_id, bucket and path are required"},400);
  if(bucket!=="archive-documents")return json({error:"Invalid document bucket"},400);
  const ttl=Math.min(Math.max(Number(expires_in)||900,60),3600);
  const {data:doc,error:docError}=await admin.from("documents").select("id,file_path,status,visibility").eq("id",document_id).single();
  if(docError||!doc)return json({error:"Document not found"},404);
  if(doc.status!=="published"||doc.visibility!=="public"||doc.file_path!==path)return json({error:"Document is not publicly available"},403);
  const {data,error}=await admin.storage.from("archive-documents").createSignedUrl(path,ttl);
  if(error||!data?.signedUrl)throw error??new Error("Unable to create signed URL");
  const log=await admin.from("download_logs").insert({document_id:doc.id,user_id:null});
  if(log.error)console.warn("Download log failed:",log.error.message);
  return json({url:data.signedUrl,expires_in:ttl});
 }catch(e){console.error(e);return json({error:e instanceof Error?e.message:"Internal server error"},500);}
});