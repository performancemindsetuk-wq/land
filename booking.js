import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";
const db=createClient("https://ukxoyzagjlzuuahnlayz.supabase.co","sb_publishable_H17nOvCdkisxVEwIkYtqDw_0oj0Kfmp");
const $=id=>document.getElementById(id),tz="Europe/London";
const todayKey=()=>new Intl.DateTimeFormat("en-CA",{timeZone:tz,year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
const parseKey=k=>{const [y,m,d]=k.split("-").map(Number);return new Date(y,m-1,d,12);};
const monthKey=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0");
const dateLabel=k=>parseKey(k).toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long"});
const timeLabel=iso=>new Intl.DateTimeFormat("en-GB",{timeZone:tz,hour:"2-digit",minute:"2-digit",hour12:false}).format(new Date(iso));
const key=iso=>new Intl.DateTimeFormat("en-CA",{timeZone:tz,year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date(iso));
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function keepCalendarInView(){
 const calendar=$("booking-calendar");
 if(calendar)calendar.scrollIntoView({behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"start"});
}
const calendarAnchor=$("booking-calendar");
if(calendarAnchor){
 calendarAnchor.addEventListener("pointerenter",event=>{
  if(event.pointerType==="mouse"||event.pointerType==="pen")keepCalendarInView();
 });
 calendarAnchor.addEventListener("focusin",keepCalendarInView);
}
let month=new Date(new Date().getFullYear(),new Date().getMonth(),1),slots=[],day=todayKey(),chosen=null;
const currentMonth=()=>new Date(new Date().getFullYear(),new Date().getMonth(),1);
const period=t=>{const h=Number(timeLabel(t).slice(0,2));return h<10?"Early morning":h<12?"Late morning":h<14?"Lunchtime":h<18?"Afternoon":"Evening";};
async function load(){
 const now=new Date(),monthStart=new Date(month.getFullYear(),month.getMonth(),1),monthEnd=new Date(month.getFullYear(),month.getMonth()+1,1);
 $("calendar-month").textContent=month.toLocaleDateString("en-GB",{month:"long",year:"numeric"});
 $("month-prev").disabled=month<=currentMonth();
 $("calendar-days").innerHTML='<p class="calendar-loading">Checking available times…</p>';
 const from=new Date(monthStart.getTime()-86400000).toISOString(),to=new Date(monthEnd.getTime()+86400000).toISOString();
 const {data,error}=await db.from("available_booking_slots").select("id,starts_at,ends_at").gte("starts_at",from).lt("starts_at",to).order("starts_at");
 if(error){$("calendar-days").innerHTML='<p class="calendar-error">Availability is temporarily unavailable. Please try again shortly.</p>';slots=[];return;}
 slots=(data||[]).filter(s=>new Date(s.starts_at)>now&&key(s.starts_at).startsWith(monthKey(month)));
 draw();
 if(day&&monthKey(parseKey(day))===monthKey(month)&&day>=todayKey())showSlots();else showSlots();
}
function draw(){
 const el=$("calendar-days");el.innerHTML="";
 const first=new Date(month.getFullYear(),month.getMonth(),1),today=todayKey(),isCurrent=monthKey(month)===monthKey(parseKey(today)),startDay=isCurrent?parseKey(today).getDate():1,offset=isCurrent?0:(first.getDay()+6)%7,count=new Date(month.getFullYear(),month.getMonth()+1,0).getDate(),available=new Set(slots.map(s=>key(s.starts_at)));
 const weekdays=["Mon","Tue","Wed","Thu","Fri","Sat","Sun"],weekdayStart=isCurrent?(parseKey(today).getDay()+6)%7:0,weekdayRow=document.querySelector(".calendar-weekdays");weekdayRow.innerHTML="";for(let i=0;i<7;i++){const label=document.createElement("span");label.textContent=weekdays[(weekdayStart+i)%7];weekdayRow.append(label);}
 for(let i=0;i<offset;i++){const blank=document.createElement("span");blank.className="calendar-blank";el.append(blank);}
 for(let n=startDay;n<=count;n++){const k=monthKey(month)+"-"+String(n).padStart(2,"0"),button=document.createElement("button");button.type="button";button.className="calendar-day";button.textContent=n;const past=k<today;button.disabled=past;if(past)button.classList.add("is-past");if(available.has(k)&&!past)button.classList.add("has-slots");if(k===today)button.classList.add("today");if(k===day)button.classList.add("selected");button.setAttribute("aria-label",dateLabel(k)+(past?", past date":available.has(k)?", times available":", check availability"));if(!past)button.addEventListener("click",()=>{day=k;chosen=null;$("booking-form").hidden=true;draw();showSlots();keepCalendarInView();});el.append(button);}
}
function showSlots(){
 const list=$("slot-list");list.innerHTML="";
 if(!day||day<todayKey())day=todayKey();
 $("slot-title").textContent=day===todayKey()?"Today, "+dateLabel(day):dateLabel(day);
 const items=slots.filter(s=>key(s.starts_at)===day&&new Date(s.starts_at)>new Date()).sort((a,b)=>new Date(a.starts_at)-new Date(b.starts_at));
 $("slot-help").textContent=items.length?"Select a 30 minute appointment. All times are shown in UK local time.":"No appointment times are currently available for this date. Choose another highlighted date or check a later month.";
 if(!items.length){list.innerHTML='<div class="slot-empty">There are no published times for this date. Available dates are highlighted in the calendar.</div>';return;}
 const groups=["Early morning","Late morning","Lunchtime","Afternoon","Evening"];
 groups.forEach(group=>{const groupItems=items.filter(s=>period(s.starts_at)===group);if(!groupItems.length)return;const section=document.createElement("section");section.className="slot-group";const heading=document.createElement("h4");heading.textContent=group;const buttons=document.createElement("div");buttons.className="slot-list";groupItems.forEach(s=>{const b=document.createElement("button");b.type="button";b.className="time-slot"+(chosen?.id===s.id?" selected":"");b.textContent=timeLabel(s.starts_at);b.addEventListener("click",()=>{chosen=s;showSlots();keepCalendarInView();$("chosen-slot").textContent=dateLabel(day)+" at "+timeLabel(s.starts_at)+" UK time";$("booking-form").hidden=false;$("booking-message").textContent="";});buttons.append(b);});section.append(heading,buttons);list.append(section);});
}
$("month-prev").onclick=()=>{const prev=new Date(month.getFullYear(),month.getMonth()-1,1);if(prev>=currentMonth()){month=prev;day=todayKey();chosen=null;$("booking-form").hidden=true;load().then(keepCalendarInView);}};
$("month-next").onclick=()=>{month=new Date(month.getFullYear(),month.getMonth()+1,1);day="";chosen=null;$("booking-form").hidden=true;load().then(keepCalendarInView);};
$("booking-form").onsubmit=async e=>{e.preventDefault();if(!chosen||new Date(chosen.starts_at)<=new Date()){ $("booking-message").textContent="Please choose a future appointment time.";chosen=null;await load();return;}const form=e.currentTarget,fd=new FormData(form),btn=form.querySelector('button[type="submit"]');btn.disabled=true;btn.textContent="Confirming your call";let result;try{const response=await fetch("https://ukxoyzagjlzuuahnlayz.supabase.co/functions/v1/create-booking-with-meet",{method:"POST",headers:{"Content-Type":"application/json","apikey":"sb_publishable_H17nOvCdkisxVEwIkYtqDw_0oj0Kfmp"},body:JSON.stringify({slot_id:chosen.id,customer_name:fd.get("customer_name"),customer_email:fd.get("customer_email"),notes:fd.get("notes")||""})});result=await response.json();if(!response.ok)throw new Error(result.error||"We could not complete your booking.");}catch(error){btn.disabled=false;btn.textContent="Confirm my free call";$("booking-message").textContent=error.message||"We could not complete your booking. Please try another time.";chosen=null;await load();return;}btn.disabled=false;btn.textContent="Confirm my free call";const booked=chosen;$("success-details").textContent=dateLabel(key(booked.starts_at))+" at "+timeLabel(booked.starts_at)+" UK time.";const meet=$("success-meet-link");if(result.meet_url){meet.href=result.meet_url;$("success-meet").hidden=false;}else{$("success-meet").hidden=true;}form.hidden=true;$("booking-success").hidden=false;chosen=null;day=todayKey();month=new Date(new Date().getFullYear(),new Date().getMonth(),1);await load();};
$("book-another").onclick=()=>{$("booking-success").hidden=true;$("booking-form").reset();month=new Date(new Date().getFullYear(),new Date().getMonth(),1);day=todayKey();load();};
$("owner-login").onsubmit=async e=>{e.preventDefault();const fd=new FormData(e.currentTarget);$("owner-message").textContent="Signing in…";const {data,error}=await db.auth.signInWithPassword({email:fd.get("email"),password:fd.get("password")});if(error){$("owner-message").textContent="Sign in failed. Check the owner account and password.";return;}if(data.user.email.toLowerCase()!=="performancemindsetuk@gmail.com"){await db.auth.signOut();$("owner-message").textContent="This account is not authorised.";return;}$("owner-auth").hidden=true;$("owner-dashboard").hidden=false;adminLoad();};
$("owner-create").onclick=async()=>{const fd=new FormData($("owner-login")),email=String(fd.get("email")||"").trim().toLowerCase(),password=String(fd.get("password")||"");if(email!=="performancemindsetuk@gmail.com"){$("owner-message").textContent="Use the Performance Mindset email address.";return;}if(password.length<8){$("owner-message").textContent="Choose a password with at least 8 characters.";return;}$("owner-message").textContent="Creating owner account…";const {error}=await db.auth.signUp({email,password});$("owner-message").textContent=error?"Account setup could not be completed. It may already exist, or email sign up may need enabling in Supabase.":"Account created. Check your inbox for the verification email, then sign in here.";};
$("owner-logout").onclick=async()=>{await db.auth.signOut();$("owner-dashboard").hidden=true;$("owner-auth").hidden=false;};
$("slot-form").onsubmit=async e=>{e.preventDefault();const fd=new FormData(e.currentTarget),date=fd.get("slot_date"),time=fd.get("slot_time"),local=new Date(date+"T"+time+":00"),parts=new Intl.DateTimeFormat("en-GB",{timeZone:tz,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(local),p=Object.fromEntries(parts.map(x=>[x.type,x.value])),wall=p.year+"-"+p.month+"-"+p.day+"T"+p.hour+":"+p.minute+":00",guess=new Date(wall+"Z"),off=new Intl.DateTimeFormat("en-GB",{timeZone:tz,timeZoneName:"longOffset"}).formatToParts(guess).find(x=>x.type==="timeZoneName").value.replace("GMT","").replace("UTC",""),sign=off.startsWith("-")?-1:1,[h,m]=off.replace(/[+-]/,"").split(":").map(Number),utc=new Date(Date.parse(wall+"Z")-sign*((h||0)*60+(m||0))*60000).toISOString();if(new Date(utc)<=new Date()){$("slot-admin-message").textContent="Choose a future date and time.";return;}const {error}=await db.from("availability_slots").insert({starts_at:utc,ends_at:new Date(Date.parse(utc)+1800000).toISOString(),active:true});$("slot-admin-message").textContent=error?"Could not add that time. It may already exist.":"Availability added.";if(!error){e.currentTarget.reset();$("slot-form").elements.slot_date.min=todayKey();await adminLoad();await load();}};
async function adminLoad(){const {data,error}=await db.from("bookings").select("id,customer_name,customer_email,notes,status,availability_slots(starts_at)").order("created_at",{ascending:false}).limit(100),box=$("admin-bookings");if(error){box.textContent="Could not load bookings.";return;}box.innerHTML=data?.length?data.map(b=>'<article class="admin-booking"><div><b>'+esc(b.customer_name)+'</b><span>'+esc(b.customer_email)+'</span><small>'+(b.availability_slots?dateLabel(key(b.availability_slots.starts_at))+" at "+timeLabel(b.availability_slots.starts_at):"")+' · '+esc(b.status)+'</small>'+(b.notes?'<p>'+esc(b.notes)+'</p>':"")+'</div>'+(b.status==="confirmed"?'<button data-cancel="'+b.id+'">Cancel</button>':"")+'</article>').join(""):"<p>No bookings yet.</p>";box.querySelectorAll("[data-cancel]").forEach(button=>button.addEventListener("click",async()=>{if(confirm("Cancel this booking?")){await db.from("bookings").update({status:"cancelled"}).eq("id",button.dataset.cancel);adminLoad();load();}}));}
$("slot-form").elements.slot_date.min=todayKey();
load();