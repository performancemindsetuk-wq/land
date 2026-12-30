const copy={belief:"Confidence grows when you recognise your strengths, trust your preparation and act with conviction, even when the outcome is uncertain.",attention:"Focus improves when you bring your attention back to the next action, rather than worrying about what has already happened or what might happen next.",response:"Composure is not about avoiding pressure. It is about noticing your response, resetting after setbacks and choosing what you do next."};document.querySelectorAll(".insight-tab").forEach(button=>button.addEventListener("click",()=>{document.querySelectorAll(".insight-tab").forEach(tab=>{const active=tab===button;tab.classList.toggle("active",active);tab.setAttribute("aria-selected",String(active));});document.getElementById("insight-copy").textContent=copy[button.dataset.insight];}));
const sportContent={
football:{label:"FOOTBALL",title:"Think clearly. Compete confidently. Respond to the game.",intro:"Football is full of changing situations, split second decisions and moments when confidence can shift. Mental training helps players stay connected to the next action.",points:[["Confidence on the ball","Trust your ability, make decisions with conviction and stay involved after a mistake."],["Focus and decision making","Scan, assess options and commit to the next action instead of dwelling on the last one."],["Composure under pressure","Manage nerves in key moments, recover quickly from setbacks and maintain concentration."],["Consistency and preparation","Build pre match routines, clear intentions and habits that support dependable performances."]]},
golf:{label:"GOLF",title:"Commit to the shot. Reset. Stay in your round.",intro:"Golf places a premium on patience, attention and commitment. Each shot is its own challenge, and the ability to let go of the previous one can shape the round.",points:[["Pre shot commitment","Create a repeatable routine, choose a clear target and commit to the shot."],["Managing frustration","Respond constructively to poor shots and avoid letting one hole define the next."],["Focus and course management","Stay present, make considered decisions and focus on the process rather than the score."],["Confidence under pressure","Prepare for important putts and difficult moments with calm, trust and a clear routine."]]},
other:{label:"OTHER SPORTS",title:"Build the mindset your sport demands.",intro:"The details vary between sports, but athletes can develop mental skills that transfer across training, competition and performance environments.",points:[["Confidence and self belief","Build trust in your preparation and approach competition with a clear sense of purpose."],["Attention and concentration","Recognise distractions and return your focus to the task, cue or decision that matters now."],["Pressure and emotional control","Understand your responses to pressure and practise ways to stay composed."],["Resilience and consistency","Learn from setbacks, reset effectively and develop routines that support repeatable performance."]]}
};
document.querySelectorAll(".sport-tab").forEach(button=>button.addEventListener("click",()=>{const data=sportContent[button.dataset.sport];if(!data)return;document.querySelectorAll(".sport-tab").forEach(tab=>{const active=tab===button;tab.classList.toggle("active",active);tab.setAttribute("aria-selected",String(active));});document.getElementById("sport-label").textContent=data.label;const visual=document.getElementById("sport-visual");if(visual)visual.classList.toggle("golf-mode",button.dataset.sport==="golf");document.getElementById("sport-title").textContent=data.title;document.getElementById("sport-intro").textContent=data.intro;document.getElementById("sport-points").innerHTML=data.points.map((point,index)=>'<article><b>'+String(index+1).padStart(2,"0")+'</b><h4>'+point[0]+'</h4><p>'+point[1]+'</p></article>').join("");}));


