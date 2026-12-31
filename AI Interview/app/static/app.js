let sessionId = null;
let profile = null;
let selectedMode = "text";
let questionsAnswered = 0;
let currentQuestion = null;

const $ = (id) => document.getElementById(id);

function showScreen(number) {
  document.querySelectorAll(".screen").forEach(el => el.classList.remove("active"));
  $(`screen${number}`).classList.add("active");
  document.querySelectorAll(".step").forEach(el => {
    const n = Number(el.dataset.step);
    el.classList.toggle("active", n === number);
    el.classList.toggle("done", n < number);
  });
  $("progressLabel").textContent = `Setup · ${Math.round((number - 1) * 20)}%`;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function notice(id, message, isError = true) {
  $(id).innerHTML = `<div class="notice ${isError ? "error" : ""}">${message}</div>`;
}

async function api(path, options = {}) {
  const response = await fetch(path, { ...options, headers: { "Content-Type": "application/json", ...(options.headers || {}) } });
  if (response.status === 204) return null;
  const data = await response.json();
  if (!response.ok) throw new Error(data.detail?.error?.message || data.detail || "Request failed");
  return data;
}

$("createBtn").onclick = async () => {
  const name = $("name").value.trim();
  const role = $("role").value.trim();
  if (name.length < 1 || name.length > 80) return notice("welcomeError", "Enter a name between 1 and 80 characters.");
  if (role.length < 2 || role.length > 120) return notice("welcomeError", "Enter a target role between 2 and 120 characters.");
  $("createBtn").disabled = true;
  try {
    const data = await api("/api/v1/sessions", { method: "POST", body: JSON.stringify({ name, target_role: role }) });
    sessionId = data.session_id;
    showScreen(2);
  } catch (error) { notice("welcomeError", error.message); }
  $("createBtn").disabled = false;
};

$("backWelcome").onclick = () => showScreen(1);
$("backResume").onclick = () => showScreen(2);
$("backProfile").onclick = () => showScreen(3);

const dropZone = $("dropZone");
dropZone.ondragover = (event) => { event.preventDefault(); dropZone.classList.add("drag"); };
dropZone.ondragleave = () => dropZone.classList.remove("drag");
dropZone.ondrop = (event) => {
  event.preventDefault();
  dropZone.classList.remove("drag");
  if (event.dataTransfer.files.length) {
    $("resumeFile").files = event.dataTransfer.files;
    selectResume();
  }
};
$("resumeFile").onchange = selectResume;

function selectResume() {
  const file = $("resumeFile").files[0];
  if (!file) return;
  $("uploadTitle").textContent = file.name;
  $("uploadText").textContent = `${(file.size / 1024 / 1024).toFixed(2)} MB · Ready to analyze`;
  $("uploadBtn").disabled = false;
}

$("uploadBtn").onclick = async () => {
  const file = $("resumeFile").files[0];
  if (!file) return;
  $("uploadBtn").disabled = true;
  $("uploadBtn").textContent = "Analyzing...";
  const form = new FormData();
  form.append("file", file);
  try {
    const response = await fetch(`/api/v1/sessions/${sessionId}/resume`, { method: "POST", body: form });
    const data = await response.json();
    if (!response.ok) throw new Error(data.detail?.error?.message || "Resume could not be analyzed.");
    profile = data.profile;
    renderProfile();
    showScreen(3);
  } catch (error) { notice("resumeError", error.message); }
  $("uploadBtn").textContent = "Analyze resume";
  $("uploadBtn").disabled = false;
};

function renderProfile() {
  const value = (items) => Array.isArray(items) ? items : [];
  $("profileGrid").innerHTML = `
    ${profileCard("Skills", value(profile.skills).map(x => x.name).join(","), "chip")}
    ${profileCard("Projects", value(profile.projects).map(x => x.name || x.summary))}
    ${profileCard("Education", value(profile.education).map(x => x.qualification || x.field))}
    ${profileCard("Experience", value(profile.experience).map(x => x.role || x.company))}
  `;
}
function profileCard(title, items, kind) {
  const list = Array.isArray(items) ? items : items ? items.split(",") : [];
  return `<div class="profile-card"><h3>${title}</h3>${list.length ? (kind === "chip" ? `<div class="chips">${list.filter(Boolean).map(x => `<span class="chip">${escapeHtml(x.trim())}</span>`).join("")}</div>` : `<ul>${list.filter(Boolean).map(x => `<li>${escapeHtml(String(x))}</li>`).join("")}</ul>`) : `<p style="color:var(--muted);font-size:14px">Not detected</p>`}</div>`;
}
function escapeHtml(value) {
  return value.replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;" }[c]));
}

$("confirmProfile").onclick = async () => {
  $("confirmProfile").disabled = true;
  try {
    await api(`/api/v1/sessions/${sessionId}/profile`, { method: "PUT", body: JSON.stringify(profile) });
    showScreen(4);
  } catch (error) { notice("profileError", error.message); }
  $("confirmProfile").disabled = false;
};

document.querySelectorAll(".mode-card").forEach(card => card.onclick = () => {
  document.querySelectorAll(".mode-card").forEach(c => c.classList.remove("selected"));
  card.classList.add("selected");
  selectedMode = card.dataset.mode;
});

$("startBtn").onclick = async () => {
  $("startBtn").disabled = true;
  try {
    const data = await api(`/api/v1/sessions/${sessionId}/start`, { method: "POST", body: JSON.stringify({ mode: selectedMode }) });
    currentQuestion = data.question;
    questionsAnswered = 0;
    $("messages").innerHTML = "";
    $("interviewEyebrow").textContent = `${selectedMode === "text" ? "Text" : "Video"} interview`;
    addMessage("assistant", currentQuestion.text);
    updateCounter();
    showScreen(5);
  } catch (error) { alert(error.message); }
  $("startBtn").disabled = false;
};

function addMessage(role, text) {
  const div = document.createElement("div");
  div.className = `message ${role}`;
  div.innerHTML = `<div class="bubble">${escapeHtml(text)}</div>`;
  $("messages").appendChild(div);
  $("messages").scrollTop = $("messages").scrollHeight;
}
function updateCounter() { $("questionCounter").textContent = `Question ${Math.min(questionsAnswered + 1, 6)} of 6`; }

async function submitAnswer(skipped = false) {
  const answer = $("answerInput").value.trim();
  if (!skipped && !answer) return;
  $("sendBtn").disabled = true;
  $("skipBtn").disabled = true;
  if (!skipped) addMessage("user", answer);
  else addMessage("user", "Skipped");
  try {
    const data = await api(`/api/v1/sessions/${sessionId}/answers`, {
      method: "POST",
      body: JSON.stringify({
        question_id: currentQuestion.id,
        client_turn_id: `turn_${Date.now()}_${Math.random().toString(36).slice(2)}`,
        answer,
        skipped,
      })
    });
    $("answerInput").value = "";
    questionsAnswered++;
    if (data.next_question) {
      currentQuestion = data.next_question;
      addMessage("assistant", currentQuestion.text);
      updateCounter();
    } else {
      finishInterview();
      return;
    }
  } catch (error) { alert(error.message); }
  $("sendBtn").disabled = false;
  $("skipBtn").disabled = false;
}
$("answerForm").onsubmit = (event) => { event.preventDefault(); submitAnswer(false); };
$("skipBtn").onclick = () => submitAnswer(true);

$("finishBtn").onclick = finishInterview;

async function finishInterview() {
  try {
    await api(`/api/v1/sessions/${sessionId}/finish`, { method: "POST" });
    const data = await api(`/api/v1/sessions/${sessionId}/report`);
    renderReport(data);
    showScreen(6);
  } catch (error) { alert(error.message); }
}

function renderReport(data) {
  const score = data.overall_score;
  const questions = data.breakdown?.questions || [];
  $("reportTitle").textContent = data.status === "COMPLETED" ? "Your practice report" : "Incomplete practice report";
  $("reportContent").innerHTML = `
    <div class="report-hero">
      <div><div style="color:#bbd0cc;font-size14px">Overall practice score</div><h2 style="margin:8px 0 4px">${score === null ? "Insufficient evidence" : score + " / 100"}</h2><div style="color:#bbd0cc;font-size13px">${data.breakdown?.answered_primary || 0} of ${data.breakdown?.scheduled_primary || 6} primary questions encountered</div></div>
      ${score !== null ? `<div class="score-ring"><div><strong>${Math.round(score)}</strong><small>score</small></div></div>` : ""}
    </div>
    <div class="report-grid">
      <div class="report-card"><h3>Strengths</h3><ul>${data.feedback.strengths.map(x => `<li>${escapeHtml(x)}</li>`).join("")}</ul></div>
      <div class="report-card"><h3>Gaps</h3><ul>${data.feedback.gaps.map(x => `<li>${escapeHtml(x)}</li>`).join("")}</ul></div>
      <div class="report-card"><h3>Practice topics</h3><ul>${data.feedback.study_topics.map(x => `<li>${escapeHtml(x)}</li>`).join("")}</ul></div>
    </div>
    <p class="notice" style="margin-top16px">${escapeHtml(data.feedback.notice)}</p>
    ${questions.map((q, i) => `<div class="question-score"><div style="display:flex;justify-content:space-between;gap12px"><strong>Question ${i + 1}</strong><span>${q.score}/100</span></div><p style="color:var(--muted);font-size14px">${escapeHtml(q.question)}</p><p style="font-size14px">${q.skipped ? "Skipped" : escapeHtml(q.answer)}</p><p style="font-size13px;color:var(--teal-dark)">${escapeHtml(q.feedback)}</p></div>`).join("")}
  `;
}

$("retryBtn").onclick = () => location.reload();
$("deleteBtn").onclick = async () => {
  if (!confirm("Delete this session and all of its records?")) return;
  await api(`/api/v1/sessions/${sessionId}`, { method: "DELETE" });
  location.reload();
};
