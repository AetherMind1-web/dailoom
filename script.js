const KEY="dailoom_v1", $=id=>document.getElementById(id), now=new Date(), dateKey=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-"), todayKey=dateKey(now);
let state;try{state=JSON.parse(localStorage.getItem(KEY))||{tasks:[],goals:[],habits:[],events:[],markedDays:[]}}catch{state={tasks:[],goals:[],habits:[],events:[],markedDays:[]}}
state.tasks=Array.isArray(state.tasks)?state.tasks:[];state.goals=Array.isArray(state.goals)?state.goals:[];state.habits=Array.isArray(state.habits)?state.habits:[];state.events=Array.isArray(state.events)?state.events:[];state.markedDays=Array.isArray(state.markedDays)?state.markedDays:[];state.dayNotes=state.dayNotes&&typeof state.dayNotes==="object"?state.dayNotes:{};state.monthlyReflections=state.monthlyReflections&&typeof state.monthlyReflections==="object"?state.monthlyReflections:{};state.activityLog=Array.isArray(state.activityLog)?state.activityLog:[];state.schedule=Array.isArray(state.schedule)?state.schedule:[];state.scheduleLog=state.scheduleLog&&typeof state.scheduleLog==="object"?state.scheduleLog:{};state.stopwatch=state.stopwatch&&typeof state.stopwatch==="object"?state.stopwatch:{elapsed:0,startedAt:null,laps:[],sessions:[]};state.stopwatch.elapsed=Number(state.stopwatch.elapsed)||0;state.stopwatch.laps=Array.isArray(state.stopwatch.laps)?state.stopwatch.laps:[];state.stopwatch.sessions=Array.isArray(state.stopwatch.sessions)?state.stopwatch.sessions:[];let toastTimer;const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const save=()=>{localStorage.setItem(KEY,JSON.stringify(state));render()};
const WELCOME_KEY="dailoom_welcome_seen_v1";
function closeWelcome(){
 const overlay=$("welcomeOverlay");if(!overlay)return;
 overlay.hidden=true;document.body.classList.remove("welcome-open");
 try{localStorage.setItem(WELCOME_KEY,"yes")}catch{}
}
function initWelcome(){
 const overlay=$("welcomeOverlay");if(!overlay)return;
 let seen=false;try{seen=localStorage.getItem(WELCOME_KEY)==="yes"}catch{}
 if(!seen){overlay.hidden=false;document.body.classList.add("welcome-open")}
 $("welcomeStart").addEventListener("click",()=>{closeWelcome();$("my-day").scrollIntoView({behavior:"smooth",block:"start"})});
 $("welcomeSkip").addEventListener("click",closeWelcome);
}

function toast(s){$("toast").textContent=s;$("toast").classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>$("toast").classList.remove("show"),2100)}
function dateLabel(d){return new Intl.DateTimeFormat(undefined,{month:"short",day:"numeric",weekday:"short"}).format(d)}

