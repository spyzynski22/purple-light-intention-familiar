const KEY = 'pll-intention-familiar-v1';
const activities = [
  {id:'action',icon:'🌱',title:'Take a small step',subtitle:'Nourish your intention',heading:'Give your intention a little momentum',prompt:'What small action did you take toward your intention today?',placeholder:'I spent five minutes on…',button:'Feed my familiar'},
  {id:'intuition',icon:'✦',title:'Listen within',subtitle:'Notice your first impression',heading:'Follow your first impression',prompt:'Take a comfortable breath. Which word catches your attention?',button:'Save my reflection'},
  {id:'crystal',icon:'💎',title:'Choose a crystal',subtitle:'Explore a symbolic reminder',heading:'A crystal for your intention',prompt:'Choose a crystal whose traditional symbolism feels meaningful today.',button:'Keep this reminder'},
  {id:'ritual',icon:'🕯️',title:'Make a ritual',subtitle:'Create a moment of meaning',heading:'Your tiny intention ritual',prompt:'Make a little room for your intention. Move through these three steps at your own pace.',button:'Complete my ritual'},
  {id:'reflect',icon:'📖',title:'Reflect & reconnect',subtitle:'Discover what matters to you',heading:'A moment to meet yourself',prompt:'What do you need more of to feel like yourself, and how could your intention help you make room for it?',placeholder:'Today I noticed…',button:'Save my reflection'}
];
const crystals = [
  {name:'Amethyst',icon:'💜',meaning:'Traditionally associated with calm and contemplation.',question:'What would a calmer approach to your intention look like today?'},
  {name:'Rose quartz',icon:'🌸',meaning:'Traditionally associated with love and compassion.',question:'How could you show yourself kindness as you work toward your intention?'},
  {name:'Citrine',icon:'☀️',meaning:'Traditionally associated with confidence and abundance.',question:'What opportunity could you take one small step toward?'},
  {name:'Smoky quartz',icon:'🤎',meaning:'Traditionally associated with grounding and steadiness.',question:'What practical support would make your next step easier?'}
];
const words = [{name:'Soften',prompt:'Where could you give yourself a little more space?'},{name:'Trust',prompt:'What do you already know about your next step?'},{name:'Begin',prompt:'What feels ready for a small beginning?'}];
const levels = [{at:0,name:'Little spark',next:5},{at:5,name:'Moon sprout',next:15},{at:15,name:'Lotus spirit',next:30},{at:30,name:'Starlight familiar',next:50},{at:50,name:'Radiant companion',next:null}];
let state = {name:'Lumi',intention:'',entries:[],created:new Date().toISOString()};
let saving = true;
try {
  const stored = JSON.parse(localStorage.getItem(KEY));
  if (stored && typeof stored.name === 'string' && typeof stored.intention === 'string' && Array.isArray(stored.entries)) {
    state = {...state,...stored,entries:stored.entries.filter(e => e && typeof e.id === 'string' && typeof e.day === 'string' && typeof e.text === 'string' && typeof e.time === 'string')};
  }
} catch { saving = false; }
const $ = id => document.getElementById(id);
const modal = $('modal');
function today() {const d = new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;}
function esc(text) {return String(text).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));}
function save() {try {localStorage.setItem(KEY,JSON.stringify(state));} catch {saving = false;} $('storageWarning').hidden = saving;}
function completed(id) {return state.entries.some(e => e.id === id && e.day === today());}
function level() {return levels.filter(l => state.entries.length >= l.at).at(-1);}
function render() {
  const count = state.entries.length;
  const current = level();
  $('date').textContent = new Date().toLocaleDateString(undefined,{month:'long',day:'numeric'});
  $('stage').textContent = current.name;
  $('petName').textContent = state.name;
  $('pet').setAttribute('aria-label',`Give ${state.name} a little love`);
  $('pet').dataset.level = levels.indexOf(current);
  $('intentionText').textContent = state.intention || 'What are you calling in?';
  $('intentionDetail').textContent = state.intention ? `Every small act of care helps you and ${state.name} grow together.` : 'Give your familiar an intention to grow alongside.';
  $('editButton').textContent = state.intention ? 'Edit' : 'Begin';
  $('growthLabel').textContent = current.next ? `Next · ${levels[levels.indexOf(current)+1].name}` : 'Your radiant companion keeps growing';
  $('growthCount').textContent = current.next ? `${count} / ${current.next} care moments` : `${count} care moments`;
  const max = current.next ? current.next-current.at : 1;
  const value = current.next ? count-current.at : 1;
  const bar = document.querySelector('[role=progressbar]');
  bar.setAttribute('aria-valuemax',max);bar.setAttribute('aria-valuenow',value);
  $('growthFill').style.width = `${100*value/max}%`;
  $('dailyCount').textContent = `${activities.filter(a=>completed(a.id)).length} of 5`;
  $('careGrid').innerHTML = activities.map(a=>`<button class="care ${completed(a.id)?'done':''}" data-activity="${a.id}"><span class="icon" aria-hidden="true">${a.icon}</span><strong>${a.title}</strong><small>${completed(a.id)?'✓ Cared for today · view entry':a.subtitle}</small></button>`).join('');
  $('journeyCount').textContent = count ? `${count} care moment${count===1?'':'s'} · ${new Set(state.entries.map(e=>e.day)).size} day${new Set(state.entries.map(e=>e.day)).size===1?'':'s'} of connection` : 'Your story is just beginning.';
  $('storageWarning').hidden = saving;
}
function open(content) { $('modalBody').innerHTML = content; modal.showModal(); }
function showSetup() {
  open(`<h2>A little magic begins with you</h2><p>Give your companion a name and choose an intention you can nurture through everyday actions.</p><form id="setupForm"><label for="nameInput">Your familiar’s name</label><input id="nameInput" maxlength="24" required value="${esc(state.name)}"><label for="intentionInput">My intention is to…</label><textarea id="intentionInput" maxlength="220" required placeholder="Make room for calm, reconnect with creativity, or trust myself a little more…">${esc(state.intention)}</textarea><div class="actions"><button class="primary">${state.intention?'Save changes':'Meet my familiar'}</button></div></form>`);
  $('setupForm').onsubmit = event => {event.preventDefault();const name=$('nameInput').value.trim();const intention=$('intentionInput').value.trim();if(!name||!intention){$('intentionInput').setCustomValidity('Add a name and an intention to begin.');$('intentionInput').reportValidity();return;}state.name=name;state.intention=intention;save();render();modal.close();$('speech').textContent=`I’m ${name}. Let’s grow a little magic together.`;};
  $('intentionInput').oninput = ()=>$('intentionInput').setCustomValidity('');
}
function record(activity,text,selection='') {
  if(completed(activity.id)){modal.close();render();return;}
  const previous = level().name;
  state.entries.push({id:activity.id,day:today(),time:new Date().toISOString(),text,selection,intention:state.intention});
  save();render();modal.close();
  $('speech').textContent = previous!==level().name ? `Look at us grow! I’m a ${level().name.toLowerCase()} now.` : ['That little moment mattered. Thank you for tending to us.','A small step, a little more light.','I love growing alongside you.'][state.entries.length%3];
  celebrate();
}
function showActivity(id) {
  if(!state.intention){showSetup();return;}
  const activity = activities.find(a=>a.id===id);
  const entry = state.entries.find(e=>e.id===id && e.day===today());
  if(entry){open(`<h2>${activity.title}</h2><p>You gave this part of your intention care today.</p><div class="reveal">${entry.selection?`<strong>${esc(entry.selection)}</strong><br>`:''}${esc(entry.text).replace(/\n/g,'<br>')}</div><p class="status">A new care moment becomes available tomorrow.</p>`);return;}
  if(id==='ritual'){showRitual(activity);return;}
  open(`<h2>${activity.heading}</h2><p>${activity.prompt}</p>${id==='intuition'||id==='crystal'?'<div class="choices" id="choices"></div><div id="choiceReveal"></div>':''}<form id="activityForm"><label for="reflection">${id==='intuition'?'What came to mind first?':id==='crystal'?'How will you use this reminder today?':'Your reflection'}</label><textarea id="reflection" required maxlength="2000" placeholder="${activity.placeholder||'A word, a feeling, or a small idea…'}"></textarea><div class="actions"><button class="primary" id="saveActivity">${activity.button}</button></div></form>`);
  let selection = '';
  if(id==='intuition'||id==='crystal') {
    const options = id==='crystal'?crystals:words;
    $('saveActivity').disabled=true;
    $('choices').innerHTML=options.map((item,i)=>`<button type="button" class="choice" data-choice="${i}" aria-pressed="false">${item.icon||'✧'} ${item.name}</button>`).join('');
    $('choices').onclick=event=>{const button=event.target.closest('[data-choice]');if(!button)return;const item=options[Number(button.dataset.choice)];selection=item.name;document.querySelectorAll('[data-choice]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));$('choiceReveal').innerHTML=`<div class="reveal">${id==='crystal'?`${item.meaning}<br><br>${item.question}`:item.prompt}</div>${id==='intuition'?'<p class="status">Notice your response and what it means to you. Each choice offers a different reflection.</p>':''}`;$('saveActivity').disabled=false;};
  }
  $('activityForm').onsubmit=event=>{event.preventDefault();const input=$('reflection');if(!input.value.trim()){input.setCustomValidity('Write a few words before saving.');input.reportValidity();return;}record(activity,input.value.trim(),selection);};
  $('reflection').oninput=()=>$('reflection').setCustomValidity('');
}
function showRitual(activity) {
  open(`<h2>${activity.heading}</h2><p>${activity.prompt}</p><div class="breath" aria-hidden="true"></div><form id="ritualForm"><div class="ritual-step"><label><input type="checkbox" required>Settle in. Notice your feet and take a comfortable breath.</label></div><div class="ritual-step"><label><input type="checkbox" required>Speak or think your intention. “${esc(state.intention)}”</label></div><div class="ritual-step"><label><input type="checkbox" required>Choose one gentle way to honor it today.</label></div><label for="ritualNote">The step I’m choosing</label><textarea id="ritualNote" required maxlength="2000" placeholder="Today, I’ll make a little space for…"></textarea><div class="actions"><button class="primary">Complete my ritual</button></div></form>`);
  $('ritualForm').onsubmit=event=>{event.preventDefault();if(!$('ritualNote').value.trim()){$('ritualNote').setCustomValidity('Add the step you’re choosing.');$('ritualNote').reportValidity();return;}record(activity,$('ritualNote').value.trim(),'My tiny intention ritual');};
  $('ritualNote').oninput=()=>$('ritualNote').setCustomValidity('');
}
function showJournal() {
  open(`<h2>My intention journal</h2><p>Small moments of care, collected as you grow.</p>${state.entries.length?`<div class="actions"><button class="secondary" id="downloadJournal">Download journal</button></div>${[...state.entries].reverse().map(e=>`<article class="journal-entry"><small>${esc(new Date(e.time).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'}))} · ${esc(activities.find(a=>a.id===e.id)?.title||'Care moment')}</small>${e.selection?`<strong>${esc(e.selection)}</strong>`:''}<p>${esc(e.text)}</p>${e.intention?`<small>Intention · ${esc(e.intention)}</small>`:''}</article>`).join('')}`:'<div class="empty">Your first care moment will appear here.<br>Choose an activity to begin.</div>'}<p class="status">Your journal and familiar are saved in this browser on this device.</p>`);
  if($('downloadJournal')) $('downloadJournal').onclick=()=>{const text=`PURPLE LIGHT LOUNGE\n${state.name}’s intention journal\n\n${state.entries.map(e=>`${e.day} · ${activities.find(a=>a.id===e.id)?.title||'Care moment'}\nIntention: ${e.intention||''}\n${e.selection?e.selection+'\n':''}${e.text}`).join('\n\n')}`;const url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='my-intention-journal.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
}
function celebrate() {const pet=$('pet');pet.classList.remove('bounce');void pet.offsetWidth;pet.classList.add('bounce');for(let i=0;i<6;i++){const spark=document.createElement('span');spark.className='spark';spark.textContent=i%2?'✦':'♡';spark.style.cssText=`left:${35+Math.random()*30}%;top:${32+Math.random()*15}%;color:${i%2?'#eed49c':'#e3b9eb'}`;document.querySelector('.habitat').append(spark);setTimeout(()=>spark.remove(),1100);}}
$('closeButton').onclick=()=>modal.close();
modal.addEventListener('click',event=>{if(event.target===modal){const rect=modal.getBoundingClientRect();if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)modal.close();}});
$('editButton').onclick=showSetup;
$('journalButton').onclick=showJournal;
$('howButton').onclick=()=>open(`<h2>Grow at your own pace</h2><p>Your familiar grows with the care you give your intention. Complete any of the five activities to add one care moment, once per activity each day.</p><div class="reveal">${levels.map(l=>`<div>${l.at} care moments · ${l.name}</div>`).join('')}</div><p>You can update your intention and familiar’s name anytime. Your earlier reflections stay in your journal.</p><p class="status">Progress is saved in this browser on this device. Download your journal to keep a separate copy of your reflections.</p>`);
$('careGrid').onclick=event=>{const button=event.target.closest('[data-activity]');if(button)showActivity(button.dataset.activity);};
$('pet').onclick=()=>{celebrate();$('speech').textContent=['I’m glad you’re here.','A little kindness goes a long way.','We can take this one small step at a time.'][Math.floor(Math.random()*3)];};
for(let i=0;i<23;i++){const star=document.createElement('span');star.className='star';star.textContent=i%4?'·':'✧';star.style.cssText=`left:${5+(i*37)%90}%;top:${8+(i*23)%66}%;animation-delay:${i*.27}s`; $('stars').append(star);}
window.addEventListener('storage',event=>{if(event.key===KEY&&event.newValue){try{const next=JSON.parse(event.newValue);if(next&&Array.isArray(next.entries)&&typeof next.name==='string'&&typeof next.intention==='string'){state=next;render();}}catch{}}});
window.addEventListener('focus',render);
setInterval(render,60000);
render();
if(state.intention)$('speech').textContent=`A little care for your intention, a little light for ${state.name}.`;
