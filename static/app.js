// HORIZON Engine V1.1 Lab Interactive Controller

let allProfiles = [];
let mbtiQuestions = [];
let mbtiAnswers = {};
let currentMode = "project_collaborator";
let currentFilter = "all";
let cachedRankings = [];
let latestEvaluateRequestId = 0;

document.addEventListener("DOMContentLoaded", async () => {
  initTabs();
  initPresets();
  initViewSwitch();
  initDelegatedHandlers();
  await loadProfiles();
  await loadModes();
  await loadMBTIQuestions();
  
  // Set default initial selection and run first evaluation
  selectDefaultPair();
  evaluateCurrentPair();
});

function initDelegatedHandlers() {
  document.querySelector(".main-content").addEventListener("click", (e) => {
    const btn = e.target.closest(".btn-copy-starter");
    if (btn) {
      copyStarter(btn.dataset.starter || "", btn);
    }
  });

  document.getElementById("candidate-cards-grid").addEventListener("click", (e) => {
    const card = e.target.closest(".candidate-card");
    if (card && card.dataset.profileId) {
      selectCandidateFromGrid(card.dataset.profileId);
    }
  });

  document.getElementById("mbti-questions-list").addEventListener("click", (e) => {
    const btn = e.target.closest(".likert-btn");
    if (btn && btn.dataset.qid && btn.dataset.val) {
      setMBTIAnswer(btn.dataset.qid, parseInt(btn.dataset.val, 10));
    }
  });
}

// Tab Navigation
function initTabs() {
  const tabs = document.querySelectorAll(".nav-tab");
  tabs.forEach(tab => {
    tab.addEventListener("click", () => {
      tabs.forEach(t => t.classList.remove("active"));
      tab.classList.add("active");

      const targetPane = tab.dataset.tab;
      document.querySelectorAll(".tab-pane").forEach(p => p.classList.remove("active"));
      document.getElementById(`pane-${targetPane}`).classList.add("active");

      if (targetPane === "discovery-grid") {
        loadCandidateGrid();
      } else if (targetPane === "top-matches") {
        loadTopMatches();
      } else if (targetPane === "profile-viewer") {
        inspectCurrentProfile();
      }
    });
  });
}

// Perspective View Switch (Discovery Card vs Engine Diagnostics)
function initViewSwitch() {
  const switchBtns = document.querySelectorAll(".switch-btn");
  switchBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      switchBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");

      const view = btn.dataset.view;
      document.querySelectorAll(".view-content").forEach(v => v.classList.remove("active"));
      if (view === "card") {
        document.getElementById("view-card-container").classList.add("active");
      } else {
        document.getElementById("view-diagnostics-container").classList.add("active");
      }
    });
  });
}

// Preset Buttons
function initPresets() {
  document.getElementById("preset-hidden-gem").addEventListener("click", () => {
    setPair("usr_alex", "usr_charlie", "project_collaborator");
  });

  document.getElementById("preset-superficial-trap").addEventListener("click", () => {
    setPair("usr_alex", "usr_blake", "project_collaborator");
  });

  document.getElementById("preset-collaborators").addEventListener("click", () => {
    setPair("usr_dan", "usr_elena", "project_collaborator");
  });

  document.getElementById("preset-sparse-profile").addEventListener("click", () => {
    setPair("usr_alex", "usr_fiona", "friendship");
  });

  document.getElementById("preset-location-fail").addEventListener("click", () => {
    setPair("usr_alex", "usr_george", "friendship");
  });

  document.getElementById("btn-swap-users").addEventListener("click", () => {
    const selA = document.getElementById("select-user-a");
    const selB = document.getElementById("select-user-b");
    const temp = selA.value;
    selA.value = selB.value;
    selB.value = temp;
    evaluateCurrentPair();
  });

  document.getElementById("btn-evaluate").addEventListener("click", () => {
    evaluateCurrentPair();
  });

  document.getElementById("select-matching-mode").addEventListener("change", (e) => {
    currentMode = e.target.value;
    updateModeBanner();
    evaluateCurrentPair();
    if (document.getElementById("pane-discovery-grid").classList.contains("active")) {
      loadCandidateGrid();
    }
    if (document.getElementById("pane-top-matches").classList.contains("active")) {
      loadTopMatches();
    }
  });

  document.getElementById("select-user-a").addEventListener("change", () => {
    evaluateCurrentPair();
    if (document.getElementById("pane-top-matches").classList.contains("active")) {
      loadTopMatches();
    }
  });

  document.getElementById("select-user-b").addEventListener("change", () => {
    evaluateCurrentPair();
  });

  document.getElementById("select-inspect-profile").addEventListener("change", () => {
    inspectCurrentProfile();
  });
}

