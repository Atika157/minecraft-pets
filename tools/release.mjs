/* Makes a signed installer, and latest.json, which tells older versions about it.
   Upload both to a GitHub release called v<version>. The private key is never part of this project. */
import {execSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const key=process.env.TAURI_SIGNING_PRIVATE_KEY_PATH||path.join(os.homedir(),'.tauri','minecraft_pets.key');
if(!fs.existsSync(key)){console.error('The signing key is missing: '+key);process.exit(1)}
execSync(`npx tauri build --config "${JSON.stringify({bundle:{createUpdaterArtifacts:true}}).replaceAll('"','\\"')}"`,{stdio:'inherit',env:{...process.env,TAURI_SIGNING_PRIVATE_KEY:fs.readFileSync(key,'utf8').trim(),TAURI_SIGNING_PRIVATE_KEY_PASSWORD:process.env.TAURI_SIGNING_PRIVATE_KEY_PASSWORD||''}});

const {version}=JSON.parse(fs.readFileSync('package.json','utf8')),dir='src-tauri/target/release/bundle/nsis/',file=`minecraft_pets_${version}_x64-setup.exe`;
const signature=fs.readFileSync(dir+file+'.sig','utf8').trim(),url=`https://github.com/Atika157/minecraft-pets/releases/download/v${version}/${file}`;
fs.writeFileSync(dir+'latest.json',JSON.stringify({version,pub_date:new Date().toISOString(),platforms:{'windows-x86_64':{signature,url}}},null,1));
console.log('Ready: '+dir+file+' and latest.json');