function renderCalendar(totalDays){
 const year=now.getFullYear(),months=[];
 for(let m=0;m<12;m++){
  const first=new Date(year,m,1),count=new Date(year,m+1,0).getDate(),offset=first.getDay();
  let cells="";
  for(let blank=0;blank<offset;blank++)cells+='<span class="day-blank"></span>';
  for(let d=1;d<=count;d++){
   const date=new Date(year,m,d),key=dateKey(date),past=key<todayKey,isToday=key===todayKey,marked=state.markedDays.includes(key);
   const cls=["day-cell",past?"day-past":"",isToday?"day-today":"",marked?"day-marked":""].filter(Boolean).join(" ");
   cells+='<button type="button" class="'+cls+'" data-calendar-day="'+key+'" aria-label="'+date.toDateString()+(marked?", marked":", not marked")+'" title="'+date.toDateString()+' · '+(marked?"Remembered":"Tap to remember this day")+'">'+d+'</button>';
  }
  months.push('<section class="month"><h4>'+new Intl.DateTimeFormat(undefined,{month:"short"}).format(first)+'</h4><div class="month-grid">'+["S","M","T","W","T","F","S"].map(x=>'<span class="weekday">'+x+'</span>').join("")+cells+'</div></section>');
 }
 $("yearCalendar").innerHTML=months.join("");
 $("markedCount").textContent=state.markedDays.length+" marked";
}
function renderMemories(){
 const entries=Object.entries(state.dayNotes).filter(([,v])=>v&&v.note).sort((a,b)=>b[0].localeCompare(a[0]));
 $("memoryCount").textContent=entries.length+" "+(entries.length===1?"memory":"memories");
 $("savedMemories").innerHTML=entries.length?entries.map(([date,entry])=>'<button type="button" class="memory-item" data-open-memory="'+date+'"><span class="memory-date">'+date+'</span><span class="memory-category">'+esc(entry.category||"Memory")+'</span><span class="memory-preview">'+esc(entry.note)+'</span><span class="memory-open">Open →</span></button>').join(""):'<p class="empty">Your saved moments will appear here.</p>';
}
function renderActivityGraph(){
 const dates=Array.from({length:7},(_,i)=>{const d=new Date(now.getFullYear(),now.getMonth(),now.getDate()-6+i);return dateKey(d)});
 const values=dates.map(date=>({date,created:state.activityLog.filter(a=>a.date===date&&a.type==="task-added").length,done:state.activityLog.filter(a=>a.date===date&&a.type==="task-done").length,habits:state.activityLog.filter(a=>a.date===date&&a.type==="habit-check").length,schedule:state.activityLog.filter(a=>a.date===date&&a.type==="schedule-done").length}));
 const max=Math.max(1,...values.flatMap(v=>[v.created,v.done,v.habits,v.schedule]));
 $("activityGraph").innerHTML=values.map(v=>'<div class="activity-day"><div class="activity-bars"><span class="activity-bar created" style="height:'+Math.max(3,v.created/max*76)+'px" title="'+v.created+' tasks added"></span><span class="activity-bar completed" style="height:'+Math.max(3,v.done/max*76)+'px" title="'+v.done+' tasks completed"></span><span class="activity-bar habit" style="height:'+Math.max(3,v.habits/max*76)+'px" title="'+v.habits+' habit check-ins"></span><span class="activity-bar scheduled" style="height:'+Math.max(3,v.schedule/max*76)+'px" title="'+v.schedule+' scheduled activities completed"></span></div><small>'+new Intl.DateTimeFormat(undefined,{weekday:"short"}).format(new Date(v.date+"T12:00:00"))+'</small><b>'+ (v.done+v.habits)+'</b></div>').join("");
 const added=values.reduce((n,v)=>n+v.created,0),completed=values.reduce((n,v)=>n+v.done,0),habits=values.reduce((n,v)=>n+v.habits,0),scheduled=values.reduce((n,v)=>n+v.schedule,0); $("activitySummary").textContent=added+" tasks added · "+completed+" tasks completed · "+habits+" habit check-ins · "+scheduled+" scheduled activities completed across the last 7 days.";
}
function loadDayReflection(){const k=$("reflectionDate").value||todayKey,entry=state.dayNotes[k]||{};$("dayCategory").value=entry.category||"Memory";$("dayNote").value=entry.note||"";$("deleteDayNote").disabled=!entry.note;$("dayNoteStatus").textContent=entry.note||entry.category?"Saved reflection for "+k:"No reflection saved for this date yet."}
function loadMonthlyReflection(){const k=$("reflectionMonth").value,entry=state.monthlyReflections[k]||{};$("monthWins").value=entry.wins||"";$("monthLearned").value=entry.learned||"";$("monthImprove").value=entry.improve||"";const hasEntry=!!(entry.wins||entry.learned||entry.improve);$("deleteMonthNote").disabled=!hasEntry;$("monthNoteStatus").textContent=hasEntry?"Saved reflection for "+k:"No monthly reflection saved yet."}

function scheduleDateForDay(day){const d=new Date(now.getFullYear(),now.getMonth(),now.getDate());d.setDate(d.getDate()+((Number(day)-d.getDay()+7)%7));return dateKey(d)}
function renderScheduleTimeline(items,day,date){
 const hours=Array.from({length:24},(_,h)=>'<div class="timeline-hour" style="top:'+(h/24*100)+'%"><span>'+String(h).padStart(2,"0")+':00</span><i></i></div>').join("");
 const blocks=items.map(x=>{
  const start=scheduleMinutes(x.start),rawEnd=scheduleMinutes(x.end),end=rawEnd<=start?rawEnd+1440:rawEnd,duration=Math.max(20,end-start),top=start/1440*100,height=Math.max(duration/1440*100,1.35),status=state.scheduleLog[date+"_"+x.id]||"";
  return '<div class="timeline-block '+(status==="done"?"is-done":status==="skipped"?"is-skipped":"")+'" style="top:'+top+'%;height:'+height+'%" title="'+esc(x.activity)+' · '+esc(x.start)+'–'+esc(x.end)+'"><b>'+esc(x.activity)+'</b><span>'+esc(x.start)+'–'+esc(x.end)+' · '+esc(x.category)+'</span></div>';
 }).join("");
 $("scheduleTimeline").innerHTML='<div class="timeline-hours">'+hours+'</div><div class="timeline-blocks">'+(blocks||'<p class="timeline-empty">Add activities to see your day take shape.</p>')+'</div>';
}
function renderSchedule(){
 const day=Number($("scheduleDay").value),names=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
 const items=state.schedule.filter(x=>Number(x.day)===day).slice().sort((a,b)=>a.start.localeCompare(b.start));
 $("scheduleDayTitle").textContent=names[day]+"'s timetable";
 $("scheduleCount").textContent=items.length+" "+(items.length===1?"activity":"activities");
 const date=scheduleDateForDay(day);
 $("scheduleList").innerHTML=items.length?items.map(x=>{
  const status=state.scheduleLog[date+"_"+x.id]||"";
  return '<article class="schedule-item '+(status==="done"?"schedule-done":status==="skipped"?"schedule-skipped":"")+'"><div class="schedule-time"><b>'+esc(x.start)+'</b><span>'+esc(x.end)+'</span></div><div class="schedule-card"><div class="schedule-detail"><strong>'+esc(x.activity)+'</strong><span class="schedule-category">'+esc(x.category)+'</span><span class="schedule-status">'+(status==="done"?"Completed":status==="skipped"?"Skipped":"Planned")+'</span></div><div class="schedule-actions"><button type="button" class="check '+(status==="done"?"checked":"")+'" data-schedule-status="done" data-schedule-id="'+x.id+'">'+(status==="done"?"✓ Done":"Mark done")+'</button><button type="button" class="check '+(status==="skipped"?"checked":"")+'" data-schedule-status="skipped" data-schedule-id="'+x.id+'">Skip</button><button type="button" class="delete" data-edit-schedule="'+x.id+'" aria-label="Edit activity">✎</button><button type="button" class="delete" data-delete-schedule="'+x.id+'" aria-label="Delete activity">×</button></div></div></article>';
 }).join(""):'<p class="empty">No activities planned for '+names[day]+'. Add one above or copy Monday’s routine.</p>';
 renderScheduleTimeline(items,day,date);
}