function setPair(idA, idB, mode) {
  document.getElementById("select-user-a").value = idA;
  document.getElementById("select-user-b").value = idB;
  if (mode) {
    document.getElementById("select-matching-mode").value = mode;
    currentMode = mode;
    updateModeBanner();
  }
  evaluateCurrentPair();
}

// Load profiles list
async function loadProfiles() {
  try {
    const res = await fetch("/api/lab/profiles");
    allProfiles = await res.json();

    const selA = document.getElementById("select-user-a");
    const selB = document.getElementById("select-user-b");
    const selInspect = document.getElementById("select-inspect-profile");

    selA.innerHTML = "";
    selB.innerHTML = "";
    selInspect.innerHTML = "";

    allProfiles.forEach(p => {
      const mbti = p.mbti_type ? `[${p.mbti_type}]` : "[No MBTI]";
      const optA = new Option(`${p.name} ${mbti}`, p.profile_id);
      const optB = new Option(`${p.name} ${mbti}`, p.profile_id);
      const optInspect = new Option(`${p.name} ${mbti} — ${p.bio_headline || 'Profile'}`, p.profile_id);
      selA.appendChild(optA);
      selB.appendChild(optB);
      selInspect.appendChild(optInspect);
    });

    updateAllFilterLabel(Math.max(allProfiles.length - 1, 0));
  } catch (err) {
    console.error("Failed to load profiles:", err);
  }
}

function updateAllFilterLabel(count) {
  const allPill = document.getElementById("filter-pill-all");
  if (allPill) {
    allPill.textContent = `All (${count})`;
  }
}

// Load matching modes metadata
async function loadModes() {
  try {
    const res = await fetch("/api/lab/modes");
    window.modesMeta = await res.json();
    updateModeBanner();
  } catch (err) {
    console.error("Failed to load modes:", err);
  }
}

function updateModeBanner() {
  if (window.modesMeta && window.modesMeta.descriptions) {
    const desc = window.modesMeta.descriptions[currentMode];
    document.getElementById("mode-desc-text").textContent = desc || "";
  }
}

function selectDefaultPair() {
  const selA = document.getElementById("select-user-a");
  const selB = document.getElementById("select-user-b");
  if (selA.options.length > 0) selA.value = "usr_alex";
  if (selB.options.length > 1) selB.value = "usr_charlie";
}

// Evaluate Current Pair
async function evaluateCurrentPair() {
  const requestId = ++latestEvaluateRequestId;
  const userAId = document.getElementById("select-user-a").value;
  const userBId = document.getElementById("select-user-b").value;
  const mode = document.getElementById("select-matching-mode").value;

  const cardContainer = document.getElementById("discovery-card");
  const diagContainer = document.getElementById("diagnostics-card");

  if (userAId === userBId) {
    cardContainer.innerHTML = `<div class="card-loading">Please select two different profiles to evaluate compatibility.</div>`;
    diagContainer.innerHTML = `<div class="diag-loading">Self-evaluation is disabled; choose two distinct profiles.</div>`;
    return;
  }

  cardContainer.innerHTML = `<div class="card-loading">Evaluating compatibility between profiles...</div>`;
  diagContainer.innerHTML = `<div class="diag-loading">Computing multi-dimensional feature vectors...</div>`;

  try {
    const res = await fetch("/api/lab/evaluate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_a_id: userAId, user_b_id: userBId, mode }),
    });

    if (requestId !== latestEvaluateRequestId) return;

    if (!res.ok) {
      throw new Error("Evaluation request failed");
    }

    const data = await res.json();
    if (requestId !== latestEvaluateRequestId) return;

    renderDiscoveryCard(data.discovery_card, data.diagnostics);
    renderDiagnostics(data.diagnostics, data.user_a_summary, data.user_b_summary);
  } catch (err) {
    if (requestId !== latestEvaluateRequestId) return;
    cardContainer.innerHTML = `<div class="card-loading error">Error evaluating pair: ${err.message}</div>`;
    diagContainer.innerHTML = `<div class="diag-loading error">Error computing diagnostics.</div>`;
  }
}

