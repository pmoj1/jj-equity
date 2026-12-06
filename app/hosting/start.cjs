// One public web service; the portfolio and AI API stay on loopback.
const {spawn}=require('node:child_process');const {randomBytes}=require('node:crypto');const {join}=require('node:path');
const base=process.env.JJ_RUNTIME_ROOT||'/opt/jj';
const env={...process.env,NODE_ENV:'production',API_HOST:'127.0.0.1',API_PORT:'4000',API_URL:'http://127.0.0.1:4000',API_KEY:process.env.API_KEY||randomBytes(32).toString('hex'),WEB_ORIGIN:process.env.RENDER_EXTERNAL_URL||process.env.WEB_ORIGIN||'http://localhost:10000',DATA_DIR:process.env.DATA_DIR||'/var/data',HOSTNAME:'0.0.0.0',PORT:process.env.PORT||'10000',NEXT_TELEMETRY_DISABLED:'1',JJ_REQUIRE_LOGIN:'1'};
delete env.JJ_AI_CONFIG_FILE;
const intelligenceToken=randomBytes(32).toString('hex');
Object.assign(env,{INTELLIGENCE_API_URL:'http://127.0.0.1:62104',INTELLIGENCE_TOKEN:intelligenceToken,LOCAL_API_PORT:'62104',LOCAL_API_RESOURCE_DIR:join(base,'worldmonitor'),LOCAL_API_DATA_DIR:join(env.DATA_DIR,'worldmonitor'),LOCAL_API_TOKEN:intelligenceToken,WM_SESSION_SECRET:randomBytes(32).toString('hex'),JJ_PARENT_ORIGIN:env.WEB_ORIGIN});
const children=[];let stopping=false;
function shutdown(code=0){if(stopping)return;stopping=true;children.forEach(p=>p.kill('SIGTERM'));setTimeout(()=>process.exit(code),500).unref();}
function start(script,cwd){const child=spawn(process.execPath,[script],{cwd,env,stdio:'inherit'});children.push(child);child.on('error',()=>shutdown(1));child.on('exit',code=>{if(!stopping)shutdown(code||1)});}
process.on('SIGINT',()=>shutdown());process.on('SIGTERM',()=>shutdown());
async function main(){start(join(base,'intelligence-service.cjs'),base);start(join(base,'api/index.mjs'),base);let ready=false;for(let n=0;n<60;n++){try{const response=await fetch(env.API_URL+'/api/status');if(response.ok){ready=true;break;}}catch{}await new Promise(resolve=>setTimeout(resolve,500));}if(!ready)throw Error('Private API did not start');start(join(base,'web/web/server.js'),join(base,'web/web'));}
main().catch(()=>shutdown(1));
