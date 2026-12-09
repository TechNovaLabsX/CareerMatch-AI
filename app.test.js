'use strict';
const assert=require('node:assert/strict');
const {test}=require('node:test');
const {readFileSync}=require('node:fs');
const source=readFileSync(require('node:path').join(__dirname,'script.js'),'utf8');
function mockDocument(){
 const nodes=new Map();
 function node(tag='div'){return {tagName:tag.toUpperCase(),value:'',textContent:'',hidden:false,children:[],listeners:{},
  addEventListener(name,fn){(this.listeners[name]??=[]).push(fn)},
  emit(name,event={}){for(const fn of this.listeners[name]??[])fn(event)},
  append(...items){this.children.push(...items)},replaceChildren(){this.children=[]},
  setAttribute(){},focus(){},reset(){},requestSubmit(){this.emit('submit',{preventDefault(){}})}
 };}
 function get(id){if(!nodes.has(id))nodes.set(id,node());return nodes.get(id)}
 return {get,doc:{getElementById:get,createElement:node,createTextNode:s=>s}};
}

function setup(approve=false){const ctx=mockDocument();const api=Function('document','window',source+'\nreturn {compare,coverageRows,termMatchIndex,norm};')(ctx.doc,{confirm:()=>approve});return {...ctx,...api}}
test('alias terms deduplicate and include stems only when explicitly catalogued',()=>{
 const {compare}=setup();
 assert.deepEqual(compare('Made accessible React interfaces','Accessibility, React','React.js'),{found:['React','Accessibility'],missing:[],total:2,pct:100});
 assert.equal(compare('JavaScript only','Java','').pct,0);
});
test('an early substring inside a word does not anchor the excerpt',()=>{
 const {compare,coverageRows}=setup();
 const text='Reactive prototype '+('refinement '.repeat(35))+'React.js accessible components.';
 const row=coverageRows(compare(text,'React',''),text)[0];
 assert.match(row.excerpt,/React\.js/);assert.doesNotMatch(row.excerpt,/Reactive prototype/);
});
test('empty or combining-mark-adjacent terms do not produce false matches',()=>{
 const {termMatchIndex}=setup();
 assert.equal(termMatchIndex('resume',''),-1);
 assert.equal(termMatchIndex('கலை','கல'),-1);
});
test('sample load cannot erase typed work without consent',()=>{
 const stay=setup(false);stay.get('resume').value='My genuine draft';stay.get('example').onclick();
 assert.equal(stay.get('resume').value,'My genuine draft');
 const accept=setup(true);accept.get('resume').value='Old draft';accept.get('example').onclick();
 assert.match(accept.get('resume').value,/TypeScript/);
});

test('guided revision plan stays private, blocks stale edits, and clears',()=>{
 const {doc,get}=mockDocument();
 const api=Function('document','window',source+'\nreturn {revisionPlans};')(doc,{confirm:()=>true});
 get('example').onclick();
 get('plan-term').value='accessibility';get('plan-term').emit('change');
 get('plan-action').value='clarify';get('plan-note').value='Describe the fictional keyboard test';
 get('revision-plan').emit('submit',{preventDefault(){}});
 assert.deepEqual(api.revisionPlans.get('accessibility'),{action:'clarify',note:'Describe the fictional keyboard test'});
 assert.match(get('planner-status').textContent,/Saved next action/);
 get('resume').emit('input');
 assert.equal(get('plan-controls').disabled,true);
 get('plan-note').value='Do not save while stale';get('revision-plan').emit('submit',{preventDefault(){}});
 assert.equal(api.revisionPlans.get('accessibility').note,'Describe the fictional keyboard test');
 get('compare').emit('reset');
 assert.equal(api.revisionPlans.size,0);
});
test('guided plan reopening restores edits and allows removal',()=>{
 const {doc,get}=mockDocument();
 const api=Function('document','window',source+'\nreturn {revisionPlans};')(doc,{confirm:()=>true});
 get('example').onclick();get('plan-term').value='docker';get('plan-term').emit('change');
 get('plan-action').value='learn';get('plan-note').value='Read a tutorial';get('revision-plan').emit('submit',{preventDefault(){}});
 get('plan-term').value='react';get('plan-term').emit('change');assert.equal(get('plan-note').value,'');
 get('plan-term').value='docker';get('plan-term').emit('change');assert.equal(get('plan-note').value,'Read a tutorial');
 get('plan-remove').onclick();assert.equal(api.revisionPlans.has('docker'),false);
});