// Render Public Match Discovery Card (Zero score leakage)
function renderDiscoveryCard(card, diag, targetContainer = null) {
  const container = targetContainer || document.getElementById("discovery-card");

  let badgeClass = "rec";
  let badgeText = "Recommended";
  if (diag.recommendation_status === "not_opted_in") {
    badgeClass = "filtered";
    badgeText = "Not opted in";
  } else if (diag.hard_constraints_passed === false) {
    badgeClass = "filtered";
    badgeText = "Location / Constraint Filtered";
  } else if (diag.confidence_tier === "preliminary") {
    badgeClass = "preliminary";
    badgeText = "Preliminary Discovery";
  } else if (diag.is_recommended === false) {
    badgeClass = "filtered";
    badgeText = "Below Exploratory Threshold";
  }

  const isRejected = ["filtered_constraint", "below_threshold", "not_opted_in"].includes(
    diag.recommendation_status
  );

  let html = `
    <div class="card-hero">
      <div class="card-title-group">
        <h3>${escapeHtml(card.headline)}</h3>
        <div class="card-headline-sub">Featuring ${escapeHtml(card.target_name)}${card.target_headline ? ' • ' + escapeHtml(card.target_headline) : ''}</div>
      </div>
      <div class="card-badge ${badgeClass}">${badgeText}</div>
    </div>
  `;

  if (isRejected) {
    const reasonText = diag.filter_reason || card.transparency_note || "Not recommended for this matching mode.";
    html += `
      <div class="card-transparency-footer">
        <span>🛡️</span>
        <span>${escapeHtml(reasonText)}</span>
      </div>
    `;
    container.innerHTML = html;
    return;
  }

  html += `<div class="card-sections-grid">`;

  // Shared Ground
  if (card.shared_ground && card.shared_ground.length > 0) {
    html += `
      <div class="section-box">
        <h4>🌱 Shared Ground</h4>
        <ul>
          ${card.shared_ground.map(i => `<li>${escapeHtml(i)}</li>`).join("")}
        </ul>
      </div>
    `;
  }

  // Aligned Perspectives
  if (card.aligned_perspectives && card.aligned_perspectives.length > 0) {
    html += `
      <div class="section-box">
        <h4>🧭 Aligned Perspectives</h4>
        <ul>
          ${card.aligned_perspectives.map(i => `<li>${escapeHtml(i)}</li>`).join("")}
        </ul>
      </div>
    `;
  }

  // Complementary Dynamics
  if (card.complementary_dynamics && card.complementary_dynamics.length > 0) {
    html += `
      <div class="section-box">
        <h4>⚡ Complementary Dynamics</h4>
        <ul>
          ${card.complementary_dynamics.map(i => `<li>${escapeHtml(i)}</li>`).join("")}
        </ul>
      </div>
    `;
  }

  // Practical Readiness
  if (card.practical_readiness && card.practical_readiness.length > 0) {
    html += `
      <div class="section-box">
        <h4>🗓️ Practical Readiness</h4>
        <ul>
          ${card.practical_readiness.map(i => `<li>${escapeHtml(i)}</li>`).join("")}
        </ul>
      </div>
    `;
  }

  // Differences Worth Exploring
  if (card.differences_worth_exploring && card.differences_worth_exploring.length > 0) {
    html += `
      <div class="section-box" style="grid-column: span 2;">
        <h4>🔍 Differences Worth Exploring</h4>
        <ul>
          ${card.differences_worth_exploring.map(i => `<li>${escapeHtml(i)}</li>`).join("")}
        </ul>
      </div>
    `;
  }

  html += `</div>`; // Close grid

  // Shared Life Lesson
  if (card.shared_life_insight) {
    html += `
      <div class="lesson-quote-card">
        <div class="quote-title">💡 A Lesson Learned They Chose to Share</div>
        <div class="quote-text">"${escapeHtml(card.shared_life_insight)}"</div>
      </div>
    `;
  }

  // Conversation Starters
  if (card.conversation_starters && card.conversation_starters.length > 0) {
    html += `
      <div class="starters-box">
        <h4>💬 Thoughtful Conversation Starters</h4>
        <div class="starters-list">
          ${card.conversation_starters.map((starter, idx) => `
            <div class="starter-item">
              <span>"${escapeHtml(starter)}"</span>
              <button type="button" class="btn-copy-starter" data-starter="${escapeHtml(starter)}">Copy</button>
            </div>
          `).join("")}
        </div>
      </div>
    `;
  }

  // Transparency Footer
  html += `
    <div class="card-transparency-footer">
      <span>🛡️</span>
      <span>${escapeHtml(card.transparency_note)}</span>
    </div>
  `;

  container.innerHTML = html;
}

