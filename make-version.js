// Builds version.json (read by the "new version available" banner) from the CHANGELOG in index.html,
// and stamps a build id into index.html (APP_BUILD_ID). Any change to index.html gives a new id, so every release shows the banner.
// Run before pushing:  node make-version.js   (a git pre-commit hook does this automatically when available)
const fs=require('fs'),vm=require('vm'),crypto=require('crypto');
const file=__dirname+'/index.html';
let html=fs.readFileSync(file,'utf8');
const re=/var APP_BUILD_ID='[^']*';/;
if(!re.test(html))throw new Error('APP_BUILD_ID not found');
const base=html.replace(re,"var APP_BUILD_ID='';");
const d=new Date(),pad=n=>String(n).padStart(2,'0');
const id=d.getFullYear()+pad(d.getMonth()+1)+pad(d.getDate())+'-'+crypto.createHash('sha1').update(base).digest('hex').slice(0,8);
const stamped=base.replace("var APP_BUILD_ID='';","var APP_BUILD_ID='"+id+"';");
if(stamped!==html)fs.writeFileSync(file,stamped);
const m=stamped.match(/const CHANGELOG=(\[[\s\S]*?\n\]);\n\/\/ One source of truth/);
if(!m)throw new Error('CHANGELOG not found');
const CH=vm.runInNewContext(m[1]);
const LANGS=['nl','en','es','fr','de','ro','it','pt'];
const batchNotes=b=>{const o={};LANGS.forEach(l=>{o[l]=b.items.map(it=>'• '+(it[l]||it.en||it.nl)).join('\n');});return o;};
const log=CH.map((b,i)=>({v:i+1,notes:batchNotes(b)})).slice(-12);
fs.writeFileSync(__dirname+'/version.json',JSON.stringify({v:CH.length,id,notes:log[log.length-1].notes,log},null,1));
console.log('version.json v='+CH.length+' id='+id);
