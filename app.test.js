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
