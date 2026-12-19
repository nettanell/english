const fs=require('fs'),path=require('path');const dir=process.argv[2];
const src=['decks.js','cards.js','cards2.js','cards3.js','sound.js','cloze.js'].map(f=>fs.readFileSync(path.join(dir,f),'utf8')).join('\n;\n');
const o=new Function(src+';return {GROUPS,ORDER,SOUND_ORDER,DECKS,ROUTE,CARDS,CARDS2,CARDS3,WHY,SOUNDS,VERBS,PAIRS,CLOZE}')();
const HEB=/[\u0590-\u05FF]/;let bad=0;const say=(...a)=>{bad++;console.log(...a)};
const D={};o.DECKS.forEach(d=>{if(D[d.id])say('dup deck',d.id);D[d.id]=d;
  if(!o.GROUPS.find(g=>g.id===d.g))say('no group',d.id);
  for(const k of ['t','cue','ask','why'])if(!d[k])say('deck missing',d.id,k);
  if(!Array.isArray(d.how)||!d.how.length)say('no how',d.id);
  (d.no||[]).forEach(p=>{if(p.length!==2)say('bad no',d.id)});});
[...o.ORDER,...o.SOUND_ORDER].forEach(id=>{if(!D[id])say('order unknown',id)});
o.DECKS.forEach(d=>{const k=d.kind||'s';if(k==='s'&&!o.ORDER.includes(d.id))say('deck not in ORDER',d.id);if((k==='p'||k==='v')&&!o.SOUND_ORDER.includes(d.id))say('sound deck not in order',d.id)});
const all=[...o.CARDS,...o.CARDS2,...o.CARDS3];const ids=new Set(),he=new Map(),per={};
for(const c of all){const [id,h,en,k,n,...alt]=c;const dk=id.replace(/\d+$/,'');
  if(ids.has(id))say('dup id',id);ids.add(id);
  if(he.has(h))say('dup he',id,he.get(h),h);he.set(h,id);
  if(!D[dk])say('no deck for',id);else if((D[dk].kind||'s')!=='s')say('card in non-s deck',id);
  if(!en||HEB.test(en))say('bad en',id);
  if(k&&en.indexOf(k)<0)say('key not in en',id,k);
  if(n&&!HEB.test(n))say('note without hebrew?',id,n);
  alt.forEach(a=>{if(!a||HEB.test(a))say('bad alt',id,a);if(a===en)say('alt same as en',id)});
  per[dk]=(per[dk]||0)+1;}
Object.keys(o.WHY).forEach(id=>{if(!ids.has(id))say('WHY for unknown',id);const c=all.find(x=>x[0]===id);if(c&&c[4])say('WHY but has note',id)});
const noWhy=all.filter(c=>!c[4]&&!o.WHY[c[0]]).map(c=>c[0]);
o.DECKS.filter(d=>(d.kind||'s')==='s').forEach(d=>{if(!per[d.id])say('deck without cards',d.id)});
const sid=new Set(),sw=new Map(),sper={};
for(const s of o.SOUNDS){const [id,w,r,h]=s;const dk=id.replace(/\d+$/,'');if(sid.has(id)||ids.has(id))say('dup sound id',id);sid.add(id);
  if(!D[dk]||D[dk].kind!=='p')say('sound deck?',id);if(!w||!r||!h)say('sound missing',id);if(sw.has(w))say('dup sound word',id,sw.get(w),w);sw.set(w,id);sper[dk]=(sper[dk]||0)+1;}
const vb=new Set();for(const v of o.VERBS){if(v.length<4)say('verb len',v);if(vb.has(v[0]))say('dup verb',v[0]);vb.add(v[0]);}
for(const p of o.PAIRS){if(p.length!==5)say('pair len',p)}
const zs=new Set(),zper={};
for(const z of o.CLOZE){const [d,s,h,c,w1,w2,y]=z;if(!D[d])say('cloze deck',d,s);if(!s.includes('___'))say('cloze no gap',s);if(zs.has(d+s))say('dup cloze',s);zs.add(d+s);
  if(!c||!w1||!w2)say('cloze opts',s);if(new Set([c,w1,w2]).size<3)say('cloze dup opts',s);if(!HEB.test(h))say('cloze he',s);zper[d]=(zper[d]||0)+1;}
o.ROUTE.steps.forEach(s=>s.decks.forEach(id=>{if(!D[id])say('route deck',id)}));
console.log('speak cards',all.length,JSON.stringify(per));
console.log('sounds',o.SOUNDS.length,JSON.stringify(sper),'verbs',o.VERBS.length,'pairs',o.PAIRS.length,'cloze',o.CLOZE.length,JSON.stringify(zper));
console.log('decks',o.DECKS.length,'cards without any why:',noWhy.length,noWhy.join(' '));
console.log('PROBLEMS',bad);