// Render Engine Diagnostics & Inspector (Internal metrics for testing)
function renderDiagnostics(diag, userA, userB) {
  const container = document.getElementById("diagnostics-card");

  const compPct = (diag.compatibility_score * 100).toFixed(1) + "%";
  const confPct = (diag.confidence_score * 100).toFixed(1) + "%";
  const rankVal = (diag.internal_rank_score * 100).toFixed(1);

  let html = `
    <div class="diag-header">
      <div>
        <h3>Internal Engine Diagnostics</h3>
        <p style="font-size: 13px; color: var(--text-muted); margin-top: 2px;">
          Evaluating <strong>${escapeHtml(userA.name)}</strong> vs <strong>${escapeHtml(userB.name)}</strong> in <code>${currentMode}</code>
        </p>
      </div>
      <div>
        <span class="status-badge ${diag.is_recommended ? 'rec' : 'below'}">
          ${diag.recommendation_status.toUpperCase()}
        </span>
      </div>
    </div>

    <!-- Overview Metrics Row -->
    <div class="metrics-overview-row">
      <div class="metric-pill">
        <div class="metric-label">Observed Compatibility</div>
        <div class="metric-value">${compPct}</div>
        <div class="metric-sub">On evaluated dimensions only</div>
      </div>
      <div class="metric-pill">
        <div class="metric-label">Evidence Confidence</div>
        <div class="metric-value">${confPct}</div>
        <div class="metric-sub">Tier: ${diag.confidence_tier.toUpperCase()}</div>
      </div>
      <div class="metric-pill">
        <div class="metric-label">Internal Rank Composite</div>
        <div class="metric-value">${rankVal}</div>
        <div class="metric-sub">Used for candidate sorting</div>
      </div>
      <div class="metric-pill">
        <div class="metric-label">Hard Constraints</div>
        <div class="metric-value" style="color: ${diag.hard_constraints_passed ? 'var(--accent-emerald)' : 'var(--accent-rose)'};">
          ${diag.hard_constraints_passed ? 'PASSED' : 'VIOLATED'}
        </div>
        <div class="metric-sub">${diag.hard_constraint_violations.length} violation(s)</div>
      </div>
    </div>
  `;

  // Hard constraint violations or mode eligibility notice if any
  if (!diag.hard_constraints_passed) {
    html += `
      <div style="background: rgba(244, 63, 94, 0.1); border: 1px solid rgba(244, 63, 94, 0.3); border-radius: var(--radius-md); padding: 14px; margin-bottom: 24px; color: #fecdd3; font-size: 13px;">
        <strong>Constraint Violation:</strong> ${escapeHtml(diag.filter_reason || '')}
      </div>
    `;
  } else if (diag.recommendation_status === "not_opted_in") {
    html += `
      <div style="background: rgba(244, 63, 94, 0.1); border: 1px solid rgba(244, 63, 94, 0.3); border-radius: var(--radius-md); padding: 14px; margin-bottom: 24px; color: #fecdd3; font-size: 13px;">
        <strong>Mode Eligibility:</strong> ${escapeHtml(diag.filter_reason || '')}
      </div>
    `;
  }

  // Dimensions Table
  html += `
    <h4 style="font-family: var(--font-heading); margin-bottom: 12px;">Multi-Dimensional Breakdown & Active Weights</h4>
    <table class="dimensions-breakdown-table">
      <thead>
        <tr>
          <th>Dimension</th>
          <th>Status</th>
          <th>Configured / Effective weight</th>
          <th>Score</th>
          <th>Visual Meter</th>
        </tr>
      </thead>
      <tbody>
  `;

  const dims = diag.dimension_breakdown;
  const activeWeightSum = Object.values(dims).reduce((sum, dimData) => {
    const isEval = dimData.is_evaluated && dimData.score !== null;
    return isEval ? sum + (dimData.weight || 0) : sum;
  }, 0);

  for (const [dimKey, dimData] of Object.entries(dims)) {
    const isEval = dimData.is_evaluated && dimData.score !== null;
    const scoreVal = isEval ? (dimData.score * 100).toFixed(1) + "%" : "Omitted / Unknown";
    const barWidth = isEval ? (dimData.score * 100).toFixed(0) + "%" : "0%";
    const configuredWeightVal = (dimData.weight * 100).toFixed(0) + "%";
    const effectiveWeightVal = isEval && activeWeightSum > 0
      ? ((dimData.weight / activeWeightSum) * 100).toFixed(1) + "%"
      : "—";

    html += `
      <tr>
        <td style="font-weight: 600; text-transform: capitalize;">${escapeHtml(dimKey.replaceAll('_', ' '))}</td>
        <td>
          <span style="font-size: 11px; padding: 2px 6px; border-radius: 4px; background: ${isEval ? 'rgba(16, 185, 129, 0.15); color: var(--accent-emerald);' : 'rgba(245, 158, 11, 0.15); color: var(--accent-amber);'}">
            ${isEval ? 'Evaluated' : 'Unobserved'}
          </span>
        </td>
        <td style="font-family: var(--font-mono);">${configuredWeightVal} / ${effectiveWeightVal}</td>
        <td style="font-family: var(--font-mono); font-weight: 600;">${scoreVal}</td>
        <td class="dim-bar-cell">
          <div class="progress-track">
            <div class="progress-fill" style="width: ${barWidth}; ${!isEval ? 'background: #64748b;' : ''}"></div>
          </div>
        </td>
      </tr>
    `;
  }

  html += `</tbody></table>`;

  // Unknowns / Missing data notice
  if (diag.unknowns && diag.unknowns.length > 0) {
    html += `
      <div class="unknowns-box">
        <h5>Information Kept Private or Unspecified (${diag.unknowns.length} item(s)):</h5>
        <ul>
          ${diag.unknowns.map(u => `<li>${escapeHtml(u)}</li>`).join("")}
        </ul>
      </div>
    `;
  }

  container.innerHTML = html;
}