function renderDayDashboard(){
 $("dayGreeting").textContent="Good morning.";
 $("dayOverviewDate").textContent=dateLabel(now);
 const total=state.tasks.length,done=state.tasks.filter(x=>x.done).length,pct=total?Math.round(done/total*100):0;
 $("dayTaskProgress").textContent=pct+"%";$("dayTaskBar").style.width=pct+"%";$("dayTaskMeta").textContent=done+" of "+total+" tasks completed";
 const day=now.getDay(),minutes=now.getHours()*60+now.getMinutes(),date=scheduleDateForDay(day);
 const upcoming=state.schedule.filter(x=>Number(x.day)===day).map(x=>({...x,startMin:scheduleMinutes(x.start),endMin:scheduleMinutes(x.end)})).filter(x=>(state.scheduleLog[date+"_"+x.id]||"")===""&&x.endMin>minutes).sort((a,b)=>a.startMin-b.startMin)[0];
 if(upcoming){
  $("dayNextActivity").textContent=upcoming.startMin<=minutes?upcoming.activity:upcoming.activity;
  $("dayNextTime").textContent=(upcoming.startMin<=minutes?"Now · ":"At ")+upcoming.start+"–"+upcoming.end;
 }else{
  $("dayNextActivity").textContent="Nothing scheduled";$("dayNextTime").textContent=state.schedule.some(x=>Number(x.day)===day)?"Today's routine is complete":"Add activities to your timetable";
 }
 const habitsTotal=state.habits.length,habitsDone=state.habits.filter(x=>x.checked===todayKey).length;
 const todaySchedule=state.schedule.filter(x=>Number(x.day)===day);
 const scheduleDone=todaySchedule.filter(x=>state.scheduleLog[date+"_"+x.id]==="done").length;
 const planned=total+habitsTotal+todaySchedule.length,completed=done+habitsDone+scheduleDone,overall=planned?Math.round(completed/planned*100):0;
 $("dayOverallProgress").textContent=overall+"%";$("dayOverallBar").style.width=overall+"%";$("dayOverallMeta").textContent=completed+" of "+planned+" complete · Tasks "+done+"/"+total+" · Habits "+habitsDone+"/"+habitsTotal+" · Schedule "+scheduleDone+"/"+todaySchedule.length;
 $("dayHabitProgress").textContent=habitsDone+" / "+habitsTotal;
 $("dayHabitMeta").textContent=habitsTotal?(habitsTotal===habitsDone?"All habits checked in":"Keep building your rhythm"):"Create your first daily habit";
 $("dayGoalProgress").textContent=state.goals.length;
 const completedGoals=state.goals.filter(x=>Number(x.progress)>=100).length;
 $("dayGoalMeta").textContent=state.goals.length?completedGoals+" completed · "+(state.goals.length-completedGoals)+" in progress":"Add a goal to guide your day";
}
function render(){
 const done=state.tasks.filter(x=>x.done).length,checked=state.habits.filter(x=>x.checked===todayKey).length;
 $("completedStat").textContent=done;$("goalsStat").textContent=state.goals.length;$("habitsStat").textContent=checked;
 const yearStart=new Date(now.getFullYear(),0,1),day=Math.floor((new Date(now.getFullYear(),now.getMonth(),now.getDate())-yearStart)/86400000)+1,days=new Date(now.getFullYear(),1,29).getMonth()===1?366:365,pct=Math.round(day/days*100);
 $("daysStat").textContent=day+" / "+days;$("yearPercent").textContent=pct+"%";$("yearBar").style.width=pct+"%";renderCalendar(days);
 $("taskCount").textContent=state.tasks.filter(x=>!x.done).length+" remaining · "+state.tasks.length+" total";
 $("taskList").innerHTML=state.tasks.length?state.tasks.map(x=>'<li class="task '+(x.done?"done":"")+'"><input type="checkbox" data-task="'+x.id+'" '+(x.done?"checked":"")+' aria-label="Complete task"><span class="task-text">'+esc(x.text)+'</span><button class="delete" data-del-task="'+x.id+'" aria-label="Delete task">×</button></li>').join(""):'<li class="empty">Your day is a blank page. Add your first task.</li>';
 $("goalList").innerHTML=state.goals.length?state.goals.map(x=>'<div class="goal"><div class="goal-title">'+esc(x.text)+'</div><div class="bar"><span style="width:'+x.progress+'%"></span></div><div class="goal-meta"><span>In progress</span><span>'+x.progress+'%</span></div><div class="goal-actions"><button data-progress="'+x.id+'">＋ 10%</button><button data-del-goal="'+x.id+'">Remove</button></div></div>').join(""):'<p class="empty">Your next chapter starts with a goal.</p>';
 $("habitList").innerHTML=state.habits.length?state.habits.map(x=>'<div class="habit"><strong>'+esc(x.text)+'</strong><span><button class="check '+(x.checked===todayKey?"checked":"")+'" data-habit="'+x.id+'">'+(x.checked===todayKey?"✓ Done":"Check in")+'</button><button class="delete" data-del-habit="'+x.id+'">×</button></span></div>').join(""):'<p class="empty">Consistency begins with one small action.</p>';
 $("countdownList").innerHTML=state.events.length?state.events.slice().sort((a,b)=>a.date.localeCompare(b.date)).map(x=>{const n=Math.ceil((new Date(x.date+"T00:00:00")-new Date(todayKey+"T00:00:00"))/86400000);return '<div class="countdown"><div><strong>'+esc(x.name)+'</strong><small>'+dateLabel(new Date(x.date+"T00:00:00"))+'</small></div><span class="count-days">'+(n>0?n+" days":n===0?"Today":Math.abs(n)+" days ago")+'</span><button class="delete" data-del-event="'+x.id+'">×</button></div>'}).join(""):'<p class="empty">Add a date worth looking forward to.</p>';
 $("insightTasks").textContent=done+" tasks completed";$("insightGoals").textContent=state.goals.length+" "+(state.goals.length===1?"goal":"goals")+" in progress";$("insightHabits").textContent=state.habits.length+" habits created";renderMemories();renderActivityGraph();renderSchedule();renderDayDashboard();
}
$("today").textContent=dateLabel(now);$("taskDate").textContent=dateLabel(now);$("eventDate").min=todayKey;$("reflectionDate").value=todayKey;$("reflectionMonth").value=todayKey.slice(0,7);loadDayReflection();loadMonthlyReflection();
$("taskForm").addEventListener("submit",e=>{e.preventDefault();let v=$("taskInput").value.trim();if(!v)return;state.tasks.unshift({id:uid(),text:v,done:false,createdAt:todayKey});state.activityLog.push({type:"task-added",date:todayKey});$("taskInput").value="";save();toast("Task added to your day.")});
$("goalForm").addEventListener("submit",e=>{e.preventDefault();let v=$("goalInput").value.trim();if(!v)return;state.goals.push({id:uid(),text:v,progress:0});$("goalInput").value="";save();toast("A new goal begins.")});
$("habitForm").addEventListener("submit",e=>{e.preventDefault();let v=$("habitInput").value.trim();if(!v)return;state.habits.push({id:uid(),text:v,checked:null});$("habitInput").value="";save();toast("Habit added. Start small.")});
$("countdownForm").addEventListener("submit",e=>{e.preventDefault();let name=$("eventName").value.trim(),date=$("eventDate").value;if(!name||!date)return;state.events.push({id:uid(),name,date});$("eventName").value="";$("eventDate").value="";save();toast("Countdown created.")});
document.addEventListener("change",e=>{if(e.target.matches("[data-task]")){let t=state.tasks.find(x=>x.id===e.target.dataset.task);if(t){t.done=e.target.checked;if(t.done){t.doneAt=todayKey;state.activityLog.push({type:"task-done",date:todayKey});}else delete t.doneAt;}save();if(t&&t.done)toast("Nice work. One step forward.")}});
document.addEventListener("click",e=>{let el=e.target.closest("button");if(!el)return;let d=el.dataset;
 if(d.scheduleStatus&&d.scheduleId){
  const date=scheduleDateForDay(Number($("scheduleDay").value)),key=date+"_"+d.scheduleId,current=state.scheduleLog[key];
  if(current===d.scheduleStatus)delete state.scheduleLog[key];else state.scheduleLog[key]=d.scheduleStatus;
  if(d.scheduleStatus==="done"&&current!=="done")state.activityLog.push({type:"schedule-done",date});
  save();toast(d.scheduleStatus==="done"?"Activity completed.":"Activity skipped.");
 }
 else if(d.deleteSchedule){
  if(!confirm("Delete this activity from the weekly routine?"))return;
  state.schedule=state.schedule.filter(x=>x.id!==d.deleteSchedule);
  Object.keys(state.scheduleLog).forEach(k=>{if(k.endsWith("_"+d.deleteSchedule))delete state.scheduleLog[k]});
  save();toast("Activity removed.");
 }
 else if(d.editSchedule){
  const item=state.schedule.find(x=>x.id===d.editSchedule);if(!item)return;
  const activity=prompt("Edit activity name:",item.activity);if(activity===null)return;
  const start=prompt("Start time (HH:MM):",item.start);if(start===null)return;
  const end=prompt("End time (HH:MM):",item.end);if(end===null)return;
  if(!activity.trim()||!/^([01]\\d|2[0-3]):[0-5]\\d$/.test(start)||!/^([01]\\d|2[0-3]):[0-5]\\d$/.test(end)||start>=end){toast("Enter a name and valid start/end times.");return;}
  item.activity=activity.trim();item.start=start;item.end=end;save();toast("Activity updated.");
 }
 else if(el.id==="copyScheduleDay"){
  const target=Number($("scheduleDay").value),names=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
  if(target===1){toast("Choose another day to copy Monday’s routine.");return;}
  const monday=state.schedule.filter(x=>Number(x.day)===1);
  if(!monday.length){toast("Monday has no activities to copy yet.");return;}
  if(!confirm("Copy Monday’s "+monday.length+" activities to "+names[target]+"? Existing activities will be kept."))return;
  monday.forEach(x=>state.schedule.push({...x,id:uid(),day:target}));
  save();toast("Monday’s routine copied.");
 }
 if(d.delTask){state.tasks=state.tasks.filter(x=>x.id!==d.delTask);save()}
 else if(d.delGoal){state.goals=state.goals.filter(x=>x.id!==d.delGoal);save()}
 else if(d.delHabit){state.habits=state.habits.filter(x=>x.id!==d.delHabit);save()}
 else if(d.delEvent){state.events=state.events.filter(x=>x.id!==d.delEvent);save()}
 else if(d.progress){let g=state.goals.find(x=>x.id===d.progress);if(g)g.progress=Math.min(100,g.progress+10);save();if(g&&g.progress===100)toast("Goal milestone reached!")}
 else if(d.habit){let h=state.habits.find(x=>x.id===d.habit);if(h){const wasChecked=h.checked===todayKey;h.checked=wasChecked?null:todayKey;if(!wasChecked)state.activityLog.push({type:"habit-check",date:todayKey});}save()}
 else if(d.openMemory){$("reflectionDate").value=d.openMemory;loadDayReflection();$("dayNote").focus();toast("Memory opened.");}
 else if(d.calendarDay){const k=d.calendarDay;state.markedDays=state.markedDays.includes(k)?state.markedDays.filter(x=>x!==k):[...state.markedDays,k];save();toast(state.markedDays.includes(k)?"Day marked as memorable.":"Day mark removed.")}
});
$("reflectionDate").addEventListener("change",loadDayReflection);
$("reflectionMonth").addEventListener("change",loadMonthlyReflection);
$("saveDayNote").addEventListener("click",()=>{const k=$("reflectionDate").value;if(!k){toast("Choose a date first.");return;}const category=$("dayCategory").value,note=$("dayNote").value.trim();if(!note){delete state.dayNotes[k];save();loadDayReflection();$("dayNoteStatus").textContent="Reflection cleared for "+k+".";toast("Reflection cleared.");return;}state.dayNotes[k]={category,note};if(!state.markedDays.includes(k))state.markedDays.push(k);save();$("deleteDayNote").disabled=false;$("dayNoteStatus").textContent="Saved for "+k+" · "+category;toast("Day reflection saved.");});
$("deleteDayNote").addEventListener("click",()=>{const k=$("reflectionDate").value;if(!state.dayNotes[k])return;if(!confirm("Delete the reflection saved for "+k+"? This cannot be undone."))return;delete state.dayNotes[k];save();loadDayReflection();toast("Day reflection deleted.");});
$("saveMonthNote").addEventListener("click",()=>{const k=$("reflectionMonth").value;if(!k){toast("Choose a month first.");return;}const entry={wins:$("monthWins").value.trim(),learned:$("monthLearned").value.trim(),improve:$("monthImprove").value.trim()};if(!entry.wins&&!entry.learned&&!entry.improve){delete state.monthlyReflections[k];save();loadMonthlyReflection();$("monthNoteStatus").textContent="Monthly reflection cleared.";toast("Monthly reflection cleared.");return;}state.monthlyReflections[k]=entry;save();$("deleteMonthNote").disabled=false;$("monthNoteStatus").textContent="Saved reflection for "+k+".";toast("Monthly reflection saved.");});
$("deleteMonthNote").addEventListener("click",()=>{const k=$("reflectionMonth").value;if(!state.monthlyReflections[k])return;if(!confirm("Delete the monthly reflection for "+k+"? This cannot be undone."))return;delete state.monthlyReflections[k];save();loadMonthlyReflection();toast("Monthly reflection deleted.");});
$("clearCompleted").addEventListener("click",()=>{let n=state.tasks.length;state.tasks=state.tasks.filter(x=>!x.done);save();toast(n===state.tasks.length?"No completed tasks to clear.":"Completed tasks cleared.")});
$("menuToggle").addEventListener("click",()=>$("sidebar").classList.toggle("open"));
document.querySelectorAll(".nav-link").forEach(a=>a.addEventListener("click",()=>{$("sidebar").classList.remove("open");document.querySelectorAll(".nav-link").forEach(x=>x.classList.remove("active"));a.classList.add("active")}));
const privacyLink=document.querySelector('footer a[href="#privacy"]');
const privacyPanel=$("privacy");
if(privacyLink&&privacyPanel){
 privacyLink.addEventListener("click",event=>{event.preventDefault();privacyPanel.hidden=false;privacyPanel.setAttribute("aria-hidden","false");privacyPanel.scrollIntoView({behavior:"smooth",block:"start"});});
 $("closePrivacy").addEventListener("click",()=>{privacyPanel.hidden=true;privacyPanel.setAttribute("aria-hidden","true");});
}


