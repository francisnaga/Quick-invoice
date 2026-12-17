/* Quick Invoice cloud: email + password accounts and workspace storage on Supabase.
   Plain fetch, no SDK, no build step. Merge and offline logic live in index.html.
   The publishable key below is meant to be public. Row-level security in the database
   (see supabase/migrations) is what keeps each business's data private. */
(function(){
const API='https://jnwncspbfqpirlceuega.supabase.co',KEY='sb_publishable_bFzO2o1088WmTJvA4LXzGA_yBnKeLr4',SK='qi-auth';
let ses=null,refreshing=null;
try{ses=JSON.parse(localStorage.getItem(SK))}catch(e){}
if(!ses||!ses.refresh_token||!ses.user||!ses.user.id)ses=null;
const keep=s=>{ses=s;try{s?localStorage.setItem(SK,JSON.stringify(s)):localStorage.removeItem(SK)}catch(e){}};
const now=()=>Math.floor(Date.now()/1000);

function fail(msg,status,key,net){const e=new Error(msg||'request failed');e.status=status||0;e.key=key||'';e.net=!!net;return e}
async function raw(path,opt){
  /* A stalled mobile connection must not leave the app spinning: give up after 20 seconds and treat it as offline. */
  const ac=new AbortController(),timer=setTimeout(()=>ac.abort(),20000);
  let r,j=null;
  try{r=await fetch(API+path,{...opt,signal:ac.signal});j=await r.json().catch(()=>null)}
  catch(e){clearTimeout(timer);throw fail('offline',0,'offline',true)}
  clearTimeout(timer);
  if(!r.ok)throw fail((j&&(j.msg||j.message||j.error_description||j.error))||'request failed',r.status,j&&(j.error_code||j.code)||'');
  return j;
}
const hdr=tok=>({apikey:KEY,'Content-Type':'application/json',Authorization:'Bearer '+(tok||KEY)});
const post=(path,body,tok)=>raw(path,{method:'POST',headers:hdr(tok),body:JSON.stringify(body||{})});

function adopt(j){
  if(!j||!j.access_token||!j.refresh_token)return null;
  const u=j.user||(ses&&ses.user);if(!u||!u.id)return null;
  keep({access_token:j.access_token,refresh_token:j.refresh_token,expires_at:j.expires_at||(now()+(j.expires_in||3600)),user:{id:u.id,email:u.email||''}});
  return ses;
}

/* A valid access token, refreshed when it is about to expire. Signs out only if the server rejects the refresh token. */
async function token(force){
  if(!ses)throw fail('signed out',401,'signed_out');
  if(!force&&ses.expires_at-60>now())return ses.access_token;
  if(!refreshing){
    refreshing=(async()=>{
      try{
        const j=await post('/auth/v1/token?grant_type=refresh_token',{refresh_token:ses.refresh_token});
        adopt(j);
      }catch(e){
        if(!e.net&&(e.status===400||e.status===401||e.status===403))keep(null);
        throw e;
      }
    })().finally(()=>{refreshing=null});
  }
  await refreshing;
  if(!ses)throw fail('signed out',401,'signed_out');
  return ses.access_token;
}
async function authed(path,opt,retry){
  const tok=await token();
  try{return await raw(path,{...opt,headers:{...hdr(tok),...(opt&&opt.headers)}})}
  catch(e){if(e.status===401&&!retry){await token(true);return authed(path,opt,true)}throw e}
}

const QIC={
  user:()=>ses?ses.user:null,
  async signUp(email,password){
    const j=await post('/auth/v1/signup',{email,password});
    return{session:adopt(j)};
  },
  async signIn(email,password){
    const j=await post('/auth/v1/token?grant_type=password',{email,password});
    if(!adopt(j))throw fail('no session',500);
  },
  recover(email){return post('/auth/v1/recover?redirect_to='+encodeURIComponent(location.origin+'/'),{email})},
  async setPassword(password){await authed('/auth/v1/user',{method:'PUT',body:JSON.stringify({password})})},
  async signOut(){
    const tok=ses&&ses.access_token;keep(null);
    if(tok){try{await fetch(API+'/auth/v1/logout',{method:'POST',headers:hdr(tok)})}catch(e){}}
  },
  /* Confirmation and password-reset emails send people back here with the session in the URL hash. */
  async fromHash(){
    const h=location.hash;if(!/access_token=|error=/.test(h))return null;
    const p=new URLSearchParams(h.replace(/^#/,''));
    try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}
    if(p.get('error')||p.get('error_code'))return{error:p.get('error_code')||p.get('error')};
    const at=p.get('access_token'),rt=p.get('refresh_token');if(!at||!rt)return null;
    try{
      const u=await raw('/auth/v1/user',{headers:hdr(at)});
      adopt({access_token:at,refresh_token:rt,expires_at:Number(p.get('expires_at'))||now()+(Number(p.get('expires_in'))||3600),user:u});
      return{type:p.get('type')||'signup'};
    }catch(e){return{error:e.net?'offline':'invalid'}}
  },
  /* Workspace row: one JSON copy of the business's records per account, protected by row-level security.
     The logo is its own column and is only sent when it changes. Reads ask for as little as possible. */
  async head(){
    const r=await authed('/rest/v1/workspaces?select=version,logo_h&limit=1',{method:'GET'});
    return r&&r[0]?{version:r[0].version,logoH:r[0].logo_h||''}:null;
  },
  async get(){
    const r=await authed('/rest/v1/workspaces?select=data,version,logo_h&limit=1',{method:'GET'});
    return r&&r[0]?{data:r[0].data,version:r[0].version,logoH:r[0].logo_h||''}:null;
  },
  async logo(){
    const r=await authed('/rest/v1/workspaces?select=logo&limit=1',{method:'GET'});
    return r&&r[0]&&r[0].logo||'';
  },
  async create(data,logo,logoH){
    try{
      await authed('/rest/v1/workspaces',{method:'POST',headers:{Prefer:'return=minimal'},body:JSON.stringify({user_id:ses.user.id,data,logo:logo||null,logo_h:logoH||''})});
      return true;
    }catch(e){if(e.status===409)return false;throw e}
  },
  /* Succeeds only if nobody else saved since we read `version`. Returns the new version, or 0 on a conflict.
     `logo` is undefined when the logo has not changed, so it is not sent. */
  async update(data,version,logo,logoH){
    const body={data};
    if(logo!==undefined){body.logo=logo||null;body.logo_h=logoH||''}
    const r=await authed('/rest/v1/workspaces?select=version&user_id=eq.'+ses.user.id+'&version=eq.'+version,{method:'PATCH',headers:{Prefer:'return=representation'},body:JSON.stringify(body)});
    return Array.isArray(r)&&r[0]?r[0].version:0;
  }
};
window.QIC=QIC;
})();
