const toastEl = document.getElementById("toast");
let toastTimer;
function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 1800);
}

async function copyText(text, label = "Disalin") {
    try { await navigator.clipboard.writeText(text); } catch {
        const ta = document.createElement("textarea");
        ta.value = text; document.body.appendChild(ta); ta.select();
        document.execCommand("copy"); ta.remove();
    }
    showToast(`${label} ✓`);
}

// 1. Scroll progress & FAB
const progressBar = document.getElementById("scroll-progress");
const fabTop = document.getElementById("fabTop");
window.addEventListener("scroll", () => {
    const d = document.documentElement;
    const max = d.scrollHeight - d.clientHeight;
    progressBar.style.width = `${max > 0 ? (d.scrollTop / max) * 100 : 0}%`;
    fabTop.classList.toggle("visible", d.scrollTop > 320);
}, { passive: true });
fabTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

// 2. Reveal + count-up
function runCountUp(el) {
    if (el.dataset.done) return;
    el.dataset.done = "1";
    const target = parseInt(el.dataset.target || "0", 10);
    const suffix = el.dataset.suffix || "";
    const start = performance.now();
    function step(now) {
        const p = Math.min(1, (now - start) / 850);
        el.textContent = Math.floor((1 - Math.pow(1 - p, 3)) * target) + suffix;
        if (p < 1) requestAnimationFrame(step);
        else el.textContent = target + suffix;
    }
    requestAnimationFrame(step);
}
const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
        if (e.isIntersecting) {
            e.target.classList.add("visible");
            e.target.querySelectorAll(".count-up").forEach(runCountUp);
        }
    });
}, { threshold: 0.1 });
document.querySelectorAll(".reveal").forEach(el => obs.observe(el));

// 3. 3D Tilt + Spotlight
document.querySelectorAll(".tilt-card").forEach(card => {
    const s = parseFloat(card.dataset.tilt || "5");
    function update(cx, cy) {
        const r = card.getBoundingClientRect();
        const x = cx - r.left, y = cy - r.top;
        card.style.setProperty("--mx", `${x}px`);
        card.style.setProperty("--my", `${y}px`);
        card.style.transform = `perspective(700px) rotateX(${((y / r.height) - 0.5) * -s}deg) rotateY(${((x / r.width) - 0.5) * s}deg)`;
    }
    function reset() { card.classList.remove("touching"); card.style.transform = ""; }
    card.addEventListener("mousemove", e => update(e.clientX, e.clientY));
    card.addEventListener("mouseleave", reset);
    card.addEventListener("touchmove", e => { card.classList.add("touching"); if (e.touches[0]) update(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
    card.addEventListener("touchend", reset);
});

// 4. Ripple click
document.addEventListener("pointerdown", e => {
    const btn = e.target.closest(".ripple");
    if (!btn) return;
    const r = btn.getBoundingClientRect();
    const w = document.createElement("span");
    w.className = "ripple-wave";
    const size = Math.max(r.width, r.height);
    w.style.width = w.style.height = `${size}px`;
    w.style.left = `${e.clientX - r.left - size / 2}px`;
    w.style.top = `${e.clientY - r.top - size / 2}px`;
    btn.appendChild(w);
    setTimeout(() => w.remove(), 600);
});

// 5. Scramble nama
document.querySelectorAll(".scramble").forEach(el => {
    const orig = el.dataset.text || el.textContent;
    const glyphs = "01X#/_*+=<>";
    let busy = false;
    function run() {
        if (busy) return; busy = true; let iter = 0;
        const t = setInterval(() => {
            el.textContent = orig.split("").map((ch, i) => i < iter ? orig[i] : glyphs[Math.floor(Math.random() * glyphs.length)]).join("");
            iter += 0.35;
            if (iter >= orig.length) { clearInterval(t); el.textContent = orig; busy = false; }
        }, 40);
    }
    el.addEventListener("mouseenter", run);
    el.addEventListener("click", run);
});

// 6. Mystery Profile Photo Reveal
(function () {
    const card = document.getElementById("identityCard");
    const badgeText = document.getElementById("photoBadgeText");
    const label = document.getElementById("mysteryLabel");
    if (!card) return;
    const glyphs = "01X#/_*+=<>";
    function scrambleBadge(target) {
        let iter = 0;
        const t = setInterval(() => {
            badgeText.textContent = target.split("").map((ch, i) => (i < iter || ch === " ") ? ch : glyphs[Math.floor(Math.random() * glyphs.length)]).join("");
            iter += 0.65;
            if (iter >= target.length) { clearInterval(t); badgeText.textContent = target; }
        }, 28);
    }
    function toggle() {
        const locked = card.classList.contains("locked");
        card.classList.remove("decrypting"); void card.offsetWidth; card.classList.add("decrypting");
        if (locked) {
            label.textContent = "DECRYPTING...";
            setTimeout(() => { card.classList.remove("locked"); scrambleBadge("VERIFIED // DIAN"); showToast("Identitas terbuka — tap lagi untuk mengunci"); }, 180);
        } else {
            card.classList.add("locked"); label.textContent = "CLASSIFIED // ANON"; scrambleBadge("IDENTITY LOCKED"); showToast("Mode misteri aktif");
        }
    }
    card.addEventListener("click", toggle);
    card.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); } });
})();

