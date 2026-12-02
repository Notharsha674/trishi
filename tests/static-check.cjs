'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const src=fs.readFileSync(path.join(root,'index.html'),'utf8');
const localFiles=[...src.matchAll(/(?:src|href)=["']([^"'#?]+)(?:\?[^"']*)?["']/g)]
  .map(m=>m[1]).filter(x=>!/^https?:|^data:|^\/\//.test(x));
for(const file of localFiles) assert.ok(fs.existsSync(path.join(root,file)),'Missing local asset '+file);
for(const [filename] of [ ...fs.readdirSync(root).filter(x=>x.endsWith('.js')).map(x=>[x]) ]){
 new Function(fs.readFileSync(path.join(root,filename),'utf8'));
}
const sceneIds=[...src.matchAll(/<section\b[^>]*class="[^"]*\bscene\b[^"]*"[^>]*id="([^"]+)"/g)].map(x=>x[1]);
const targets=[...src.matchAll(/data-go="([^"]+)"/g)].map(x=>x[1]);
for(const id of targets)assert.ok(sceneIds.includes(id),'Broken scene navigation '+id);
const ids=[...src.matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]);
assert.equal(ids.length,new Set(ids).size,'Duplicate element ID');
for(const tag of src.match(/<img\b[^>]*>/g)||[])assert.match(tag,/\balt=/,'Unlabelled image');
assert.doesNotMatch(src, /"width="\d+"|"(?:height|alt|src|loading)=/g, 'Missing whitespace between HTML attributes');
const config=fs.readFileSync(path.join(root,'response-config.js'),'utf8');
assert.doesNotMatch(config,/(?:sb_secret_[\w-]{12,}|re_[A-Za-z0-9_-]{20,})/,'Secret-like credential in client config');
assert.ok(src.includes('id="share-consent" required'),'Submission consent input missing');
assert.ok(src.includes('id="frost-player-frame"'),'Inline player missing');
console.log('PASS static: assets, navigations, unique IDs, image labels, all JS syntax, consent and secrets');