function addScheduleDraftRow(startTime,endTime){
 const rows=$("scheduleDraftRows"),row=document.createElement("div");
 const start=startTime||(rows.children.length?rows.lastElementChild.querySelector('[data-draft="end"]').value:"08:00");
 const end=endTime||(String((Number(start.slice(0,2))+1)%24).padStart(2,"0")+":"+start.slice(3));
 row.className="schedule-draft-row";
 row.innerHTML='<div class="draft-row-top"><span class="draft-number">ACTIVITY '+(rows.children.length+1)+'</span><button type="button" class="draft-remove" aria-label="Remove activity" data-remove-draft>×</button></div><label class="draft-activity-label">Activity<input data-draft="activity" maxlength="70" placeholder="e.g. Mathematics study" required></label><div class="draft-time-row"><label>Start time<input data-draft="start" type="time" value="'+start+'" required></label><label>End time<input data-draft="end" type="time" value="'+end+'" required></label></div><label>Category<select data-draft="category"><option>Study</option><option>Work</option><option>Sleep</option><option>Exercise</option><option>Meals</option><option>Personal</option><option>Break</option><option>Other</option></select></label>';
 rows.appendChild(row);
}
function scheduleMinutes(t){const p=t.split(":").map(Number);return p[0]*60+p[1]}
function scheduleOverlap(a,b){
 const a0=scheduleMinutes(a.start),b0=scheduleMinutes(b.start),a1=scheduleMinutes(a.end)+(scheduleMinutes(a.end)<=a0?1440:0),b1=scheduleMinutes(b.end)+(scheduleMinutes(b.end)<=b0?1440:0);
 return (a0<b1&&a1>b0)||(a0+1440<b1&&a1+1440>b0)||(b0+1440<a1&&b1+1440>a0);
}

