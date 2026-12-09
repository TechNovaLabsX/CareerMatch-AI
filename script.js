
const skills={
'HTML':['html','html5'],'CSS':['css','css3'],'JavaScript':['javascript','ecmascript'],'TypeScript':['typescript'],'React':['react','react.js','reactjs'],'Node.js':['node.js','nodejs','node js'],'Python':['python'],'SQL':['sql','structured query language'],'PostgreSQL':['postgresql','postgres'],'MySQL':['mysql'],'MongoDB':['mongodb','mongo db'],'Java':['java'],'C++':['c++'],'C#':['c#','c sharp'],'Go':['golang','go programming'],'Rust':['rust'],'Git':['git'],'GitHub Actions':['github actions'],'Docker':['docker'],'Kubernetes':['kubernetes','k8s'],'AWS':['aws','amazon web services'],'Azure':['azure'],'Figma':['figma'],'Excel':['excel'],'Power BI':['power bi','powerbi'],'Tableau':['tableau'],'Machine learning':['machine learning','ml models'],'Data visualization':['data visualization','data visualisation'],'REST API':['rest api','restful api','rest apis'],'Accessibility':['accessibility','accessible','a11y','wcag'],'Unit testing':['unit testing','unit tests'],'Agile':['agile','scrum'],'Communication':['communication','communicate effectively'],'Project management':['project management']
};
function norm(s){return s.normalize('NFKC').toLowerCase().replace(/[‐‑–—]/g,'-').replace(/\s+/g,' ').trim()}
function termMatchIndex(text,term){const escaped=norm(term).replace(/[.*+?^$\{\}()|[\]\\]/g,'\\$&');if(!escaped)return -1;const hit=new RegExp('(^|[^\\p{L}\\p{M}\\p{N}+#])'+escaped+'(?=$|[^\\p{L}\\p{M}\\p{N}+#])','u').exec(text);return hit?hit.index+hit[1].length:-1}
function includesTerm(text,term){return termMatchIndex(text,term)>=0}
function compare(resume,job,extras){const r=norm(resume),j=norm(job),catalog=Object.entries(skills);const required=new Map(catalog.filter(([,aliases])=>aliases.some(a=>includesTerm(j,a))).map(([name,aliases])=>[norm(name),[name,aliases]]));
for(const input of extras.split(/[,\n]/).map(s=>s.trim()).filter(Boolean).slice(0,30)){const key=norm(input);if(!key)continue;const match=catalog.find(([name,aliases])=>norm(name)===key||aliases.some(a=>norm(a)===key));const [name,aliases]=match||[input,[input]];if(!required.has(norm(name)))required.set(norm(name),[name,aliases])}
const found=[],missing=[];for(const [name,aliases] of required.values())(aliases.some(a=>includesTerm(r,a))?found:missing).push(name);const total=found.length+missing.length;return {found,missing,total,pct:total?Math.round(100*found.length/total):null}}

const $=id=>document.getElementById(id);
function renderList(id,items,placeholder){const list=$(id);list.replaceChildren();for(const item of items.length?items:[placeholder]){const li=document.createElement('li');li.textContent=item;list.append(li)}}
$('compare').addEventListener('submit',event=>{event.preventDefault();const resume=$('resume').value.trim(),job=$('job').value.trim();if(!resume||!job){$('status').textContent='Enter both a résumé and a job description.';return}
const result=compare(resume,job,$('extra').value);$('output').hidden=false;$('score').textContent=result.total?result.found.length+' of '+result.total+' terms found ('+result.pct+'%)':'No recognized skills found. Add the role’s key requirements manually.';
const meter=$('meter');meter.hidden=result.pct===null;meter.value=result.pct??0;
renderList('found',result.found,'No exact or known-alias match');renderList('gaps',result.missing,'No missing terms in this comparison');$('status').textContent='Comparison ready.';});
$('example').onclick=()=>{if(['resume','job','extra'].some(id=>$(id).value.trim())&&!window.confirm('Replace your current inputs with fictional sample data?'))return;$('resume').value='Built accessible React and TypeScript interfaces. Wrote unit tests and collaborated using Git.';$('job').value='Frontend developer: React, TypeScript, accessibility, unit testing, REST APIs and Docker.';$('extra').value='Design systems';$('compare').requestSubmit()};
$('compare').addEventListener('reset',()=>{$('output').hidden=true;$('status').textContent='Inputs cleared.';});

