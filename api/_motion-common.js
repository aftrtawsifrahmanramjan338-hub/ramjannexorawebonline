const url=()=>String(process.env.SUPABASE_URL||process.env.VITE_SUPABASE_URL||'').replace(/\/$/,'');
const key=()=>process.env.SUPABASE_SERVICE_ROLE_KEY;
export const dbConfig=()=>{if(!url()||!key())throw Object.assign(new Error('Server database configuration missing'),{status:503});return {url:url(),key:key()};};
export async function auth(req){const {url}=dbConfig();const token=req.headers.authorization||'';if(!/^Bearer \S+$/.test(token))throw Object.assign(new Error('Login required'),{status:401});const r=await fetch(url+'/auth/v1/user',{headers:{apikey:process.env.SUPABASE_ANON_KEY||process.env.VITE_SUPABASE_ANON_KEY||key(),Authorization:token}});if(!r.ok)throw Object.assign(new Error('Invalid session'),{status:401});return (await r.json()).id;}
export async function db(path,options={}){const {url,key}=dbConfig();const r=await fetch(url+'/rest/v1/'+path,{...options,headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json',...options.headers}});const data=await r.text();if(!r.ok)throw Object.assign(new Error('Database request failed'),{status:502});return data?JSON.parse(data):null;}
export function reply(res,status,data){res.setHeader('Cache-Control','no-store');return res.status(status).json(data);}
export function fail(res,e){return reply(res,e.status||500,{error:e.status?e.message:'Server error'});}
export function method(req,expected){if(req.method!==expected)throw Object.assign(new Error('Method not allowed'),{status:405});}