// 7. Dossier cards (Bio, Proyek, Kontak) & Accordion
document.querySelectorAll(".dossier-card").forEach(card => {
    function toggle() {
        const open = card.classList.toggle("open");
        card.setAttribute("aria-expanded", open);
    }
    card.addEventListener("click", toggle);
    card.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); } });
});
document.querySelectorAll(".acc-trigger").forEach(tr => {
    tr.addEventListener("click", () => {
        const box = tr.closest(".accordion");
        tr.setAttribute("aria-expanded", box.classList.toggle("open"));
    });
});

// 8. Grafik Studi Kasus Konstruksi
const chartData = {
    jenis: { t: "Anggaran per jenis proyek (Rp miliar)", u: " M", d: [["Gedung",486.2],["Jembatan",422.5],["Flyover",293.6],["Jalan Raya",56.0],["Drainase",42.2]], i: "Gedung (37%) dan Jembatan (32%) mendominasi anggaran. Jalan Raya dan Drainase hanya sekitar 7%, padahal jumlah proyeknya hampir sama (96 dan 89).", r: "Rekomendasi: prioritaskan pengawasan anggaran pada proyek Gedung dan Jembatan di tiga kota teratas." },
    lokasi: { t: "Anggaran per lokasi (Rp miliar)", u: " M", d: [["Bau-Bau",191.4],["Jakarta",188.4],["Bandung",183.9],["Depok",166.2],["Medan",153.5],["Makassar",148.0],["Surabaya",141.7],["Tomohon",138.9]], i: "Bau-Bau, Jakarta, dan Bandung menjadi tiga kota dengan anggaran terbesar. Selisih lokasi tertinggi dan terendah sekitar 38%.", r: "Rekomendasi: fokuskan pengawasan di tiga kota teratas, lalu bandingkan efisiensi biaya dengan kota lain." },
    kontraktor: { t: "Anggaran per kontraktor (Rp miliar)", u: " M", d: [["PT. Yuniar Hakim",203.4],["PT D",177.4],["Tanpa data",176.6,1],["PT A",175.9],["CV Sihombing",163.7],["PT C",155.1],["PT B",143.4],["PT. Lailasari H.",116.7]], i: "61 proyek senilai Rp177 M tidak punya data kontraktor, setara kontraktor terbesar kedua. Selain itu ada 13 proyek bertanggal tidak logis, 1 ID ganda, dan 1 data uji.", r: "Rekomendasi: wajibkan input kontraktor, validasi tanggal selesai >= mulai, dan kunci ID unik." },
    durasi: { t: "Rata-rata durasi proyek (hari)", u: " hari", d: [["Flyover",216],["Gedung",201],["Jalan Raya",191],["Jembatan",186],["Drainase",183]], i: "Rata-rata durasi seluruh proyek adalah 194 hari. Flyover membutuhkan waktu terlama, sekitar 216 hari.", r: "Rekomendasi: pantau jadwal proyek Flyover dan Gedung lebih ketat karena durasinya di atas rata-rata." }
};
function renderChart(key) {
    const o = chartData[key], max = Math.max(...o.d.map(x => x[1])), sum = o.d.reduce((a, b) => a + b[1], 0);
    document.getElementById("chartTitle").textContent = o.t;
    const barsEl = document.getElementById("chartBars");
    barsEl.innerHTML = "";
    o.d.forEach(x => {
        const row = document.createElement("div");
        row.className = "bar-row" + (x[2] ? " flag" : "");
        row.innerHTML = `<span>${x[0]}</span><div class="bar-track"><div class="bar-fill"></div></div><span class="bar-val">${String(x[1]).replace(".", ",")}</span>`;
        row.addEventListener("click", () => {
            barsEl.querySelectorAll(".bar-row").forEach(r => r.classList.remove("selected"));
            row.classList.add("selected");
            const share = key === "durasi" ? `${x[1]} hari` : `${((x[1] / sum) * 100).toFixed(1).replace(".", ",")}% porsi`;
            showToast(`${x[0]}: ${String(x[1]).replace(".", ",")}${o.u} (${share})`);
        });
        barsEl.appendChild(row);
        setTimeout(() => { row.querySelector(".bar-fill").style.width = `${(x[1] / max) * 100}%`; }, 35);
    });
    document.getElementById("chartInsight").innerHTML = `<p>${o.i}</p><p class="rec">${o.r}</p>`;
    document.querySelectorAll(".chart-tab").forEach(b => b.classList.toggle("active", b.dataset.chart === key));
}
document.querySelectorAll(".chart-tab").forEach(b => b.addEventListener("click", () => renderChart(b.dataset.chart)));
renderChart("jenis");

