// Builds version.json (read by the "new version available" banner) from the CHANGELOG in index.html.
// Run after adding a new CHANGELOG batch:  node make-version.js
const fs=require('fs'),vm=require('vm');
const html=fs.readFileSync(__dirname+'/index.html','utf8');
const m=html.match(/const CHANGELOG=(\[[\s\S]*?\n\]);\n\/\/ One source of truth/);
if(!m)throw new Error('CHANGELOG not found');
const CH=vm.runInNewContext(m[1]);
const LANGS=['nl','en','es','fr','de','ro','it','pt'];
const batchNotes=b=>{const o={};LANGS.forEach(l=>{o[l]=b.items.map(it=>'• '+(it[l]||it.en||it.nl)).join('\n');});return o;};
const log=CH.map((b,i)=>({v:i+1,notes:batchNotes(b)})).slice(-12);
fs.writeFileSync(__dirname+'/version.json',JSON.stringify({v:CH.length,notes:log[log.length-1].notes,log},null,1));
console.log('version.json v='+CH.length);
