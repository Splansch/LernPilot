/* LernPilot Plus (v1.3): Ideen aus anderen Lern-Apps.
   Liegt in einer eigenen Datei, damit index.html fast unverändert bleibt. Alles hängt sich an die
   bestehenden Funktionen (gleiches Prinzip wie Konten und LernPilot-KI in index.html).
   1  Verpasste Aufgaben wandern automatisch auf die nächsten Tage
   2  Fehler aus der Probearbeit werden Extra-Blöcke im Plan
   3  Bereitschaft pro Thema mit grober Notenprognose
   4  Karteikarten mit Selbsteinschätzung 1 bis 5 und Wiederholung in Abständen
   5  Antwort einsprechen statt tippen
   6  Vorlesen
   7  Tipp-Leiter im KI-Chat
   8  Zuordnen-Spiel auf Zeit
   9  Lückentexte
   10 Lerntimer mit Pausen
   11 Lern-Serie und Wochenziel
   12 Vokabeln vom Foto der Buchseite
   13 Lernzettel zum Ausdrucken (PDF)
   14 Lernblöcke als Kalenderdatei mit Erinnerung */

/* ---------- Grundlagen ---------- */
Object.assign(ICONS,{
  mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>',
  speaker:'<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
  stop:'<rect x="6" y="6" width="12" height="12" rx="2"/>',
  clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  pause:'<path d="M9 5v14M15 5v14"/>',
  print:'<path d="M7 9V3.5h10V9M7 17H5a1.5 1.5 0 0 1-1.5-1.5v-5A1.5 1.5 0 0 1 5 9h14a1.5 1.5 0 0 1 1.5 1.5v5A1.5 1.5 0 0 1 19 17h-2"/><rect x="7" y="14" width="10" height="6.5" rx="1"/>',
  pairs:'<rect x="3" y="4" width="7" height="6" rx="1.5"/><rect x="14" y="14" width="7" height="6" rx="1.5"/><path d="M10 7h4a3 3 0 0 1 3 3v4"/>',
  gap:'<path d="M4 7h5M15 7h5M4 12h16M4 17h3M11 17h9"/><path d="M10 5.5v3" />',
  camera:'<path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2l1.5-2h6l1.5 2h2A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z"/><circle cx="12" cy="13" r="3.5"/>',
  gauge:'<path d="M4.5 17a8.5 8.5 0 1 1 15 0"/><path d="m12 13 4-4"/>',
  flag:'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
});
MODES.push(
  {id:'lueckentext', ic:'gap', name:'Lückentext', d:'Fehlende Wörter im Text ergänzen'},
  {id:'zuordnen', ic:'pairs', name:'Zuordnen-Spiel', d:'Begriffe und Bedeutungen auf Zeit paaren'},
);
document.head.insertAdjacentHTML('beforeend',`<style>
.plus-mini{background:none;border:none;color:var(--muted);padding:3px 6px;font-size:12.5px;font-weight:500}
.plus-mini:hover{background:none;color:var(--accent)}
.plus-mini.on{color:var(--bad)}
.msg.ai .plus-mini{margin:4px -6px -4px auto;display:flex}
.rate{display:flex;gap:6px;justify-content:center;flex-wrap:wrap}
.rate button{flex-direction:column;gap:0;min-width:86px;padding:8px 10px;background:#fff;color:var(--ink);border-color:var(--line);font-weight:500}
.rate button small{font-size:11px;color:var(--muted);font-weight:400}
.rate button:hover{border-color:var(--accent);background:var(--accent-soft)}
.ready{display:grid;grid-template-columns:160px 1fr 44px;gap:12px;align-items:center;padding:6px 0;font-size:13.5px}
.ready .bar{height:6px;background:var(--line2);border-radius:99px;overflow:hidden}.ready .bar>div{height:100%;border-radius:99px}
.match{display:grid;grid-template-columns:1fr 1fr;gap:10px 14px;margin-top:14px}
.match button{width:100%;justify-content:center;text-align:center;background:#fff;color:var(--ink);border-color:var(--line);font-weight:400;min-height:52px;padding:8px 12px}
.match button:hover{border-color:var(--ink2);background:#fff}
.match button.sel{border-color:var(--accent);box-shadow:inset 0 0 0 1px var(--accent);background:var(--accent-soft)}
.match button.gone{visibility:hidden}
.match button.bad{border-color:var(--bad);background:var(--bad-soft)}
.cloze{font-size:16px;line-height:2.1}
.cloze input{display:inline-block;width:auto;min-width:110px;padding:2px 8px;margin:0 2px;font-size:15px;border-radius:6px;border-color:#cfcbc0}
.cloze input.right{border-color:var(--ok);background:var(--ok-soft)}.cloze input.wrong{border-color:var(--bad);background:var(--bad-soft)}
.cloze .sol{font-size:12.5px;color:var(--bad);margin:0 4px}
#plus-timer{position:fixed;right:18px;bottom:18px;z-index:40;background:#fff;border:1px solid var(--line);border-radius:12px;box-shadow:0 8px 30px rgba(0,0,0,.12);padding:10px 12px;display:flex;align-items:center;gap:10px}
#plus-timer .tm{font-family:var(--serif);font-size:24px;font-variant-numeric:tabular-nums;min-width:68px}
#plus-timer .ph{font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:var(--accent)}
#plus-timer.pause .ph{color:#b8892a}
#plus-timer button{padding:6px 8px}
.streak{display:flex;gap:16px;align-items:center}
.streak .dots{display:flex;gap:5px}.streak .dots span{width:22px;height:22px;border-radius:6px;background:var(--line2);display:grid;place-items:center;font-size:10px;color:var(--muted)}
.streak .dots span.on{background:var(--accent);color:#fff}
.vocab-row{display:grid;grid-template-columns:24px 1fr 1fr;gap:8px;align-items:center;margin:5px 0}
.vocab-row input[type=checkbox]{width:16px;height:16px}
#printarea{display:none}
@media print{
  body>*:not(#printarea){display:none!important}
  #printarea{display:block;font-family:var(--sans);color:#1c2a2e;font-size:11.5pt;line-height:1.45}
  #printarea h1{font-family:var(--serif);font-size:22pt;font-weight:500;margin:0 0 2pt}
  #printarea h3{font-family:var(--serif);color:#16695c;font-size:13pt;margin:10pt 0 3pt}
  #printarea h4{font-size:11.5pt;margin:8pt 0 2pt}
  #printarea .meta{color:#7a7870;font-size:10pt;border-bottom:1.5pt solid #16695c;padding-bottom:5pt;margin-bottom:8pt}
  #printarea p{margin:3pt 0}#printarea ul,#printarea ol{margin:2pt 0;padding-left:16pt}
  @page{margin:14mm}
}
</style>`);
document.body.insertAdjacentHTML('beforeend','<div id="printarea"></div>');