// Top 3 Matches View
async function loadTopMatches() {
  const userAId = document.getElementById("select-user-a").value;
  const userA = allProfiles.find(p => p.profile_id === userAId) || allProfiles[0];
  document.getElementById("top-anchor-name").textContent = userA.name;
  document.getElementById("top-mode-label").textContent = currentMode;

  const listContainer = document.getElementById("top-matches-list");
  const noticeEl = document.getElementById("top-matches-notice");
  noticeEl.style.display = "none";
  noticeEl.innerHTML = "";
  listContainer.innerHTML = `<div class="card-loading">Loading top matches for ${escapeHtml(userA.name)}...</div>`;

  try {
    const res = await fetch(`/api/lab/top/${userA.profile_id}?mode=${currentMode}`);
    if (!res.ok) throw new Error("Failed to fetch top matches");
    const items = await res.json();

    listContainer.innerHTML = "";

    if (items.length < 3) {
      const noun = items.length === 1 ? "match" : "matches";
      const reasonMsg =
        items.length === 0
          ? "No candidates qualified because others either did not opt into this mode, did not meet hard constraints, or did not meet exploratory compatibility criteria."
          : "No other candidates qualified because the remaining profiles either did not opt into this mode, did not meet hard constraints, or did not meet exploratory compatibility criteria.";
      noticeEl.innerHTML = `<span class="info-icon">ℹ️</span><span>Showing ${items.length} qualifying ${noun} (fewer than 3). ${reasonMsg}</span>`;
      noticeEl.style.display = "flex";
    }

    items.forEach(item => {
      const cardEl = document.createElement("div");
      cardEl.className = "discovery-card";
      renderDiscoveryCard(
        item.discovery_card,
        {
          recommendation_status: item.recommendation_status,
          confidence_tier: item.confidence_tier,
          hard_constraints_passed: true,
          is_recommended: true,
        },
        cardEl
      );
      listContainer.appendChild(cardEl);
    });
  } catch (err) {
    listContainer.innerHTML = `<div class="card-loading error">Error loading top matches: ${escapeHtml(err.message)}</div>`;
  }
}

