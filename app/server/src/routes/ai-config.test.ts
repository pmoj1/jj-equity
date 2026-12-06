import { afterEach, describe, expect, it, vi } from "vitest";
import { mkdtempSync, readFileSync, rmSync, statSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
const directories: string[] = [];
afterEach(()=>{vi.unstubAllEnvs();vi.unstubAllGlobals();vi.resetModules();directories.splice(0).forEach(path=>rmSync(path,{recursive:true,force:true}));});
async function route(file?:string){vi.resetModules();vi.stubEnv("JJ_AI_CONFIG_FILE",file||"");vi.stubEnv("OPENAI_API_KEY","");const {aiRouter,aiReadiness}=await import("./ai.js");const handler=(aiRouter as any).stack.find((l:any)=>l.route?.path==="/config"&&l.route.methods.post).route.stack[0].handle;return {handler,aiReadiness};}
async function request(handler:any,body:any,address="127.0.0.1"){const res:any={setHeader:vi.fn(),status:vi.fn().mockReturnThis(),json:vi.fn().mockReturnThis()};await handler({body,socket:{remoteAddress:address}},res);return res;}
describe("private desktop OpenAI setup",()=>{
 it("disables credential entry on a hosted server",async()=>{const {handler}=await route();const res=await request(handler,{});expect(res.status).toHaveBeenCalledWith(403);});
 it("verifies model visibility and saves a private credential file without returning the key",async()=>{const dir=mkdtempSync(join(tmpdir(),"jj-ai-config-"));directories.push(dir);const file=join(dir,"connection.json");const {handler,aiReadiness}=await route(file);const key="sk-test-credential-for-mocked-check-only";vi.stubGlobal("fetch",vi.fn().mockResolvedValue({ok:true}));const res=await request(handler,{key,model:"test-model"});expect(res.json).toHaveBeenCalledWith({configured:true,model:"test-model"});expect(JSON.stringify(res.json.mock.calls)).not.toContain(key);expect(statSync(file).mode&0o777).toBe(0o600);expect(JSON.parse(readFileSync(file,"utf8")).key).toBe(key);expect(aiReadiness().configured).toBe(true);});
 it("rejects remote callers and invalid provider credentials",async()=>{const dir=mkdtempSync(join(tmpdir(),"jj-ai-config-"));directories.push(dir);const {handler}=await route(join(dir,"connection.json"));const fetchMock=vi.fn().mockResolvedValue({ok:false,status:401});vi.stubGlobal("fetch",fetchMock);const body={key:"sk-test-credential-for-mocked-check-only",model:"test-model"};expect((await request(handler,body,"192.0.2.1")).status).toHaveBeenCalledWith(403);expect(fetchMock).not.toHaveBeenCalled();expect((await request(handler,body)).status).toHaveBeenCalledWith(400);});
});
