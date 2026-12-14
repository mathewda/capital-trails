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
function restart(){round=[];current=null;show(0)}
function pool(){return states.slice(0,size)}
const labels=['Postal abbreviation','State','Capital']
function next(){
 picked=null
 if(round.length===12){current=null;show(0);return}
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
 if(picked!=null)return
 picked=choices[i]
 const {id,state,type}=current
 const entry={date:day(),id,picked,ok:picked===state[type]}
 round.push(entry)
 log.push(entry)
 try{localStorage.trails=JSON.stringify(log)}catch{warn()}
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
  view.innerHTML=`<article><small>Round complete</small><h1>${correct} of 12 correct</h1><button class=primary onclick="restart()">Another round</button> <button onclick="show(2)">Progress</button>${review(round)}</article>`
  return
 }
 const {state:s,type:t}=current
 const question=['What’s the postal abbreviation for '+s[1]+'?','Which state is highlighted?','What’s the capital of '+s[1]+'?'][t]
 view.innerHTML=`<div class=row><b>Question ${round.length+(picked?0:1)} of 12</b><b>${correct} correct</b></div><progress value="${round.length}" max=12></progress>
 <section><div class=map><svg aria-label="Map with one state highlighted in gold"></svg></div>
 <div class=panel><small>${labels[t]}</small><h1>${question}</h1>
 <div class=grid>${choices.map((v,i)=>`<button onclick="answer(${i})" ${picked?'disabled':''} class="${!picked?'':v===s[t]?'good':v===picked?'bad':''}">${v}</button>`).join('')}</div>
 <div aria-live=polite>${picked?`<p><b>${picked===s[t]?'Correct!':'Answer: '+s[t]}</b><br>${s[2]}, ${s[1]} (${s[0]})</p><button class=primary onclick="next()">${round.length===12?'See results':'Next question'} →</button>`:'<p>Tap an answer to check it.</p>'}</div></div></section>`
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
function progressPage(date=day()){
 const days=Array.from({length:14},(_,i)=>day(i-13))
 const entries=log.filter(e=>pool().some(s=>e.id.startsWith(s[0])))
 const daily=d=>entries.filter(e=>e.date===d)
 const selected=daily(date)
 const fmt=d=>new Date(d*86400000).toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'})
 view.innerHTML=`<article><h1>Study history</h1>Last 14 days · Green means practiced. Counts show answers.
 <div class=days>${days.map(d=>`<div class="${daily(d).length?'done':''}">${fmt(d)}<br><b>${daily(d).length||'–'}</b></div>`).join('')}</div>
 <select aria-label="Review date" onchange="progressPage(+this.value)">${[...new Set([day(),...entries.map(e=>e.date)])].sort((a,b)=>b-a).map(d=>`<option value="${d}" ${d===date?'selected':''}>${d===day()?'Today':new Date(d*86400000).toLocaleDateString('en-US',{timeZone:'UTC'})}</option>`).join('')}</select>
 <h3>${selected.filter(e=>e.ok).length} of ${selected.length} correct</h3>
 ${selected.length?review(selected):'No quiz answers recorded.'}
 <p>Saved on this device only. Includes all question types in the selected region.</p></article>`
}
function show(n){
 page=n
 document.querySelectorAll('nav button').forEach((b,i)=>b.className=i===n?'on':'')
 mode.hidden=n!==0
 if(n===2)return progressPage()
 if(n===1){
 view.innerHTML=`<article><h1>Study guide</h1><table><tr><th>State</th><th>Capital</th><th>Postal</th></tr>${pool().sort((a,b)=>a[1].localeCompare(b[1])).map(([abbr,name,city])=>`<tr><td>${name}</td><td>${city}</td><td><b>${abbr}</b></td></tr>`).join('')}</table></article>`
 return
 }
 if(!current&&!round.length)return next()
 quiz()
}
restart()
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js')
function changeRegion(count){size=count;round=[];current=null;show(page)}
