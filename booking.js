import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";
const db=createClient("https://ukxoyzagjlzuuahnlayz.supabase.co","sb_publishable_H17nOvCdkisxVEwIkYtqDw_0oj0Kfmp");
const $=id=>document.getElementById(id), tz="Europe/London";
let month=new Date(new Date().getFullYear(),new Date().getMonth(),1), slots=[], day="", chosen=null;
const key=iso=>new Intl.DateTimeFormat("en-CA",{timeZone:tz,year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date(iso));
const dateLabel=k=>new Date(k+"T12:00:00").toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long"});
const timeLabel=iso=>new Intl.DateTimeFormat("en-GB",{timeZone:tz,hour:"2-digit",minute:"2-digit",hour12:false}).format(new Date(iso));
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
async function load(){
 $("calendar-month").textContent=month.toLocaleDateString("en-GB",{month:"long",year:"numeric"});
 $("calendar-days").innerHTML="<p>Checking availability…</p>";
 const {data,error}=await db.from("available_booking_slots").select("id,starts_at,ends_at").gte("starts_at",month.toISOString()).lt("starts_at",new Date(month.getFullYear(),month.getMonth()+1,1).toISOString()).order("starts_at");
 if(error){$("calendar-days").innerHTML="<p>Availability is temporarily unavailable. Please try again.</p>";return;}
 slots=data||[];draw();
}
function draw(){
 const el=$("calendar-days");el.innerHTML="";
 const first=new Date(month.getFullYear(),month.getMonth(),1), offset=(first.getDay()+6)%7, count=new Date(month.getFullYear(),month.getMonth()+1,0).getDate(), avail=new Set(slots.map(s=>key(s.starts_at)));
 for(let i=0;i<offset;i++){const b=document.createElement("span");b.className="calendar-blank";el.append(b);}
 for(let n=1;n<=count;n++){const k=`${month.getFullYear()}-${String(month.getMonth()+1).padStart(2,"0")}-${String(n).padStart(2,"0")}`,b=document.createElement("button");b.type="button";b.className="calendar-day";b.textContent=n;b.disabled=!avail.has(k);if(!b.disabled)b.classList.add("has-slots");if(k===day)b.classList.add("selected");b.addEventListener("click",()=>{day=k;chosen=null;$("booking-form").hidden=true;draw();showSlots();});el.append(b);}
}
function showSlots(){
 const list=$("slot-list");list.innerHTML="";
 if(!day){$("slot-title").textContent="Select a date";$("slot-help").textContent="Choose a highlighted date to see available times.";return;}
 const items=slots.filter(s=>key(s.starts_at)===day);$("slot-title").textContent=dateLabel(day);$("slot-help").textContent=items.length?"Choose an available 30-minute time (UK time).":"No times available.";
 items.forEach(s=>{const b=document.createElement("button");b.type="button";b.className="time-slot"+(chosen?.id===s.id?" selected":"");b.textContent=timeLabel(s.starts_at);b.onclick=()=>{chosen=s;showSlots();$("chosen-slot").textContent=dateLabel(day)+" · "+timeLabel(s.starts_at)+" UK time";$("booking-form").hidden=false;$("booking-message").textContent="";};list.append(b);});
}
$("month-prev").onclick=()=>{const prev=new Date(month.getFullYear(),month.getMonth()-1,1);if(prev>=new Date(new Date().getFullYear(),new Date().getMonth(),1)){month=prev;day="";showSlots();load();}};
$("month-next").onclick=()=>{month=new Date(month.getFullYear(),month.getMonth()+1,1);day="";showSlots();load();};
$("booking-form").onsubmit=async e=>{e.preventDefault();if(!chosen)return;const form=e.currentTarget,fd=new FormData(form),btn=form.querySelector("button[type=submit]");btn.disabled=true;btn.textContent="Confirming…";
 const {data,error}=await db.rpc("create_booking",{p_slot_id:chosen.id,p_customer_name:fd.get("customer_name"),p_customer_email:fd.get("customer_email"),p_notes:fd.get("notes")||""});btn.disabled=false;btn.innerHTML='Confirm my free call <b>↗</b>';
 if(error){$("booking-message").textContent="That time may have just been taken. Please choose another available slot.";await load();return;}
 $("success-details").textContent=dateLabel(day)+" at "+timeLabel(chosen.starts_at)+" (UK time).";form.hidden=true;$("booking-success").hidden=false;chosen=null;day="";load();};
$("book-another").onclick=()=>{$("booking-success").hidden=true;$("booking-form").reset();showSlots();};
$("owner-login").onsubmit=async e=>{e.preventDefault();const fd=new FormData(e.currentTarget);$("owner-message").textContent="Signing in…";const {data,error}=await db.auth.signInWithPassword({email:fd.get("email"),password:fd.get("password")});if(error){$("owner-message").textContent="Sign-in failed. Check your owner account and password.";return;}if(data.user.email.toLowerCase()!=="performancemindsetuk@gmail.com"){await db.auth.signOut();$("owner-message").textContent="This account is not authorised.";return;}$("owner-auth").hidden=true;$("owner-dashboard").hidden=false;adminLoad();};
$("owner-create").onclick=async()=>{const form=$("owner-login"),fd=new FormData(form),email=String(fd.get("email")||"").trim().toLowerCase(),password=String(fd.get("password")||"");if(email!=="performancemindsetuk@gmail.com"){$("owner-message").textContent="Use performancemindsetuk@gmail.com for the owner account.";return;}if(password.length<8){$("owner-message").textContent="Choose a password with at least 8 characters.";return;}$("owner-message").textContent="Creating owner account…";const {error}=await db.auth.signUp({email,password});$("owner-message").textContent=error?"Account setup failed. It may already exist, or email sign-up may need enabling in Supabase. Try signing in, or check Supabase Auth settings.":"Account created. Check performancemindsetuk@gmail.com for the verification email, verify the address, then sign in here.";};
$("owner-logout").onclick=async()=>{await db.auth.signOut();$("owner-dashboard").hidden=true;$("owner-auth").hidden=false;};
$("slot-form").onsubmit=async e=>{e.preventDefault();const fd=new FormData(e.currentTarget),date=fd.get("slot_date"),time=fd.get("slot_time"),local=new Date(date+"T"+time+":00"),parts=new Intl.DateTimeFormat("en-GB",{timeZone:tz,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(local),p=Object.fromEntries(parts.map(x=>[x.type,x.value])),wall=`${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:00`,guess=new Date(wall+"Z"),off=new Intl.DateTimeFormat("en-GB",{timeZone:tz,timeZoneName:"longOffset"}).formatToParts(guess).find(x=>x.type==="timeZoneName").value.replace("GMT","").replace("UTC",""),sign=off.startsWith("-")?-1:1,[h,m]=off.replace(/[+-]/,"").split(":").map(Number),utc=new Date(Date.parse(wall+"Z")-sign*((h||0)*60+(m||0))*60000).toISOString();
 const {error}=await db.from("availability_slots").insert({starts_at:utc,ends_at:new Date(Date.parse(utc)+1800000).toISOString(),active:true});$("slot-admin-message").textContent=error?"Could not add that time. It may already exist or be in the past.":"Availability added.";if(!error){e.currentTarget.reset();await adminLoad();await load();}};
async function adminLoad(){const {data,error}=await db.from("bookings").select("id,customer_name,customer_email,notes,status,availability_slots(starts_at)").order("created_at",{ascending:false}).limit(100),box=$("admin-bookings");if(error){box.textContent="Could not load bookings.";return;}box.innerHTML=data?.length?data.map(b=>`<article class="admin-booking"><div><b>${esc(b.customer_name)}</b><span>${esc(b.customer_email)}</span><small>${b.availability_slots?dateLabel(key(b.availability_slots.starts_at))+" · "+timeLabel(b.availability_slots.starts_at):""} · ${esc(b.status)}</small>${b.notes?`<p>${esc(b.notes)}</p>`:""}</div>${b.status==="confirmed"?`<button data-cancel="${b.id}">Cancel</button>`:""}</article>`).join(""):"<p>No bookings yet.</p>";box.querySelectorAll("[data-cancel]").forEach(b=>b.onclick=async()=>{if(confirm("Cancel this booking?")){await db.from("bookings").update({status:"cancelled"}).eq("id",b.dataset.cancel);adminLoad();load();}});}
$("slot-form").elements.slot_date.min=new Date().toLocaleDateString("en-CA");
load();
