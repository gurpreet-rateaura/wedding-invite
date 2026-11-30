/* ===== EDIT YOUR EVENT DETAILS HERE ===== */
const CONFIG = {
  groom: "Gurpreet", bride: "Ankita",
  dateText: "Saturday, 13 February 2027",
  timeText: "7:00 PM onwards",
  venueName: "The Royal Orchid Banquet",
  venueAddress: "Connaught Place, New Delhi",
  startUTC: "20270213T133000Z",   // 7:00 PM IST = 13:30 UTC (YYYYMMDDTHHMMSSZ)
  endUTC:   "20270213T173000Z",
  invitationImage: "invitation.jpg" // put your image in the repo with this name (optional)
};
/* ========================================= */

const $ = id => document.getElementById(id);
const params = new URLSearchParams(location.search);
const baseUrl = location.origin + location.pathname;
const slugify = n => n.trim().toLowerCase().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-");
const unslug = s => s.replace(/-/g, " ").toUpperCase();
const store = {
  get() { try { return JSON.parse(localStorage.getItem("guests") || "{}"); } catch (e) { return {}; } },
  set(v) { try { localStorage.setItem("guests", JSON.stringify(v)); } catch (e) {} }
};
const esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

/* ---------- Illustration (SVG) – replaced by invitation.jpg if present ---------- */
const COUPLE_SVG = `<svg viewBox="0 0 240 200" xmlns="http://www.w3.org/2000/svg">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f5e199"/><stop offset="1" stop-color="#b08d3c"/></linearGradient></defs>
<circle cx="120" cy="100" r="92" fill="none" stroke="url(#g)" stroke-width="2"/>
<!-- Groom -->
<path d="M32 200 Q34 118 78 112 Q122 118 124 200Z" fill="#7a1020" stroke="url(#g)" stroke-width="2"/>
<path d="M78 114 V200" stroke="url(#g)" stroke-width="2"/>
<g fill="url(#g)"><circle cx="78" cy="132" r="2.5"/><circle cx="78" cy="148" r="2.5"/><circle cx="78" cy="164" r="2.5"/><circle cx="78" cy="180" r="2.5"/></g>
<rect x="70" y="100" width="16" height="16" fill="#d9a07a"/>
<ellipse cx="78" cy="82" rx="21" ry="24" fill="#e0a982"/>
<path d="M57 86 Q60 120 78 124 Q96 120 99 86 Q92 104 78 104 Q64 104 57 86Z" fill="#1b1210"/>
<path d="M70 98 Q78 103 86 98" stroke="#7a3b2e" stroke-width="2" fill="none"/>
<circle cx="70" cy="80" r="2" fill="#1b1210"/><circle cx="86" cy="80" r="2" fill="#1b1210"/>
<path d="M54 76 Q50 38 78 34 Q106 38 102 76 Q78 64 54 76Z" fill="#8a1428" stroke="url(#g)" stroke-width="1.5"/>
<path d="M58 66 Q78 52 100 66 M56 56 Q78 42 102 56" stroke="#5a0a18" stroke-width="2" fill="none"/>
<path d="M72 36 L78 28 L84 36Z" fill="url(#g)"/>
<!-- Bride -->
<path d="M120 200 Q126 126 166 120 Q208 126 214 200Z" fill="#b3122e" stroke="url(#g)" stroke-width="2"/>
<path d="M126 186 H208 M130 172 H204" stroke="url(#g)" stroke-width="2"/>
<rect x="159" y="104" width="14" height="16" fill="#e8b48c"/>
<ellipse cx="166" cy="88" rx="18" ry="21" fill="#efbd96"/>
<circle cx="166" cy="75" r="2.5" fill="#c00"/>
<circle cx="159" cy="86" r="1.8" fill="#2b1810"/><circle cx="173" cy="86" r="1.8" fill="#2b1810"/>
<path d="M161 97 Q166 101 171 97" stroke="#b3122e" stroke-width="2" fill="none"/>
<path d="M146 90 Q140 56 166 56 Q192 56 186 90 Q182 66 166 66 Q150 66 146 90Z" fill="#2b1810"/>
<path d="M142 100 Q138 50 166 46 Q196 50 190 100 Q196 150 200 190 L132 190 Q142 150 142 100Z" fill="none" stroke="url(#g)" stroke-width="2.5" opacity=".9"/>
<path d="M150 62 Q166 54 182 62" stroke="url(#g)" stroke-width="2" fill="none"/>
<circle cx="166" cy="62" r="3" fill="url(#g)"/>
</svg>`;
function setArt() {
  const art = $("art");
  const img = new Image();
  img.onload = () => { art.innerHTML = ""; art.appendChild(img); };
  img.onerror = () => { art.innerHTML = COUPLE_SVG; };
  art.innerHTML = COUPLE_SVG;
  img.src = CONFIG.invitationImage;
  img.alt = "Wedding invitation";
}