// 9. Filter sertifikasi & Copy chips
document.querySelectorAll(".cert-tab").forEach(tab => {
    tab.addEventListener("click", () => {
        document.querySelectorAll(".cert-tab").forEach(t => t.classList.remove("active"));
        tab.classList.add("active");
        const f = tab.dataset.filter;
        document.querySelectorAll(".cert-card").forEach(c => c.classList.toggle("hidden-cert", f !== "all" && c.dataset.cat !== f));
    });
});
document.querySelectorAll("[data-copy]").forEach(el => el.addEventListener("click", () => copyText(el.dataset.copy, `Disalin: ${el.dataset.copy}`)));

// 10. Mini-Toolkit (4 Tools)
document.querySelectorAll(".tool-tab").forEach(tab => {
    tab.addEventListener("click", () => {
        document.querySelectorAll(".tool-tab").forEach(t => t.classList.remove("active"));
        document.querySelectorAll(".tool-panel").forEach(p => p.classList.remove("active"));
        tab.classList.add("active");
        const panel = document.getElementById(`panel-${tab.dataset.tab}`);
        if (panel) panel.classList.add("active");
    });
});

const prefixMap = [
    { prefixes: ["0811","0812","0813","0821","0822","0823","0851","0852","0853"], carrier: "Telkomsel" },
    { prefixes: ["0814","0815","0816","0855","0856","0857","0858"], carrier: "Indosat Ooredoo Hutchison" },
    { prefixes: ["0817","0818","0819","0859","0877","0878"], carrier: "XL Axiata" },
    { prefixes: ["0831","0832","0833","0838"], carrier: "AXIS" },
    { prefixes: ["0895","0896","0897","0898","0899"], carrier: "Tri (3)" },
    { prefixes: ["0881","0882","0883","0884","0885","0886","0887","0888","0889"], carrier: "Smartfren" }
];
document.getElementById("btnCheckPhone").addEventListener("click", () => {
    const out = document.getElementById("phoneResult");
    let digits = document.getElementById("phoneInput").value.trim().replace(/\D/g, "");
    if (!digits) { out.classList.remove("hidden"); out.innerHTML = "Masukkan nomor telepon terlebih dahulu."; return; }
    if (digits.startsWith("62")) digits = "0" + digits.slice(2);
    const intl = digits.startsWith("0") ? "+62" + digits.slice(1) : "+" + digits;
    const match = prefixMap.find(i => i.prefixes.includes(digits.slice(0, 4)));
    out.classList.remove("hidden");
    out.innerHTML = `<div class="res-grid">
        <div class="res-item"><span>Format Lokal</span><strong>${digits}</strong></div>
        <div class="res-item"><span>Format Internasional</span><strong>${intl}</strong></div>
        <div class="res-item"><span>Operator</span><strong>${match ? match.carrier : "Tidak dikenali / Non-ID"}</strong></div>
        <div class="res-item"><span>Status Panjang</span><strong>${digits.length >= 10 && digits.length <= 14 ? "Valid (10-14 digit)" : `Perlu dicek (${digits.length} digit)`}</strong></div>
    </div>`;
});

