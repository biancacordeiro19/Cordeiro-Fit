// ============================================================
// Cordeiro Fit — app de academia
// Login e dados na nuvem via Supabase (veja config.js e README.md)
// ============================================================

const SUPPLEMENTS = [
  { key: "creatina", label: "Creatina", icon: "🥄", desc: "Força e volume, todo dia" },
  { key: "whey", label: "Whey protein", icon: "🥤", desc: "Proteína pós-treino" },
  { key: "pre-treino", label: "Pré-treino", icon: "⚡", desc: "Energia antes de treinar" },
];

const PHRASES = [
  "Sem desculpa: hoje tem treino. 💪",
  "Constância vence motivação. 🔥",
  "Um dia de cada vez, um treino de cada vez.",
  "Seu eu do futuro agradece o treino de hoje.",
  "Carga sobe, desculpa desce. ▲",
  "Não precisa ser perfeito, precisa ser feito.",
  "Cordeirinho por fora, monstro por dentro. 🐑💪",
  "Quem marca presença, colhe resultado.",
];


// ---------- Passo a passo de boas-vindas ----------
const ONBOARDING_STEPS = [
  { icon: "🐑", title: "Bem-vindo ao Cordeiro Fit 🐑💪",
    text: "Seu treino organizado num lugar só: fichas, cargas, check-in e suplementos, tudo salvo na nuvem." },
  { icon: "🏋️", title: "Monte ou carregue sua ficha",
    text: "Na aba Treinos, crie seus treinos do zero ou toque em \u201c📥 Carregar ficha pronta\u201d e comece com um modelo pronto." },
  { icon: "🔥", title: "Faça check-in todo dia",
    text: "Treinou? Marca o check-in e mantém sua sequência 🔥 crescendo. Constância é o segredo." },
  { icon: "💊", title: "Não esqueça os suplementos",
    text: "Creatina, whey e pré-treino marcados por dia, pra você fechar o dia 3/3." },
];

// ---------- Fichas prontas (modelos) ----------
// exercícios: [nome, séries, repetições] — carga começa vazia
const WORKOUT_TEMPLATES = {
  iniciante: {
    label: "Iniciante",
    workouts: [
      { name: "Treino A · Peito e tríceps", exercises: [
        ["Supino reto", 3, "10"], ["Supino inclinado com halteres", 3, "12"],
        ["Crucifixo", 3, "12"], ["Tríceps pulley", 3, "12"],
      ]},
      { name: "Treino B · Costas e bíceps", exercises: [
        ["Puxada frontal", 3, "10"], ["Remada baixa", 3, "12"],
        ["Remada unilateral", 3, "10"], ["Rosca direta", 3, "12"],
      ]},
      { name: "Treino C · Pernas e ombros", exercises: [
        ["Agachamento", 3, "10"], ["Leg press", 3, "12"],
        ["Cadeira extensora", 3, "12"], ["Desenvolvimento", 3, "10"],
        ["Elevação lateral", 3, "12"],
      ]},
    ],
  },
  hipertrofia: {
    label: "Hipertrofia",
    workouts: [
      { name: "Hipertrofia · Peito", exercises: [
        ["Supino reto", 4, "8"], ["Supino inclinado com halteres", 4, "10"],
        ["Crucifixo máquina", 4, "12"], ["Cross over", 3, "12"],
        ["Flexão de braço", 3, "até a falha"],
      ]},
      { name: "Hipertrofia · Costas", exercises: [
        ["Puxada frontal", 4, "8-10"], ["Remada curvada", 4, "10"],
        ["Remada baixa", 4, "12"], ["Pulldown", 3, "12"],
        ["Hiperextensão lombar", 3, "15"],
      ]},
      { name: "Hipertrofia · Pernas", exercises: [
        ["Agachamento", 4, "8"], ["Leg press", 4, "10"],
        ["Cadeira extensora", 4, "12"], ["Mesa flexora", 4, "12"],
        ["Panturrilha em pé", 4, "15"],
      ]},
      { name: "Hipertrofia · Ombros", exercises: [
        ["Desenvolvimento com halteres", 4, "10"], ["Elevação lateral", 4, "12"],
        ["Elevação frontal", 3, "12"], ["Crucifixo inverso", 3, "12"],
        ["Encolhimento", 3, "12"],
      ]},
      { name: "Hipertrofia · Braços", exercises: [
        ["Rosca direta", 4, "10"], ["Rosca alternada", 3, "12"],
        ["Rosca martelo", 3, "12"], ["Tríceps pulley", 4, "10"],
        ["Tríceps testa", 3, "12"], ["Mergulho no banco", 3, "12"],
      ]},
    ],
  },
  emagrecimento: {
    label: "Emagrecimento",
    workouts: [
      { name: "Full body A", exercises: [
        ["Agachamento", 3, "12-15"], ["Supino reto", 3, "12-15"],
        ["Remada baixa", 3, "12-15"], ["Desenvolvimento", 3, "12-15"],
        ["Prancha", 3, "40s"],
      ]},
      { name: "Full body B", exercises: [
        ["Leg press", 3, "12-15"], ["Puxada frontal", 3, "12-15"],
        ["Flexão de braço", 3, "12-15"], ["Elevação lateral", 3, "12-15"],
        ["Abdominal supra", 3, "15-20"],
      ]},
      { name: "Full body C", exercises: [
        ["Levantamento terra romeno", 3, "12-15"], ["Supino inclinado com halteres", 3, "12-15"],
        ["Remada unilateral", 3, "12-15"], ["Afundo", 3, "12 cada perna"],
        ["Panturrilha em pé", 3, "15-20"],
      ]},
    ],
  },
};