function weightReport(entries,important){let possible=0,earned=0;for(const x of entries){const w=important.has(x.key)?2:1;possible+=w;if(x.found)earned+=w;}return {earned,possible}}
function coverageRows(result,resume){
 const snippets=resume.split(/\n+|(?<=[.!?])\s+/u).map(s=>s.normalize('NFKC').trim().replace(/\s+/g,' ')).filter(Boolean);
 const aliases=new Map(Object.entries(skills).map(([k,v])=>[norm(k),v]));
 return [...result.found.map(name=>[name,true]),...result.missing.map(name=>[name,false])].map(([name,found])=>{
  const key=norm(name),terms=aliases.get(key)||[name];let excerpt='';
  if(found){for(const s of snippets){const folded=s.toLowerCase().replace(/[‐‑–—]/g,'-'),indexes=terms.map(t=>termMatchIndex(folded,t)).filter(i=>i>=0);
   if(indexes.length){const anchor=Math.min(...indexes),offset=Math.max(0,anchor-65);excerpt=(offset?'…':'')+s.slice(offset,offset+180)+(s.length>offset+180?'…':'');break}
  }}
  return {key,name,found,excerpt};
 });
}
function changes(before,now){const old=new Map(before.map(x=>[x.key,x]));const newer=new Map(now.map(x=>[x.key,x]));const added=now.filter(x=>!old.has(x.key)).length,removed=before.filter(x=>!newer.has(x.key)).length;return {added,removed,gained:now.filter(x=>x.found&&old.has(x.key)&&!old.get(x.key).found).length,lost:now.filter(x=>!x.found&&old.get(x.key)?.found).length}}