function langOf(s){
  const n=(s?.name||'').toLowerCase();
  if(/engl/.test(n)) return 'en-GB'; if(/franz|franç|french/.test(n)) return 'fr-FR';
  if(/span/.test(n)) return 'es-ES'; if(/ital/.test(n)) return 'it-IT';
  return 'de-DE';
}
function plain(t){ return String(t||'').replace(/\*\*|__|`|^#+\s*/gm,'').replace(/^[-*]\s+/gm,'').trim(); }
function shuffle(a){ a=[...a]; for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
function norm(t){ return String(t||'').toLowerCase().normalize('NFC').replace(/[.,;:!?"'„“”()]/g,'').replace(/\s+/g,' ').trim(); }
function allTasks(s){ return (s.plan?.days||[]).flatMap(d=>d.tasks); }
function isLearnDay(s,iso){ return !(s.freeDays||[]).includes(iso) && (!s.examDate || iso<s.examDate); }

/* ---------- 11 Aktivität: Serie und Wochenziel ---------- */
function act(){ return state.activity=state.activity||{}; }
function logAct(minutes){ const a=act(), d=todayISO(); a[d]=a[d]||{m:0,n:0}; a[d].n++; a[d].m=Math.max(0,a[d].m+(minutes||0)); }
function streak(){
  const a=act(); const on=d=>a[d]&&(a[d].n>0||a[d].m>0);
  let d=todayISO(); if(!on(d)) d=addDays(d,-1); let n=0; while(on(d)){ n++; d=addDays(d,-1); }
  return n;
}
function weekStart(){ const d=new Date(todayISO()+'T12:00'); const wd=(d.getDay()+6)%7; return addDays(todayISO(),-wd); }
function weekMinutes(){ const a=act(), w=weekStart(); let m=0; for(let i=0;i<7;i++) m+=a[addDays(w,i)]?.m||0; return m; }
/* Abgehakte Aufgaben zählen mit ihrer Lernzeit. Erkannt wird das beim Speichern, egal welcher Knopf abgehakt hat. */
let doneSnap=null, snapKey=null;
function snapDone(){ const m=new Map(); state.subjects.forEach(s=>allTasks(s).forEach(t=>m.set(s.id+'|'+t.id,{done:!!t.done,min:+t.minutes||0}))); return m; }
const P_save=save;
save=function(){
  try{
    if(snapKey!==storeKey||!doneSnap){ doneSnap=snapDone(); snapKey=storeKey; }
    else {
      const now=snapDone(); let delta=0, any=false;
      now.forEach((v,k)=>{ const old=doneSnap.get(k); if(v.done&&!(old&&old.done)){ delta+=v.min; any=true; } else if(!v.done&&old&&old.done){ delta-=v.min; } });
      if(any||delta){ const a=act(), d=todayISO(); a[d]=a[d]||{m:0,n:0}; if(any) a[d].n++; a[d].m=Math.max(0,a[d].m+delta); }
      doneSnap=now;
    }
  }catch(e){}
  return P_save();
};

/* ---------- 3 Ergebnisse und Bereitschaft ---------- */
function record(s,topic,v){
  if(!s) return; s.results=s.results||[];
  s.results.push({topic:topic||'',v:Math.max(0,Math.min(1,v)),date:todayISO()});
  if(s.results.length>400) s.results=s.results.slice(-400);
}
const sameTopic=(a,b)=>{ a=norm(a); b=norm(b); return !!a&&!!b&&(a===b||a.includes(b)||b.includes(a)); };
const GENERAL=t=>!t||/^alle themen$|gesamt/i.test(t);
function readiness(s){
  const topics=s.plan?.topics?.length?s.plan.topics:[...new Set(allTasks(s).map(t=>t.topic).filter(Boolean))];
  const res=s.results||[]; const tasks=allTasks(s);
  const rows=topics.map(tp=>{
    const r=res.filter(x=>sameTopic(x.topic,tp)).slice(-8);
    const tt=tasks.filter(t=>sameTopic(t.topic,tp)); const done=tt.length?tt.filter(t=>t.done).length/tt.length:null;
    const perf=r.length?r.reduce((a,x)=>a+x.v,0)/r.length:null;
    let v=perf!=null&&done!=null?.6*perf+.4*done:perf!=null?perf:done!=null?.6*done:0;
    return {topic:tp,v,perf,done,n:r.length};
  });
  const gen=res.filter(x=>GENERAL(x.topic)).slice(-15);
  const genPerf=gen.length?gen.reduce((a,x)=>a+x.v,0)/gen.length:null;
  let all=rows.length?rows.reduce((a,x)=>a+x.v,0)/rows.length:null;
  if(genPerf!=null) all=all==null?genPerf:.7*all+.3*genPerf;
  const evidence=res.length+tasks.filter(t=>t.done).length;
  return {rows,all,enough:evidence>=4&&all!=null};
}
function gradeOf(r){ return r>=.9?'1':r>=.8?'2':r>=.65?'3':r>=.5?'4':r>=.3?'5':'6'; }
function gradeLabel(r){ const g=gradeOf(r); const near=r>=.9?null:[.9,.8,.65,.5,.3].find(x=>r<x&&x-r<.04); return near?g+' bis '+gradeOf(near):g; }
function readyColor(v){ return v>=.75?'var(--ok)':v>=.5?'#b8892a':'var(--bad)'; }
function readyCard(s){
  const R=readiness(s); if(!R.rows.length&&R.all==null) return '';
  return `<div class="card"><div class="row between" style="margin-bottom:8px"><h3 style="margin:0;display:flex;gap:8px;align-items:center">${ic('gauge')}Wie bereit bist du?</h3>
    ${R.enough?`<span class="sub">Gesamt ${Math.round(R.all*100)} % · <b style="color:var(--ink)">Note etwa ${gradeLabel(R.all)}</b> · Ziel ${esc(s.targetGrade||'–')}</span>`:'<span class="sub">Noch zu wenig geübt für eine Prognose</span>'}</div>
    ${R.rows.map(r=>`<div class="ready"><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="${esc(r.topic)}">${esc(r.topic)}</span><div class="bar"><div style="width:${Math.round(r.v*100)}%;background:${readyColor(r.v)}"></div></div><span class="sub" style="text-align:right;font-variant-numeric:tabular-nums">${Math.round(r.v*100)} %</span></div>`).join('')}
    <p class="hint">Grobe Schätzung aus abgehakten Aufgaben, Quiz, Karteikarten, Lückentexten und korrigierten Antworten. Je mehr du übst, desto genauer.</p></div>`;
}

/* ---------- 1 Verpasste Aufgaben nachholen ---------- */
function placeTasks(s,tasks,from){
  if(!s.plan||!tasks.length) return 0;
  const start=from||todayISO(); const avail=[];
  const end=s.examDate?daysUntil(s.examDate):14;
  for(let i=0;i<Math.max(1,end - Math.max(0,daysUntil(start)));i++){ const d=addDays(start,i); if(isLearnDay(s,d)) avail.push(d); }
  if(!avail.length) avail.push(start>=todayISO()?start:todayISO());
  const load=d=>(s.plan.days.find(x=>x.date===d)?.tasks||[]).reduce((a,t)=>a+(t.done?0:+t.minutes||0),0);
  tasks.forEach(t=>{
    const d=avail.reduce((best,x)=>load(x)<load(best)?x:best,avail[0]);
    let day=s.plan.days.find(x=>x.date===d); if(!day){ day={date:d,tasks:[]}; s.plan.days.push(day); }
    day.tasks.push(t);
  });
  s.plan.days.sort((a,b)=>a.date.localeCompare(b.date));
  return tasks.length;
}
function catchUp(){
  const today=todayISO(); let moved=0;
  state.subjects.forEach(s=>{
    if(!s.plan||(s.examDate&&s.examDate<=today)) return;
    const missed=[];
    s.plan.days.forEach(d=>{ if(d.date<today){ const keep=[]; d.tasks.forEach(t=>{ if(t.done) keep.push(t); else { t.moved=(t.moved||0)+1; missed.push(t); } }); d.tasks=keep; } });
    if(!missed.length) return;
    s.plan.days=s.plan.days.filter(d=>d.tasks.length||d.date>=today);
    moved+=placeTasks(s,missed,today);
  });
  if(moved){ save(); setTimeout(()=>toast(moved===1?'1 verpasste Aufgabe ist auf die nächsten Tage verteilt.':moved+' verpasste Aufgaben sind auf die nächsten Tage verteilt.'),300); }
}

/* ---------- 2 Probearbeit: Fehler werden Extra-Blöcke ---------- */
const P_checkAnswer=checkAnswer;
checkAnswer=async function(){
  const b=ui.block; await P_checkAnswer.apply(this,arguments);
  if(!b||ui.block!==b||!b.feedback) return;
  const s=subj(); const topic=b.task.topic||b.task.title;
  if(b.task.type!=='probe'){ return; }
  b.extraNote='Ich suche die Fehler für deinen Plan heraus …'; render();
  try{
    const out=await askAI('Du hilfst beim Planen. Antworte nur mit JSON, ohne Emojis.',[{role:'user',content:`Hier ist die Korrektur einer Probearbeit im Fach ${s.name}:\n${b.feedback}\n\nNenne die 1 bis 3 wichtigsten Themen, bei denen der Schüler noch Fehler hatte, jeweils mit kurzer Notiz zum Fehler. Wenn alles richtig war, gib [] zurück. Antworte NUR mit JSON: [{"topic":"Thema","note":"was falsch war"}]`}],800);
    const list=(parseJSON(out)||[]).filter(x=>x&&x.topic).slice(0,3);
    s.weakSpots=s.weakSpots||[];
    const tasks=list.map(x=>{ if(!s.weakSpots.some(w=>sameTopic(w.topic,x.topic))) s.weakSpots.push({id:uid(),topic:x.topic,note:x.note||'',date:todayISO()}); return {id:uid(),title:'Aus der Probearbeit: '+x.topic,topic:x.topic,type:'erklaeren',minutes:15,note:x.note||'',goal:x.note?'Diesmal ohne den Fehler: '+x.note:'',done:false,extra:'probe'}; });
    list.forEach(x=>record(s,x.topic,.2));
    const n=s.plan?placeTasks(s,tasks,addDays(todayISO(),1)):0;
    b.extraNote=!list.length?'Keine größeren Fehler gefunden, der Plan bleibt, wie er ist.':n?`${n} Extra-Block${n>1?'e':''} in deinen Lernplan gelegt: ${list.map(x=>x.topic).join(', ')}.`:`Unter „Noch einmal üben“ eingetragen: ${list.map(x=>x.topic).join(', ')}.`;
    save();
  }catch(e){ b.extraNote=''; }
  render();
};

/* Ergebnisse aus Lernblöcken */
const P_blockDone=blockDone, P_blockAgain=blockAgain;
blockDone=function(){ const b=ui.block; if(b){ record(subj(),b.task.topic||b.task.title,b.solo?1:.85); if(!allTasks(subj()).some(t=>t.id===b.task.id)) logAct(+b.task.minutes||10); } return P_blockDone.apply(this,arguments); };
blockAgain=function(){ const b=ui.block; if(b) record(subj(),b.task.topic||b.task.title,.3); return P_blockAgain.apply(this,arguments); };
const P_answerQuiz=answerQuiz;
answerQuiz=function(k){ const q=ui.quiz; if(q&&q.qs&&q.answered==null){ q.log=q.log||{}; q.log[q.i]=k; record(subj(),q.topic,k===q.qs[q.i].correct?1:0); if(q.i===q.qs.length-1) logAct(ui.activeTask?0:5); } return P_answerQuiz.apply(this,arguments); };

/* ---------- 4 Karteikarten 1 bis 5 mit Wiederholung in Abständen ---------- */
const INTERVAL={1:0,2:1,3:2,4:4,5:8};
function deck(s){ return s.deck=s.deck||[]; }
function addToDeck(s,cards,topic){
  const d=deck(s); let n=0;
  cards.forEach(c=>{ if(!c||!c.front) return; const e=d.find(x=>norm(x.front)===norm(c.front)); if(e){ e.back=c.back||e.back; c._id=e.id; } else { const id=uid(); d.push({id,front:c.front,back:c.back||'',topic:topic||c.topic||'',rate:0,due:todayISO()}); c._id=id; n++; } });
  return n;
}
function dueCards(s){ const t=todayISO(); return deck(s).filter(c=>c.due<=t); }
const P_startCards=startCards;
startCards=async function(topic){
  clearPlus(); await P_startCards.apply(this,arguments);
  const s=subj(); if(ui.cards?.cards?.length){ ui.cards.cards.forEach(c=>c.topic=topic||''); addToDeck(s,ui.cards.cards,topic); ui.cards.topic=topic||''; save(); }
};
function startDue(){
  const s=subj(); const due=dueCards(s);
  if(!due.length) return toast(deck(s).length?'Heute ist keine Karte fällig. Gut gemacht.':'Noch keine Karten. Erstelle zuerst Karteikarten oder Vokabeln vom Foto.');
  clearPlus(); ui.quiz=null; ui.block=null; ui.tab='lernen';
  ui.cards={cards:shuffle(due).slice(0,30).map(c=>({front:c.front,back:c.back,_id:c.id,topic:c.topic})),i:0,flip:false,known:0,unknown:[],due:true};
  render();
}
function rateCard(r){
  const s=subj(), k=ui.cards, c=k.cards[k.i]; if(!c) return;
  const e=deck(s).find(x=>x.id===c._id)||deck(s).find(x=>norm(x.front)===norm(c.front));
  if(e){ e.rate=r; let due=addDays(todayISO(),INTERVAL[r]); if(s.examDate&&r>=3&&due>=s.examDate&&daysUntil(s.examDate)>1) due=addDays(s.examDate,-1); e.due=due; }
  record(s,c.topic||k.topic||'',(r-1)/4);
  if(r>=4) k.known++; else k.unknown.push(c);
  if(r<=2&&(c._rq||0)<2) k.cards.push({...c,_rq:(c._rq||0)+1});
  k.i++; k.flip=false;
  if(k.i>=k.cards.length) logAct(ui.activeTask?0:5);
  save(); render();
}
const RATE_TXT=[[1,'Keine Ahnung'],[2,'Kaum'],[3,'Mit Mühe'],[4,'Gut'],[5,'Sofort']];

/* ---------- 5 Einsprechen und 6 Vorlesen ---------- */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
let rec=null, recTarget=null;
function dictate(targetId,btn){
  if(!SR) return toast('Dein Browser kann leider keine Sprache erkennen. Am iPad geht es in Safari.');
  if(rec){ rec.stop(); return; }
  const el=document.getElementById(targetId); if(!el) return;
  const s=subj(); rec=new SR(); rec.lang=targetId==='chatin'?'de-DE':(window._dictLang||langOf(s)); rec.interimResults=true; rec.continuous=true; recTarget=el;
  const base=el.value?el.value.replace(/\s*$/,' '):''; let finalTxt='';
  rec.onresult=e=>{ let interim=''; for(let i=e.resultIndex;i<e.results.length;i++){ const t=e.results[i][0].transcript; if(e.results[i].isFinal) finalTxt+=t+' '; else interim+=t; } el.value=base+finalTxt+interim; el.dispatchEvent(new Event('input')); };
  rec.onerror=e=>{ if(e.error==='not-allowed') toast('Bitte das Mikrofon erlauben.'); };
  rec.onend=()=>{ rec=null; document.querySelectorAll('.plus-mic').forEach(b=>{ b.classList.remove('on'); b.innerHTML=ic('mic')+'Sprechen'; }); };
  rec.start(); btn.classList.add('on'); btn.innerHTML=ic('stop')+'Stopp';
}
let speaking=null;
function speak(text,lang,btn){
  if(!window.speechSynthesis) return toast('Vorlesen geht in diesem Browser nicht.');
  if(speaking===btn&&speechSynthesis.speaking){ speechSynthesis.cancel(); return; }
  speechSynthesis.cancel();
  const u=new SpeechSynthesisUtterance(plain(text)); u.lang=lang||'de-DE'; u.rate=.95;
  const v=speechSynthesis.getVoices().find(v=>v.lang.replace('_','-').startsWith(u.lang.slice(0,2))&&/premium|enhanced|natural/i.test(v.name))||speechSynthesis.getVoices().find(v=>v.lang.replace('_','-')===u.lang);
  if(v) u.voice=v;
  const reset=()=>{ if(btn){ btn.classList.remove('on'); btn.innerHTML=ic('speaker')+'Vorlesen'; } speaking=null; };
  u.onend=reset; u.onerror=reset; speaking=btn;
  if(btn){ btn.classList.add('on'); btn.innerHTML=ic('stop')+'Stopp'; }
  speechSynthesis.speak(u);
}
function textOf(m){ const c=m.cloneNode(true); c.querySelectorAll('.plus-mini,button').forEach(b=>b.remove()); return c.innerText; }
function speakBtn(getText,lang){ const b=document.createElement('button'); b.className='plus-mini'; b.type='button'; b.innerHTML=ic('speaker')+'Vorlesen'; b.onclick=e=>{ e.stopPropagation(); speak(getText(),lang,b); }; return b; }
function micBtn(targetId){ const b=document.createElement('button'); b.className='ghost small plus-mic'; b.type='button'; b.innerHTML=ic('mic')+'Sprechen'; b.title='Antwort einsprechen'; b.onclick=()=>dictate(targetId,b); return b; }
function speakCard(side){ const s=subj(), c=ui.cards?.cards?.[ui.cards.i]; if(!c) return; speak(side==='back'?c.back:c.front, side==='back'?'de-DE':langOf(s), document.getElementById('cardspeak')); }

/* ---------- 7 Tipp-Leiter im Chat ---------- */
let chatting=false;
const P_tutorSystem=tutorSystem;
tutorSystem=function(s){
  let t=P_tutorSystem.apply(this,arguments);
  if(chatting){ const c=currentContext(); if(c) t=t.replace('=== UNTERRICHTSMATERIAL ===',c+'\n\n=== UNTERRICHTSMATERIAL ==='); }
  if(chatting&&state.hintLadder!==false) t=t.replace('=== UNTERRICHTSMATERIAL ===',`TIPP-LEITER (wichtig): Wenn der Schüler eine Aufgabe oder Übung gelöst haben will, verrate die Lösung nicht sofort. Gehe in Stufen vor:
Stufe 1: eine Rückfrage oder ein Denkanstoß, was er schon weiß.
Stufe 2 (wenn er „nächster Tipp“ schreibt oder nicht weiterkommt): ein konkreter Hinweis auf den nächsten Schritt.
Stufe 3: ein ähnliches, durchgerechnetes Beispiel oder ein Satzanfang.
Erst wenn er ausdrücklich „Lösung“ schreibt, zeig die vollständige Lösung mit Erklärung.
Beende jede Tipp-Antwort mit einer kurzen Frage, die ihn selbst weitermachen lässt. Reine Wissensfragen („Was ist …?“) beantwortest du direkt.

=== UNTERRICHTSMATERIAL ===`);
  return t;
};

/* Was gerade auf dem Bildschirm offen ist, bekommt die KI im Chat automatisch mit */
function currentContext(){
  const s=subj(); if(!s) return '';
  const L=[]; const letters='ABCD';
  const q=ui.quiz;
  if(q&&q.qs){
    const cur=Math.min(q.i,q.qs.length-1);
    L.push(`Der Schüler macht gerade ein Quiz${q.topic?' zum Thema „'+q.topic+'“':''} mit ${q.qs.length} Fragen. ${q.i>=q.qs.length?'Das Quiz ist fertig, Ergebnis: '+q.score+' von '+q.qs.length+' richtig.':'Er ist bei Frage '+(q.i+1)+' von '+q.qs.length+'.'}`);
    q.qs.forEach((x,i)=>{
      if(i>cur) return;
      const a=i===q.i?q.answered:(q.log||{})[i];
      L.push(`Frage ${i+1}: ${x.q}\n  Antworten: ${x.options.map((o,k)=>letters[k]+') '+o).join('  ')}\n  Richtig: ${letters[x.correct]}) ${x.options[x.correct]}`+
        (a!=null?`\n  Gewählt: ${letters[a]}) ${x.options[a]} (${a===x.correct?'richtig':'falsch'})`:i===q.i?'\n  Noch nicht beantwortet. Verrate die Lösung nicht, gib erst Tipps.':'')+
        (x.explain&&(a!=null||i<q.i)?`\n  Erklärung in der App: ${x.explain}`:''));
    });
    L.push('Wenn der Schüler „diese Frage“, „die Aufgabe“ oder „Frage 2“ sagt, meint er diese Quizfragen. Frag nicht nach, welche Aufgabe gemeint ist.');
  }
  const k=ui.cards;
  if(k&&k.cards){ const c=k.cards[Math.min(k.i,k.cards.length-1)]; if(c) L.push(`Der Schüler lernt gerade Karteikarten (Karte ${Math.min(k.i+1,k.cards.length)} von ${k.cards.length}). Aktuelle Karte: Vorderseite „${c.front}“, Rückseite „${c.back}“${k.flip?' (umgedreht)':' (noch nicht umgedreht, Rückseite nicht verraten)'}.`); }
  const z=ui.cloze;
  if(z&&z.data){ L.push(`Der Schüler bearbeitet gerade einen Lückentext „${z.data.titel||''}“:\n${z.data.text}\n`+z.data.luecken.map(l=>`Lücke ${l.n}: Lösung „${String(l.loesung).split('|')[0]}“, Eingabe des Schülers: „${z.answers[l.n]||''}“${z.checked?(clozeOk(l.n)?' (richtig)':' (falsch)'):''}`).join('\n')+(z.checked?'':'\nNoch nicht geprüft: Lösungen nicht verraten, nur Tipps.')); }
  const m=ui.match;
  if(m&&m.pairs) L.push('Der Schüler spielt gerade das Zuordnen-Spiel mit diesen Paaren: '+m.pairs.map(p=>p.a+' = '+p.b).join('; ')+'.');
  const b=ui.block;
  if(b&&b.data) L.push(`Der Schüler arbeitet gerade an einem Lernblock „${b.task.title}“.\nAufgabe: ${b.data.aufgabe}\nZiel: ${b.data.ziel||''}\nMusterlösung (nur für dich, nicht sofort verraten): ${b.data.loesung||''}`+(b.answer?`\nSeine bisherige Antwort: ${b.answer}`:'')+(b.feedback?`\nKorrektur der App: ${b.feedback}`:''));
  if(ui.activeTask){ const t=allTasks(s).find(x=>x.id===ui.activeTask); if(t) L.push(`Aktuelle Aufgabe aus dem Lernplan: „${t.title}“${t.topic?', Thema '+t.topic:''}${t.goal?', Ziel: '+t.goal:''}.`); }
  return L.length?'=== WAS DER SCHÜLER GERADE OFFEN HAT ===\n'+L.join('\n')+'\nBeziehe dich direkt darauf.':'';
}
const P_sendChat=sendChat;
sendChat=async function(){ chatting=true; const p=P_sendChat.apply(this,arguments); chatting=false; return p; };
function toggleLadder(){ state.hintLadder=state.hintLadder===false; save(); render(); }

/* ---------- 8 Zuordnen-Spiel ---------- */
let matchTick=null;
async function startMatch(topic){
  const s=subj(); clearPlus(); ui.quiz=null; ui.cards=null; ui.block=null; ui.tab='lernen';
  let pool=deck(s).filter(c=>c.back&&c.back.length<90&&(!topic||GENERAL(topic)||sameTopic(c.topic,topic)));
  if(pool.length<4) pool=deck(s).filter(c=>c.back&&c.back.length<90);
  if(pool.length<4){
    if(!aiReady()){ aiModal(); return; }
    ui.match={loading:true,topic}; render();
    try{
      const out=await askAI(tutorSystem(s),[{role:'user',content:`Erstelle 8 Paare zum Zuordnen${topic&&!GENERAL(topic)?' zum Thema „'+topic+'“':' zum gesamten Stoff'}: links ein Begriff, eine Vokabel oder eine Regel (höchstens 5 Wörter), rechts die passende Bedeutung oder Erklärung (höchstens 8 Wörter). Antworte NUR mit JSON: [{"front":"...","back":"..."}]`}],1500);
      const cards=parseJSON(out); addToDeck(s,cards,topic); save();
      pool=deck(s).filter(c=>cards.some(x=>norm(x.front)===norm(c.front)));
    }catch(e){ toast('Fehler: '+e.message); ui.match=null; render(); return; }
  }
  const pairs=shuffle(pool).slice(0,6).map(c=>({id:c.id,a:c.front,b:c.back,topic:c.topic}));
  ui.match={topic,pairs,left:shuffle(pairs.map(p=>p.id)),right:shuffle(pairs.map(p=>p.id)),sel:null,done:[],wrong:0,start:Date.now(),bad:null};
  render(); clearInterval(matchTick); matchTick=setInterval(()=>{ const el=document.getElementById('matchtime'); if(!el||!ui.match||ui.match.end){ clearInterval(matchTick); return; } el.textContent=matchTime(); },250);
}
function matchTime(){ const m=ui.match; const sec=((m.end||Date.now())-m.start)/1000+m.wrong*2; return sec.toFixed(1).replace('.',',')+' s'; }
function matchPick(side,id){
  const m=ui.match; if(m.done.includes(id)) return;
  if(!m.sel||m.sel.side===side){ m.sel={side,id}; m.bad=null; return render(); }
  if(m.sel.id===id){ m.done.push(id); m.sel=null; m.bad=null; }
  else { m.wrong++; m.bad={side,id}; m.sel=null; const p=m.pairs.find(p=>p.id===id); if(p) record(subj(),p.topic,0); }
  if(m.done.length===m.pairs.length){
    m.end=Date.now(); const s=subj(); const t=((m.end-m.start)/1000+m.wrong*2);
    m.pairs.forEach(p=>record(s,p.topic||m.topic,m.wrong?Math.max(.4,1-m.wrong*.1):1));
    m.best=s.matchBest; if(!s.matchBest||t<s.matchBest){ s.matchBest=t; m.record=true; }
    logAct(ui.activeTask?0:3); save();
  }
  render();
}
function viewMatch(){
  const m=ui.match;
  if(m.loading) return `<div class="card row"><span class="spinner"></span>Paare werden erstellt</div>`;
  if(m.end) return `<div class="card" style="text-align:center;padding:34px"><div class="eyebrow">Geschafft</div><div style="font-family:var(--serif);font-size:46px;line-height:1">${matchTime()}</div><p class="muted">${m.wrong?m.wrong+' Fehler (je 2 Sekunden Strafe)':'Ohne Fehler'}${m.record?'. Neue Bestzeit.':subj().matchBest?'. Bestzeit: '+subj().matchBest.toFixed(1).replace('.',',')+' s':''}</p><div class="row" style="justify-content:center"><button class="ghost" onclick="ui.match=null;render()">Schließen</button><button class="ghost" onclick="startMatch(ui.match.topic)">${ic('refresh')}Noch eine Runde</button>${ui.activeTask?`<button onclick="finishActiveTask()">${ic('check')}Aufgabe abhaken</button>`:''}</div></div>`;
  const by=id=>m.pairs.find(p=>p.id===id);
  const cls=(side,id)=>[m.done.includes(id)?'gone':'',m.sel&&m.sel.side===side&&m.sel.id===id?'sel':'',m.bad&&m.bad.side===side&&m.bad.id===id?'bad':''].join(' ');
  return `<div class="card"><div class="row between"><span class="eyebrow" style="margin:0">Zuordnen · ${m.done.length} von ${m.pairs.length}</span><span style="font-family:var(--serif);font-size:22px;font-variant-numeric:tabular-nums" id="matchtime">${matchTime()}</span></div>
    <p class="sub" style="margin:4px 0 0">Tippe links einen Begriff und rechts die passende Bedeutung an. Jeder Fehler kostet 2 Sekunden.</p>
    <div class="match">${m.left.map((id,i)=>`<button class="${cls('a',id)}" onclick="matchPick('a','${id}')">${esc(by(id).a)}</button><button class="${cls('b',m.right[i])}" onclick="matchPick('b','${m.right[i]}')">${esc(by(m.right[i]).b)}</button>`).join('')}</div></div>`;
}

/* ---------- 9 Lückentext ---------- */
async function startCloze(topic){
  const s=subj(); if(!aiReady()){ aiModal(); return; }
  clearPlus(); ui.quiz=null; ui.cards=null; ui.block=null; ui.tab='lernen';
  ui.cloze={loading:true,topic:topic||''}; render();
  try{
    const out=await askAI(tutorSystem(s),[{role:'user',content:`Erstelle einen Lückentext${topic&&!GENERAL(topic)?' zum Thema „'+topic+'“':' zum Stoff der Klassenarbeit'}, wie er in einer Klassenarbeit vorkommen könnte. 5 bis 8 Sätze, 8 Lücken. Lücken sind wichtige Fachbegriffe, Vokabeln, Formen oder Zahlen, je ein bis drei Wörter. Markiere jede Lücke im Text als [[1]], [[2]] usw. Gib bei mehreren richtigen Antworten alle mit | getrennt an.