document.getElementById("btnBuildDork").addEventListener("click", () => {
    const target = document.getElementById("dorkTarget").value.trim();
    const cat = document.getElementById("dorkCategory").value;
    const out = document.getElementById("dorkResult");
    if (!target) { out.classList.remove("hidden"); out.innerHTML = "Masukkan domain, username, atau nama target."; return; }
    let q = "";
    if (cat === "pdf") q = `site:${target} (filetype:pdf OR filetype:doc OR filetype:docx)`;
    else if (cat === "username") q = `"${target}" (site:github.com OR site:instagram.com OR site:x.com OR site:reddit.com)`;
    else if (cat === "sub") q = `site:*.${target} -www`;
    else if (cat === "config") q = `site:${target} (intitle:"index of" OR filetype:env OR filetype:log)`;
    out.classList.remove("hidden");
    out.innerHTML = `<code class="dork-code" id="dorkCodeText"></code><div class="form-row"><a class="btn btn-small btn-primary ripple" href="https://www.google.com/search?q=${encodeURIComponent(q)}" target="_blank" rel="noopener">Buka di Google ↗</a><button type="button" class="btn btn-small btn-ghost ripple" id="btnCopyDork">Copy Query</button></div>`;
    document.getElementById("dorkCodeText").textContent = q;
    document.getElementById("btnCopyDork").addEventListener("click", () => copyText(q, "Query dork disalin"));
});

const pwInput = document.getElementById("pwInput"), pwToggle = document.getElementById("pwToggle"), pwMeter = document.getElementById("pwMeter"), pwStats = document.getElementById("pwStats");
pwToggle.addEventListener("click", () => { const h = pwInput.type === "password"; pwInput.type = h ? "text" : "password"; pwToggle.textContent = h ? "HIDE" : "SHOW"; });
pwInput.addEventListener("input", () => {
    const v = pwInput.value;
    if (!v) { pwMeter.style.width = "0%"; pwStats.textContent = "Masukkan password untuk melihat estimasi entropi dan kekuatan."; return; }
    let pool = 0;
    if (/[a-z]/.test(v)) pool += 26; if (/[A-Z]/.test(v)) pool += 26; if (/[0-9]/.test(v)) pool += 10; if (/[^a-zA-Z0-9]/.test(v)) pool += 32;
    const entropy = Math.round(v.length * Math.log2(Math.max(pool, 1)));
    let label = "Sangat Lemah", color = "#E07A5F";
    if (entropy >= 75) { label = "Sangat Kuat"; color = "#81B29A"; } else if (entropy >= 55) { label = "Kuat"; color = "#A3C9A8"; } else if (entropy >= 36) { label = "Sedang"; color = "#E9C46A"; }
    pwMeter.style.width = `${Math.max(10, Math.min(100, Math.round((entropy / 85) * 100)))}%`;
    pwMeter.style.background = color;
    pwStats.innerHTML = `Status: <strong style="color:${color}">${label}</strong> · Entropi: <strong>${entropy} bits</strong> · Panjang: <strong>${v.length} karakter</strong>`;
});

document.getElementById("btnDefang").addEventListener("click", () => {
    const raw = document.getElementById("defangInput").value.trim();
    const out = document.getElementById("defangResult");
    if (!raw) { out.classList.remove("hidden"); out.innerHTML = "Masukkan URL atau alamat IP terlebih dahulu."; return; }
    const defanged = raw.replace(/^https?:\/\//i, m => m.toLowerCase().replace("http", "hxxp")).replace(/\./g, "[.]").replace(/@/g, "[@]");
    out.classList.remove("hidden");
    out.innerHTML = `<code class="dork-code" id="defangOut"></code><button type="button" class="btn btn-small btn-ghost ripple" id="btnCopyDefang">Copy Hasil</button>`;
    document.getElementById("defangOut").textContent = defanged;
    document.getElementById("btnCopyDefang").addEventListener("click", () => copyText(defanged, "Teks defang disalin"));
});

// 11. Kanvas Partikel + Pulse
const canvas = document.getElementById("bg-canvas"), ctx = canvas.getContext("2d");
let w, h, dots = [], pulses = [];
const pointer = { x: null, y: null };
function initCanvas() {
    w = canvas.width = window.innerWidth; h = canvas.height = window.innerHeight;
    const count = Math.min(36, Math.max(16, Math.floor((w * h) / 28000)));
    dots = Array.from({ length: count }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - 0.5) * 0.25, vy: (Math.random() - 0.5) * 0.25, r: Math.random() * 1.5 + 0.7, accent: Math.random() > 0.55 }));
}
initCanvas(); window.addEventListener("resize", initCanvas);
window.addEventListener("mousemove", e => { pointer.x = e.clientX; pointer.y = e.clientY; });
window.addEventListener("touchmove", e => { if (e.touches[0]) { pointer.x = e.touches[0].clientX; pointer.y = e.touches[0].clientY; } }, { passive: true });
window.addEventListener("mouseleave", () => { pointer.x = null; pointer.y = null; });
window.addEventListener("touchend", () => { pointer.x = null; pointer.y = null; });
window.addEventListener("pointerdown", e => pulses.push({ x: e.clientX, y: e.clientY, r: 4, alpha: 0.45 }));