// Candidate Discovery Grid
async function loadCandidateGrid() {
  const userAId = document.getElementById("select-user-a").value;
  const userA = allProfiles.find(p => p.profile_id === userAId) || allProfiles[0];
  document.getElementById("grid-anchor-name").textContent = userA.name;

  const gridContainer = document.getElementById("candidate-cards-grid");
  gridContainer.innerHTML = `<div class="card-loading">Ranking candidates for ${escapeHtml(userA.name)}...</div>`;

  try {
    const res = await fetch(`/api/lab/rank/${userA.profile_id}?mode=${currentMode}`);
    if (!res.ok) throw new Error("Failed to fetch candidate rankings");
    cachedRankings = await res.json();
    renderFilteredGrid();
  } catch (err) {
    gridContainer.innerHTML = `<div class="card-loading error">Error loading candidates: ${err.message}</div>`;
  }
}

function renderFilteredGrid() {
  const gridContainer = document.getElementById("candidate-cards-grid");
  const filterPills = document.querySelectorAll(".filter-pill");
  updateAllFilterLabel(cachedRankings.length);

  filterPills.forEach(pill => {
    pill.classList.remove("active");
    if (pill.dataset.filter === currentFilter) pill.classList.add("active");
  });

  const filtered = cachedRankings.filter(c => {
    if (currentFilter === "recommended") return c.is_recommended && c.recommendation_status === "recommended";
    if (currentFilter === "preliminary") return c.recommendation_status === "preliminary_match";
    if (currentFilter === "filtered") return !c.is_recommended || c.recommendation_status === "not_opted_in";
    return true;
  });

  if (filtered.length === 0) {
    gridContainer.innerHTML = `<div style="grid-column: 1/-1; text-align: center; color: var(--text-dim); padding: 40px;">No candidates match filter "${currentFilter}".</div>`;
    return;
  }

  gridContainer.innerHTML = filtered.map(c => {
    let badgeClass = "rec";
    let badgeText = "Recommended";
    if (c.recommendation_status === "not_opted_in") {
      badgeClass = "filtered";
      badgeText = "Not opted in";
    } else if (c.recommendation_status === "filtered_constraint") {
      badgeClass = "filtered";
      badgeText = "Filtered (Location/Age)";
    } else if (c.recommendation_status === "preliminary_match") {
      badgeClass = "sparse";
      badgeText = "Preliminary (Sparse)";
    } else if (!c.is_recommended) {
      badgeClass = "below";
      badgeText = "Below Threshold";
    }

    return `
      <div class="candidate-card" data-profile-id="${escapeHtml(c.profile_id)}">
        <div>
          <div class="cand-top">
            <span class="cand-name">${escapeHtml(c.name)}</span>
            <span class="cand-mbti-tag">${c.mbti ? c.mbti : 'No MBTI'}</span>
          </div>
          <p class="cand-headline">${escapeHtml(c.headline || 'Profile information provided')}</p>
        </div>
        <div class="cand-meta">
          <span class="status-badge ${badgeClass}">${badgeText}</span>
          <span style="font-size: 11.5px; color: var(--accent-cyan); font-weight: 500;">Click to Inspect →</span>
        </div>
      </div>
    `;
  }).join("");
}

// Filter pill click listener
document.querySelectorAll(".filter-pill").forEach(pill => {
  pill.addEventListener("click", () => {
    currentFilter = pill.dataset.filter;
    renderFilteredGrid();
  });
});