Antworte NUR mit JSON: {"titel":"kurzer Titel","text":"Text mit [[1]] ...","luecken":[{"n":1,"loesung":"Wort|anderes Wort","tipp":"kleiner Hinweis, ohne die Lösung zu verraten"}]}`}],2500);
    const d=parseJSON(out); if(!d.text||!(d.luecken||[]).length) throw new Error('Der Lückentext kam unvollständig an. Bitte noch einmal.');
    ui.cloze={topic:topic||'',data:d,answers:{},checked:false,tips:{}};
  }catch(e){ toast('Fehler: '+e.message); ui.cloze=null; }
  render();
}
function clozeOk(n){ const c=ui.cloze, l=c.data.luecken.find(x=>+x.n===+n); const a=norm(c.answers[n]); return !!l&&!!a&&String(l.loesung).split('|').some(x=>norm(x)===a); }
function checkCloze(){
  const c=ui.cloze; document.querySelectorAll('.cloze input').forEach(i=>c.answers[i.dataset.n]=i.value);
  c.checked=true; const s=subj(); const right=c.data.luecken.filter(l=>clozeOk(l.n)).length;
  c.score=right; record(s,c.topic,right/c.data.luecken.length); logAct(ui.activeTask?0:5); save(); render();
}
function viewCloze(){
  const c=ui.cloze;
  if(c.loading) return `<div class="card row"><span class="spinner"></span>Lückentext wird erstellt</div>`;
  const d=c.data;
  const body=esc(d.text).replace(/\[\[(\d+)\]\]/g,(m,n)=>{
    const l=d.luecken.find(x=>+x.n===+n); const ok=c.checked&&clozeOk(n);
    return `<input data-n="${n}" value="${esc(c.answers[n]||'')}" class="${c.checked?(ok?'right':'wrong'):''}" ${c.checked?'readonly':''} autocomplete="off" autocapitalize="off" spellcheck="false" oninput="ui.cloze.answers[${n}]=this.value" style="width:${Math.max(110,Math.min(240,String(l?.loesung||'').split('|')[0].length*11+30))}px">${c.checked&&!ok&&l?`<span class="sol">${esc(String(l.loesung).split('|')[0])}</span>`:''}`;
  });
  const total=d.luecken.length;
  return `<div class="card"><div class="row between"><span class="eyebrow" style="margin:0">Lückentext${c.topic&&!GENERAL(c.topic)?' · '+esc(c.topic):''}</span>${c.checked?`<span class="sub">${c.score} von ${total} richtig</span>`:''}</div>
    <h3 style="font-size:17px;margin-top:6px">${esc(d.titel||'')}</h3>
    <div class="cloze">${body.replace(/\n/g,'<br>')}</div>
    ${!c.checked?`<details class="fold" style="margin-top:12px"><summary>Tipps</summary><div class="body">${d.luecken.map(l=>`<div><b>${l.n}.</b> ${esc(l.tipp||'')}</div>`).join('')}</div></details>`:''}
    <div class="row end" style="margin-top:14px">${c.checked?`<button class="ghost" onclick="ui.cloze=null;render()">Schließen</button><button class="ghost" onclick="startCloze(ui.cloze.topic)">${ic('refresh')}Neuer Lückentext</button>${ui.activeTask?`<button onclick="finishActiveTask()">${ic('check')}Aufgabe abhaken</button>`:''}`:`<button class="ghost" onclick="ui.cloze=null;render()">Abbrechen</button><button onclick="checkCloze()">${ic('check')}Prüfen</button>`}</div></div>`;
}

/* ---------- 12 Vokabeln vom Foto ---------- */
function vocabPhoto(){
  const inp=document.createElement('input'); inp.type='file'; inp.accept='image/*'; inp.setAttribute('capture','environment');
  inp.onchange=()=>inp.files[0]&&readVocab(inp.files[0]); inp.click();
}
async function readVocab(file){
  const s=subj(); if(!aiReady()){ aiModal(); return; }
  clearPlus(); ui.quiz=null; ui.cards=null; ui.block=null; ui.tab='lernen'; ui.vocab={loading:true}; render();
  try{
    const img=await readImage(file,1800);
    const out=await askAI('Du liest Vokabellisten aus Schulbüchern ab. Antworte nur mit JSON, ohne Emojis.',[{role:'user',content:`Lies alle Vokabeln auf diesem Foto genau ab (Fach: ${s.name}). Vorderseite: das Wort in der Fremdsprache, bei Verben mit wichtigen Formen (bei Latein z. B. Stammformen, bei Substantiven Genitiv und Genus), so wie es im Buch steht. Rückseite: die deutsche Bedeutung. Lass Beispielsätze weg. Wenn etwas unleserlich ist, lass es weg. Antworte NUR mit JSON: [{"front":"...","back":"..."}]`,images:[img]}],4000);
    const list=parseJSON(out).filter(x=>x&&x.front);
    if(!list.length) throw new Error('Auf dem Foto wurden keine Vokabeln gefunden.');
    ui.vocab={list:list.map(x=>({...x,on:true}))};
  }catch(e){ toast('Fehler: '+e.message); ui.vocab=null; }
  render();
}
function viewVocab(){
  const v=ui.vocab;
  if(v.loading) return `<div class="card row"><span class="spinner"></span>Vokabeln werden vom Foto gelesen</div>`;
  return `<div class="card"><div class="row between"><h3 style="margin:0">${v.list.length} Vokabeln erkannt</h3><span class="sub">Bitte kurz prüfen und bei Bedarf verbessern</span></div>
    <div style="margin-top:10px">${v.list.map((x,i)=>`<div class="vocab-row"><input type="checkbox" ${x.on?'checked':''} onchange="ui.vocab.list[${i}].on=this.checked"><input value="${esc(x.front)}" oninput="ui.vocab.list[${i}].front=this.value"><input value="${esc(x.back)}" oninput="ui.vocab.list[${i}].back=this.value"></div>`).join('')}</div>
    <div class="row end" style="margin-top:14px"><button class="ghost" onclick="ui.vocab=null;render()">Verwerfen</button><button onclick="saveVocab()">${ic('cards')}Als Karteikarten speichern und lernen</button></div></div>`;
}
function saveVocab(){
  const s=subj(); const list=ui.vocab.list.filter(x=>x.on&&x.front.trim());
  const n=addToDeck(s,list.map(x=>({front:x.front.trim(),back:x.back.trim()})),'Vokabeln'); save(); ui.vocab=null;
  toast(n?n+' neue Karten gespeichert':'Die Karten gab es schon');
  ui.cards={cards:shuffle(list).map(x=>({front:x.front.trim(),back:x.back.trim(),topic:'Vokabeln'})),i:0,flip:false,known:0,unknown:[],topic:'Vokabeln'};
  ui.cards.cards.forEach(c=>{ const e=deck(s).find(d=>norm(d.front)===norm(c.front)); if(e) c._id=e.id; });
  render();
}

/* ---------- 13 Lernzettel zum Ausdrucken ---------- */
async function makeSheet(){
  const s=subj(); if(!aiReady()){ aiModal(); return; }
  modal(`<h2>Lernzettel</h2><div class="row"><span class="spinner"></span>Der Lernzettel wird geschrieben</div>`);
  try{
    const weak=(s.weakSpots||[]).map(w=>w.topic+(w.note?' ('+w.note+')':'')).join('; ');
    const R=readiness(s); const low=R.rows.filter(r=>r.v<.6).map(r=>r.topic).join(', ');
    const out=await askAI(tutorSystem(s),[{role:'user',content:`Schreib einen Lernzettel für die Klassenarbeit, der auf eine DIN-A4-Seite passt (höchstens etwa 350 Wörter).
