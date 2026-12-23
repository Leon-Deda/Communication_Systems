(function () {
  const KEY = "commsExamV1";
  let state = JSON.parse(localStorage.getItem(KEY) || "{}");
  const save = () => localStorage.setItem(KEY, JSON.stringify(state));
  const flat = [];
  SECTIONS.forEach((s) => (QUESTIONS[s.id] || []).forEach((q, i) => flat.push({ sec: s, q, i, id: s.id + "-" + i })));
  let cur = Math.min(parseInt(localStorage.getItem(KEY + "pos") || "0", 10) || 0, flat.length - 1);
  const $ = (id) => document.getElementById(id);
  const st = (id) => (state[id] = state[id] || { ans: "", shown: false, checks: [] });

  function renderNav() {
    let done = 0;
    $("nav").innerHTML = SECTIONS.map((s) => {
      const qs = flat.filter((f) => f.sec.id === s.id);
      const d = qs.filter((f) => st(f.id).shown).length;
      done += d;
      const active = flat[cur].sec.id === s.id ? " active" : "";
      return `<a href="#" class="sec${active}" data-go="${flat.indexOf(qs[0])}">${s.title}<small>${d}/${qs.length}</small></a>`;
    }).join("");
    $("total").textContent = `${done} / ${flat.length} answers revealed`;
    $("nav").querySelectorAll("a").forEach((a) => a.onclick = (e) => { e.preventDefault(); go(+a.dataset.go); });
  }

  function render() {
    const f = flat[cur], s = st(f.id), n = QUESTIONS[f.sec.id].length;
    localStorage.setItem(KEY + "pos", cur);
    const kp = (f.q.kp || []).map((k, i) => `<label><input type="checkbox" data-k="${i}" ${s.checks[i] ? "checked" : ""}> ${k}</label>`).join("");
    $("main").innerHTML = `
      <div class="card">
        <div class="chips">${flat.filter((x) => x.sec.id === f.sec.id).map((x) => { const z = st(x.id); const cls = (x === f ? " cur" : "") + (z.shown ? " seen" : z.ans.trim() ? " typed" : ""); return `<button class="chip${cls}" data-go="${flat.indexOf(x)}" title="Question ${x.i + 1}">${x.i + 1}</button>`; }).join("")}</div>
        <div class="meta"><span class="badge">${f.sec.id} · Q${f.i + 1}/${n}</span><span class="badge ${f.q.t}">${f.q.t}</span><span class="src">${f.q.src}</span></div>
        <div class="q">${f.q.q}</div>
        <textarea id="ans" placeholder="Write / type your answer here (as if explaining at the board)…">${s.ans.replace(/</g, "&lt;")}</textarea>
        <button id="show" class="primary">${s.shown ? "Hide best answer" : "Show best answer"}</button>
        <div id="best" ${s.shown ? "" : "hidden"}>
          <h3>Best answer</h3><div class="a">${f.q.a}</div>
          ${kp ? `<h4>Key points – tick what you covered</h4><div class="kp">${kp}</div>` : ""}
        </div>
        <div class="nav"><button id="back" ${cur === 0 ? "disabled" : ""}>← Back</button><span>${cur + 1} / ${flat.length}</span><button id="next" class="primary" ${cur === flat.length - 1 ? "disabled" : ""}>Next →</button></div>
      </div>`;
    $("ans").oninput = (e) => { s.ans = e.target.value; save(); };
    $("show").onclick = () => { s.shown = !s.shown; save(); render(); };
    document.querySelectorAll(".chip").forEach((c) => c.onclick = () => go(+c.dataset.go));
    $("back").onclick = () => go(cur - 1);
    $("next").onclick = () => go(cur + 1);
    document.querySelectorAll(".kp input").forEach((c) => c.onchange = () => { s.checks[+c.dataset.k] = c.checked; save(); });
    renderNav();
  }

  function go(i) { if (i < 0 || i >= flat.length) return; cur = i; render(); window.scrollTo(0, 0); }

  document.addEventListener("keydown", (e) => {
    if (e.target.tagName === "TEXTAREA" || e.target.tagName === "INPUT") return;
    if (e.key === "ArrowRight") go(cur + 1);
    if (e.key === "ArrowLeft") go(cur - 1);
  });
  $("reset").onclick = () => { if (confirm("Delete all saved answers and progress?")) { state = {}; save(); cur = 0; render(); } };
  render();
})();