$("scheduleDay").value=String(now.getDay());
if(!$("scheduleDraftRows").children.length)addScheduleDraftRow("08:00","09:00");
$("scheduleDraftRows").addEventListener("click",e=>{
 const btn=e.target.closest("[data-remove-draft]");if(!btn)return;
 if($("scheduleDraftRows").children.length===1){toast("Keep at least one activity row.");return;}
 btn.closest(".schedule-draft-row").remove();
 [...$("scheduleDraftRows").children].forEach((r,i)=>r.querySelector(".draft-number").textContent="ACTIVITY "+(i+1));
});
$("scheduleDay").addEventListener("change",renderSchedule);
$("addScheduleRow").addEventListener("click",e=>{
 e.preventDefault();e.stopPropagation();
 addScheduleDraftRow();
});
$("scheduleForm").addEventListener("submit",e=>{
 e.preventDefault();
 const day=Number($("scheduleDay").value);
 const drafts=[...$("scheduleDraftRows").children].map(row=>({activity:row.querySelector('[data-draft="activity"]').value.trim(),start:row.querySelector('[data-draft="start"]').value,end:row.querySelector('[data-draft="end"]').value,category:row.querySelector('[data-draft="category"]').value}));
 if(!drafts.length||drafts.some(x=>!x.activity||!x.start||!x.end||x.start===x.end)){toast("Complete each activity and choose valid times.");return;}
 let overlap=false;
 for(let i=0;i<drafts.length;i++){if(state.schedule.some(x=>Number(x.day)===day&&scheduleOverlap(drafts[i],x)))overlap=true;for(let k=i+1;k<drafts.length;k++)if(scheduleOverlap(drafts[i],drafts[k]))overlap=true;}
 if(overlap&&!confirm("Some activities overlap in time. Save the full schedule anyway?"))return;
 drafts.forEach(x=>state.schedule.push({id:uid(),day,...x}));
 $("scheduleDraftRows").innerHTML="";
 addScheduleDraftRow(drafts[drafts.length-1].end,"");
 save();toast(drafts.length+" activities added to "+["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"][day]+".");
});