Aufbau: für jedes Thema eine Überschrift mit ### und darunter die wichtigsten Regeln, Begriffe, Formeln oder Vokabeln als kurze Stichpunkte, je mit einem Mini-Beispiel.
Zum Schluss ### Darauf achten: die typischen Fehler des Schülers${weak?': '+weak:''}${low?'. Noch unsicher: '+low:''}.
Kein Einleitungssatz, keine Emojis, keine Tabellen.`,images:matImages(s,2)}],2500);
    s.sheet={text:out.trim(),date:todayISO()}; save(); showSheet();
  }catch(e){ closeModal(); toast('Fehler: '+e.message); }
}
function showSheet(){
  const s=subj(); if(!s.sheet) return makeSheet();
  modal(`<div class="row between"><h2 style="margin:0">Lernzettel ${esc(s.name)}</h2><span class="sub">vom ${fmtDate(s.sheet.date)}</span></div>
  <div class="feedback" style="max-height:52vh;overflow:auto">${md(s.sheet.text)}</div>
  <p class="hint">Beim Drucken kannst du auch „Als PDF sichern“ wählen. Am iPad: Teilen, dann Drucken, dann mit zwei Fingern auf die Vorschau zoomen und als PDF sichern.</p>
  <div class="row between" style="margin-top:14px"><button class="ghost" onclick="makeSheet()">${ic('refresh')}Neu schreiben</button><div class="row"><button class="ghost" onclick="closeModal()">Schließen</button><button onclick="printSheet()">${ic('print')}Drucken oder als PDF</button></div></div>`);
}
function printSheet(){
  const s=subj(); const p=document.getElementById('printarea');
  p.innerHTML=`<h1>Lernzettel ${esc(s.name)}</h1><div class="meta">${s.examDate?'Klassenarbeit am '+fmtDate(s.examDate)+' · ':''}Ziel: Note ${esc(s.targetGrade||'–')} · LernPilot</div>${md(s.sheet.text)}`;
  const old=document.title; document.title='Lernzettel '+s.name; window.print(); setTimeout(()=>document.title=old,1000);
}

/* ---------- 14 Kalenderdatei ---------- */
function calModal(){
  const s=subj(); if(!s.plan) return toast('Erstelle zuerst einen Lernplan.');
  const t=state.calTime||'16:00';
  modal(`<h2>Lernblöcke in den Kalender</h2><p class="muted" style="margin-top:0">Die App macht eine Kalenderdatei mit einem Termin pro Lerntag und der Klassenarbeit. Am iPad öffnest du sie und tippst auf „Alle hinzufügen“.</p>
  <div class="grid2" style="margin-top:14px"><div><label>Uhrzeit zum Lernen</label><input type="time" id="cal_t" value="${t}"></div>
  <div><label>Erinnerung</label><select id="cal_a">${[['0','keine'],['10','10 Minuten vorher'],['30','30 Minuten vorher'],['60','1 Stunde vorher']].map(([v,l])=>`<option value="${v}" ${String(state.calAlarm??'10')===v?'selected':''}>${l}</option>`).join('')}</select></div></div>
  <p class="hint">Wenn du den Plan später neu erstellst, lösch die alten Termine im Kalender, bevor du die neue Datei öffnest.</p>
  <div class="row end" style="margin-top:18px"><button class="ghost" onclick="closeModal()">Abbrechen</button><button onclick="downloadIcs()">${ic('download')}Kalenderdatei laden</button></div>`);
}
function icsEsc(t){ return String(t||'').replace(/\\/g,'\\\\').replace(/;/g,'\\;').replace(/,/g,'\\,').replace(/\r?\n/g,'\\n'); }
function icsFold(l){ const out=[]; let cur=''; for(const ch of l){ if(new TextEncoder().encode(cur+ch).length>73){ out.push(cur); cur=' '+ch; } else cur+=ch; } out.push(cur); return out.join('\r\n'); }
function icsStamp(iso,hm){ return iso.replace(/-/g,'')+'T'+hm.replace(':','')+'00'; }
function downloadIcs(){
  const s=subj(); const t=document.getElementById('cal_t').value||'16:00'; const al=+document.getElementById('cal_a').value;
  state.calTime=t; state.calAlarm=String(al); save();
  const now=new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';
  const L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//LernPilot//DE','CALSCALE:GREGORIAN','METHOD:PUBLISH','X-WR-CALNAME:LernPilot '+icsEsc(s.name)];
  const alarm=al?['BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:Lernen','TRIGGER:-PT'+al+'M','END:VALARM']:[];
  let n=0;
  s.plan.days.filter(d=>d.date>=todayISO()).forEach(d=>{
    const open=d.tasks.filter(x=>!x.done); if(!open.length) return;
    const mins=Math.max(10,open.reduce((a,x)=>a+(+x.minutes||0),0));
    const [h,m]=t.split(':').map(Number); const endM=h*60+m+mins; const end=String(Math.min(23,Math.floor(endM/60))).padStart(2,'0')+':'+String(endM>=24*60?59:endM%60).padStart(2,'0');
    L.push('BEGIN:VEVENT','UID:lp-'+s.id+'-'+d.date+'@lernpilot','DTSTAMP:'+now,'DTSTART:'+icsStamp(d.date,t),'DTEND:'+icsStamp(d.date,end),
      'SUMMARY:'+icsEsc('Lernen: '+s.name+' ('+mins+' Min)'),'DESCRIPTION:'+icsEsc(open.map(x=>'- '+x.title+' ('+x.minutes+' Min)').join('\n')+'\n\nIn LernPilot öffnen: '+location.href.split('#')[0]),...alarm,'END:VEVENT'); n++;
  });
  if(s.examDate) L.push('BEGIN:VEVENT','UID:lp-'+s.id+'-arbeit@lernpilot','DTSTAMP:'+now,'DTSTART;VALUE=DATE:'+s.examDate.replace(/-/g,''),'DTEND;VALUE=DATE:'+addDays(s.examDate,1).replace(/-/g,''),'SUMMARY:'+icsEsc('Klassenarbeit '+s.name),'DESCRIPTION:'+icsEsc('Ziel: Note '+(s.targetGrade||'–')),'END:VEVENT');
  L.push('END:VCALENDAR');
  const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([L.map(icsFold).join('\r\n')+'\r\n'],{type:'text/calendar'})); a.download='lernpilot-'+s.name.toLowerCase().replace(/[^a-z0-9äöüß]+/g,'-')+'.ics'; document.body.appendChild(a); a.click(); a.remove();
  closeModal(); toast(n+' Lerntermine'+(s.examDate?' und die Klassenarbeit':'')+' in der Datei');
}

/* ---------- 10 Lerntimer ---------- */
const TIMER_SETS=[[25,5],[15,3],[45,10]];
let timer=null, timerTick=null, audioCtx=null;
function beep(){ try{ audioCtx=audioCtx||new (window.AudioContext||window.webkitAudioContext)(); [0,.25,.5].forEach(o=>{ const g=audioCtx.createGain(), os=audioCtx.createOscillator(); os.frequency.value=660; os.connect(g); g.connect(audioCtx.destination); g.gain.setValueAtTime(.0001,audioCtx.currentTime+o); g.gain.exponentialRampToValueAtTime(.25,audioCtx.currentTime+o+.02); g.gain.exponentialRampToValueAtTime(.0001,audioCtx.currentTime+o+.2); os.start(audioCtx.currentTime+o); os.stop(audioCtx.currentTime+o+.22); }); }catch(e){} }
function timerModal(){
  const cur=state.timerSet||0;
  modal(`<h2>Lerntimer</h2><p class="muted" style="margin-top:0">Lernen und Pause wechseln sich ab. Die Lernzeit zählt für dein Wochenziel.</p>
  <div class="modes" style="margin-top:14px">${TIMER_SETS.map(([l,p],i)=>`<div class="mode ${cur===i?'sel':''}" onclick="state.timerSet=${i};save();timerModal()"><div class="ico">${ic('clock')}</div><b>${l} Minuten lernen</b><small>dann ${p} Minuten Pause</small></div>`).join('')}</div>
  <div class="row end" style="margin-top:20px"><button class="ghost" onclick="closeModal()">Abbrechen</button><button onclick="closeModal();startTimer()">${ic('play')}Starten</button></div>`);
}
function startTimer(){
  const [l,p]=TIMER_SETS[state.timerSet||0];
  try{ audioCtx=audioCtx||new (window.AudioContext||window.webkitAudioContext)(); audioCtx.resume?.(); }catch(e){}
  timer={learn:l,pause:p,phase:'learn',end:Date.now()+l*60000,left:null,rounds:0,counted:0};
  clearInterval(timerTick); timerTick=setInterval(tickTimer,500); drawTimer();
}
function countLearn(){ if(!timer||timer.phase!=='learn') return; const total=timer.learn*60000; const left=timer.left??Math.max(0,timer.end-Date.now()); const m=Math.floor((total-left)/60000)-timer.counted; if(m>0){ timer.counted+=m; if(!ui.activeTask){ const a=act(),d=todayISO(); a[d]=a[d]||{m:0,n:0}; a[d].m+=m; a[d].n++; save(); } } }
function tickTimer(){
  if(!timer||timer.left!=null) return drawTimer();
  countLearn();
  if(Date.now()>=timer.end){
    beep();
    if(timer.phase==='learn'){ timer.rounds++; timer.phase='pause'; timer.counted=0; timer.end=Date.now()+timer.pause*60000; toast('Pause. '+timer.pause+' Minuten durchatmen.'); }
    else { timer.phase='learn'; timer.counted=0; timer.end=Date.now()+timer.learn*60000; toast('Weiter geht es: '+timer.learn+' Minuten lernen.'); }
  }
  drawTimer();
}
function pauseTimer(){ if(!timer) return; if(timer.left==null){ countLearn(); timer.left=Math.max(0,timer.end-Date.now()); } else { timer.end=Date.now()+timer.left; timer.left=null; } drawTimer(); }
function stopTimer(){ countLearn(); clearInterval(timerTick); timer=null; drawTimer(); if(ui.view==='home') render(); }
function skipPhase(){ if(!timer) return; countLearn(); timer.left=null; timer.end=Date.now(); tickTimer(); }
function drawTimer(){
  let el=document.getElementById('plus-timer');
  if(!timer){ el?.remove(); return; }
  if(!el){ el=document.createElement('div'); el.id='plus-timer'; document.body.appendChild(el); }
  const ms=timer.left??Math.max(0,timer.end-Date.now()); const s=Math.ceil(ms/1000);
  const txt=String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
  el.className=timer.phase==='pause'?'pause':'';
  el.innerHTML=`<div><div class="ph">${timer.phase==='learn'?'Lernen':'Pause'}${timer.left!=null?' · angehalten':''}</div><div class="tm">${txt}</div></div>
    <button class="ghost small" title="${timer.left!=null?'Weiter':'Anhalten'}" onclick="pauseTimer()">${ic(timer.left!=null?'play':'pause')}</button>
    <button class="ghost small" title="${timer.phase==='learn'?'Pause jetzt':'Pause überspringen'}" onclick="skipPhase()">${ic('arrow')}</button>
    <button class="link small" title="Timer beenden" onclick="stopTimer()">${ic('x')}</button>`;
}

/* ---------- Ansichten erweitern ---------- */
function clearPlus(){ ui.match=null; ui.cloze=null; ui.vocab=null; clearInterval(matchTick); }
for(const fn of ['openBlock','startQuiz']){ const o=window[fn]; window[fn]=function(){ clearPlus(); return o.apply(this,arguments); }; }
const P_openSubject=openSubject; openSubject=function(){ clearPlus(); return P_openSubject.apply(this,arguments); };
const P_finishActiveTask=finishActiveTask; finishActiveTask=function(){ clearPlus(); return P_finishActiveTask.apply(this,arguments); };
const P_startTask=startTask;
startTask=function(sid,tid){
  const s=state.subjects.find(x=>x.id===sid); const t=allTasks(s||{}).find(x=>x.id===tid);
  if(t&&(t.type==='lueckentext'||t.type==='zuordnen')){
    ui.view='subject'; ui.subjectId=sid; ui.tab='lernen'; ui.activeTask=tid; ui.block=null; ui.quiz=null; ui.cards=null;
    return t.type==='lueckentext'?startCloze(t.topic||t.title):startMatch(t.topic||t.title);
  }
  return P_startTask.apply(this,arguments);
};

const P_taskRow=taskRow;
taskRow=function(s,t,showSubj){
  let h=P_taskRow.apply(this,arguments);
  const tags=(t.extra==='probe'?'<span class="tag" style="background:var(--bad-soft);color:var(--bad)">aus der Probearbeit</span> ':'')+(t.moved&&!t.done?'<span class="tag">nachgeholt</span> ':'');
  return tags?h.replace('<span class="meta">','<span class="meta">'+tags):h;
};

const P_tabPlan=tabPlan;
tabPlan=function(s){
  const h=P_tabPlan.apply(this,arguments); if(!s.plan) return h;
  const bar=`<div class="toolbar"><button class="ghost small" onclick="calModal()">${ic('calendar')}In den Kalender</button><button class="ghost small" onclick="showSheet()">${ic('print')}Lernzettel zum Ausdrucken</button><button class="ghost small" onclick="timerModal()">${ic('clock')}Lerntimer</button></div>`;
  return readyCard(s)+bar+h;
};

const P_tabLernen=tabLernen;
tabLernen=function(s){
  let h=P_tabLernen.apply(this,arguments);
  const due=dueCards(s).length;
  const extra=`<button class="ghost" onclick="startCloze()">${ic('gap')}Lückentext</button>
      <button class="ghost" onclick="startMatch()">${ic('pairs')}Zuordnen</button>
      <button class="ghost" onclick="startDue()">${ic('refresh')}Fällige Karten${due?' ('+due+')':''}</button>
      <button class="ghost" onclick="vocabPhoto()">${ic('camera')}Vokabeln vom Foto</button>
      <button class="ghost" onclick="showSheet()">${ic('print')}Lernzettel</button>
      <button class="ghost" onclick="timerModal()">${ic('clock')}Timer</button>`;
  const i=h.indexOf('</div>'); if(i>0) h=h.slice(0,i)+extra+h.slice(i);
  const mine=ui.match?viewMatch():ui.cloze?viewCloze():ui.vocab?viewVocab():'';
  if(mine){ const j=h.indexOf('</div>')+6; h=h.slice(0,j)+mine+h.slice(j); }
  if(ui.cards&&!ui.cards.loading){
    h=h.replace(/<div class="row" style="justify-content:center"><button class="ghost" onclick="cardAnswer\(false\)">[\s\S]*?Gewusst<\/button><\/div>/,
      `<p class="sub" style="text-align:center;margin:0 0 8px">Wie gut wusstest du es?</p><div class="rate">${RATE_TXT.map(([r,l])=>`<button onclick="rateCard(${r})">${r}<small>${l}</small></button>`).join('')}</div>`);
    h=h.replace('<span class="sub">Zum Umdrehen klicken</span>',`<span class="row" style="gap:4px"><span class="sub">Zum Umdrehen klicken</span><button class="plus-mini" id="cardspeak" onclick="speakCard(ui.cards.flip?'back':'front')">${ic('speaker')}Vorlesen</button></span>`);
    if(ui.cards.due) h=h.replace('<p class="muted">Karten gewusst</p>','<p class="muted">Karten gut gewusst. Die nächsten fälligen Karten kommen in den nächsten Tagen.</p>');
  }
  if(ui.block?.extraNote) h=h.replace('<div class="row between" style="margin-top:14px"><button class="link small"',`<div class="explain" style="margin-top:12px">${esc(ui.block.extraNote)}</div><div class="row between" style="margin-top:14px"><button class="link small"`);
  h=h.replace(/(<h3 style="margin:0">Fragen an [^<]*<\/h3>)/,`$1<span class="switch ${state.hintLadder!==false?'on':''}" style="margin-left:auto;margin-right:12px" onclick="toggleLadder()" title="Die KI gibt erst Tipps und die Lösung erst, wenn du danach fragst"><span class="tr"></span>Erst Tipps, dann Lösung</span>`);
  return h;
};

const P_viewHome=viewHome;
viewHome=function(){
  let h=P_viewHome.apply(this,arguments); if(!state.subjects.length) return h;
  const st=streak(), wm=weekMinutes(), goal=state.weekGoal||120, a=act(), w=weekStart();
  const days=['Mo','Di','Mi','Do','Fr','Sa','So'].map((n,i)=>{ const d=addDays(w,i); const on=a[d]&&(a[d].n>0||a[d].m>0); return `<span class="${on?'on':''}" title="${fmtDate(d)}">${n}</span>`; }).join('');
  const ready=state.subjects.filter(s=>s.examDate&&daysUntil(s.examDate)>=0).map(s=>{ const R=readiness(s); return `<div class="ready" style="cursor:pointer" onclick="openSubject('${s.id}')"><span><span class="sq" style="background:${s.color};display:inline-block;margin-right:7px"></span>${esc(s.name)}</span><div class="bar"><div style="width:${Math.round((R.all||0)*100)}%;background:${readyColor(R.all||0)}"></div></div><span class="sub" style="text-align:right">${R.enough?'Note '+gradeOf(R.all):'–'}</span></div>`; }).join('');
  const card=`<div class="grid2">
    <div class="card"><div class="row between" style="margin-bottom:10px"><h3 style="margin:0;display:flex;gap:8px;align-items:center">${ic('flag')}Serie und Wochenziel</h3><button class="link small" onclick="goalModal()">Ziel ändern</button></div>
      <div class="streak"><div><div style="font-family:var(--serif);font-size:34px;line-height:1">${st}</div><div class="sub">${st===1?'Tag':'Tage'} am Stück</div></div><div class="dots">${days}</div></div>
      <div class="row between sub" style="margin:14px 0 6px"><span>Diese Woche</span><span style="color:var(--ink);font-variant-numeric:tabular-nums">${wm} von ${goal} Min</span></div><div class="progress"><div style="width:${Math.min(100,Math.round(wm/goal*100))}%"></div></div>
      <div class="row" style="margin-top:14px"><button class="ghost small" onclick="timerModal()">${ic('clock')}Lerntimer starten</button></div></div>
    <div class="card"><h3 style="display:flex;gap:8px;align-items:center">${ic('gauge')}Wie bereit bist du?</h3>${ready||'<p class="muted">Trag bei deinen Fächern ein, wann die Arbeit ist.</p>'}<p class="hint">Grobe Notenprognose aus deinen Übungen.</p></div>
  </div>`;
  const k=h.indexOf('<div class="card"><h3>Fächer</h3>');
  return k>0?h.slice(0,k)+card+h.slice(k):h+card;
};
function goalModal(){
  modal(`<h2>Wochenziel</h2><label>Lernzeit pro Woche (Minuten)</label><input type="number" id="wg" min="15" step="15" value="${state.weekGoal||120}"><p class="hint">Zählt die Minuten von abgehakten Aufgaben und vom Lerntimer.</p>
  <div class="row end" style="margin-top:16px"><button class="ghost" onclick="closeModal()">Abbrechen</button><button onclick="state.weekGoal=Math.max(15,+document.getElementById('wg').value||120);save();closeModal();render()">Speichern</button></div>`);
}

/* Nach dem Zeichnen: Vorlesen, Sprechen, Tipp-Knöpfe */
const P_renderMain=renderMain;
renderMain=function(){
  if(!renderMain._busy){ renderMain._busy=true; try{ catchUp(); }finally{ renderMain._busy=false; } }
  const r=P_renderMain.apply(this,arguments);
  try{ decorate(); }catch(e){ console.warn(e); }
  return r;
};
function decorate(){
  const s=subj(); if(ui.view!=='subject'||!s) return;
  document.querySelectorAll('.chat .msg.ai').forEach(m=>{ if(!m.querySelector('.spinner')) m.appendChild(speakBtn(()=>textOf(m),'de-DE')); });
  document.querySelectorAll('.feedback, .explain, details.fold .body').forEach(m=>{ if(m.closest('.modal')) return; const b=speakBtn(()=>textOf(m),'de-DE'); b.style.float='right'; m.prepend(b); });
  const ans=document.getElementById('ans'); if(ans) ans.parentElement.querySelector('.row .row')?.prepend(micBtn('ans'));
  const ci=document.getElementById('chatin'); if(ci){ ci.after(micBtn('chatin')); }
  const chat=ui.chat[s.id]||[]; const last=chat[chat.length-1];
  if(state.hintLadder!==false&&last&&last.role==='assistant'&&!ui.busy&&!/^Fehler:/.test(last.content)){
    const c=document.querySelector('.chat'); if(c){ const row=document.createElement('div'); row.className='row'; row.style.alignSelf='flex-start';
      row.innerHTML=`<button class="ghost small" onclick="sendChat('Nächster Tipp, bitte.')">Nächster Tipp</button><button class="ghost small" onclick="sendChat('Zeig mir jetzt bitte die Lösung mit Erklärung.')">Lösung zeigen</button>`; c.appendChild(row); c.scrollTop=c.scrollHeight; }
  }
}

/* Beim Wechsel des Kontos den Stand für Serie und Wochenziel neu merken */
const P_enter=enter; enter=function(){ doneSnap=null; timer&&stopTimer(); const r=P_enter.apply(this,arguments); try{ doneSnap=snapDone(); snapKey=storeKey; }catch(e){} return r; };
try{ doneSnap=snapDone(); snapKey=storeKey; }catch(e){}
if(!document.querySelector('.app').hidden) render();
