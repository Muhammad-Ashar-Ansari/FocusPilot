import {createServer} from 'node:http';
import {execFileSync} from 'node:child_process';
execFileSync(process.execPath,['build.mjs']);
const {default:worker}=await import('./dist/server/index.js');
const port=Number(process.env.PORT)||3000;
createServer(async(req,res)=>{try{let chunks=[];for await(const c of req)chunks.push(c);let body=Buffer.concat(chunks);let r=await worker.fetch(new Request('http://localhost:'+port+req.url,{method:req.method,headers:req.headers,...(['GET','HEAD'].includes(req.method)?{}:{body})}),{...process.env,FOCUSPILOT_LOCAL_DEV:"1"});res.writeHead(r.status,Object.fromEntries(r.headers));res.end(Buffer.from(await r.arrayBuffer()))}catch(e){res.writeHead(500);res.end('Internal error')}}).listen(port,()=>console.log('FocusPilot at http://localhost:'+port));