/* ---------- Screens ---------- */
function show(id) {
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
  $(id).classList.add("active");
}

/* ---------- Guest invitation ---------- */
function initInvite(slug) {
  const name = unslug(slug);
  $("guestName").textContent = name;
  $("guestName2").textContent = name.toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
  $("d-date").textContent = CONFIG.dateText;
  $("d-time").textContent = CONFIG.timeText;
  $("d-venue").textContent = CONFIG.venueName;
  $("d-addr").textContent = CONFIG.venueAddress;
  $("mapBtn").href = "https://www.google.com/maps/search/?api=1&query=" +
    encodeURIComponent(CONFIG.venueName + " " + CONFIG.venueAddress);
  $("calBtn").href = "https://calendar.google.com/calendar/render?action=TEMPLATE" +
    "&text=" + encodeURIComponent(`${CONFIG.groom} & ${CONFIG.bride} – Cocktail Night`) +
    "&dates=" + CONFIG.startUTC + "/" + CONFIG.endUTC +
    "&details=" + encodeURIComponent("Cocktail Night celebration. We can't wait to see you!") +
    "&location=" + encodeURIComponent(CONFIG.venueName + ", " + CONFIG.venueAddress);
  setArt();
  show("s1");

  $("openBtn").onclick = () => {
    const g = store.get();
    if (g[slug]) { g[slug].opens = (g[slug].opens || 0) + 1; g[slug].lastOpened = new Date().toLocaleString(); store.set(g); }
    $("s1").classList.remove("active");
    const env = $("env");
    env.classList.add("show");
    setTimeout(() => env.classList.add("open"), 500);
    setTimeout(() => { env.classList.add("hide"); show("s2"); }, 2600);
    setTimeout(() => { env.style.display = "none"; }, 3300);
  };
  const rsvp = (v, msg) => () => {
    const g = store.get();
    if (g[slug]) { g[slug].rsvp = v; store.set(g); }
    $("rsvpMsg").textContent = msg;
  };
  $("yesBtn").onclick = rsvp("Yes", "🎉 Wonderful! We can't wait to celebrate with you.");
  $("noBtn").onclick = rsvp("No", "We'll miss you, thank you for letting us know. 💛");
}

/* ---------- Admin ---------- */
function initAdmin() {
  show("admin");
  const render = () => {
    const g = store.get(), keys = Object.keys(g);
    $("list").innerHTML = keys.length ? keys.reverse().map(k => {
      const x = g[k], link = baseUrl + "?guest=" + k;
      return `<div class="g"><b>${esc(x.name)}</b><br>${esc(link)}<br>
        Opened: ${x.opens || 0}× | RSVP: ${x.rsvp || "Pending"}
        <div class="row"><button class="out-btn" data-copy="${esc(link)}">Copy</button>
        <a class="out-btn" target="_blank" rel="noopener" href="${waLink(x.name, link)}">WhatsApp</a>
        <button class="out-btn" data-del="${k}">Delete</button></div></div>`;
    }).join("") : "<p class='note'>No guests yet.</p>";
  };
  const waLink = (name, link) => "https://wa.me/?text=" + encodeURIComponent(
    `Dear ${name}, you are specially invited to ${CONFIG.groom} & ${CONFIG.bride}'s Cocktail Night 🥂\nOpen your personal invitation: ${link}`);
  const copy = async t => {
    try { await navigator.clipboard.writeText(t); } catch (e) {
      const a = document.createElement("textarea"); a.value = t; document.body.appendChild(a); a.select(); document.execCommand("copy"); a.remove();
    }
    alert("Link copied!");
  };
  $("genBtn").onclick = () => {
    const name = $("nameIn").value.trim(), slug = slugify(name);
    if (!slug) return alert("Please enter a guest name.");
    const g = store.get();
    if (!g[slug]) g[slug] = { name, created: new Date().toLocaleString(), opens: 0, rsvp: "" };
    store.set(g);
    const link = baseUrl + "?guest=" + slug;
    $("result").innerHTML = `<b>Link:</b> ${esc(link)}<div class="row">
      <button class="out-btn" data-copy="${esc(link)}">Copy Link</button>
      <a class="out-btn" target="_blank" rel="noopener" href="${waLink(name, link)}">Share on WhatsApp</a>
      <a class="out-btn" target="_blank" href="${esc(link)}">Preview</a></div>`;
    $("nameIn").value = ""; render();
  };
  document.addEventListener("click", e => {
    const c = e.target.dataset.copy, d = e.target.dataset.del;
    if (c) copy(c);
    if (d) { const g = store.get(); delete g[d]; store.set(g); render(); }
  });
  render();
}

/* ---------- Start ---------- */
if (params.has("admin")) initAdmin();
else initInvite(slugify(params.get("guest") || "") || "dear-guest");
