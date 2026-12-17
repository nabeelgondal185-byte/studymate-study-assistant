const $ = (id) => document.getElementById(id);
const tabs = [...document.querySelectorAll(".tab")];
const panels = [...document.querySelectorAll(".panel")];

tabs.forEach(tab => tab.addEventListener("click", () => {
  tabs.forEach(t => t.classList.toggle("active", t === tab));
  panels.forEach(p => p.classList.toggle("active", p.id === tab.dataset.tab));
}));

function getNotes() {
  return $("sourceNotes").value.trim();
}
function sentences(text) {
  return text.split(/(?<=[.!?])\s+|\n+/).map(s => s.trim()).filter(s => s.length > 18);
}
function showOutput(el, html) {
  el.innerHTML = html;
  el.classList.remove("hidden");
}
$("makeSummary").addEventListener("click", () => {
  const text = getNotes();
  if (!text) return alert("Please paste your notes first.");
  const parts = text.split(/\n\s*\n/).map(x => x.trim()).filter(Boolean);
  const points = (parts.length > 1 ? parts : sentences(text)).slice(0, 12);
  const subject = $("subject").value.trim() || "Your revision points";
  showOutput($("summaryOutput"), `<h3>${escapeHtml(subject)}</h3><ul>${points.map(p => `<li>${escapeHtml(p)}</li>`).join("")}</ul><p class="hint">These are organised excerpts from your notes, not a verified AI summary.</p>`);
});
$("clearNotes").addEventListener("click", () => {
  $("subject").value = ""; $("sourceNotes").value = "";
  $("summaryOutput").classList.add("hidden");
  $("quizOutput").classList.add("hidden"); $("cardsOutput").classList.add("hidden");
});
$("makeQuiz").addEventListener("click", () => {
  const lines = sentences(getNotes());
  if (lines.length < 2) return alert("Add at least two complete sentences in Notes Helper.");
  const chosen = lines.slice(0, 5);
  const html = chosen.map((line, i) => `<div class="question"><p><strong>Q${i+1}.</strong> Explain this idea in your own words:</p><blockquote>${escapeHtml(line)}</blockquote><details><summary>Show revision point</summary><p>${escapeHtml(line)}</p></details></div>`).join("<hr>");
  showOutput($("quizOutput"), `<h3>Practice questions</h3>${html}<p class="hint">Try answering before opening each revision point.</p>`);
});
$("makeCards").addEventListener("click", () => {
  const pairs = getNotes().split(/\n+/).map(line => {
    const idx = line.indexOf(":");
    return idx > 0 ? [line.slice(0, idx).trim(), line.slice(idx+1).trim()] : null;
  }).filter(pair => pair && pair[0] && pair[1]);
  if (!pairs.length) return alert("Add lines in this format: Term: definition");
  $("cardsOutput").innerHTML = "";
  pairs.forEach(([term, definition]) => {
    const button = document.createElement("button");
    button.className = "flashcard";
    button.innerHTML = `<strong>${escapeHtml(term)}</strong><span>Tap to reveal answer</span>`;
    let revealed = false;
    button.addEventListener("click", () => {
      revealed = !revealed;
      button.innerHTML = revealed ? `<strong>${escapeHtml(term)}</strong><span>${escapeHtml(definition)}</span>` : `<strong>${escapeHtml(term)}</strong><span>Tap to reveal answer</span>`;
    });
    $("cardsOutput").appendChild(button);
  });
  $("cardsOutput").classList.remove("hidden");
});
function escapeHtml(value) {
  return value.replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}

let remaining = 25 * 60, interval = null;
function renderTimer() {
  $("timer").textContent = `${String(Math.floor(remaining/60)).padStart(2,"0")}:${String(remaining%60).padStart(2,"0")}`;
}
$("startTimer").addEventListener("click", () => {
  if (interval) { clearInterval(interval); interval = null; $("startTimer").textContent = "Resume"; $("timerStatus").textContent = "Paused"; return; }
  $("startTimer").textContent = "Pause"; $("timerStatus").textContent = "Focus time";
  interval = setInterval(() => {
    remaining--; renderTimer();
    if (remaining <= 0) {
      clearInterval(interval); interval = null;
      $("startTimer").textContent = "Start"; $("timerStatus").textContent = "Session complete — take a short break!";
      alert("Focus session complete. Well done!");
    }
  }, 1000);
});
$("resetTimer").addEventListener("click", () => {
  if (interval) clearInterval(interval);
  interval = null; remaining = 25*60; renderTimer();
  $("startTimer").textContent = "Start"; $("timerStatus").textContent = "Ready when you are";
});