function stopwatchElapsed(){const sw=state.stopwatch;return sw.elapsed+(sw.startedAt?Date.now()-sw.startedAt:0)}
function formatStopwatch(ms){const total=Math.max(0,Math.floor(ms)),hund=Math.floor(total%1000/10),sec=Math.floor(total/1000)%60,min=Math.floor(total/60000)%60,hr=Math.floor(total/3600000);return String(hr).padStart(2,"0")+":"+String(min).padStart(2,"0")+":"+String(sec).padStart(2,"0")+"."+String(hund).padStart(2,"0")}
function renderStopwatch(){
 const sw=state.stopwatch,running=sw.startedAt!==null&&sw.startedAt!==undefined;
 $("stopwatchDisplay").textContent=formatStopwatch(stopwatchElapsed());
 $("stopwatchState").textContent=running?"STOPWATCH RUNNING":sw.elapsed>0?"PAUSED":"READY";
 $("stopwatchStart").textContent=running?"Ⅱ Pause":"▶ Start";
 $("stopwatchLap").disabled=!running;
 $("stopwatchLaps").innerHTML=sw.laps.length?sw.laps.slice().reverse().map((lap,i)=>'<li><span>Lap '+(sw.laps.length-i)+'</span><b>'+formatStopwatch(lap.total)+'</b><small>+'+formatStopwatch(lap.split)+'</small></li>').join(""):'<li class="empty">Your lap times will appear here.</li>';
 $("stopwatchLapCount").textContent=sw.laps.length+" "+(sw.laps.length===1?"lap":"laps");
 $("stopwatchSessions").innerHTML=sw.sessions.length?sw.sessions.slice(0,8).map(x=>'<div class="stopwatch-session"><span>'+esc(x.date)+'</span><b>'+formatStopwatch(x.duration)+'</b></div>').join(""):'<p class="empty">Paused sessions will be saved here.</p>';
 $("stopwatchSessionCount").textContent=sw.sessions.length+" "+(sw.sessions.length===1?"session":"sessions");
}
$("stopwatchStart").addEventListener("click",e=>{
 e.preventDefault();
 const sw=state.stopwatch;
 if(sw.startedAt!==null&&sw.startedAt!==undefined){
  sw.elapsed=stopwatchElapsed();sw.startedAt=null;
  if(sw.elapsed>0){sw.sessions.unshift({date:todayKey,duration:sw.elapsed});sw.sessions=sw.sessions.slice(0,30);state.activityLog.push({type:"stopwatch-session",date:todayKey,durationMs:sw.elapsed});}
  save();toast("Stopwatch paused and session saved.");
 }else{sw.startedAt=Date.now();localStorage.setItem(KEY,JSON.stringify(state));toast("Stopwatch started.");}
 renderStopwatch();
});
$("stopwatchLap").addEventListener("click",e=>{
 e.preventDefault();const sw=state.stopwatch;if(sw.startedAt===null||sw.startedAt===undefined)return;
 const total=stopwatchElapsed(),previous=sw.laps.length?sw.laps[sw.laps.length-1].total:0;
 sw.laps.push({total,split:total-previous});localStorage.setItem(KEY,JSON.stringify(state));renderStopwatch();
});
$("stopwatchReset").addEventListener("click",e=>{
 e.preventDefault();const sw=state.stopwatch;if(!confirm("Reset the stopwatch and clear its lap times? Saved sessions will remain."))return;
 sw.elapsed=0;sw.startedAt=null;sw.laps=[];localStorage.setItem(KEY,JSON.stringify(state));renderStopwatch();toast("Stopwatch reset.");
});

