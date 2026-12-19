export const uid=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2);
export const localDate=(d=new Date())=>new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10);
export const dayAfter=(n,now=new Date())=>{let d=new Date(now);d.setDate(d.getDate()+n);return localDate(d)};
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
export function task(input,now=new Date()){
 const title=String(input.title||'').trim().slice(0,160); if(!title)throw Error('Task needs a name');
 const steps=(Array.isArray(input.steps)?input.steps:[]).map(s=>typeof s==='string'?s:s?.text).filter(s=>typeof s==='string'&&s.trim()).slice(0,8).map(s=>({text:s.trim().slice(0,180),done:false}));
 const due=typeof input.due==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(input.due)&&!isNaN(Date.parse(input.due))?input.due:'';
 return {id:uid(),title,due,minutes:clamp(Number(input.minutes)||25,5,240),priority:['high','normal','low'].includes(input.priority)?input.priority:'normal',steps:steps.length?steps:breakdown(title).map(text=>({text,done:false})),done:false,created:now.toISOString(),completedAt:null};
}
export function breakdown(title){
 const t=title.toLowerCase();
 if(/assignment|report|essay|thesis|write|likh/.test(t))return ['Open the instructions or document','List the required sections','Draft one section','Review and submit or save'];
 if(/exam|study|revision|test|parh|padh/.test(t))return ['Open your study material','Choose one topic to review','Practice two questions','Note what needs another review'];
 if(/presentation|slides|pitch/.test(t))return ['Open a blank presentation','Write three main points','Create the first slide','Finish and rehearse'];
 if(/bill|pay|payment/.test(t))return ['Find the bill and check its due date','Open your payment method','Complete and verify the payment'];
 if(/clean|room|laundry|saf/.test(t))return ['Gather what you need','Clear one small area','Finish the remaining area'];
 if(/email|call|message|contact/.test(t))return ['Find the contact or conversation','Draft your first sentence','Review and send or call'];
 return ['Gather what you need for '+title,'Choose one small part and start','Review what is left and finish'];
}
export function parseDump(raw,now=new Date()){
 return raw.split(/\n+|;|,(?=\s*[a-zA-Z])|\s+(?:and also|and I also need to|and I need to|aur|or phir)\s+/i).map(s=>s.trim()).filter(Boolean).slice(0,20).map(s=>{
 let due=/\btoday\b|\baaj\b/i.test(s)?localDate(now):/tomorrow|\bkal\b/i.test(s)?dayAfter(1,now):/next week|aglay haft/i.test(s)?dayAfter(7,now):(s.match(/\b\d{4}-\d{2}-\d{2}\b/)||[])[0]||'';
 let duration=s.match(/(\d+)\s*(minutes?|mins?|hours?|hrs?)/i);
 let title=s.replace(/^[-•\d.)\s]+/,'').replace(/^(i (?:have to|need to|must|have)|mujhe|mjhe)\s+/i,'').replace(/\b(?:due\s+)?(?:tomorrow|today|next week|aaj|kal)\b/gi,'').replace(/\b\d{4}-\d{2}-\d{2}\b/g,'').replace(/\s+/g,' ').trim().replace(/[.!]+$/,'');
 if(!title)title=s;
 title=title[0].toUpperCase()+title.slice(1);
 return task({title,due,minutes:duration?Number(duration[1])*(/h/i.test(duration[2])?60:1):/exam|assignment|presentation|report/i.test(s)?45:25,priority:/urgent|asap|important|zaroori/i.test(s)?'high':'normal'},now);
 });
}
export function rank(tasks,energy='medium',today=localDate()){
 return tasks.filter(t=>!t.done).slice().sort((a,b)=>score(b)-score(a));
 function score(t){let days=t.due?Math.round((Date.parse(t.due)-Date.parse(today))/86400000):99;return (days<0?100:days===0?85:days===1?65:days<=7?35:0)+(t.priority==='high'?20:t.priority==='low'?-10:0)+(energy==='low'?Math.max(0,20-t.minutes/3):0)}
}
export const nextStep=t=>t?.steps.find(s=>!s.done)?.text||'Review and finish the task';
export function schedule(tasks,{energy='medium',budget=120,block=25,start=Date.now(),delay=0,today=localDate()}={}){
 let remaining=Math.max(0,budget-delay), cursor=start+delay*60000, planned=[],later=[];
 const focus=energy==='low'?Math.min(10,block):block;
 for(const t of rank(tasks,energy,today)){
  let minutes=Math.max(5,Math.ceil(t.minutes*(t.steps.filter(s=>!s.done).length/Math.max(1,t.steps.length))));
  let count=0;
  while(minutes>0&&remaining>=5){
   let use=Math.min(focus,minutes,remaining);
   planned.push({id:t.id,title:t.title,step:nextStep(t),start:cursor,end:cursor+use*60000,minutes:use,part:++count,type:'work'});
   cursor+=use*60000;remaining-=use;minutes-=use;
   if(remaining>=10&&(minutes>0||rank(tasks,energy,today).at(-1)?.id!==t.id)){planned.push({title:'Take a breather',start:cursor,end:cursor+5*60000,minutes:5,type:'break'});cursor+=5*60000;remaining-=5}
  }
  if(minutes>0)later.push({id:t.id,title:t.title,minutes});
 }
 return {planned,later,remaining};
}
export function rescue(t,reason){
 const step=t?nextStep(t):'Write down one thing you want to do';
 const action=reason==='overwhelmed'?'Choose just this one small step: '+step:reason==='distracted'?'Put distractions aside, then return to: '+step:reason==='energy'?'Spend two minutes getting ready for: '+step:'For two minutes, begin with: '+step;
 return {action,minutes:2,taskId:t?.id||null};
}
export function initialState(){return {version:1,name:'',tasks:[],energy:'medium',budget:120,block:25,delay:0,start:Date.now(),logs:[],sessions:[],active:null,quiet:false,day:localDate()}}
export function runTool(state,name,args={}){
 const s=structuredClone(state);
 switch(name){
 case 'create_tasks':s.tasks.push(...args.tasks);break;
 case 'complete_step':{const t=s.tasks.find(t=>t.id===args.id);if(!t)throw Error('Task not found');const step=t.steps.find(a=>!a.done);if(step)step.done=true;if(t.steps.every(x=>x.done)){t.done=true;t.completedAt=new Date().toISOString()}break}
 case 'complete_task':{const t=s.tasks.find(t=>t.id===args.id);if(!t)throw Error('Task not found');t.done=!t.done;t.steps.forEach(x=>x.done=t.done);t.completedAt=t.done?new Date().toISOString():null;break}
 case 'delete_task':s.tasks=s.tasks.filter(t=>t.id!==args.id);if(s.active?.taskId===args.id)s.active=null;break;
 case 'update_task':{const t=s.tasks.find(x=>x.id===args.id);if(!t)throw Error('Task not found');Object.assign(t,args.patch);break}
 case 'set_energy':s.energy=args.energy;break;
 case 'replan_day':s.delay=clamp(s.delay+(Number(args.delay)||0),0,s.budget);break;
 case 'set_preferences':Object.assign(s,args);break;
 case 'start_focus':s.active={taskId:args.taskId||null,action:args.action,seconds:args.minutes*60,original:args.minutes*60,ends:Date.now()+args.minutes*60000,running:true};break;
 case 'pause_focus':if(s.active?.running){s.active.seconds=Math.max(0,Math.ceil((s.active.ends-Date.now())/1000));s.active.running=false}break;
 case 'resume_focus':if(s.active&&!s.active.running){s.active.ends=Date.now()+s.active.seconds*1000;s.active.running=true}break;
 case 'finish_focus':if(s.active){let left=s.active.running?Math.max(0,Math.ceil((s.active.ends-Date.now())/1000)):s.active.seconds;s.sessions.push({date:localDate(),seconds:Math.max(0,s.active.original-left),taskId:s.active.taskId});s.active=null}break;
 default:throw Error('Unknown tool '+name)
 }
 const description={create_tasks:'Saved '+(args.tasks?.length||0)+' task(s) and generated a plan',complete_step:'Marked the next step complete; refreshed plan',complete_task:'Updated task status and recalculated priorities',delete_task:'Removed task and refreshed plan',update_task:'Saved task changes and updated schedule',set_energy:'Adjusted recommendations to energy level',replan_day:'Recalculated schedule with '+s.delay+' min total delay',set_preferences:'Saved preferences',start_focus:'Started focus session',pause_focus:'Paused focus session',resume_focus:'Resumed focus session',finish_focus:'Recorded focus session'}[name];
 s.logs.unshift({name,description,time:new Date().toISOString()});s.logs=s.logs.slice(0,80);return s;
}