const MONTH_NAMES = [
  "janeiro", "fevereiro", "março", "abril", "maio", "junho",
  "julho", "agosto", "setembro", "outubro", "novembro", "dezembro",
];

const config = window.APP_CONFIG || {};
const isConfigured =
  config.SUPABASE_URL &&
  !config.SUPABASE_URL.includes("COLE_AQUI") &&
  config.SUPABASE_ANON_KEY &&
  !config.SUPABASE_ANON_KEY.includes("COLE_AQUI");

// ATENÇÃO: nunca declarar `const supabase` — conflita com o global do CDN.
const db =
  isConfigured && window.supabase
    ? window.supabase.createClient(config.SUPABASE_URL, config.SUPABASE_ANON_KEY)
    : null;

const state = {
  user: null,
  authMode: "login",
  workouts: [],
  exercises: [],
  checkins: [], // [{ id, date: 'AAAA-MM-DD', workout_id }]
  supplementLogs: [], // logs de hoje
  viewYear: new Date().getFullYear(),
  viewMonth: new Date().getMonth(),
  doneExercises: new Set(JSON.parse(localStorage.getItem(`cf-done-${new Date().getFullYear()}-${String(new Date().getMonth()+1).padStart(2,"0")}-${String(new Date().getDate()).padStart(2,"0")}`) || "[]")),
  phraseIndex: Math.floor(Date.now() / 86400000) % 8,
  onboardingStep: 0,
  onboardingCheckedFor: null, // e-mail para o qual já checamos o passo a passo nesta sessão
  loadingTemplate: false,
};

const $ = (id) => document.getElementById(id);

const pad = (n) => String(n).padStart(2, "0");
const dateKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const todayKey = () => dateKey(new Date());