renderStopwatch();
setInterval(()=>{if(state.stopwatch.startedAt!==null&&state.stopwatch.startedAt!==undefined)renderStopwatch()},50);
render();
function downloadDailoomBackup(){
 const snapshot=JSON.parse(JSON.stringify(state));if(snapshot.stopwatch.startedAt!==null&&snapshot.stopwatch.startedAt!==undefined){snapshot.stopwatch.elapsed=stopwatchElapsed();snapshot.stopwatch.startedAt=null;}const backup={app:"DAILOOM",formatVersion:1,exportedAt:new Date().toISOString(),data:snapshot};
 const blob=new Blob([JSON.stringify(backup,null,2)],{type:"application/json"});
 const url=URL.createObjectURL(blob),a=document.createElement("a");
 a.href=url;a.download="dailoom-backup-"+todayKey+".json";
 document.body.appendChild(a);a.click();a.remove();URL.revokeObjectURL(url);
 $("backupStatus").textContent="Backup exported. Keep the JSON file somewhere safe.";
 toast("Your DAILOOM backup is ready.");
}
function validBackupData(data){
 return !!data&&typeof data==="object"&&!Array.isArray(data)&&
 ["tasks","goals","habits","events","markedDays","dayNotes","monthlyReflections","activityLog","schedule","scheduleLog","stopwatch"].every(k=>Object.prototype.hasOwnProperty.call(data,k))&&
 Array.isArray(data.tasks)&&Array.isArray(data.goals)&&Array.isArray(data.habits)&&Array.isArray(data.events)&&Array.isArray(data.markedDays)&&
 Array.isArray(data.activityLog)&&Array.isArray(data.schedule)&&data.dayNotes&&typeof data.dayNotes==="object"&&!Array.isArray(data.dayNotes)&&
 data.monthlyReflections&&typeof data.monthlyReflections==="object"&&!Array.isArray(data.monthlyReflections)&&
 data.scheduleLog&&typeof data.scheduleLog==="object"&&!Array.isArray(data.scheduleLog)&&
 data.stopwatch&&typeof data.stopwatch==="object"&&Array.isArray(data.stopwatch.laps)&&Array.isArray(data.stopwatch.sessions)&&
 Number.isFinite(Number(data.stopwatch.elapsed))&&(data.stopwatch.startedAt===null||data.stopwatch.startedAt===undefined);
}
$("exportBackup").addEventListener("click",downloadDailoomBackup);
$("importBackup").addEventListener("change",async e=>{
 const file=e.target.files&&e.target.files[0];if(!file)return;
 try{
  if(file.size>5*1024*1024)throw new Error("That backup file is too large.");
  const parsed=JSON.parse(await file.text()),data=parsed&&parsed.app==="DAILOOM"&&parsed.formatVersion===1?parsed.data:null;
  if(!validBackupData(data))throw new Error("This doesn't look like a valid DAILOOM backup.");
  if(!confirm("Restore this backup? Your current DAILOOM data on this device will be replaced. Export a backup first if you want to keep it."))return;
  state={...data,stopwatch:{...data.stopwatch,startedAt:null}};
  localStorage.setItem(KEY,JSON.stringify(state));render();
initWelcome();renderStopwatch();
  $("backupStatus").textContent="Backup restored successfully.";
  toast("Your DAILOOM backup has been restored.");
 }catch(err){
  $("backupStatus").textContent=err.message||"Could not restore this backup.";
  toast(err.message||"Backup restore failed.");
 }finally{e.target.value="";}
});

