const $=s=>document.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function openLetter(item){$("#modalTitle").textContent=item.title;$("#modalBody").textContent=item.body;$("#modal").hidden=false}
$("#closeModal").onclick=()=>$("#modal").hidden=true;
$("#modal").addEventListener("click",e=>{if(e.target.id==="modal")$("#modal").hidden=true});
async function load(){
  try{
    const res=await fetch("/api/content"); if(!res.ok)throw Error("API");
    const data=await res.json(), items=data.content||[], settings=data.settings||{};
    const by=t=>items.filter(x=>x.type===t);
    $("#lettersGrid").innerHTML=by("letter").map(x=>`<article class="letter-card" data-id="${esc(x.id)}"><div class="letter-icon">♡</div><h3>${esc(x.title)}</h3><p>${esc(x.body.slice(0,105))}${x.body.length>105?"…":""}</p><span class="eyebrow">OPEN LETTER →</span></article>`).join("")||'<p class="loading">Your first letter is waiting to be added ♡</p>';
    document.querySelectorAll(".letter-card").forEach(el=>el.onclick=()=>openLetter(by("letter").find(x=>x.id===el.dataset.id)));
    $("#hiddenGrid").innerHTML=by("hidden").map(x=>`<div class="hidden-card"><div><div class="letter-icon">✧</div><h3>${esc(x.title||"A little note")}</h3><button type="button">Reveal message ♡</button><p hidden>${esc(x.body)}</p></div></div>`).join("")||'<p class="loading">Little secrets will appear here ♡</p>';
    document.querySelectorAll(".hidden-card button").forEach(b=>b.onclick=()=>{const p=b.nextElementSibling;p.hidden=false;b.textContent="Revealed ♡";b.disabled=true});
    $("#scratchGrid").innerHTML=by("scratch").map(x=>`<div class="scratch-card"><div class="scratch-cover">A little surprise</div><div class="scratch-message" hidden>${esc(x.body)}</div></div>`).join("")||'<p class="loading">A surprise is waiting to be added ♡</p>';
    document.querySelectorAll(".scratch-cover").forEach(c=>c.onclick=()=>{c.classList.add("done");c.textContent="♡";c.nextElementSibling.hidden=false;c.onclick=null});
    $("#bucketList").innerHTML=by("bucket").map(x=>`<label class="bucket-item"><input type="checkbox"><span>${esc(x.body||x.title)}</span></label>`).join("")||'<p class="loading">Add your dreams together in the admin dashboard ♡</p>';
    document.querySelectorAll(".bucket-item input").forEach(i=>i.onchange=()=>i.parentElement.classList.toggle("done",i.checked));
    $("#timeline").innerHTML=by("timeline").map(x=>`<div class="time-item"><strong>${esc(x.title)}</strong><small>${esc(x.extra)}</small><p>${esc(x.body)}</p></div>`).join("")||'<p class="loading">Your story will grow here ♡</p>';
    $("#musicTitle").textContent=settings.music_title||"Our little song";$("#musicArtist").textContent=settings.music_artist||"A song that reminds me of you.";
    if(settings.music_url){$("#audio").src=settings.music_url;$("#audio").hidden=false}else{$("#audio").hidden=true}
    document.title=(settings.site_title||"For My Puthi")+" ♡";
  }catch(e){$("#lettersGrid").innerHTML='<p class="loading">The website database is not connected yet. Follow the setup steps in README.md ♡</p>'}
}
load();
