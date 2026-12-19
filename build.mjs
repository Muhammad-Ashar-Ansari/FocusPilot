import {mkdir,readFile,writeFile,copyFile} from 'node:fs/promises';
await mkdir('dist/server',{recursive:true});
const assets={};
for(const [file,type] of [['index.html','text/html'],['style.css','text/css'],['app.js','text/javascript'],['core.js','text/javascript']])assets['/'+file]={type:type+'; charset=utf-8',body:await readFile('src/'+file,'utf8')};
await writeFile('dist/server/assets.js','export const assets='+JSON.stringify(assets)+';\n');
await copyFile('src/worker.js','dist/server/index.js');