function draw() {
    ctx.clearRect(0, 0, w, h);
    for (let i = pulses.length - 1; i >= 0; i--) {
        const p = pulses[i]; p.r += 3.4; p.alpha -= 0.015;
        if (p.alpha <= 0) { pulses.splice(i, 1); continue; }
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(224,122,95,${p.alpha})`; ctx.lineWidth = 1.1; ctx.stroke();
    }
    for (let i = 0; i < dots.length; i++) {
        const a = dots[i]; a.x += a.vx; a.y += a.vy;
        if (a.x < 0 || a.x > w) a.vx *= -1; if (a.y < 0 || a.y > h) a.vy *= -1;
        ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fillStyle = a.accent ? "rgba(224,122,95,0.52)" : "rgba(129,178,154,0.42)"; ctx.fill();
        for (let j = i + 1; j < dots.length; j++) {
            const b = dots[j], dist = Math.hypot(a.x - b.x, a.y - b.y);
            if (dist < 115) { ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.strokeStyle = `rgba(244,241,222,${(1 - dist / 115) * 0.08})`; ctx.lineWidth = 0.7; ctx.stroke(); }
        }
        if (pointer.x !== null) {
            const dp = Math.hypot(a.x - pointer.x, a.y - pointer.y);
            if (dp < 130) { ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(pointer.x, pointer.y); ctx.strokeStyle = `rgba(129,178,154,${(1 - dp / 130) * 0.45})`; ctx.lineWidth = 0.9; ctx.stroke(); }
        }
    }
    requestAnimationFrame(draw);
}
draw();

// 12. Touch Trail & Spark Burst
(function () {
    const layer = document.createElement("canvas");
    layer.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:50;";
    document.body.appendChild(layer);
    const sctx = layer.getContext("2d");
    let sw, sh; const sparks = [], trail = [];
    function resize() { sw = layer.width = window.innerWidth; sh = layer.height = window.innerHeight; }
    resize(); window.addEventListener("resize", resize);
    function addTrail(x, y) { trail.push({ x, y, life: 1 }); if (trail.length > 18) trail.shift(); }
    window.addEventListener("mousemove", e => addTrail(e.clientX, e.clientY));
    window.addEventListener("touchmove", e => { if (e.touches[0]) addTrail(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
    window.addEventListener("pointerdown", e => {
        for (let i = 0; i < 10; i++) {
            const ang = (Math.PI * 2 * i) / 10 + Math.random() * 0.3, spd = 1.4 + Math.random() * 2.2;
            sparks.push({ x: e.clientX, y: e.clientY, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, life: 1, c: i % 2 === 0 ? "224,122,95" : "129,178,154" });
        }
    });
    function loop() {
        sctx.clearRect(0, 0, sw, sh);
        for (let i = 0; i < trail.length; i++) {
            const p = trail[i]; p.life -= 0.055; if (p.life <= 0) continue;
            sctx.beginPath(); sctx.arc(p.x, p.y, 2.6 * p.life, 0, Math.PI * 2);
            sctx.fillStyle = `rgba(224,122,95,${p.life * 0.55})`; sctx.fill();
        }
        for (let i = sparks.length - 1; i >= 0; i--) {
            const s = sparks[i]; s.x += s.vx; s.y += s.vy; s.vx *= 0.94; s.vy *= 0.94; s.life -= 0.035;
            if (s.life <= 0) { sparks.splice(i, 1); continue; }
            sctx.beginPath(); sctx.arc(s.x, s.y, 2.2 * s.life, 0, Math.PI * 2);
            sctx.fillStyle = `rgba(${s.c},${s.life})`; sctx.fill();
        }
        requestAnimationFrame(loop);
    }
    loop();
})();