function selectCandidateFromGrid(candidateId) {
  document.getElementById("select-user-b").value = candidateId;
  document.getElementById("tab-evaluator-btn").click();
  evaluateCurrentPair();
}

// MBTI Assessment Lab
async function loadMBTIQuestions() {
  try {
    const res = await fetch("/api/lab/mbti/questions");
    mbtiQuestions = await res.json();
    renderMBTIQuestions();
  } catch (err) {
    console.error("Failed to load MBTI questions:", err);
  }
}

function renderMBTIQuestions() {
  const container = document.getElementById("mbti-questions-list");
  container.innerHTML = mbtiQuestions.map((q, idx) => {
    const currentVal = mbtiAnswers[q.id] || null;
    return `
      <div class="question-block" id="q-block-${q.id}">
        <div class="q-prompt">${idx + 1}. ${escapeHtml(q.prompt)}</div>
        <div class="q-options-grid">
          <div class="q-option-card">${escapeHtml(q.option_a)}</div>
          <div class="likert-scale">
            ${[1, 2, 3, 4, 5].map(val => `
              <button 
                type="button"
                class="likert-btn ${currentVal === val ? 'active' : ''}" 
                data-qid="${escapeHtml(q.id)}" 
                data-val="${val}">
                ${val}
              </button>
            `).join("")}
          </div>
          <div class="q-option-card right">${escapeHtml(q.option_b)}</div>
        </div>
      </div>
    `;
  }).join("");

  updateMBTIProgress();
}

async function setMBTIAnswer(qId, val) {
  mbtiAnswers[qId] = val;

  // Update button active state
  const block = document.getElementById(`q-block-${qId}`);
  if (block) {
    block.querySelectorAll(".likert-btn").forEach(btn => {
      btn.classList.toggle("active", parseInt(btn.dataset.val) === val);
    });
  }

  updateMBTIProgress();
  await recalculateLiveMBTI();
}

function updateMBTIProgress() {
  const answered = Object.keys(mbtiAnswers).length;
  document.getElementById("mbti-progress-counter").textContent = `${answered} / 16 Answered`;
}

async function recalculateLiveMBTI() {
  try {
    const res = await fetch("/api/lab/mbti/score", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ answers: mbtiAnswers }),
    });
    if (!res.ok) return;
    const result = await res.json();

    document.getElementById("mbti-live-badge").textContent = result.type_code;
    document.getElementById("mbti-live-title").textContent = result.is_complete ? "Assessment Complete" : "Preliminary Signals";

    const dims = result.dimension_scores;
    if (dims.EI) document.getElementById("bar-ei").style.width = `${(dims.EI.score_b * 100).toFixed(0)}%`;
    if (dims.SN) document.getElementById("bar-sn").style.width = `${(dims.SN.score_b * 100).toFixed(0)}%`;
    if (dims.TF) document.getElementById("bar-tf").style.width = `${(dims.TF.score_b * 100).toFixed(0)}%`;
    if (dims.JP) document.getElementById("bar-jp").style.width = `${(dims.JP.score_b * 100).toFixed(0)}%`;
  } catch (err) {
    console.error("Error scoring MBTI:", err);
  }
}

// MBTI Presets
document.getElementById("btn-mbti-preset-intj").addEventListener("click", () => {
  mbtiQuestions.forEach(q => {
    if (q.dimension === "EI") mbtiAnswers[q.id] = 5;
    else if (q.dimension === "SN") mbtiAnswers[q.id] = 5;
    else if (q.dimension === "TF") mbtiAnswers[q.id] = 1;
    else if (q.dimension === "JP") mbtiAnswers[q.id] = 1;
  });
  renderMBTIQuestions();
  recalculateLiveMBTI();
});

document.getElementById("btn-mbti-preset-enfp").addEventListener("click", () => {
  mbtiQuestions.forEach(q => {
    if (q.dimension === "EI") mbtiAnswers[q.id] = 1;
    else if (q.dimension === "SN") mbtiAnswers[q.id] = 5;
    else if (q.dimension === "TF") mbtiAnswers[q.id] = 5;
    else if (q.dimension === "JP") mbtiAnswers[q.id] = 5;
  });
  renderMBTIQuestions();
  recalculateLiveMBTI();
});

