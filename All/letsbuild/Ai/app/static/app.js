(() => {
  const STORAGE_KEY = "isa_active_session_id";
  const state = {
    sessionId: localStorage.getItem(STORAGE_KEY) || null,
    name: "",
    targetRole: "",
    currentQuestion: null,
    answeredPrimary: 0,
    totalPrimary: 6,
    isSubmitting: false,
    profile: null,
    videoTimerHandle: null,
    localStream: null,
  };

  const screens = {
    welcome: document.getElementById("screen-welcome"),
    role: document.getElementById("screen-role"),
    upload: document.getElementById("screen-upload"),
    review: document.getElementById("screen-review"),
    mode: document.getElementById("screen-mode"),
    text: document.getElementById("screen-text"),
    videoReady: document.getElementById("screen-video-ready"),
    video: document.getElementById("screen-video"),
    results: document.getElementById("screen-results"),
  };

  const alertBox = document.getElementById("global-alert");
  const sessionBadge = document.getElementById("session-badge");
  const btnDeleteHeader = document.getElementById("btn-delete-header");

  function showError(msg) {
    alertBox.textContent = msg;
    alertBox.classList.remove("hidden");
  }

  function clearError() {
    alertBox.textContent = "";
    alertBox.classList.add("hidden");
  }

  function showScreen(key, stepperKey) {
    clearError();
    Object.values(screens).forEach((el) => el.classList.add("hidden"));
    screens[key].classList.remove("hidden");

    const steps = ["welcome", "role", "upload", "review", "mode", "interview", "results"];
    const activeIdx = steps.indexOf(stepperKey || key);
    document.querySelectorAll("#stepper-list li").forEach((li, idx) => {
      li.classList.remove("active", "done");
      if (idx < activeIdx) li.classList.add("done");
      if (idx === activeIdx) li.classList.add("active");
    });
  }

  async function api(path, options = {}) {
    const resp = await fetch(`/api/v1${path}`, {
      credentials: "same-origin",
      ...options,
    });
    if (resp.status === 204) return null;
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) {
      const msg = data?.error?.message || data?.detail || `Request failed (${resp.status})`;
      throw new Error(msg);
    }
    return data;
  }

  function setSessionId(id) {
    state.sessionId = id;
    if (id) {
      localStorage.setItem(STORAGE_KEY, id);
      sessionBadge.textContent = `Session: ${id.slice(0, 10)}…`;
      sessionBadge.classList.remove("hidden");
      btnDeleteHeader.classList.remove("hidden");
    } else {
      localStorage.removeItem(STORAGE_KEY);
      sessionBadge.classList.add("hidden");
      btnDeleteHeader.classList.add("hidden");
    }
  }

  // Screen 1: Welcome
  document.getElementById("form-welcome").addEventListener("submit", (e) => {
    e.preventDefault();
    const val = document.getElementById("input-name").value.trim();
    if (!val || val.length > 80) {
      showError("Please enter your name (1–80 characters).");
      return;
    }
    state.name = val;
    showScreen("role", "role");
  });

  // Screen 2: Target Role
  document.querySelectorAll(".chip[data-role]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.getElementById("input-role").value = btn.dataset.role;
    });
  });

  document.getElementById("btn-back-welcome").addEventListener("click", () => {
    showScreen("welcome", "welcome");
  });

  document.getElementById("form-role").addEventListener("submit", async (e) => {
    e.preventDefault();
    const role = document.getElementById("input-role").value.trim();
    if (role.length < 2 || role.length > 120) {
      showError("Please enter a target role (2–120 characters).");
      return;
    }
    state.targetRole = role;
    try {
      const res = await api("/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: state.name, target_role: state.targetRole }),
      });
      setSessionId(res.session_id);
      showScreen("upload", "upload");
    } catch (err) {
      showError(err.message);
    }
  });

  // Screen 3: Resume Upload
  const inputResume = document.getElementById("input-resume");
  const uploadFilename = document.getElementById("upload-filename");
  const btnRemoveFile = document.getElementById("btn-remove-file");

  inputResume.addEventListener("change", () => {
    const file = inputResume.files[0];
    if (file) {
      uploadFilename.textContent = `${file.name} (${(file.size / 1024).toFixed(1)} KB)`;
      btnRemoveFile.classList.remove("hidden");
    } else {
      uploadFilename.textContent = "No file selected";
      btnRemoveFile.classList.add("hidden");
    }
  });

  btnRemoveFile.addEventListener("click", () => {
    inputResume.value = "";
    uploadFilename.textContent = "No file selected";
    btnRemoveFile.classList.add("hidden");
  });

  document.getElementById("form-upload").addEventListener("submit", async (e) => {
    e.preventDefault();
    const file = inputResume.files[0];
    if (!file) {
      showError("Please select a PDF resume first.");
      return;
    }
    const progress = document.getElementById("upload-progress");
    const submitBtn = document.getElementById("btn-upload-submit");
    progress.classList.remove("hidden");
    submitBtn.disabled = true;
    clearError();

    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await api(`/sessions/${state.sessionId}/resume`, {
        method: "POST",
        body: formData,
      });
      populateReview(res.profile);
      showScreen("review", "review");
    } catch (err) {
      showError(err.message);
    } finally {
      progress.classList.add("hidden");
      submitBtn.disabled = false;
    }
  });

  // Screen 4: Resume Review
  function populateReview(profile) {
    state.profile = profile;
    document.getElementById("edit-skills").value = (profile.skills || []).map((s) => s.name).join(", ");
    document.getElementById("edit-projects").value = (profile.projects || [])
      .map((p) => `${p.name} | ${(p.technologies || []).join(", ")} | ${p.summary}`)
      .join("\n");
    document.getElementById("edit-education").value = (profile.education || [])
      .map((ed) => `${ed.qualification} | ${ed.field} | ${ed.institution}`)
      .join("\n");
    document.getElementById("edit-experience").value = (profile.experience || [])
      .map((ex) => `${ex.role} | ${ex.organization} | ${ex.summary}`)
      .join("\n");
    document.getElementById("edit-certs").value = (profile.certifications || [])
      .map((c) => `${c.name} | ${c.issuer}`)
      .join("\n");

    const unknownsBox = document.getElementById("review-unknowns");
    if (profile.unknown_fields && profile.unknown_fields.length > 0) {
      unknownsBox.textContent = `Not found in resume (you may add manually if applicable): ${profile.unknown_fields.join(", ")}`;
      unknownsBox.classList.remove("hidden");
    } else {
      unknownsBox.classList.add("hidden");
    }
  }

  document.getElementById("btn-reupload").addEventListener("click", () => {
    showScreen("upload", "upload");
  });

  document.getElementById("form-review").addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = document.getElementById("btn-confirm-profile");
    btn.disabled = true;
    clearError();

    const skills = document
      .getElementById("edit-skills")
      .value.split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .map((name) => ({ name, source_page: 1, evidence: "Confirmed by candidate" }));

    const projects = document
      .getElementById("edit-projects")
      .value.split("\n")
      .map((l) => l.trim())
      .filter(Boolean)
      .map((line) => {
        const [name = "", techs = "", summary = ""] = line.split("|").map((x) => x.trim());
        return {
          name,
          technologies: techs ? techs.split(",").map((t) => t.trim()).filter(Boolean) : [],
          summary,
          source_page: 1,
        };
      });

    const education = document
      .getElementById("edit-education")
      .value.split("\n")
      .map((l) => l.trim())
      .filter(Boolean)
      .map((line) => {
        const [qualification = "", field = "", institution = ""] = line.split("|").map((x) => x.trim());
        return { qualification, field, institution, source_page: 1 };
      });

    const experience = document
      .getElementById("edit-experience")
      .value.split("\n")
      .map((l) => l.trim())
      .filter(Boolean)
      .map((line) => {
        const [role = "", organization = "", summary = ""] = line.split("|").map((x) => x.trim());
        return { role, organization, summary, source_page: 1 };
      });

    const certifications = document
      .getElementById("edit-certs")
      .value.split("\n")
      .map((l) => l.trim())
      .filter(Boolean)
      .map((line) => {
        const [name = "", issuer = ""] = line.split("|").map((x) => x.trim());
        return { name, issuer, source_page: 1 };
      });

    try {
      await api(`/sessions/${state.sessionId}/profile`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          skills,
          projects,
          education,
          experience,
          certifications,
          unknown_fields: [],
        }),
      });
      await loadAvailability();
      showScreen("mode", "mode");
    } catch (err) {
      showError(err.message);
    } finally {
      btn.disabled = false;
    }
  });

  // Screen 5: Mode Selection
  async function loadAvailability() {
    const avail = await api(`/sessions/${state.sessionId}/availability`);
    const statusEl = document.getElementById("video-avail-status");
    const videoBtn = document.getElementById("btn-choose-video");
    if (avail.video_available) {
      statusEl.textContent = `Available (max ${Math.floor(avail.max_video_seconds / 60)} min)`;
      statusEl.classList.add("ok");
      videoBtn.disabled = false;
    } else {
      statusEl.textContent = avail.video_reason || "Unavailable";
      statusEl.classList.remove("ok");
      videoBtn.disabled = true;
    }
  }

  document.getElementById("btn-start-text").addEventListener("click", async () => {
    try {
      const res = await api(`/sessions/${state.sessionId}/start`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "text" }),
      });
      state.currentQuestion = res.current_question;
      state.totalPrimary = res.total_primary_questions;
      renderTextInterview([], res.current_question);
      showScreen("text", "interview");
    } catch (err) {
      showError(err.message);
    }
  });

  document.getElementById("btn-choose-video").addEventListener("click", () => {
    showScreen("videoReady", "interview");
  });

  // Screen 6: Text Interview
  function appendChatMessage(role, text, meta) {
    const log = document.getElementById("chat-history");
    const div = document.createElement("div");
    div.className = `msg ${role}`;
    const metaEl = document.createElement("div");
    metaEl.className = "msg-meta";
    metaEl.textContent = meta;
    const bodyEl = document.createElement("div");
    bodyEl.textContent = text;
    div.appendChild(metaEl);
    div.appendChild(bodyEl);
    log.appendChild(div);
    log.scrollTop = log.scrollHeight;
  }

  function renderTextInterview(turns, currentQ) {
    const log = document.getElementById("chat-history");
    log.innerHTML = "";
    turns.forEach((t) => {
      appendChatMessage("interviewer", t.question_text, t.is_followup ? "Follow-up" : "Interviewer");
      appendChatMessage("candidate", t.skipped ? "[Skipped]" : t.answer_text, "You");
    });
    if (currentQ) {
      appendChatMessage(
        "interviewer",
        currentQ.text,
        currentQ.is_followup ? "Follow-up Question" : `Question (${currentQ.category})`
      );
      document.getElementById("text-progress").textContent =
        `Answered ${state.answeredPrimary} of ${state.totalPrimary} primary questions`;
    }
  }

  async function submitTextAnswer(skipped) {
    if (state.isSubmitting || !state.currentQuestion) return;
    const ansInput = document.getElementById("input-answer");
    const text = ansInput.value.trim();
    if (!skipped && !text) {
      showError("Please enter an answer or click Skip Question.");
      return;
    }
    state.isSubmitting = true;
    clearError();
    const sendBtn = document.getElementById("btn-send-answer");
    const skipBtn = document.getElementById("btn-skip-question");
    sendBtn.disabled = true;
    skipBtn.disabled = true;

    const turnId = `turn_${crypto.randomUUID()}`;
    try {
      const res = await api(`/sessions/${state.sessionId}/answers`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question_id: state.currentQuestion.question_id,
          client_turn_id: turnId,
          answer: skipped ? "" : text,
          skipped,
          source_mode: "text",
        }),
      });
      appendChatMessage("candidate", skipped ? "[Skipped]" : text, "You");
      ansInput.value = "";
      state.answeredPrimary = res.answered_primary_questions;
      state.totalPrimary = res.total_primary_questions;

      if (res.interview_completed || !res.next_question) {
        await finishAndShowResults();
      } else {
        state.currentQuestion = res.next_question;
        appendChatMessage(
          "interviewer",
          res.next_question.text,
          res.next_question.is_followup ? "Follow-up Question" : `Question (${res.next_question.category})`
        );
        document.getElementById("text-progress").textContent =
          `Answered ${state.answeredPrimary} of ${state.totalPrimary} primary questions`;
      }
    } catch (err) {
      showError(err.message);
    } finally {
      state.isSubmitting = false;
      sendBtn.disabled = false;
      skipBtn.disabled = false;
    }
  }

  document.getElementById("form-answer").addEventListener("submit", (e) => {
    e.preventDefault();
    submitTextAnswer(false);
  });

  document.getElementById("btn-skip-question").addEventListener("click", () => {
    submitTextAnswer(true);
  });

  document.getElementById("btn-end-early-text").addEventListener("click", async () => {
    await finishAndShowResults();
  });

  // Screen 7 & 8: Video Readiness & Video Interview
  const chkConsent = document.getElementById("chk-video-consent");
  const btnJoinVideo = document.getElementById("btn-join-video");
  chkConsent.addEventListener("change", () => {
    btnJoinVideo.disabled = !chkConsent.checked;
  });

  document.getElementById("btn-test-mic").addEventListener("click", async () => {
    const micStatus = document.getElementById("mic-status");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((t) => t.stop());
      micStatus.textContent = "Microphone access granted and working.";
    } catch (_err) {
      micStatus.textContent = "Microphone permission denied or unavailable. Please switch to Text Mode.";
    }
  });

  document.getElementById("btn-toggle-preview").addEventListener("click", async () => {
    const videoEl = document.getElementById("local-preview-video");
    if (state.localStream) {
      state.localStream.getTracks().forEach((t) => t.stop());
      state.localStream = null;
      videoEl.classList.add("hidden");
      return;
    }
    try {
      state.localStream = await navigator.mediaDevices.getUserMedia({ video: true });
      videoEl.srcObject = state.localStream;
      videoEl.classList.remove("hidden");
    } catch (_err) {
      showError("Camera unavailable. Camera is optional for video interviews.");
    }
  });

  document.getElementById("btn-video-fallback-text").addEventListener("click", async () => {
    document.getElementById("btn-start-text").click();
  });

  btnJoinVideo.addEventListener("click", async () => {
    try {
      const startRes = await api(`/sessions/${state.sessionId}/start`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "video" }),
      });
      const tokenRes = await api(`/sessions/${state.sessionId}/video/token`, {
        method: "POST",
      });
      state.currentQuestion = startRes.current_question;
      document.getElementById("video-current-question").textContent = startRes.current_question.text;
      document.getElementById("video-progress").textContent =
        `Answered ${state.answeredPrimary} of ${startRes.total_primary_questions} primary questions`;
      startVideoCountdown(tokenRes.max_video_seconds);
      showScreen("video", "interview");
    } catch (err) {
      showError(`${err.message} Continuing in text mode is available.`);
    }
  });

  function startVideoCountdown(seconds) {
    if (state.videoTimerHandle) clearInterval(state.videoTimerHandle);
    let remaining = seconds;
    const timerEl = document.getElementById("video-timer");
    state.videoTimerHandle = setInterval(() => {
      remaining -= 1;
      const mins = String(Math.max(0, Math.floor(remaining / 60))).padStart(2, "0");
      const secs = String(Math.max(0, remaining % 60)).padStart(2, "0");
      timerEl.textContent = `${mins}:${secs}`;
      if (remaining <= 0) {
        clearInterval(state.videoTimerHandle);
        finishAndShowResults();
      }
    }, 1000);
  }

  document.getElementById("btn-switch-to-text").addEventListener("click", async () => {
    if (state.videoTimerHandle) clearInterval(state.videoTimerHandle);
    try {
      const res = await api(`/sessions/${state.sessionId}/mode`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ target_mode: "text" }),
      });
      const detail = await api(`/sessions/${state.sessionId}`);
      state.currentQuestion = res.current_question;
      state.answeredPrimary = detail.answered_primary_questions;
      state.totalPrimary = detail.total_primary_questions;
      renderTextInterview(detail.committed_turns, res.current_question);
      showScreen("text", "interview");
    } catch (err) {
      showError(err.message);
    }
  });

  document.getElementById("btn-end-early-video").addEventListener("click", async () => {
    if (state.videoTimerHandle) clearInterval(state.videoTimerHandle);
    await finishAndShowResults();
  });

  // Screen 9: Results
  async function finishAndShowResults() {
    clearError();
    try {
      await api(`/sessions/${state.sessionId}/finish`, { method: "POST" });
      await loadAndRenderReport();
    } catch (err) {
      showScreen("results", "results");
      document.getElementById("results-pending").classList.remove("hidden");
      document.getElementById("results-body").classList.add("hidden");
      showError(err.message);
    }
  }

  async function loadAndRenderReport() {
    showScreen("results", "results");
    const report = await api(`/sessions/${state.sessionId}/report`);
    document.getElementById("results-pending").classList.add("hidden");
    document.getElementById("results-body").classList.remove("hidden");

    document.getElementById("results-meta").textContent =
      `${report.candidate_name} — ${report.target_role} • Status: ${report.completion_status} • ` +
      `Answered ${report.answered_primary_questions}/${report.total_primary_questions} questions`;

    document.getElementById("score-value").textContent =
      report.overall_score !== null ? report.overall_score : "N/A";
    document.getElementById("score-label").textContent =
      report.overall_score !== null ? "/ 100" : report.completion_status;

    document.getElementById("results-disclaimer").textContent = report.disclaimer;

    const criteriaList = document.getElementById("criteria-list");
    criteriaList.innerHTML = "";
    (report.criterion_breakdown || []).forEach((c) => {
      const card = document.createElement("div");
      card.className = "criterion-card";
      const pct = c.score_percent !== null ? c.score_percent : 0;
      card.innerHTML = `
        <strong>${c.label} (${c.weight_percent}%)</strong>
        <p class="hint">Average Rating: ${c.average_rating ?? "N/A"} / 4 (${c.score_percent ?? "N/A"}%)</p>
        <div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div>
      `;
      criteriaList.appendChild(card);
    });

    const fillList = (id, items) => {
      const ul = document.getElementById(id);
      ul.innerHTML = "";
      (items || []).forEach((item) => {
        const li = document.createElement("li");
        li.textContent = item;
        ul.appendChild(li);
      });
    };
    fillList("list-strengths", report.top_strengths);
    fillList("list-gaps", report.top_gaps);
    fillList("list-topics", report.recommended_topics);

    const fbList = document.getElementById("question-feedback-list");
    fbList.innerHTML = "";
    (report.question_evaluations || []).forEach((qe, idx) => {
      const item = document.createElement("div");
      item.className = "feedback-item";
      item.innerHTML = `
        <strong>Q${idx + 1} (${qe.category}):</strong> ${qe.question_text}<br/>
        <p><em>Your answer:</em> ${qe.answer_text}</p>
        <p><strong>Score:</strong> ${qe.score !== null ? `${qe.score}/100` : "N/A"} | <strong>Evidence:</strong> ${qe.evidence_excerpt}</p>
        <p><strong>Feedback:</strong> ${qe.concise_feedback}</p>
        <p><strong>Sample Stronger Answer:</strong> ${qe.sample_stronger_answer}</p>
      `;
      fbList.appendChild(item);
    });
  }

  document.getElementById("btn-retry-eval").addEventListener("click", async () => {
    try {
      await api(`/sessions/${state.sessionId}/evaluation/retry`, { method: "POST" });
      await loadAndRenderReport();
    } catch (err) {
      showError(err.message);
    }
  });

  async function deleteCurrentSession() {
    if (!state.sessionId) return;
    try {
      await api(`/sessions/${state.sessionId}`, { method: "DELETE" });
    } catch (_err) {
      // Ignore if already expired/deleted
    }
    setSessionId(null);
    showScreen("welcome", "welcome");
  }

  document.getElementById("btn-delete-session").addEventListener("click", deleteCurrentSession);
  btnDeleteHeader.addEventListener("click", deleteCurrentSession);
  document.getElementById("btn-new-session").addEventListener("click", () => {
    setSessionId(null);
    showScreen("welcome", "welcome");
  });

  // Refresh recovery on page load
  async function recoverSession() {
    if (!state.sessionId) return;
    try {
      const detail = await api(`/sessions/${state.sessionId}`);
      setSessionId(detail.session_id);
      state.name = detail.name;
      state.targetRole = detail.target_role;
      state.answeredPrimary = detail.answered_primary_questions;
      state.totalPrimary = detail.total_primary_questions;
      state.currentQuestion = detail.current_question;

      if (detail.state === "COMPLETED") {
        await loadAndRenderReport();
      } else if (detail.state === "IN_PROGRESS" && detail.current_question) {
        renderTextInterview(detail.committed_turns, detail.current_question);
        showScreen("text", "interview");
      } else if (detail.state === "READY") {
        await loadAvailability();
        showScreen("mode", "mode");
      } else if (detail.state === "PROFILE_READY") {
        const prof = await api(`/sessions/${state.sessionId}/profile`);
        populateReview(prof.profile);
        showScreen("review", "review");
      }
    } catch (_err) {
      setSessionId(null);
    }
  }

  recoverSession();
})();