/* Feature dashboard navigation */
(function initFeatureDashboard(){
 const dashboard=$("featureDashboard");
 const grid=document.querySelector(".grid");
 const panelIds=["my-day","my-goals","my-habits","my-schedule","my-stopwatch","my-time","my-growth","my-insights"];
 const panels=panelIds.map(id=>$(id)).filter(Boolean);
 if(!dashboard||!grid||!panels.length)return;
 function showDashboard(){
  panels.forEach(p=>p.classList.remove("active-panel"));
  grid.classList.add("dashboard-hidden");
  grid.classList.remove("single-view");
  dashboard.hidden=false;
  document.querySelectorAll(".nav-link").forEach(a=>a.classList.toggle("active",a.getAttribute("href")==="#top"));
  const crumb=document.querySelector(".crumb");
  if(crumb)crumb.innerHTML="Workspace <i>/</i> <b>Dashboard</b>";
  $("sidebar")?.classList.remove("open");
  window.scrollTo({top:0,behavior:"smooth"});
 }
 function openPanel(id){
  const panel=$(id);
  if(!panel||!panels.includes(panel))return;
  dashboard.hidden=true;
  grid.classList.remove("dashboard-hidden");
  grid.classList.add("single-view");
  panels.forEach(p=>p.classList.toggle("active-panel",p===panel));
  if(!panel.querySelector(".back-dashboard")){
   const b=document.createElement("button");
   b.type="button";b.className="back-dashboard";b.textContent="← All features";
   b.addEventListener("click",showDashboard);
   panel.insertBefore(b,panel.firstChild);
  }
  document.querySelectorAll(".nav-link").forEach(a=>a.classList.toggle("active",a.getAttribute("href")==="#"+id));
  const heading=panel.querySelector("h2");
  const crumb=document.querySelector(".crumb");
  if(crumb)crumb.innerHTML="Workspace <i>/</i> <b>"+(heading?heading.textContent:"Workspace")+"</b>";
  $("sidebar")?.classList.remove("open");
  window.scrollTo({top:0,behavior:"smooth"});
 }
 document.addEventListener("click",e=>{
  const tile=e.target.closest("[data-open-panel]");
  if(tile){e.preventDefault();openPanel(tile.getAttribute("data-open-panel"));return;}
  const link=e.target.closest(".nav-link");
  if(link){
   const id=(link.getAttribute("href")||"").slice(1);
   if(id==="top"){e.preventDefault();showDashboard();return;}
   if(panels.some(p=>p.id===id)){e.preventDefault();openPanel(id);return;}
  }
  const internal=e.target.closest('a[href^="#my-"]');
  if(internal){
   const id=internal.getAttribute("href").slice(1);
   if(panels.some(p=>p.id===id)){e.preventDefault();openPanel(id);}
  }
 });
 showDashboard();
})();