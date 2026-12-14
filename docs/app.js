let size=16, page=0, round=[], current, choices, picked, log=[]
function warn(){warning.textContent='Storage unavailable. Progress will last only until you close this page.'}
try{log=JSON.parse(localStorage.trails||'[]')}catch{warn()}
function day(offset=0){
 const d=new Date()
 d.setDate(d.getDate()+offset)
 return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000
}
function shuffle(a){
 for(let i=a.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1))
  ;[a[i],a[j]]=[a[j],a[i]]
 }
 return a
}

function pool(){return states.slice(0,size)}
const labels=['Postal abbreviation','State','Capital']
function next(){
 asked=elapsed()
 picked=null
 if(expired())return
 if(!limit && round.length===12){current=null;show(0);return}
 const cards=[]
 for(const state of pool()){
  for(let type=0;type<3;type++){
   if(+mode.value!==3 && type!==+mode.value)continue
   const id=state[0]+type
   const history=log.filter(e=>e.id===id)
   const last=history.at(-1)
   let streak=0
   for(const e of history.reverse()){if(!e.ok)break;streak++}
   const due=last?.date+[0,1,3,7,14,30][Math.min(streak,5)]
   let priority=!last?3:!last.ok?5:due<=day()?4:1
   if(log.slice(-3).some(e=>e.id===id))priority=-1
   if(log.slice(-2).some(e=>e.id.slice(0,2)===state[0]))priority-=2
   cards.push({state,type,id,score:priority+Math.random()})
  }
 }
 current=cards.sort((a,b)=>b.score-a.score)[0]
 const {state,type}=current
 choices=shuffle([state,...shuffle(pool().filter(s=>s!==state)).slice(0,3)]).map(s=>s[type])
 show(0)
}
function answer(i){
 if(!current||picked!=null||expired())return
 picked=choices[i]
 const {id,state,type}=current
 const entry={date:day(),session,ms:Math.round(elapsed()-asked),id,picked,ok:picked===state[type]}
 round.push(entry)
 log.push(entry)
 if(!limit && round.length===12)markDone()
 save()
 show(0)
 document.querySelector('.primary').focus({preventScroll:true})
}
function draw(state){
 const svg=document.querySelector('svg')
 svg.innerHTML=[...states.filter(s=>s!==state),state].map(s=>'<path class="'+(s===state?'target':pool().includes(s)?'south':'')+'" d="'+shapes[s[1]]+'"/>').join('')
 const {x,y,width:w,height:h}=svg.lastChild.getBBox()
 const span=Math.max(w*1.6,h*1.85,145)
 svg.setAttribute('viewBox',[x+w/2-span*.65,y+h/2-span*.5,span*1.3,span].join(' '))
}
function quiz(){
 const correct=round.filter(e=>e.ok).length
 if(!current){
  view.innerHTML=`<article><small>${limit?'Time’s up':'Round complete'}</small><h1>${correct} of ${round.length} correct</h1><button class=primary onclick="restart()">Another round</button> <button onclick="show(2)">Progress</button>${review(round)}</article>`
  return
 }
 const {state:s,type:t}=current
 const question=['What’s the postal abbreviation for '+s[1]+'?','Which state is highlighted?','What’s the capital of '+s[1]+'?'][t]
 view.innerHTML=`<div class=row><b>Question ${round.length+(picked?0:1)}${limit?'':' of 12'}</b><b id=clock></b><b>${correct} correct</b></div><progress value="${round.length}" max=12></progress>
 <section><div class=map><svg aria-label="Map with one state highlighted in gold"></svg></div>
 <div class=panel><small>${labels[t]}</small><h1>${question}</h1>
 <div class=grid>${choices.map((v,i)=>`<button onclick="answer(${i})" ${picked?'disabled':''} class="${!picked?'':v===s[t]?'good':v===picked?'bad':''}">${v}</button>`).join('')}</div>
 <div aria-live=polite>${picked?`<p><b>${picked===s[t]?'Correct!':'Answer: '+s[t]}</b><br>${s[2]}, ${s[1]} (${s[0]})</p><button class=primary onclick="next()">${!limit&&round.length===12?'See results':'Next question'} →</button>`:'<p>Tap an answer to check it.</p>'}</div></div></section>`
 draw(s)
}
function review(entries){
 const misses=entries.filter(e=>!e.ok)
 if(!misses.length)return '<p>No missed questions.</p>'
 return '<h3>Missed questions</h3>'+misses.map(e=>{
 const s=states.find(s=>s[0]===e.id.slice(0,2))
 const t=+e.id[2]
 return `<p><b>${s[1]} · ${labels[t]}</b><br>Chose ${e.picked} → Correct answer <b>${s[t]}</b></p>`
 }).join('')
}
let session, limit=0, active=0, since=null, asked=0, goal=1, tab=0
try{
 duration.value=localStorage.trailLength||'0'
 goal=Number(localStorage.trailGoal)||1
}catch{warn()}
function save(writeLog=true){
 try{
  if(writeLog)localStorage.trails=JSON.stringify(log)
  localStorage.trailLength=duration.value
  localStorage.trailGoal=goal
 }catch{warn()}
}
function elapsed(){return active+(since===null?0:performance.now()-since)}
function syncClock(){active=elapsed();since=null}
function resumeClock(){
 if(page===0 && current && !document.hidden && since===null)since=performance.now()
}
document.addEventListener('visibilitychange',()=>{syncClock();resumeClock();tick()})
function restart(n=0){
 session=null
 current=null
 round=[]
 active=0
 since=null
 limit=+duration.value*60000
 save(false)
 show(n)
}
function begin(){
 session=Date.now()
 next()
}
function markDone(){
 if(!round.length)return
 Object.assign(round.at(-1),{completed:day(),duration:limit||Math.round(elapsed()),minutes:limit/60000})
 save()
}
function expired(){
 if(!limit||!current||elapsed()<limit)return false
 markDone()
 current=null
 show(0)
 return true
}
function tick(){
 if(!limit||page!==0||!current||expired())return
 const left=Math.max(0,limit-elapsed())
 const sec=Math.ceil(left/1000)
 document.querySelector('#clock').textContent=Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')+' left'
 const bar=view.querySelector('progress')
 bar.max=limit
 bar.value=left
}
setInterval(tick,200)
function countDone(date){return log.filter(e=>e.completed===date).length}
function welcome(){
 view.innerHTML=`<article><small>Today · All regions</small>
 <h1>${countDone(day())} of ${goal} sessions complete</h1>
 <progress max="${goal}" value="${countDone(day())}"></progress>
 <div class=row><button class=primary onclick="begin()">Start practicing · ${duration.selectedOptions[0].text}</button>
 <label>Sessions per day <select onchange="goal=+this.value;save(false);welcome()">${[1,2,3,4,5].map(g=>`<option ${g===goal?'selected':''}>${g}</option>`).join('')}</select></label></div>
 <p>${limit?'Keep answering until the timer ends. Leaving Quiz pauses the clock.':'Choose minutes above to practice with a timer.'}</p>
 ${scoreCard()}<button onclick="show(2)">View progress →</button></article>`
}
function facts(){
 return pool().flatMap(s=>[1,2,0].map(t=>{
  const attempts=log.filter(e=>e.id===s[0]+t)
  const misses=attempts.filter(e=>!e.ok).length
  let run=0
  for(const e of attempts.slice(-3).reverse()){if(!e.ok)break;run++}
  return {s,t,attempts,misses,run}
 }))
}
function scoreCard(){
 const f=facts()
 const points=Math.floor(1000*f.reduce((sum,x)=>sum+x.run,0)/(3*f.length))
 return `<div class=row style="justify-content:flex-start;gap:24px"><div class=ring style="--score:${points/10}%"><b>${points}</b></div>
 <div><small>${size===16?'South':'All states'} · Goal 1,000 points</small><h2 style="margin:4px 0">${f.filter(x=>x.run===3).length} of ${f.length} facts mastered</h2></div></div>
 <p>Each fact earns credit for up to three correct answers in a row. A miss resets that fact’s streak.</p>`
}
function assessment(){
 const f=facts()
 if(tab===2){
 const rows=f.filter(x=>x.attempts.length).sort((a,b)=>b.misses-a.misses)
 return '<p>Latest 40 attempts per fact, oldest first. Taller bars mean more time (up to 15 seconds). Green is correct, gold is correct over 8 seconds, red is missed. Gray means timing unavailable. Tap a row for details.</p>'+
 (rows.map(({s,t,attempts:a,misses})=>`<details><summary><b>${s[1]} · ${labels[t]}</b> · ${a.length-misses} right · ${misses} missed
 <span class=bars>${a.slice(-40).map(e=>`<i style="height:${e.ms==null?12:Math.min(50,4+e.ms/330)}px;background:${e.ms==null?'#929e99':!e.ok?'#ce5143':e.ms>8000?'#df9e24':'#249875'}"></i>`).join('')}</span></summary>
 ${a.slice().reverse().map(e=>`<p>${fmt(e.date)} · ${e.ok?'✓':'✗'} ${e.picked} ${e.ms==null?'':' · '+(e.ms/1000).toFixed(1)+'s'}</p>`).join('')}</details>`).join('')||'Answer a question to see your history.')
 }
 return `<p>${tab?'Total misses per fact. Green means zero, red means six or more.':'Current correct streaks. Red means the last answer was missed. Green means three in a row.'} A dash means untried.</p>
 <table class=heat><tr><th>State</th><th>Map</th><th>Capital</th><th>Postal</th></tr>${pool().map((s,i)=>`<tr><th>${s[1]}</th>${f.slice(i*3,i*3+3).map(x=>{
 const value=tab?x.misses:x.run
 const color=tab?['#90deb1','#bae5a8','#dde99b','#ffe28c','#ffc38c','#ffa792','#fb9089'][Math.min(value,6)]:['#ffa99e','#ffe293','#c8e59e','#90deb1'][value]
 return `<td style="background:${x.attempts.length?color:'#edf1ef'}">${x.attempts.length?value:'–'}</td>`
 }).join('')}</tr>`).join('')}</table>`
}
const fmt=d=>new Date(d*86400000).toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'})
function progressPage(date=day()){
 const days=Array.from({length:14},(_,i)=>day(i-13))
 const selected=log.filter(e=>e.date===date)
 const completed=log.filter(e=>e.completed===date)
 view.innerHTML=`<article><small>All regions · Saved on this device</small><h1>Study history</h1>
 <b>Completed sessions · Goal ${goal} per day</b>
 <div class=days>${days.map(d=>{
 const count=countDone(d)
 return `<button aria-pressed="${d===date}" onclick="progressPage(${d})" class="${count>=goal?'done':count||log.some(e=>e.date===d)?'partial':''}">${fmt(d)}<br>${count}</button>`
 }).join('')}</div>
 <p>Green meets today’s goal. Gold shows some practice. Tap a date to review.</p>
 <select aria-label="Review date" onchange="progressPage(+this.value)">${[...new Set([date,day(),...log.map(e=>e.date),...log.map(e=>e.completed).filter(Boolean)])].sort((a,b)=>b-a).map(d=>`<option value="${d}" ${d===date?'selected':''}>${d===day()?'Today':new Date(d*86400000).toLocaleDateString('en-US',{timeZone:'UTC'})}</option>`).join('')}</select>
 <h3>${selected.filter(e=>e.ok).length} of ${selected.length} correct · ${completed.length} sessions completed</h3>
 ${completed.map(e=>{
 const a=log.filter(x=>x.session===e.session)
 return `<p>${new Date(e.session).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})} · ${e.minutes?e.minutes+' min':'12 questions · '+Math.round(e.duration/1000)+'s'} · ${a.filter(x=>x.ok).length}/${a.length} correct</p>`
 }).join('')}
 ${selected.length?'<details><summary>Review misses ('+selected.filter(e=>!e.ok).length+')</summary>'+review(selected)+'</details>':'No answers recorded.'}
 ${selected.some(e=>!e.session)?'<p>Earlier answers have no session or timing data.</p>':''}
 </article><article style="margin-top:16px">${scoreCard()}
 <div class=tabs>${['Right now','Over time','History'].map((title,i)=>`<button class="${tab===i?'active':''}" onclick="tab=${i};progressPage(${date})">${title}</button>`).join('')}</div>${assessment()}</article>`
}

function show(n){
 syncClock()
 page=n
 duration.hidden=n!==0
 resumeClock()
 document.querySelectorAll('nav button').forEach((b,i)=>b.className=i===n?'on':'')
 mode.hidden=n!==0
 if(n===2)return progressPage()
 if(n===1){
 view.innerHTML=`<article><h1>Study guide</h1><table><tr><th>State</th><th>Capital</th><th>Postal</th></tr>${pool().sort((a,b)=>a[1].localeCompare(b[1])).map(([abbr,name,city])=>`<tr><td>${name}</td><td>${city}</td><td><b>${abbr}</b></td></tr>`).join('')}</table></article>`
 return
 }
 if(!session)return welcome()
 if(expired())return
 quiz()
 tick()
}
restart()
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js')
function changeRegion(count){size=count;restart(page)}