export function visualSummary(tasks,sessions,plan,today=localDate()){
 const completed=tasks.filter(t=>t.done).length;
 const ongoing=tasks.filter(t=>!t.done&&t.steps.some(s=>s.done)).length;
 const notStarted=tasks.length-completed-ongoing;
 const totalSteps=tasks.reduce((a,t)=>a+t.steps.length,0);
 const doneSteps=tasks.reduce((a,t)=>a+t.steps.filter(s=>s.done).length,0);
 const focusMins=plan.planned.filter(x=>x.type==='work').reduce((a,x)=>a+x.minutes,0);
 const breakMins=plan.planned.filter(x=>x.type==='break').reduce((a,x)=>a+x.minutes,0);
 const open=tasks.filter(t=>!t.done);
 const deadlineGroups=[{label:'Due today or earlier',value:open.filter(t=>t.due&&t.due<=today).length},{label:'Upcoming',value:open.filter(t=>t.due&&t.due>today).length},{label:'No deadline',value:open.filter(t=>!t.due).length}];
 return {completed,ongoing,notStarted,totalSteps,doneSteps,focusMins,breakMins,freeMins:plan.remaining,overflowMins:plan.later.reduce((a,x)=>a+x.minutes,0),deadlineGroups,sessionCount:sessions.length};
}