let active=[],baseline=null,important=new Set(),reviewed=new Set(),stale=true;
function checkRow(container,entry,set,handler){const li=document.createElement(container.tagName==='UL'?'li':'div');const label=document.createElement('label');label.className='inline';const box=document.createElement('input');box.type='checkbox';box.checked=set.has(entry.key);box.onchange=()=>{if(box.checked)set.add(entry.key);else set.delete(entry.key);handler()};label.append(box,document.createTextNode(entry.name));li.append(label);container.append(li)}
function showWeights(){const {earned,possible}=weightReport(active,important);$('weighted').textContent=possible?'Weighted coverage: '+earned+' / '+possible+' points ('+Math.round(100*earned/possible)+'%).':'No terms to weight.'}
function showBaseline(){let msg='No baseline pinned.';if(baseline){const diff=changes(baseline,active);msg=diff.gained+' shared terms gained, '+diff.lost+' lost; '+diff.added+' requirements added, '+diff.removed+' removed.'}$('baseline').textContent=msg;$('unpin').disabled=!baseline}
function buildAdvanced(){for(const id of ['priority-list','excerpts','gap-actions'])$(id).replaceChildren();for(const row of active){checkRow($('priority-list'),row,important,()=>{showWeights();renderRequirementTrace()});if(row.found){const n=document.createElement('li');n.textContent=row.name+': '+(row.excerpt||'Mention spans segments; confirm in the résumé.');$('excerpts').append(n)}else checkRow($('gap-actions'),row,reviewed,()=>{})}
for(const [id,msg] of [['excerpts','No matched excerpts.'],['gap-actions','No gaps to review.']])if(!$(id).children.length){const n=document.createElement('li');n.textContent=msg;$(id).append(n)}
$('pin').disabled=stale||!active.length;$('export-coverage').disabled=stale||!active.length;showWeights();showBaseline();renderRequirementTrace()}
$('compare').addEventListener('submit',()=>{const r=$('resume').value.trim(),j=$('job').value.trim();if(!r||!j)return;stale=false;$('advanced-state').textContent='';active=coverageRows(compare(r,j,$('extra').value),r);buildAdvanced()});
$('compare').addEventListener('reset',()=>{active=[];baseline=null;stale=true;$('advanced-state').textContent='';important.clear();reviewed.clear();buildAdvanced()});
for(const id of ['resume','job','extra'])$(id).addEventListener('input',()=>{if(!$('output').hidden){stale=true;$('advanced-state').textContent='Inputs changed. Compare again before pinning or downloading these results.';$('pin').disabled=true;$('export-coverage').disabled=true;}});
$('pin').onclick=()=>{if(stale||!active.length)return;baseline=active.map(({key,found})=>({key,found}));showBaseline();$('status').textContent='Baseline pinned in this tab.'}
$('unpin').onclick=()=>{baseline=null;showBaseline();$('pin').focus()};
$('export-coverage').onclick=()=>{if(stale||!active.length)return;const lines=['CareerMatch keyword review','Not a hiring assessment. Résumé and job text are omitted. Custom requirement labels may be included.',$('score').textContent,$('weighted').textContent,$('baseline').textContent,'',...active.map(row=>[row.name,row.found?'Found':'Not detected',important.has(row.key)?'Essential':'Standard',!row.found&&reviewed.has(row.key)?'Reviewed':''].filter(Boolean).join(' | '))];const url=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='careermatch-review.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)};

const planLabels={clarify:'Clarify evidence I already have',leave:'Leave this off my résumé',learn:'Set a learning goal'};
const revisionPlans=new Map();
function selectedPlanRow(){return active.find(row=>row.key===$('plan-term').value)}
function loadPlanFields(){
 const row=selectedPlanRow(),saved=row?revisionPlans.get(row.key):null;
 $('plan-action').value=saved?.action||'clarify';
 $('plan-note').value=saved?.note||'';
 $('plan-remove').disabled=!saved||stale;
}
function updatePlanList(){
 const list=$('plan-items');
 list.replaceChildren();
 for(const row of active){
  const plan=revisionPlans.get(row.key);
  if(!plan)continue;
  const item=document.createElement('li');
  item.textContent=row.name+': '+planLabels[plan.action]+(plan.note?' — '+plan.note:'');
  list.append(item);
 }
 if(!list.children.length){const shown=document.createElement('li');shown.textContent='No saved actions for these terms yet.';list.append(shown);}renderShortlist();
}
function refreshPlanner(){
 const select=$('plan-term'),previous=select.value;
 select.replaceChildren();
 for(const row of active){
  const option=document.createElement('option');option.value=row.key;option.textContent=row.name;select.append(option);
 }
 select.value=active.some(row=>row.key===previous)?previous:active[0]?.key||'';
 $('plan-controls').disabled=stale||!active.length;
 loadPlanFields();updatePlanList();
 $('planner-status').textContent=stale?'Compare again to edit your plan.':active.length?'Choose a term to make a plan.':'No terms to plan yet.';
}
$('plan-term').addEventListener('change',loadPlanFields);
$('revision-plan').addEventListener('submit',event=>{
 event.preventDefault();
 const row=selectedPlanRow(),action=$('plan-action').value,note=$('plan-note').value.trim().slice(0,240);
 if(stale||!row||!Object.hasOwn(planLabels,action))return;
 revisionPlans.set(row.key,{action,note});loadPlanFields();updatePlanList();
 $('planner-status').textContent='Saved next action for '+row.name+'.';
});
$('plan-remove').onclick=()=>{
 const row=selectedPlanRow();if(stale||!row||!revisionPlans.delete(row.key))return;
 loadPlanFields();updatePlanList();$('planner-status').textContent='Removed saved action for '+row.name+'.';$('plan-action').focus();
};
$('compare').addEventListener('submit',refreshPlanner);
$('compare').addEventListener('reset',()=>{revisionPlans.clear();refreshPlanner()});
for(const id of ['resume','job','extra'])$(id).addEventListener('input',()=>{
 if(!$('output').hidden&&stale){$('plan-controls').disabled=true;$('planner-status').textContent='Inputs changed. Compare again to edit your plan.';}
});

function filteredRequirements(entries,query,scope,priority){
 const q=norm(query);
 return entries.filter(row=>(!q||norm(row.name).includes(q))&&
 (scope==='found'?row.found:scope==='missing'?!row.found:scope==='essential'?priority.has(row.key):true));
}
let traceForResults=null, jobTraceCache=new Map();
function renderRequirementTrace(){
 const list=$('trace-list');list.replaceChildren();
 if(stale){traceForResults=null;jobTraceCache.clear();$('trace-count').textContent='Compare again to trace current requirements.';return}
 const items=filteredRequirements(active,$('term-filter').value,$('term-scope').value,important);
 if(traceForResults!==active){traceForResults=active;jobTraceCache=new Map(coverageRows({found:active.map(r=>r.name),missing:[]},$('job').value).map(r=>[r.key,r.excerpt]));}
 const traces=jobTraceCache;
 for(const row of items){
  const li=document.createElement('li');li.textContent=row.name+' · '+(row.found?'Found':'Not detected')+' — '+(traces.get(row.key)||'No direct job excerpt; check whether this was added as an extra requirement.');list.append(li);
 }
 $('trace-count').textContent='Showing '+items.length+' of '+active.length+' terms.';
}
function compareAlternates(resume,alternate,job,extras){
 const base=compare(resume,job,extras),other=compare(alternate,job,extras);
 const a=new Set(base.found.map(norm)),b=new Set(other.found.map(norm));
 return {base,other,gains:other.found.filter(name=>!a.has(norm(name))),losses:base.found.filter(name=>!b.has(norm(name)))};
}
function showAlternate(result){
 const out=$('alternate-result'),list=$('alternate-changes');list.replaceChildren();
 if(!result){out.textContent='Run this comparison after entering an alternate draft.';return;}
 if(!result.base.total){out.textContent='No recognized terms to compare yet.';return;}
 out.textContent='First draft: '+result.base.found.length+' / '+result.base.total+'; alternate: '+result.other.found.length+' / '+result.other.total+'.';
 for(const [label,names] of [['Found only in alternate',result.gains],['Found only in first draft',result.losses]]){
  const li=document.createElement('li');li.textContent=label+': '+(names.join(', ')||'None');list.append(li);
 }
}
function buildShortlist(entries,plans){
 const lines=['CareerMatch action shortlist','Manually chosen actions, not a hiring recommendation.'];
 for(const row of entries){const item=plans.get(row.key);if(item&&Object.hasOwn(planLabels,item.action))lines.push(row.name.replace(/[\r\n]+/g,' ')+': '+planLabels[item.action]);}
 return lines.length>2?lines.join('\n'):'';
}
function renderShortlist(){
 const out=stale?'':buildShortlist(active,revisionPlans);
 $('shortlist-preview').textContent=out||'No current actions to share.';
 $('shortlist-download').disabled=!out;
}
function saveLocalText(text,filename,mime='text/plain;charset=utf-8'){
 const url=URL.createObjectURL(new Blob([text],{type:mime}));const a=document.createElement('a');
 a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function validatedWorkspace(data){
 if(!data||data.format!=='careermatch-workspace-v1'||!['resume','job','extra','alternate'].every(k=>typeof data[k]==='string'&&data[k].length<=(k==='extra'?2000:25000)))throw Error('Invalid CareerMatch workspace.');
 for(const key of ['priorities','reviewed'])if(!Array.isArray(data[key])||data[key].length>160||data[key].some(x=>typeof x!=='string'||!x||x.length>2000))throw Error('Invalid review labels.');
 if(!Array.isArray(data.plans)||data.plans.length>160||data.plans.some(x=>!Array.isArray(x)||x.length!==3||typeof x[0]!=='string'||!x[0]||x[0].length>2000||typeof x[1]!=='string'||!Object.hasOwn(planLabels,x[1])||typeof x[2]!=='string'||x[2].length>240))throw Error('Invalid action plan.');
 return {resume:data.resume,job:data.job,extra:data.extra,alternate:data.alternate,priorities:[...data.priorities],reviewed:[...data.reviewed],plans:data.plans.map(p=>[...p])};
}
let workspaceRevision=0,workspaceRead=0;
function workspaceSnapshot(){
 return {format:'careermatch-workspace-v1',resume:$('resume').value,job:$('job').value,extra:$('extra').value,alternate:$('alternate-resume').value,priorities:[...important],reviewed:[...reviewed],plans:[...revisionPlans].map(([key,v])=>[key,v.action,v.note])};
}
function hasWorkspaceDraft(){
 return ['resume','job','extra','alternate-resume'].some(k=>$(k).value.trim())||revisionPlans.size>0||important.size>0||reviewed.size>0||baseline!==null;
}
$('term-filter').addEventListener('input',renderRequirementTrace);
$('term-scope').addEventListener('change',renderRequirementTrace);
$('alternate-compare').onclick=()=>{
 if(stale||!$('alternate-resume').value.trim()){showAlternate(null);$('alternate-result').textContent=stale?'Compare the current primary drafts first.':'Paste an alternate draft first.';return;}
 showAlternate(compareAlternates($('resume').value,$('alternate-resume').value,$('job').value,$('extra').value));
};
$('shortlist-download').onclick=()=>{
 const text=stale?'':buildShortlist(active,revisionPlans);
 if(text)saveLocalText(text,'careermatch-action-shortlist.txt');
};
for(const id of ['resume','job','extra','alternate-resume'])$(id).addEventListener('input',()=>{
 workspaceRevision++;showAlternate(null);if(id!=='alternate-resume'){renderRequirementTrace();renderShortlist();}
});
for(const id of ['priority-list','gap-actions','revision-plan'])$(id).addEventListener(id==='revision-plan'?'submit':'change',()=>{workspaceRevision++});
$('plan-remove').addEventListener('click',()=>{workspaceRevision++});
$('compare').addEventListener('submit',()=>showAlternate(null));
$('compare').addEventListener('reset',()=>{
 workspaceRevision++;$('alternate-resume').value='';$('term-filter').value='';$('term-scope').value='all';showAlternate(null);renderShortlist();
});
$('workspace-file').addEventListener('change',()=>{workspaceRead++});
$('workspace-save').onclick=()=>{
 if(!hasWorkspaceDraft()){$('workspace-status').textContent='There is no draft to save.';return;}
 try{const snapshot=workspaceSnapshot();validatedWorkspace(snapshot);saveLocalText(JSON.stringify(snapshot,null,2),'careermatch-private-workspace.json','application/json');$('workspace-status').textContent='Unencrypted workspace downloaded. Keep it private.';}
 catch{$('workspace-status').textContent='The workspace exceeds supported limits. Shorten your drafts or review list.';}
};
$('workspace-load').onclick=async()=>{
 const file=$('workspace-file').files?.[0],revision=workspaceRevision,attempt=++workspaceRead;
 try{
  if(!file||file.size>4000000)throw Error('Choose a workspace file of at most 4 MB.');
  const data=validatedWorkspace(JSON.parse(await file.text()));
  if(attempt!==workspaceRead)return;
  if(revision!==workspaceRevision)throw Error('Draft changed while reading. Choose restore again.');
  if(hasWorkspaceDraft()&&!window.confirm('Replace the current drafts and action plans with this local workspace?')){$('workspace-status').textContent='Existing workspace kept.';return;}
  workspaceRevision++;baseline=null;active=[];stale=true;important.clear();reviewed.clear();revisionPlans.clear();
  for(const key of data.priorities)important.add(key);
  for(const key of data.reviewed)reviewed.add(key);
  for(const [key,action,note] of data.plans)revisionPlans.set(key,{action,note});
  for(const [id,value] of [['resume',data.resume],['job',data.job],['extra',data.extra],['alternate-resume',data.alternate]])$(id).value=value;
  $('output').hidden=true;showAlternate(null);
  if(data.resume.trim()&&data.job.trim())$('compare').requestSubmit();
  $('workspace-status').textContent='Private workspace restored in this tab.';
 }catch(e){if(attempt===workspaceRead)$('workspace-status').textContent=e instanceof SyntaxError?'This is not valid workspace JSON.':e.message;}
};
