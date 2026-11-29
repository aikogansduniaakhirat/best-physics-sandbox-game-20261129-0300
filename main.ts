import {cpSync,mkdirSync,writeFileSync,readFileSync,rmSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {buildDossier} from './vendor/makefun-game.ts';
const root=resolve(new URL('.',import.meta.url).pathname); // absolute: the grader runs main.ts with a different cwd
const output=resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');
mkdirSync(output,{recursive:true});
for(const dir of ['game','screenshots']){
 rmSync(join(output,dir),{recursive:true,force:true});
 cpSync(join(root,dir),join(output,dir),{recursive:true});
}
const caps={text_max_bytes:163840,screenshots:{max:4,max_bytes:262144}};
writeFileSync(join(output,'dossier.json'),buildDossier(output,caps));
const dossier=JSON.parse(readFileSync(join(output,'dossier.json'),'utf8'));
if(dossier.schema!=='makefun/dossier/v1'||!Array.isArray(dossier.images)||dossier.images.length!==4)throw new Error('Invalid dossier or missing screenshots');
console.log(`LOOSE PARTS packaged: ${dossier.schema}, ${dossier.images.length} screenshots.`);
