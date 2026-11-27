let events = [];
let selectedDay = 'all';
const $ = selector => document.querySelector(selector);
const dateLabel = date => new Date(date + 'T12:00:00-08:00').toLocaleDateString('en-US', {weekday:'long',month:'long',day:'numeric',timeZone:'America/Los_Angeles'});
const timeLabel = value => { const [h,m] = value.split(':').map(Number); return `${h%12 || 12}:${String(m).padStart(2,'0')} ${h>=12?'PM':'AM'}`; };
const escape = text => String(text).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function setDay(day) {selectedDay=day; document.querySelectorAll('[data-day]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.day===day))); render();}
function render() {
 const search=$('#search').value.trim().toLowerCase();
 const filtered=events.filter(e=>(selectedDay==='all'||e.date===selectedDay)&&(!$('#recommended').checked||e.recommended)&&(!$('#confirmed').checked||e.status==='confirmed')&&`${e.name} ${e.venue} ${e.note}`.toLowerCase().includes(search));
 $('#result-count').textContent=`${filtered.length} event${filtered.length===1?'':'s'} shown`;
 $('#events').innerHTML='';
 const dates=[...new Set(filtered.map(e=>e.date))].sort((a,b)=>(a||'9999').localeCompare(b||'9999'));
 for(const date of dates){
 const items=filtered.filter(e=>e.date===date).sort((a,b)=>(a.start||'99').localeCompare(b.start||'99'));
 const section=document.createElement('section');section.className='day-group';
 section.innerHTML=`<div class="day-heading"><h3>${date?dateLabel(date):'Date to confirm'}</h3><small>${items.length} event${items.length===1?'':'s'}</small></div>`+items.map(e=>`<article class="event ${e.recommended?'priority':''}"><div>${e.start?`<time datetime="${e.date}T${e.start}:00-08:00">${timeLabel(e.start)}</time><span class="time-end">to ${timeLabel(e.end)}</span>`:'<span class="time-missing">Time to confirm</span>'}</div><div><h4>${escape(e.name)}</h4><p class="venue">${escape(e.venue)}</p><div class="tags"><span class="tag ${e.status}">${e.status==='confirmed'?'Confirmed admission':'Calendar booked'}</span>${e.recommended?'<span class="tag pick">Recommended stop</span>':''}</div><p class="event-note">${escape(e.note)}</p><div class="source">Source: ${escape(e.source)}</div></div><div class="event-actions">${!e.venue.includes('confirm')&&!e.venue.includes('/')?`<a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(e.venue+' Las Vegas')}" target="_blank" rel="noopener noreferrer" aria-label="Find ${escape(e.venue)} on Google Maps">Find venue</a>`:''}${e.start?`<button data-calendar="${e.id}" aria-label="Download calendar event for ${escape(e.name)}">Add to calendar</button>`:''}</div></article>`).join('');
 $('#events').append(section);
 }
 if(!filtered.length)$('#events').innerHTML='<p class="empty">No events match these filters. Try another day or clear your search.</p>';
}
function calendar(items){
 const esc = value => String(value).replace(/\\/g,'\\\\').replace(/\n/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;');
 const stamp=(date,time)=>{const d=new Date(`${date}T${time}:00-08:00`);return d.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z');};
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Horus Technology//reInvent 2026//EN','CALSCALE:GREGORIAN'];
 for(const e of items){let endDate=e.date;if(e.end<=e.start){const next=new Date(`${e.date}T12:00:00Z`);next.setUTCDate(next.getUTCDate()+1);endDate=next.toISOString().slice(0,10);}lines.push('BEGIN:VEVENT',`UID:${e.id}-2026@horustech.dev`,`DTSTAMP:${stamp('2026-11-26','12:00')}`,`DTSTART:${stamp(e.date,e.start)}`,`DTEND:${stamp(endDate,e.end)}`,`SUMMARY:${esc(e.name)}`,`LOCATION:${esc(e.venue)}`,`DESCRIPTION:${esc(e.note+' Admission: '+(e.status==='confirmed'?'Confirmed admission':'Calendar booked')+'. Source: '+e.source+'. Based on supplied planning notes.')}`,'END:VEVENT');}
 lines.push('END:VCALENDAR');
 const folded=lines.flatMap(line=>{const result=[];let chunk='',bytes=0;for(const char of line){const size=new TextEncoder().encode(char).length;if(bytes+size>75){result.push(chunk);chunk=' ';bytes=1;}chunk+=char;bytes+=size;}result.push(chunk);return result;});
 const url=URL.createObjectURL(new Blob([folded.join('\r\n')+'\r\n'],{type:'text/calendar;charset=utf-8'}));const link=document.createElement('a');link.href=url;link.download=items.length===1?`${items[0].id}.ics`:'horus-reinvent-2026.ics';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
 $('#notice').textContent=`Downloaded ${items.length} timed event${items.length===1?'':'s'}. Missing times are excluded.`;$('#notice').style.display='block';setTimeout(()=>$('#notice').style.display='none',5000);
}
document.querySelectorAll('[data-day]').forEach(b=>b.addEventListener('click',()=>setDay(b.dataset.day)));
document.querySelectorAll('[data-jump]').forEach(a=>a.addEventListener('click',()=>setDay(a.dataset.jump)));
['#search','#recommended','#confirmed'].forEach(s=>$(s).addEventListener('input',render));
$('#events').addEventListener('click',e=>{const button=e.target.closest('[data-calendar]');if(button)calendar(events.filter(item=>item.id===button.dataset.calendar));});
$('#export').addEventListener('click',()=>calendar(events.filter(e=>e.start&&e.date)));
fetch('events.json').then(r=>{if(!r.ok)throw new Error('Unable to load events');return r.json();}).then(data=>{events=data;render();}).catch(()=>{$('#events').innerHTML='<p class="empty">The itinerary could not load. Please refresh the page or <a href="events.json">open the event data</a>.</p>';});