test('requirement finder preserves classification and focuses useful job traces',()=>{
 const {doc,get}=mockDocument();
 const api=Function('document','window',source+'\nreturn {filteredRequirements};')(doc,{confirm:()=>true});
 get('example').onclick();get('term-filter').value='Docker';get('term-filter').emit('input');
 assert.match(get('trace-count').textContent,/Showing 1 of 7/);
 assert.match(get('trace-list').children[0].textContent,/Docker · Not detected —.*REST APIs and Docker/);
 get('term-scope').value='found';get('term-scope').emit('change');
 assert.match(get('trace-count').textContent,/Showing 0 of 7/);
 assert.equal(api.filteredRequirements([{key:'a',name:'A',found:false}], '', 'essential', new Set(['a'])).length,1);
});
test('alternate comparison uses the same job and does not recategorize the first draft',()=>{
 const {doc,get}=mockDocument();const api=Function('document','window',source+'\nreturn {compareAlternates};')(doc,{confirm:()=>true});
 const out=api.compareAlternates('React','React and Docker','React and Docker','');
 assert.deepEqual(out.gains,['Docker']);assert.deepEqual(out.losses,[]);assert.equal(out.base.total,out.other.total);
 get('example').onclick();const first=get('resume').value;get('alternate-resume').value=first+' Used Docker in a fictional test.';
 get('alternate-compare').onclick();assert.match(get('alternate-result').textContent,/First draft: 4 \/ 7; alternate: 5 \/ 7/);assert.equal(get('resume').value,first);
 get('alternate-resume').emit('input');assert.match(get('alternate-result').textContent,/Run this comparison/);
});
test('shareable shortlist includes actions but not private reminders',()=>{
 const {doc,get}=mockDocument();
 Function('document','window',source)(doc,{confirm:()=>true});get('example').onclick();
 get('plan-term').value='docker';get('plan-action').value='learn';get('plan-note').value='PRIVATE fictional reminder';
 get('revision-plan').emit('submit',{preventDefault(){}});
 assert.match(get('shortlist-preview').textContent,/Docker: Set a learning goal/);
 assert.doesNotMatch(get('shortlist-preview').textContent,/PRIVATE/);
 get('resume').emit('input');assert.equal(get('shortlist-download').disabled,true);
});
test('workspace rejects invalid fields and restores valid synthetic drafts only with consent',async()=>{
 const {doc,get}=mockDocument();let approve=false;
 const api=Function('document','window',source+'\nreturn {validatedWorkspace,workspaceSnapshot};')(doc,{confirm:()=>approve});
 const snapshot={format:'careermatch-workspace-v1',resume:'React in a fictional project',job:'React and Docker',extra:'',alternate:'Docker in a fictional project',priorities:['docker'],reviewed:[],plans:[['docker','learn','Local reminder']]};
 assert.throws(()=>api.validatedWorkspace({...snapshot,plans:[['docker','unknown','note']]}),/Invalid action plan/);
 get('resume').value='Keep me';get('workspace-file').files=[{size:500,text:async()=>JSON.stringify(snapshot)}];
 await get('workspace-load').onclick();assert.equal(get('resume').value,'Keep me');
 approve=true;await get('workspace-load').onclick();assert.equal(get('resume').value,snapshot.resume);
 assert.deepEqual(api.workspaceSnapshot().plans,snapshot.plans);
});
test('workspace restore does not overwrite a draft edited during the read',async()=>{
 const {doc,get}=mockDocument();Function('document','window',source)(doc,{confirm:()=>true});
 let resolve;get('workspace-file').files=[{size:200,text:()=>new Promise(r=>{resolve=r})}];
 const read=get('workspace-load').onclick();get('resume').value='New fictional draft';get('resume').emit('input');
 resolve(JSON.stringify({format:'careermatch-workspace-v1',resume:'Old',job:'React',extra:'',alternate:'',priorities:[],reviewed:[],plans:[]}));
 await read;assert.equal(get('resume').value,'New fictional draft');assert.match(get('workspace-status').textContent,/Draft changed/);
});