function escapeHtml(text) {
  return String(text ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function showMessage(el, text, kind) {
  el.textContent = text;
  el.className = `form-message ${kind}`;
  el.classList.remove("hidden");
}
function hideMessage(el) { el.classList.add("hidden"); }

// ============================================================
// Autenticação
// ============================================================
function setAuthMode(mode) {
  state.authMode = mode;
  $("tab-login").classList.toggle("active", mode === "login");
  $("tab-signup").classList.toggle("active", mode === "signup");
  $("auth-submit").textContent = mode === "login" ? "Entrar" : "Criar minha conta";
  $("auth-password").autocomplete = mode === "login" ? "current-password" : "new-password";
  hideMessage($("auth-message"));
}

async function handleAuthSubmit(event) {
  event.preventDefault();
  const message = $("auth-message");
  const button = $("auth-submit");
  if (!isConfigured || !db) {
    showMessage(message, "Falta configurar o Supabase no arquivo config.js (veja o README.md).", "error");
    return;
  }
  const email = $("auth-email").value.trim();
  const password = $("auth-password").value;
  button.disabled = true;
  hideMessage(message);
  try {
    if (state.authMode === "signup") {
      const { data, error } = await db.auth.signUp({ email, password });
      if (error) throw error;
      if (!data.session) {
        showMessage(message, "Conta criada! Enviamos um link de confirmação para o seu e-mail. Clique nele e depois volte aqui para entrar.", "success");
        setAuthMode("login");
        return;
      }
    } else {
      const { error } = await db.auth.signInWithPassword({ email, password });
      if (error) throw error;
    }
  } catch (error) {
    showMessage(message, translateAuthError(error), "error");
  } finally {
    button.disabled = false;
  }
}

function translateAuthError(error) {
  const msg = (error && error.message) || "";
  if (msg.includes("Invalid login credentials")) return "E-mail ou senha incorretos.";
  if (msg.includes("User already registered")) return "Este e-mail já tem conta. Toque em “Entrar”.";
  if (msg.includes("Password should be at least")) return "A senha precisa ter pelo menos 6 caracteres.";
  if (msg.includes("Email not confirmed")) return "Confirme seu e-mail pelo link que enviamos e tente de novo.";
  if (msg.includes("rate limit") || msg.includes("Too many")) return "Muitas tentativas. Espere um pouquinho e tente de novo.";
  return "Algo deu errado: " + msg;
}

function showScreen() {
  const loggedIn = Boolean(state.user);
  $("auth-screen").classList.toggle("hidden", loggedIn);
  $("app-screen").classList.toggle("hidden", !loggedIn);
  if (loggedIn) {
    $("user-email").textContent = state.user.email || "";
    maybeShowOnboarding();
  }
}

// ============================================================
// Dados
// ============================================================
async function loadData() {
  if (!db || !state.user) return;
  const [workouts, exercises, checkins, supplements] = await Promise.all([
    db.from("workouts").select("*").order("created_at"),
    db.from("exercises").select("*").order("created_at"),
    db.from("checkins").select("*").order("date", { ascending: false }),
    db.from("supplement_logs").select("*").eq("date", todayKey()),
  ]);
  state.workouts = workouts.data || [];
  state.exercises = exercises.data || [];
  state.checkins = checkins.data || [];
  state.supplementLogs = supplements.data || [];
  renderAll();
}

function renderAll() {
  renderDashboard();
  renderHoje();
  renderWorkouts();
  renderSupplements();
}

function gotoTab(tab) {
  document.querySelectorAll(".nav-btn").forEach((b) => b.classList.toggle("active", b.dataset.tab === tab));
  ["inicio", "treinos", "hoje", "suplementos"].forEach((t) =>
    $(`tab-${t}`).classList.toggle("hidden", t !== tab));
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function bestStreak() {
  const days = [...new Set(state.checkins.map((c) => c.date))].sort();
  let best = 0, run = 0, prev = null;
  for (const day of days) {
    const d = new Date(day + "T12:00:00");
    run = prev && (d - prev) === 86400000 ? run + 1 : 1;
    best = Math.max(best, run);
    prev = d;
  }
  return best;
}

function renderDashboard() {
  const hour = new Date().getHours();
  const hello = hour < 12 ? "Bom dia" : hour < 18 ? "Boa tarde" : "Boa noite";
  const rawName = (state.user?.email || "").split("@")[0].replace(/[._-]+/g, " ").trim();
  const name = rawName ? rawName.charAt(0).toUpperCase() + rawName.slice(1) : "";
  $("dash-greeting").textContent = `${hello}${name ? ", " + name : ""}! 👋`;
  $("dash-phrase").textContent = PHRASES[state.phraseIndex % PHRASES.length];

  const streak = computeStreak();
  $("dash-streak").textContent = streak === 1 ? "1 dia" : `${streak} dias`;
  const todayCheckin = state.checkins.find((c) => c.date === todayKey());
  $("dash-streak-note").textContent = streak === 0
    ? "Comece hoje!"
    : todayCheckin ? "Sequência garantida hoje ✔" : "Treine hoje pra manter!";

  const btn = $("dash-checkin");
  if (todayCheckin) {
    const workout = state.workouts.find((w) => w.id === todayCheckin.workout_id);
    btn.textContent = "Treino de hoje feito ✔";
    btn.classList.add("done");
    btn.disabled = true;
    $("dash-today-note").textContent = workout ? `Ficha: ${workout.name} 💪` : "Muito bem! Descansa e volta amanhã.";
  } else {
    btn.textContent = "Marcar treino de hoje ✅";
    btn.classList.remove("done");
    btn.disabled = false;
    $("dash-today-note").textContent = "Um toque e a sequência continua.";
  }

  // Gráfico da semana (últimos 7 dias)
  const trained = new Set(state.checkins.map((c) => c.date));
  const letters = ["D", "S", "T", "Q", "Q", "S", "S"];
  let weekTotal = 0, chart = "";
  for (let i = 6; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const isTrained = trained.has(dateKey(d));
    if (isTrained) weekTotal++;
    chart += `<div class="week-col">
      <span class="week-check">${isTrained ? "✔" : ""}</span>
      <div class="week-bar ${isTrained ? "trained" : ""} ${i === 0 ? "today" : ""}" style="height:${isTrained ? 82 : 22}%" title="${pad(d.getDate())}/${pad(d.getMonth()+1)}${isTrained ? " — treinou" : ""}"></div>
      <span class="week-day ${i === 0 ? "today" : ""}">${i === 0 ? "hoje" : letters[d.getDay()]}</span>
    </div>`;
  }
  $("week-chart").innerHTML = chart;
  $("dash-week-total").textContent = `${weekTotal} de 7 dias`;

  const now = new Date();
  const monthPrefix = `${now.getFullYear()}-${pad(now.getMonth() + 1)}`;
  $("dash-workouts").textContent = state.workouts.length;
  $("dash-exercises").textContent = state.exercises.length;
  $("dash-month").textContent = new Set(state.checkins.filter((c) => c.date.startsWith(monthPrefix)).map((c) => c.date)).size;
  $("dash-supplements").textContent = `${state.supplementLogs.filter((l) => l.taken).length}/3`;

  const totalCheckins = new Set(state.checkins.map((c) => c.date)).size;
  const best = bestStreak();
  const achievements = [
    { medal: "🌱", title: "Primeiro passo", desc: "1º check-in", unlocked: totalCheckins >= 1 },
    { medal: "🔥", title: "Pegando fogo", desc: "3 dias seguidos", unlocked: best >= 3 },
    { medal: "🏆", title: "Semana perfeita", desc: "7 dias seguidos", unlocked: best >= 7 },
    { medal: "💎", title: "Constância", desc: "10 check-ins", unlocked: totalCheckins >= 10 },
    { medal: "🏋️", title: "Primeira ficha", desc: "1 treino criado", unlocked: state.workouts.length >= 1 },
    { medal: "🦁", title: "Mês de fera", desc: "20 check-ins", unlocked: totalCheckins >= 20 },
  ];
  $("achievements").innerHTML = achievements.map((a) => `
    <div class="achievement ${a.unlocked ? "unlocked" : ""}">
      <span class="medal">${a.medal}</span><strong>${a.title}</strong><small>${a.unlocked ? "desbloqueada ✔" : a.desc}</small>
    </div>`).join("");
}

// ---------- Hoje / check-in ----------
function computeStreak() {
  const days = new Set(state.checkins.map((c) => c.date));
  let streak = 0;
  const cursor = new Date();
  // Se hoje ainda não treinou, a sequência conta a partir de ontem.
  if (!days.has(dateKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  while (days.has(dateKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

function renderHoje() {
  const streak = computeStreak();
  $("streak").textContent = streak === 1 ? "1 dia" : `${streak} dias`;

  const monthPrefix = `${state.viewYear}-${pad(state.viewMonth + 1)}`;
  const monthCheckins = state.checkins.filter((c) => c.date.startsWith(monthPrefix));
  $("month-total").textContent = String(new Set(monthCheckins.map((c) => c.date)).size);
  $("month-label").textContent = `${MONTH_NAMES[state.viewMonth]} de ${state.viewYear}`;

  // Calendário
  const trainedDays = new Set(monthCheckins.map((c) => Number(c.date.slice(8, 10))));
  const firstDay = new Date(state.viewYear, state.viewMonth, 1).getDay();
  const daysInMonth = new Date(state.viewYear, state.viewMonth + 1, 0).getDate();
  const today = new Date();
  const isCurrentMonth = state.viewYear === today.getFullYear() && state.viewMonth === today.getMonth();
  let html = "";
  for (let i = 0; i < firstDay; i++) html += `<div class="day blank"></div>`;
  for (let d = 1; d <= daysInMonth; d++) {
    const classes = ["day"];
    if (trainedDays.has(d)) classes.push("trained");
    if (isCurrentMonth && d === today.getDate()) classes.push("today");
    html += `<div class="${classes.join(" ")}">${d}</div>`;
  }
  $("calendar").innerHTML = html;

  // Status de hoje + seletor de treino
  const todayCheckin = state.checkins.find((c) => c.date === todayKey());
  const select = $("checkin-workout");
  const previous = select.value;
  select.innerHTML = `<option value="">Treino livre</option>` +
    state.workouts.map((w) => `<option value="${w.id}">${escapeHtml(w.name)}</option>`).join("");
  select.value = todayCheckin?.workout_id || previous || "";

  if (todayCheckin) {
    const workout = state.workouts.find((w) => w.id === todayCheckin.workout_id);
    $("today-status").textContent = `Treino de hoje feito${workout ? `: ${workout.name}` : ""} 💪`;
    $("btn-checkin").classList.add("hidden");
    $("btn-undo-checkin").classList.remove("hidden");
    select.disabled = true;
  } else {
    $("today-status").textContent = "Você ainda não marcou o treino de hoje.";
    $("btn-checkin").classList.remove("hidden");
    $("btn-undo-checkin").classList.add("hidden");
    select.disabled = false;
  }
}

async function handleCheckin() {
  const workoutId = $("checkin-workout").value || null;
  const { data, error } = await db
    .from("checkins")
    .insert({ date: todayKey(), workout_id: workoutId })
    .select()
    .single();
  if (error) { alert("Não consegui marcar: " + error.message); return; }
  state.checkins.unshift(data);
  if (navigator.vibrate) navigator.vibrate(120);
  renderAll();
}

async function handleUndoCheckin() {
  const todayCheckin = state.checkins.find((c) => c.date === todayKey());
  if (!todayCheckin) return;
  const { error } = await db.from("checkins").delete().eq("id", todayCheckin.id);
  if (error) { alert("Não consegui desmarcar: " + error.message); return; }
  state.checkins = state.checkins.filter((c) => c.id !== todayCheckin.id);
  renderAll();
}

// ---------- Treinos e exercícios ----------
function exerciseDelta(ex) {
  if (ex.weight_kg == null || ex.previous_weight_kg == null) return "";
  const diff = Number(ex.weight_kg) - Number(ex.previous_weight_kg);
  if (diff === 0) return "";
  const sign = diff > 0 ? "▲ +" : "▼ ";
  return `<span class="exercise-delta ${diff > 0 ? "up" : ""}">${sign}${diff.toLocaleString("pt-BR")} kg</span>`;
}

function renderWorkouts() {
  const list = $("workout-list");
  $("workout-empty").classList.toggle("hidden", state.workouts.length > 0);
  list.innerHTML = state.workouts.map((workout) => {
    const exercises = state.exercises.filter((e) => e.workout_id === workout.id);
    const items = exercises.map((ex) => {
      const meta = [
        ex.sets ? `${ex.sets} séries` : null,
        ex.reps ? `${ex.reps} reps` : null,
      ].filter(Boolean).join(" · ");
      const done = state.doneExercises.has(ex.id);
      return `
        <li class="exercise-item ${done ? "done" : ""}" data-edit-exercise="${ex.id}">
          <button class="done-check" type="button" data-done-exercise="${ex.id}" aria-label="Marcar ${escapeHtml(ex.name)} como feito">✓</button>
          <div class="exercise-main">
            <div class="exercise-name">${escapeHtml(ex.name)}</div>
            ${meta ? `<div class="exercise-meta">${escapeHtml(meta)}</div>` : ""}
          </div>
          <div class="exercise-weight">
            ${ex.weight_kg != null ? `${Number(ex.weight_kg).toLocaleString("pt-BR")} kg` : "—"}
            ${exerciseDelta(ex)}
          </div>
        </li>`;
    }).join("");
    const doneCount = exercises.filter((e) => state.doneExercises.has(e.id)).length;
    const pct = exercises.length ? Math.round((doneCount / exercises.length) * 100) : 0;
    return `
      <article class="workout-card ${exercises.length && pct === 100 ? "complete" : ""}">
        <div class="workout-head">
          <h4>${escapeHtml(workout.name)}</h4>
          <div class="workout-actions">
            <button class="btn btn-ghost" type="button" data-edit-workout="${workout.id}">Editar</button>
            <button class="btn btn-secondary" type="button" data-new-exercise="${workout.id}">+ Exercício</button>
          </div>
        </div>
        ${exercises.length ? `
        <div class="workout-progress">
          <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
          <span class="progress-label">${pct === 100 ? "Completo! 🎉" : `${doneCount}/${exercises.length} · ${pct}%`}</span>
        </div>
        <ul class="exercise-list">${items}</ul>` : `<p class="empty">Nenhum exercício ainda.</p>`}
      </article>`;
  }).join("");
}

function openModal(id) { $(id).classList.remove("hidden"); }
function closeModals() {
  document.querySelectorAll(".modal").forEach((m) => m.classList.add("hidden"));
}

function openWorkoutModal(workout) {
  $("workout-modal-title").textContent = workout ? "Editar treino" : "Novo treino";
  $("wo-id").value = workout?.id || "";
  $("wo-name").value = workout?.name || "";
  $("wo-delete").classList.toggle("hidden", !workout);
  hideMessage($("wo-message"));
  openModal("workout-modal");
}

async function handleWorkoutSubmit(event) {
  event.preventDefault();
  const id = $("wo-id").value;
  const name = $("wo-name").value.trim();
  const query = id
    ? db.from("workouts").update({ name }).eq("id", id).select().single()
    : db.from("workouts").insert({ name }).select().single();
  const { data, error } = await query;
  if (error) { showMessage($("wo-message"), "Não consegui salvar: " + error.message, "error"); return; }
  if (id) state.workouts = state.workouts.map((w) => (w.id === id ? data : w));
  else state.workouts.push(data);
  closeModals();
  renderAll();
}

async function handleWorkoutDelete() {
  const id = $("wo-id").value;
  if (!id || !confirm("Excluir este treino e todos os exercícios dele?")) return;
  const { error } = await db.from("workouts").delete().eq("id", id);
  if (error) { showMessage($("wo-message"), "Não consegui excluir: " + error.message, "error"); return; }
  state.workouts = state.workouts.filter((w) => w.id !== id);
  state.exercises = state.exercises.filter((e) => e.workout_id !== id);
  closeModals();
  renderAll();
}

function openExerciseModal(workoutId, exercise) {
  $("exercise-modal-title").textContent = exercise ? "Editar exercício" : "Novo exercício";
  $("ex-id").value = exercise?.id || "";
  $("ex-workout-id").value = workoutId;
  $("ex-name").value = exercise?.name || "";
  $("ex-sets").value = exercise?.sets ?? "";
  $("ex-reps").value = exercise?.reps || "";
  $("ex-weight").value = exercise?.weight_kg ?? "";
  $("ex-delete").classList.toggle("hidden", !exercise);
  hideMessage($("ex-message"));
  openModal("exercise-modal");
}

async function handleExerciseSubmit(event) {
  event.preventDefault();
  const id = $("ex-id").value;
  const weightRaw = $("ex-weight").value;
  const weight = weightRaw === "" ? null : Number(weightRaw);
  const payload = {
    workout_id: $("ex-workout-id").value,
    name: $("ex-name").value.trim(),
    sets: $("ex-sets").value === "" ? null : Number($("ex-sets").value),
    reps: $("ex-reps").value.trim() || null,
    weight_kg: weight,
  };
  if (id) {
    const current = state.exercises.find((e) => e.id === id);
    // Guarda a carga anterior para mostrar a evolução.
    if (current && weight != null && Number(current.weight_kg) !== weight) {
      payload.previous_weight_kg = current.weight_kg;
    }
  }
  const query = id
    ? db.from("exercises").update(payload).eq("id", id).select().single()
    : db.from("exercises").insert(payload).select().single();
  const { data, error } = await query;
  if (error) { showMessage($("ex-message"), "Não consegui salvar: " + error.message, "error"); return; }
  if (id) state.exercises = state.exercises.map((e) => (e.id === id ? data : e));
  else state.exercises.push(data);
  closeModals();
  renderWorkouts();
  renderDashboard();
}

async function handleExerciseDelete() {
  const id = $("ex-id").value;
  if (!id || !confirm("Excluir este exercício?")) return;
  const { error } = await db.from("exercises").delete().eq("id", id);
  if (error) { showMessage($("ex-message"), "Não consegui excluir: " + error.message, "error"); return; }
  state.exercises = state.exercises.filter((e) => e.id !== id);
  closeModals();
  renderWorkouts();
  renderDashboard();
}

// ---------- Suplementos ----------
function renderSupplements() {
  const takenCount = SUPPLEMENTS.filter((sup) =>
    state.supplementLogs.find((l) => l.supplement === sup.key)?.taken).length;
  $("supp-count").textContent = `${takenCount}/3`;
  $("supp-ring").style.strokeDashoffset = String(326.7 * (1 - takenCount / 3));
  $("supp-note").textContent = takenCount === 3
    ? "Tudo tomado hoje! 🎉 Corpo abastecido."
    : takenCount === 0
      ? "Marque o que você já tomou hoje. Fica salvo por dia."
      : `Faltam ${3 - takenCount} pra fechar o dia. 💪`;
  $("supplement-list").innerHTML = SUPPLEMENTS.map((sup) => {
    const log = state.supplementLogs.find((l) => l.supplement === sup.key);
    const done = Boolean(log?.taken);
    return `
      <label class="supplement-card ${done ? "done" : ""}">
        <input type="checkbox" data-supplement="${sup.key}" ${done ? "checked" : ""} />
        <span class="supp-icon">${sup.icon}</span>
        <span class="supp-main"><strong>${sup.label}</strong><small>${done ? "Tomado hoje ✔" : sup.desc}</small></span>
        <span class="supp-check">✓</span>
      </label>`;
  }).join("");
  const dash = $("dash-supplements");
  if (dash) dash.textContent = `${takenCount}/3`;
}

async function handleSupplementToggle(key, taken) {
  const existing = state.supplementLogs.find((l) => l.supplement === key);
  if (existing) {
    const { data, error } = await db
      .from("supplement_logs").update({ taken }).eq("id", existing.id).select().single();
    if (error) { alert("Não consegui salvar: " + error.message); renderSupplements(); return; }
    state.supplementLogs = state.supplementLogs.map((l) => (l.id === existing.id ? data : l));
  } else {
    const { data, error } = await db
      .from("supplement_logs")
      .insert({ date: todayKey(), supplement: key, taken })
      .select().single();
    if (error) { alert("Não consegui salvar: " + error.message); renderSupplements(); return; }
    state.supplementLogs.push(data);
  }
  if (taken && navigator.vibrate) navigator.vibrate(60);
  renderSupplements();
}


// ---------- Passo a passo de boas-vindas ----------
function onboardingKey() {
  return `onboarding_v2_${(state.user?.email || "").toLowerCase()}`;
}

function maybeShowOnboarding() {
  if (!state.user?.email) return;
  if (state.onboardingCheckedFor === state.user.email) return;
  state.onboardingCheckedFor = state.user.email;
  let seen = false;
  try { seen = localStorage.getItem(onboardingKey()) === "1"; } catch (_e) { /* sem localStorage */ }
  if (!seen) openOnboarding();
}

function openOnboarding() {
  state.onboardingStep = 0;
  renderOnboardingStep();
  openModal("onboarding-modal");
}

function renderOnboardingStep() {
  const step = ONBOARDING_STEPS[state.onboardingStep];
  const isLast = state.onboardingStep === ONBOARDING_STEPS.length - 1;
  // Reinicia a animação do ícone a cada passo.
  const icon = $("onboarding-icon");
  icon.textContent = step.icon;
  icon.style.animation = "none";
  void icon.offsetWidth;
  icon.style.animation = "";
  $("onboarding-title").textContent = step.title;
  $("onboarding-text").textContent = step.text;
  $("onboarding-dots").innerHTML = ONBOARDING_STEPS
    .map((_, i) => `<span class="dot ${i === state.onboardingStep ? "active" : ""}"></span>`)
    .join("");
  $("onboarding-next").textContent = isLast ? "Começar 🚀" : "Próximo";
  $("onboarding-skip").classList.toggle("hidden", isLast);
}

function closeOnboarding() {
  try { localStorage.setItem(onboardingKey(), "1"); } catch (_e) { /* sem localStorage */ }
  $("onboarding-modal").classList.add("hidden");
}

function handleOnboardingNext() {
  if (state.onboardingStep >= ONBOARDING_STEPS.length - 1) {
    closeOnboarding();
    return;
  }
  state.onboardingStep += 1;
  renderOnboardingStep();
}

// ---------- Carregar ficha pronta ----------
async function handleLoadTemplate(key) {
  const template = WORKOUT_TEMPLATES[key];
  if (!template || state.loadingTemplate || !db || !state.user) return;
  const total = template.workouts.length;

  state.loadingTemplate = true;
  const options = document.querySelectorAll("[data-template]");
  options.forEach((btn) => { btn.disabled = true; });
  hideMessage($("template-message"));
  showMessage($("template-modal-message"), `Carregando ficha ${template.label}… ⏳`, "success");

  try {
    for (const workout of template.workouts) {
      const { data: created, error } = await db
        .from("workouts").insert({ name: workout.name }).select().single();
      if (error) throw error;
      state.workouts.push(created);
      const rows = workout.exercises.map(([name, sets, reps]) => ({
        workout_id: created.id, name, sets, reps, weight_kg: null,
      }));
      const { data: exercises, error: exError } = await db
        .from("exercises").insert(rows).select();
      if (exError) throw exError;
      state.exercises.push(...(exercises || []));
    }
    closeModals();
    renderAll();
    showMessage(
      $("template-message"),
      `Ficha ${template.label} carregada! 🎉 ${total} fichas adicionadas — agora é só treinar e ajustar as cargas.`,
      "success"
    );
    if (navigator.vibrate) navigator.vibrate(120);
  } catch (error) {
    // Se parou no meio, recarrega do banco para a lista refletir o que entrou.
    await loadData();
    showMessage(
      $("template-modal-message"),
      "Não consegui carregar tudo: " + (error.message || error) + " Confira suas fichas e tente de novo se faltar alguma.",
      "error"
    );
  } finally {
    state.loadingTemplate = false;
    options.forEach((btn) => { btn.disabled = false; });
  }
}

// ---------- Cronômetro de descanso ----------
let restTimer = null;
function startRest(seconds) {
  stopRest();
  const end = Date.now() + seconds * 1000;
  $("timer-cancel").classList.remove("hidden");
  $("timer-display").classList.remove("finished");
  const tick = () => {
    const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
    $("timer-display").textContent = `${Math.floor(left / 60)}:${pad(left % 60)}`;
    $("timer-fill").style.width = `${(left / seconds) * 100}%`;
    if (left <= 0) {
      stopRest();
      $("timer-display").textContent = "Bora! 💪";
      $("timer-display").classList.add("finished");
      $("timer-fill").style.width = "0%";
      if (navigator.vibrate) navigator.vibrate([200, 100, 200, 100, 300]);
    }
  };
  tick();
  restTimer = setInterval(tick, 200);
}
function stopRest() {
  if (restTimer) clearInterval(restTimer);
  restTimer = null;
  const cancel = $("timer-cancel");
  if (cancel) cancel.classList.add("hidden");
}

// ============================================================
// Eventos e início
// ============================================================
function bindEvents() {
  $("tab-login").addEventListener("click", () => setAuthMode("login"));
  $("tab-signup").addEventListener("click", () => setAuthMode("signup"));
  $("auth-form").addEventListener("submit", handleAuthSubmit);
  $("btn-logout").addEventListener("click", async () => { if (db) await db.auth.signOut(); });

  document.querySelectorAll(".nav-btn").forEach((btn) =>
    btn.addEventListener("click", () => gotoTab(btn.dataset.tab)));
  document.querySelectorAll("[data-goto]").forEach((btn) =>
    btn.addEventListener("click", () => gotoTab(btn.dataset.goto)));
  $("dash-checkin").addEventListener("click", handleCheckin);
  $("dash-phrase").addEventListener("click", () => {
    state.phraseIndex = (state.phraseIndex + 1) % PHRASES.length;
    $("dash-phrase").textContent = PHRASES[state.phraseIndex];
  });
  document.querySelectorAll("[data-rest]").forEach((btn) =>
    btn.addEventListener("click", () => startRest(Number(btn.dataset.rest))));
  $("timer-cancel").addEventListener("click", () => {
    stopRest();
    $("timer-display").textContent = "0:00";
    $("timer-fill").style.width = "0%";
  });

  $("btn-checkin").addEventListener("click", handleCheckin);
  $("btn-undo-checkin").addEventListener("click", handleUndoCheckin);
  $("btn-prev-month").addEventListener("click", () => {
    state.viewMonth -= 1;
    if (state.viewMonth < 0) { state.viewMonth = 11; state.viewYear -= 1; }
    renderHoje();
  });
  $("btn-next-month").addEventListener("click", () => {
    state.viewMonth += 1;
    if (state.viewMonth > 11) { state.viewMonth = 0; state.viewYear += 1; }
    renderHoje();
  });

  $("btn-onboarding").addEventListener("click", openOnboarding);
  $("onboarding-next").addEventListener("click", handleOnboardingNext);
  $("onboarding-skip").addEventListener("click", closeOnboarding);
  $("btn-load-template").addEventListener("click", () => {
    hideMessage($("template-modal-message"));
    openModal("template-modal");
  });
  document.querySelectorAll("[data-template]").forEach((btn) =>
    btn.addEventListener("click", () => handleLoadTemplate(btn.dataset.template)));

  $("btn-new-workout").addEventListener("click", () => openWorkoutModal(null));
  $("workout-form").addEventListener("submit", handleWorkoutSubmit);
  $("wo-delete").addEventListener("click", handleWorkoutDelete);
  $("exercise-form").addEventListener("submit", handleExerciseSubmit);
  $("ex-delete").addEventListener("click", handleExerciseDelete);

  $("workout-list").addEventListener("click", (event) => {
    const doneBtn = event.target.closest("[data-done-exercise]");
    if (doneBtn) {
      const id = doneBtn.dataset.doneExercise;
      if (state.doneExercises.has(id)) state.doneExercises.delete(id);
      else { state.doneExercises.add(id); if (navigator.vibrate) navigator.vibrate(50); }
      localStorage.setItem(`cf-done-${todayKey()}`, JSON.stringify([...state.doneExercises]));
      renderWorkouts();
      return;
    }
    const editWorkout = event.target.closest("[data-edit-workout]");
    if (editWorkout) {
      openWorkoutModal(state.workouts.find((w) => w.id === editWorkout.dataset.editWorkout));
      return;
    }
    const newExercise = event.target.closest("[data-new-exercise]");
    if (newExercise) {
      openExerciseModal(newExercise.dataset.newExercise, null);
      return;
    }
    const editExercise = event.target.closest("[data-edit-exercise]");
    if (editExercise) {
      const exercise = state.exercises.find((e) => e.id === editExercise.dataset.editExercise);
      if (exercise) openExerciseModal(exercise.workout_id, exercise);
    }
  });

  $("supplement-list").addEventListener("change", (event) => {
    const checkbox = event.target.closest("[data-supplement]");
    if (checkbox) handleSupplementToggle(checkbox.dataset.supplement, checkbox.checked);
  });

  document.querySelectorAll("[data-close-modal]").forEach((btn) =>
    btn.addEventListener("click", closeModals));
  document.querySelectorAll(".modal").forEach((modal) =>
    modal.addEventListener("click", (event) => {
      if (event.target !== modal) return;
      if (modal.id === "onboarding-modal") closeOnboarding();
      else closeModals();
    }));
}

async function init() {
  bindEvents();
  setAuthMode("login");

  if (!isConfigured || !db) {
    $("setup-warning").classList.remove("hidden");
    showScreen();
    return;
  }

  db.auth.onAuthStateChange((_event, session) => {
    state.user = session ? session.user : null;
    showScreen();
    if (state.user) loadData();
  });

  const { data } = await db.auth.getSession();
  state.user = data.session ? data.session.user : null;
  showScreen();
  if (state.user) loadData();
}

init();