/* Coaching package spotlight and accessible all-packages view */
(()=>{
 const grid=document.getElementById("service-grid"),toggle=document.getElementById("service-view-toggle");
 if(!grid||!toggle)return;
 const cards=[...grid.querySelectorAll(".service-card")],prev=document.getElementById("service-prev"),next=document.getElementById("service-next"),position=document.getElementById("service-position"),controls=document.getElementById("service-carousel-controls");
 let active=0,all=false;
 const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 function render(){
  cards.forEach((card,i)=>{
   card.classList.toggle("is-focused",!all&&i===active);
   card.classList.toggle("is-before",!all&&i===(active+cards.length-1)%cards.length);
   card.classList.toggle("is-after",!all&&i===(active+1)%cards.length);
   card.setAttribute("aria-hidden","false");
   card.setAttribute("aria-current",String(!all&&i===active));
   card.tabIndex=all||i===active?0:-1;
  });
  grid.classList.toggle("all-packages",all);
  toggle.textContent=all?"Return to spotlight view":"View all packages";
  toggle.setAttribute("aria-pressed",String(all));
  controls.hidden=all;
  if(position)position.textContent=String(active+1).padStart(2,"0")+" / "+String(cards.length).padStart(2,"0");
 }
 function move(step){active=(active+step+cards.length)%cards.length;render();}
 prev?.addEventListener("click",()=>move(-1));next?.addEventListener("click",()=>move(1));
 cards.forEach((card,index)=>{
  card.addEventListener("click",event=>{
   if(all||index===active||event.target.closest("a,button,summary,input,textarea,select,label"))return;
   active=index;render();
  });
 });
 toggle.addEventListener("click",()=>{all=!all;render();});
 let startX=null;
 grid.addEventListener("touchstart",e=>{startX=e.changedTouches[0].clientX},{passive:true});
 grid.addEventListener("touchend",e=>{if(all||startX===null)return;const delta=e.changedTouches[0].clientX-startX;if(Math.abs(delta)>45)move(delta<0?1:-1);startX=null},{passive:true});
 document.addEventListener("keydown",e=>{if(all||!grid.contains(document.activeElement))return;if(e.key==="ArrowLeft")move(-1);if(e.key==="ArrowRight")move(1);});
 render();
})();


/* Evidence panels for confidence, focus, composure and consistency */
(()=>{
 const cards=[...document.querySelectorAll(".insight-pillar")];
 const panel=document.getElementById("pillar-evidence");if(!cards.length||!panel)return;
 const evidence={
 confidence:{kicker:"CONFIDENCE IN ACTION",title:"Confidence is more than feeling ready.",text:"It is the ability to trust your preparation, use constructive self talk and commit to the next action, even when the outcome is uncertain.",practice:"In coaching, Matt helps you identify the thoughts that support your performance and practise using them in realistic sporting situations.",stat:"32 studies",finding:"A meta analysis found a moderate positive effect of self talk interventions on sport performance. Practised self talk was more effective than simply being told to use it.",url:"https://pubmed.ncbi.nlm.nih.gov/26167788/"},
 focus:{kicker:"FOCUS WHEN IT MATTERS",title:"Bring your attention back to the next action.",text:"A mistake, the crowd, a decision or the score can pull attention away from the task. Refocusing means noticing the distraction and deliberately returning to a useful cue.",practice:"Matt can help you build simple focus cues and reset routines for the moments when your attention starts to drift, so you know what to do next rather than getting stuck in what just happened.",stat:"Mental skills training",finding:"Systematic review evidence supports psychological skills training as a promising approach. The authors also found that results were sensitive to study quality and outcome measures, so the evidence should be interpreted carefully.",url:"https://link.springer.com/article/10.1007/s40279-023-01931-z"},
 composure:{kicker:"COMPOSURE UNDER PRESSURE",title:"A difficult moment does not have to become a difficult game.",text:"Composure is not the absence of nerves or frustration. It is recognising your response, managing it and choosing a constructive next action after a setback.",practice:"Coaching develops practical ways to pause, reset, manage pressure and return attention to the job in front of you, rather than allowing one moment to shape the next.",stat:"24 studies · 853 athletes",finding:"A 2025 meta analysis of psychological interventions reported reduced competitive state anxiety. Differences between studies mean the result is encouraging, not a guarantee for every athlete.",url:"https://pubmed.ncbi.nlm.nih.gov/?term=Li+2025+competition+anxiety+athletes+meta-analysis"},
 consistency:{kicker:"CONSISTENCY OVER TIME",title:"Make good performance habits repeatable.",text:"Consistency is built through preparation, routines and deliberate practice of mental skills, not by expecting every performance to feel perfect.",practice:"Matt helps you develop repeatable pre performance routines, constructive self talk, imagery and review habits that fit your sport, age and goals.",stat:"86 studies · 3,593 athletes",finding:"A 2025 meta analysis of imagery research reported performance benefits across a wide range of sports and outcomes. Imagery is one useful tool within preparation, rather than a promise of identical results.",url:"https://pubmed.ncbi.nlm.nih.gov/40426460/"}
 };
 function select(card){const d=evidence[card.dataset.insight];if(!d)return;cards.forEach(c=>{const active=c===card;c.classList.toggle("is-active",active);c.setAttribute("aria-pressed",String(active));});document.getElementById("pillar-evidence-kicker").textContent=d.kicker;document.getElementById("pillar-evidence-title").textContent=d.title;document.getElementById("pillar-evidence-text").textContent=d.text;document.getElementById("pillar-evidence-practice").textContent=d.practice;document.getElementById("pillar-evidence-stat").textContent=d.stat;document.getElementById("pillar-evidence-finding").textContent=d.finding;document.getElementById("pillar-evidence-source").href=d.url;}
 cards.forEach(card=>{card.addEventListener("click",()=>select(card));card.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();select(card);}});});
})();


