const KEY="dailoom_v1", $=id=>document.getElementById(id), now=new Date(), dateKey=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-"), todayKey=dateKey(now);
let state;try{state=JSON.parse(localStorage.getItem(KEY))||{tasks:[],goals:[],habits:[],events:[],markedDays:[]}}catch{state={tasks:[],goals:[],habits:[],events:[],markedDays:[]}}
state.markedDays=Array.isArray(state.markedDays)?state.markedDays:[];let toastTimer;const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const save=()=>{localStorage.setItem(KEY,JSON.stringify(state));render()};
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
 $("insightTasks").textContent=done+" tasks completed";$("insightGoals").textContent=state.goals.length+" "+(state.goals.length===1?"goal":"goals")+" in progress";$("insightHabits").textContent=state.habits.length+" habits created";
}
$("today").textContent=dateLabel(now);$("taskDate").textContent=dateLabel(now);$("eventDate").min=todayKey;
$("taskForm").addEventListener("submit",e=>{e.preventDefault();let v=$("taskInput").value.trim();if(!v)return;state.tasks.unshift({id:uid(),text:v,done:false});$("taskInput").value="";save();toast("Task added to your day.")});
$("goalForm").addEventListener("submit",e=>{e.preventDefault();let v=$("goalInput").value.trim();if(!v)return;state.goals.push({id:uid(),text:v,progress:0});$("goalInput").value="";save();toast("A new goal begins.")});
$("habitForm").addEventListener("submit",e=>{e.preventDefault();let v=$("habitInput").value.trim();if(!v)return;state.habits.push({id:uid(),text:v,checked:null});$("habitInput").value="";save();toast("Habit added. Start small.")});
$("countdownForm").addEventListener("submit",e=>{e.preventDefault();let name=$("eventName").value.trim(),date=$("eventDate").value;if(!name||!date)return;state.events.push({id:uid(),name,date});$("eventName").value="";$("eventDate").value="";save();toast("Countdown created.")});
document.addEventListener("change",e=>{if(e.target.matches("[data-task]")){let t=state.tasks.find(x=>x.id===e.target.dataset.task);if(t)t.done=e.target.checked;save();if(t&&t.done)toast("Nice work. One step forward.")}});
document.addEventListener("click",e=>{let el=e.target.closest("button");if(!el)return;let d=el.dataset;
 if(d.delTask){state.tasks=state.tasks.filter(x=>x.id!==d.delTask);save()}
 else if(d.delGoal){state.goals=state.goals.filter(x=>x.id!==d.delGoal);save()}
 else if(d.delHabit){state.habits=state.habits.filter(x=>x.id!==d.delHabit);save()}
 else if(d.delEvent){state.events=state.events.filter(x=>x.id!==d.delEvent);save()}
 else if(d.progress){let g=state.goals.find(x=>x.id===d.progress);if(g)g.progress=Math.min(100,g.progress+10);save();if(g&&g.progress===100)toast("Goal milestone reached!")}
 else if(d.habit){let h=state.habits.find(x=>x.id===d.habit);if(h)h.checked=h.checked===todayKey?null:todayKey;save()}\n else if(d.calendarDay){const k=d.calendarDay;state.markedDays=state.markedDays.includes(k)?state.markedDays.filter(x=>x!==k):[...state.markedDays,k];save();toast(state.markedDays.includes(k)?"Day marked as memorable.":"Day mark removed.")}
});
$("clearCompleted").addEventListener("click",()=>{let n=state.tasks.length;state.tasks=state.tasks.filter(x=>!x.done);save();toast(n===state.tasks.length?"No completed tasks to clear.":"Completed tasks cleared.")});
$("menuToggle").addEventListener("click",()=>$("sidebar").classList.toggle("open"));
document.querySelectorAll(".nav-link").forEach(a=>a.addEventListener("click",()=>{$("sidebar").classList.remove("open");document.querySelectorAll(".nav-link").forEach(x=>x.classList.remove("active"));a.classList.add("active")}));
render();