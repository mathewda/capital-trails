const portraits=['Crystal dragon','Blossom owl','Ocean otter','Moon kitten','Lava ram','Forest frog','Cloud alpaca','Sunflower panda','Galaxy axolotl']
const picker=document.querySelector('#picker')
const badge=document.querySelector('#badge')
const memory=new Map()
let profiles=[], learner
function read(key){
 if(memory.has(key))return memory.get(key)
 try{return localStorage.getItem(key)}catch{warn()}
}
function write(key,value){
 memory.set(key,value)
 try{localStorage.setItem(key,value)}catch{warn()}
}
function portrait(i){
 return `<span class=portrait style="background-position:${i%3*50}% ${Math.floor(i/3)*50}%"></span>`
}
function labelProfile(button,p){
 button.innerHTML=portrait(p.icon)+'<span></span>'
 button.lastChild.textContent=p.name
}
function remember(){
 write('capitalProfiles',JSON.stringify({profiles,selected:learner.id}))
 labelProfile(badge,learner)
}
function activate(p){
 learner=p
 remember()
 log=JSON.parse(read(p.id+'trails')||'[]')
 duration.value=read(p.id+'trailLength')||'0'
 goal=Number(read(p.id+'trailGoal'))||1
 size=16
 document.querySelector('main select').value='16'
 mode.value='3'
 tab=0
 picker.close()
 restart()
}
function openProfiles(){
 syncClock()
 if(!picker.open)picker.showModal()
 if(!learner)return editProfile()
 picker.innerHTML=`<small>On this device</small><h1>Who’s practicing?</h1>
 <div id=people></div><div class=row><button onclick="editProfile(learner)">Edit profile</button>
 <button onclick="editProfile()">+ Add profile</button></div>
 <button class=primary onclick="picker.close()">Back</button>`
 for(const p of profiles){
  const button=document.createElement('button')
  labelProfile(button,p)
  if(p===learner)button.className='good'
  button.onclick=()=>p===learner?picker.close():activate(p)
  picker.querySelector('#people').append(button)
 }
 if(session&&current)picker.insertAdjacentHTML('beforeend','<p>Switching ends this round. Answers stay saved.</p>')
}
function editProfile(p){
 picker.innerHTML=`<form><small>Capital Trails</small><h1>${p?'Edit profile':'Create your profile'}</h1>
 <label>First name or nickname<input name="nickname" maxlength=24 required autocomplete=off placeholder="Your name"></label>
 <fieldset><legend>Choose a companion</legend><div class=animals>
 ${portraits.map((title,i)=>`<label><input type=radio name=icon value="${i}" aria-label="${title}" ${i===(p?.icon??0)?'checked':''}>${portrait(i)}${title}</label>`).join('')}
 </div></fieldset>
 <p>Saved only on this device.${!learner&&JSON.parse(read('trails')||'[]').length?' Your existing progress will belong to this profile.':''}</p>
 <div class=row>${learner?'<button type=button onclick="openProfiles()">Cancel</button>':''}
 <button class=primary>${p?'Save changes':'Let’s go →'}</button></div></form>`
 const form=picker.querySelector('form')
 const input=form.elements.nickname
 input.value=p?.name||''
 input.oninput=()=>input.setCustomValidity('')
 form.onsubmit=e=>{
  e.preventDefault()
  const name=input.value.trim()
  if(!name||profiles.some(x=>x!==p&&x.name.toLowerCase()===name.toLowerCase())){
   input.setCustomValidity(name?'That name is already in use.':'Enter a name.')
   return input.reportValidity()
  }
  const fields={name,icon:+form.elements.icon.value}
  if(p){
   Object.assign(p,fields)
   remember()
   picker.close()
  }else{
   // Keep the original storage keys for the first learner.
   const added={...fields,id:profiles.length?'capital-'+crypto.randomUUID()+'-':''}
   profiles.push(added)
   activate(added)
  }
 }
}
function setupProfiles(){
 badge.onclick=openProfiles
 picker.oncancel=e=>{if(!learner)e.preventDefault()}
 picker.onclose=resumeClock
 const stored=JSON.parse(read('capitalProfiles')||'{}')
 profiles=stored.profiles||[]
 if(profiles.length)activate(profiles.find(p=>p.id===stored.selected)||profiles[0])
 else openProfiles()
}