/* One-card-at-a-time swipe carousel: gesture advances directly to a centred tile */
(()=>{
 const rail=document.querySelector(".performance-story .performance-timeline");
 if(!rail)return;
 const cards=[...rail.querySelectorAll(".timeline-moment")];
 if(!cards.length)return;
 let active=Math.max(0,cards.findIndex(card=>card.classList.contains("is-current")));
 let startX=0,startY=0,startTime=0,pointerId=null;
 const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 rail.setAttribute("role","region");
 rail.setAttribute("aria-roledescription","carousel");
 rail.setAttribute("aria-label","Four performance moments. Swipe left or right to move one centred tile at a time.");
 rail.setAttribute("tabindex","0");
 function render(animate=true){
  cards.forEach((card,index)=>{
   const selected=index===active;
   card.classList.toggle("is-swipe-active",selected);
   card.setAttribute("aria-hidden",String(!selected));
   card.setAttribute("aria-current",String(selected));
   card.setAttribute("role","group");
   card.setAttribute("aria-roledescription","slide");
   card.setAttribute("aria-label","Moment "+(index+1)+" of "+cards.length+": "+(card.querySelector("h3")?.textContent?.trim()||"Performance moment"));
   card.inert=!selected;
  });
  rail.dataset.activeSlide=String(active+1);
  rail.style.setProperty("--active-slide",String(active));
 }
 function move(direction){active=Math.max(0,Math.min(cards.length-1,active+direction));render();}
 rail.addEventListener("pointerdown",event=>{
  if(event.pointerType==="mouse"&&event.button!==0)return;
  pointerId=event.pointerId;startX=event.clientX;startY=event.clientY;startTime=performance.now();
 });
 rail.addEventListener("pointerup",event=>{
  if(pointerId!==event.pointerId)return;
  const dx=event.clientX-startX,dy=event.clientY-startY,elapsed=performance.now()-startTime;
  pointerId=null;
  if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)*1.15)move(dx<0?1:-1);
 });
 rail.addEventListener("pointercancel",()=>{pointerId=null;});
 rail.addEventListener("keydown",event=>{
  if(event.key==="ArrowRight"||event.key==="ArrowLeft"){
   event.preventDefault();move(event.key==="ArrowRight"?1:-1);
  } else if(event.key==="Home"){event.preventDefault();active=0;render();}
  else if(event.key==="End"){event.preventDefault();active=cards.length-1;render();}
 });
 render(false);
})();