document.getElementById("btn-mbti-reset").addEventListener("click", () => {
  mbtiAnswers = {};
  renderMBTIQuestions();
  document.getElementById("mbti-live-badge").textContent = "????";
  document.getElementById("mbti-live-title").textContent = "Incomplete Assessment";
  document.getElementById("bar-ei").style.width = "50%";
  document.getElementById("bar-sn").style.width = "50%";
  document.getElementById("bar-tf").style.width = "50%";
  document.getElementById("bar-jp").style.width = "50%";
});

// Profile Inspector
async function inspectCurrentProfile() {
  const profileId = document.getElementById("select-inspect-profile").value;
  const container = document.getElementById("profile-details-display");

  try {
    const res = await fetch(`/api/lab/profiles/${profileId}`);
    if (!res.ok) throw new Error("Could not load profile details");
    const p = await res.json();

    let html = `
      <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 24px;">
        <div>
          <h2 style="font-family: var(--font-heading); font-size: 26px;">${escapeHtml(p.name)}</h2>
          <p style="color: var(--accent-cyan); font-size: 15px;">${escapeHtml(p.bio_headline || 'No headline')}</p>
        </div>
        <div style="text-align: right;">
          <span style="font-family: var(--font-mono); font-size: 16px; background: rgba(99, 102, 241, 0.2); padding: 4px 10px; border-radius: 6px;">
            ${p.mbti ? p.mbti.type_code : 'No MBTI'}
          </span>
          <div style="font-size: 12px; color: var(--text-dim); margin-top: 4px;">${p.hard_constraints.city || 'Location private'} • ${p.hard_constraints.campus || ''}</div>
        </div>
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
        <div class="section-box">
          <h4>Interests (${p.interests.length})</h4>
          <ul>
            ${p.interests.map(i => `<li><strong>${escapeHtml(i.name)}</strong> (${escapeHtml(i.curiosity_level.replaceAll('_', ' '))})</li>`).join("") || '<li>None listed</li>'}
          </ul>
        </div>

        <div class="section-box">
          <h4>Values & Philosophy (${p.values_and_philosophy.length})</h4>
          <ul>
            ${p.values_and_philosophy.map(v => `<li><strong>${escapeHtml(v.dimension)}</strong>: ${escapeHtml(v.summary)}</li>`).join("") || '<li>None listed</li>'}
          </ul>
        </div>

        <div class="section-box">
          <h4>Coping & Conflict</h4>
          ${p.coping_and_regulation ? `
            <p style="font-size: 13px; margin-bottom: 6px;"><strong>Stress Mode:</strong> ${escapeHtml(p.coping_and_regulation.stress_response.primary_mode.replaceAll('_', ' '))}</p>
            <p style="font-size: 13px; margin-bottom: 6px;"><strong>Desired Support:</strong> ${escapeHtml(p.coping_and_regulation.desired_support_from_others.primary_style.replaceAll('_', ' '))}</p>
            <p style="font-size: 13px;"><strong>Conflict Style:</strong> ${escapeHtml(p.coping_and_regulation.conflict_style.disposition.replaceAll('_', ' '))}</p>
          ` : '<p style="color: var(--text-dim); font-size: 13px;">Omitted / Kept private</p>'}
        </div>

        <div class="section-box">
          <h4>Goals & Collaboration</h4>
          <ul>
            ${p.goals.map(g => `<li><strong>${escapeHtml(g.title)}</strong> [Offers: ${g.skills_offered.join(", ") || 'none'}]</li>`).join("") || '<li>No goals specified</li>'}
          </ul>
        </div>
      </div>
    `;

    container.innerHTML = html;
  } catch (err) {
    container.innerHTML = `<div class="card-loading error">Error loading profile: ${err.message}</div>`;
  }
}

// Utilities
function escapeHtml(str) {
  if (!str) return "";
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function copyStarter(text, btn) {
  navigator.clipboard.writeText(text).then(() => {
    const orig = btn.textContent;
    btn.textContent = "Copied!";
    btn.style.background = "var(--accent-emerald)";
    btn.style.color = "#fff";
    setTimeout(() => {
      btn.textContent = orig;
      btn.style.background = "";
      btn.style.color = "";
    }, 1500);
  });
}
