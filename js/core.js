// =========================================================
// js/core.js — Núcleo do Decorei TJSP (6 Módulos Independentes)
// Firebase Auth + IndexedDB + Firestore Fragmentado + Travas Anti-Sobrescrita
// Sessão Única (Bloqueio Simultâneo) + Tela de Bloqueio Obrigatória (Login)
// HighlightEngine (JSON Automático + 4 Cores) + Mapa das Trilhas
// =========================================================

// 1. COLE SUAS CHAVES DO FIREBASE AQUI (OBRIGATÓRIO PARA FUNCIONAR NO CELULAR E PC DO TRABALHO)
const DEFAULT_FIREBASE_CONFIG = {
  apiKey: "AIzaSyCSA6c0WG_Cm3ZY_b_zdS_8Q0mhVVS6mUk",
  authDomain: "decoreitjsp.firebaseapp.com",
  projectId: "decoreitjsp",
  storageBucket: "decoreitjsp.firebasestorage.app",
  messagingSenderId: "488268513679",
  appId: "1:488268513679:web:d8f564b366b59329b88bfa"
};

const FIREBASE_CFG_LS_KEY = "decorei_tjsp_firebase_config";
const LEGACY_DB_NAME = "DecoreiTJSP_DB";

let auth = null;
let db = null;
let currentUser = null;

function isValidFirebaseConfig(cfg) {
  if (!cfg || typeof cfg !== "object") return false;
  return ["apiKey", "authDomain", "projectId"].every((key) => {
    const val = String(cfg[key] || "").trim();
    return val.length > 5 && !val.includes("COLE_") && !val.includes("SEU_PROJETO");
  });
}

function getFirebaseConfigSource() {
  if (isValidFirebaseConfig(DEFAULT_FIREBASE_CONFIG)) return "code";
  try {
    const saved = JSON.parse(localStorage.getItem(FIREBASE_CFG_LS_KEY) || "null");
    if (isValidFirebaseConfig(saved)) return "localStorage";
  } catch {
    localStorage.removeItem(FIREBASE_CFG_LS_KEY);
  }
  return "none";
}

function getActiveFirebaseConfig() {
  const src = getFirebaseConfigSource();
  if (src === "code") return DEFAULT_FIREBASE_CONFIG;
  if (src === "localStorage") {
    try { return JSON.parse(localStorage.getItem(FIREBASE_CFG_LS_KEY) || "null"); } catch { return null; }
  }
  return null;
}

function initFirebase() {
  const cfg = getActiveFirebaseConfig();
  if (!cfg || typeof firebase === "undefined") return false;
  try {
    if (!firebase.apps.length) firebase.initializeApp(cfg);
    auth = firebase.auth();
    db = firebase.firestore();
    auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL).catch(() => {});
    return true;
  } catch (err) {
    console.error("Erro ao inicializar Firebase:", err);
    return false;
  }
}

// =========================================================
// 2. PALETA E DISCIPLINAS PADRÃO (LEI SECA + BÁSICOS)
// =========================================================
const COLOR_STYLES = {
  blue:    { bg: "bg-blue-50 dark:bg-blue-950/30",       border: "border-blue-200 dark:border-blue-800/60",       badge: "bg-blue-100 text-blue-800 dark:bg-blue-900/60 dark:text-blue-200",       bar: "bg-blue-600" },
  emerald: { bg: "bg-emerald-50 dark:bg-emerald-950/30", border: "border-emerald-200 dark:border-emerald-800/60", badge: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-200", bar: "bg-emerald-600" },
  indigo:  { bg: "bg-indigo-50 dark:bg-indigo-950/30",   border: "border-indigo-200 dark:border-indigo-800/60",   badge: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/60 dark:text-indigo-200", bar: "bg-indigo-600" },
  amber:   { bg: "bg-amber-50 dark:bg-amber-950/30",     border: "border-amber-200 dark:border-amber-800/60",     badge: "bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-200",     bar: "bg-amber-500" },
  rose:    { bg: "bg-rose-50 dark:bg-rose-950/30",       border: "border-rose-200 dark:border-rose-800/60",       badge: "bg-rose-100 text-rose-800 dark:bg-rose-900/60 dark:text-rose-200",         bar: "bg-rose-600" },
  purple:  { bg: "bg-purple-50 dark:bg-purple-950/30",   border: "border-purple-200 dark:border-purple-800/60",   badge: "bg-purple-100 text-purple-800 dark:bg-purple-900/60 dark:text-purple-200", bar: "bg-purple-600" },
  cyan:    { bg: "bg-cyan-50 dark:bg-cyan-950/30",       border: "border-cyan-200 dark:border-cyan-800/60",       badge: "bg-cyan-100 text-cyan-800 dark:bg-cyan-900/60 dark:text-cyan-200",         bar: "bg-cyan-600" },
  slate:   { bg: "bg-slate-100 dark:bg-slate-900/60",    border: "border-slate-300 dark:border-slate-700",        badge: "bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-200",        bar: "bg-slate-600" }
};

const DEFAULT_LEI_DISCIPLINES = [
  { id: "cf88",       name: "Constituição Federal de 1988",                        short: "CF/88",          color: "blue" },
  { id: "cp",         name: "Código Penal (DL nº 2.848/40)",                       short: "Cód. Penal",     color: "rose" },
  { id: "cpc",        name: "Código de Processo Civil (Lei nº 13.105/15)",         short: "CPC/15",         color: "indigo" },
  { id: "cpp",        name: "Código de Processo Penal (DL nº 3.689/41)",           short: "CPP",            color: "purple" },
  { id: "estatuto",   name: "Estatuto dos Servidores SP (Lei nº 10.261/68)",       short: "Estatuto SP",    color: "emerald" },
  { id: "improbidade",name: "Lei de Improbidade Administrativa (Lei nº 8.429/92)", short: "LIA 8.429",      color: "amber" },
  { id: "nscgj",      name: "Normas da Corregedoria — NSCGJ (Tomo I)",             short: "NSCGJ",          color: "cyan" },
  { id: "ritjsp",     name: "Regimento Interno do TJSP (RITJSP)",                  short: "RITJSP",         color: "blue" },
  { id: "lc1111",     name: "Plano de Cargos TJSP (LC Est. nº 1.111/2010)",        short: "LC 1.111/10",    color: "emerald" },
  { id: "jec",        name: "Juizados Especiais Cíveis (Lei nº 9.099/95)",         short: "JEC 9.099",      color: "indigo" },
  { id: "jecrim",     name: "Juizados Especiais Criminais (Lei nº 9.099/95)",      short: "JECRIM 9.099",   color: "purple" },
  { id: "jefp",       name: "Juizados da Fazenda Pública (Lei nº 12.153/09)",      short: "JEFP 12.153",    color: "amber" },
  { id: "lbi",        name: "Estatuto da Pessoa com Deficiência (Lei nº 13.146/15)",short: "LBI 13.146",    color: "rose" },
  { id: "res850",     name: "Resolução TJSP nº 850/2021 (Teletrabalho)",           short: "Res. 850/21",    color: "cyan" },
  { id: "res963",     name: "Resolução TJSP nº 963/2025 (Sistema eproc)",          short: "Res. 963/25",    color: "slate" }
];

const DEFAULT_BASIC_DISCIPLINES = [
  { id: "portugues",   name: "Língua Portuguesa",    short: "Português",   color: "blue" },
  { id: "matematica",  name: "Matemática",           short: "Matemática",  color: "emerald" },
  { id: "informatica", name: "Informática",          short: "Informática", color: "indigo" },
  { id: "rlm",         name: "Raciocínio Lógico",    short: "RLM",         color: "purple" },
  { id: "atualidades", name: "Atualidades",          short: "Atualidades", color: "amber" }
];

// =========================================================
// 3. ESTADO UNIFICADO COM 6 MÓDULOS ISOLADOS
// =========================================================
function createEmptyState() {
  return {
    version: 3,
    leiSeca: {
      disciplines: JSON.parse(JSON.stringify(DEFAULT_LEI_DISCIPLINES)),
      trails: [],
      progress: { completedTrails: {}, srs: {}, errors: {} }
    },
    basicos: {
      disciplines: JSON.parse(JSON.stringify(DEFAULT_BASIC_DISCIPLINES)),
      trails: [],
      progress: { completedTrails: {}, srs: {} }
    },
    flashcards: { cards: [], srs: {} },
    banco: { questions: [], history: {}, favorites: {} },
    simulados: { exams: [], history: [] },
    redacao: { essays: [] },
    global: { xp: 0, streak: 0, lastStudyDate: null },
    settings: {
      theme: "light",
      viewMode: "auto",
      showMarks: true,
      prioritizeHighIncidence: true,
      simulatedDaysOffset: 0,
      examName: "Prova Escrevente TJ-SP",
      examDate: "",
      highlightRules: null
    },
    updatedAt: Date.now()
  };
}

let state = createEmptyState();

// =========================================================
// 4. INDEXEDDB (LocalDB) COM MIGRAÇÃO AUTOMÁTICA DO V2
// =========================================================
const LocalDB = {
  dbName: "DecoreiTJSP_V3_DB",
  storeName: "app_data",
  db: null,

  open() {
    return new Promise((resolve, reject) => {
      if (this.db) return resolve(this.db);
      const req = indexedDB.open(this.dbName, 1);
      req.onupgradeneeded = (e) => {
        const idb = e.target.result;
        if (!idb.objectStoreNames.contains(this.storeName)) {
          idb.createObjectStore(this.storeName);
        }
      };
      req.onsuccess = (e) => { this.db = e.target.result; resolve(this.db); };
      req.onerror = (e) => reject(e.target.error);
    });
  },

  async get(key) {
    const idb = await this.open();
    return new Promise((resolve, reject) => {
      const tx = idb.transaction(this.storeName, "readonly");
      const req = tx.objectStore(this.storeName).get(key);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  },

  async set(key, value) {
    const idb = await this.open();
    return new Promise((resolve, reject) => {
      const tx = idb.transaction(this.storeName, "readwrite");
      tx.objectStore(this.storeName).put(value, key);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  },

  async clear() {
    const idb = await this.open();
    return new Promise((resolve, reject) => {
      const tx = idb.transaction(this.storeName, "readwrite");
      tx.objectStore(this.storeName).clear();
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  },

  tryReadLegacyV2() {
    return new Promise((resolve) => {
      try {
        const req = indexedDB.open(LEGACY_DB_NAME, 1);
        req.onsuccess = (e) => {
          const idb = e.target.result;
          if (!idb.objectStoreNames.contains("app_data")) { idb.close(); return resolve(null); }
          const tx = idb.transaction("app_data", "readonly");
          const getReq = tx.objectStore("app_data").get("main_state");
          getReq.onsuccess = () => { const res = getReq.result || null; idb.close(); resolve(res); };
          getReq.onerror = () => { idb.close(); resolve(null); };
        };
        req.onerror = () => resolve(null);
      } catch { resolve(null); }
    });
  },

  normalizeState(raw) {
    const base = createEmptyState();
    if (!raw || typeof raw !== "object") return base;
    return {
      ...base,
      ...raw,
      version: 3,
      leiSeca: {
        disciplines: raw.leiSeca?.disciplines?.length ? raw.leiSeca.disciplines : base.leiSeca.disciplines,
        trails: Array.isArray(raw.leiSeca?.trails) ? raw.leiSeca.trails : [],
        progress: { ...base.leiSeca.progress, ...(raw.leiSeca?.progress || {}) }
      },
      basicos: {
        disciplines: raw.basicos?.disciplines?.length ? raw.basicos.disciplines : base.basicos.disciplines,
        trails: Array.isArray(raw.basicos?.trails) ? raw.basicos.trails : [],
        progress: { ...base.basicos.progress, ...(raw.basicos?.progress || {}) }
      },
      flashcards: {
        cards: Array.isArray(raw.flashcards?.cards) ? raw.flashcards.cards : [],
        srs: raw.flashcards?.srs || {}
      },
      banco: {
        questions: Array.isArray(raw.banco?.questions) ? raw.banco.questions : [],
        history: raw.banco?.history || {},
        favorites: raw.banco?.favorites || {}
      },
      simulados: {
        exams: Array.isArray(raw.simulados?.exams) ? raw.simulados.exams : [],
        history: Array.isArray(raw.simulados?.history) ? raw.simulados.history : []
      },
      redacao: {
        essays: Array.isArray(raw.redacao?.essays) ? raw.redacao.essays : []
      },
      global: { ...base.global, ...(raw.global || {}) },
      settings: { ...base.settings, ...(raw.settings || {}) }
    };
  },

  async loadState() {
    try {
      const saved = await this.get("main_state_v3");
      if (saved) return this.normalizeState(saved);

      const legacy = await this.tryReadLegacyV2();
      if (legacy && Array.isArray(legacy.trails)) {
        const migrated = createEmptyState();
        if (legacy.disciplines?.length) migrated.leiSeca.disciplines = legacy.disciplines;
        migrated.leiSeca.trails = legacy.trails;
        if (legacy.progress) {
          migrated.leiSeca.progress.completedTrails = legacy.progress.completedTrails || {};
          migrated.leiSeca.progress.srs = legacy.progress.srs || {};
          migrated.leiSeca.progress.errors = legacy.progress.errors || {};
          migrated.global.xp = legacy.progress.xp || 0;
          migrated.global.streak = legacy.progress.streak || 0;
          migrated.global.lastStudyDate = legacy.progress.lastStudyDate || null;
        }
        if (legacy.settings) migrated.settings = { ...migrated.settings, ...legacy.settings };
        await this.set("main_state_v3", migrated);
        return migrated;
      }
    } catch (err) {
      console.error("Erro ao carregar IndexedDB:", err);
    }
    return createEmptyState();
  }
};

let saveTimer = null;
let hasPendingSync = false;

function persistState(syncCloud = true, immediateCloud = false) {
  state.updatedAt = Date.now();
  LocalDB.set("main_state_v3", state).catch(console.error);

  if (syncCloud && currentUser && db && CloudSync.cloudReady) {
    hasPendingSync = true;
    clearTimeout(saveTimer);
    if (immediateCloud) {
      CloudSync.pushAll(true, false);
    } else {
      saveTimer = setTimeout(() => CloudSync.pushAll(false, false), 900);
    }
  }
}

// =========================================================
// 4B. SESSÃO ÚNICA (IMPEDE ACESSO SIMULTÂNEO) + TELA DE BLOQUEIO
// =========================================================
const SessionGuard = {
  id: `sess_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
  unsub: null,
  kickedReason: "",

  getDeviceLabel() {
    const ua = navigator.userAgent || "";
    const isMob = /Android|iPhone|iPad|Mobile/i.test(ua);
    return isMob ? "Celular / Mobile" : "Computador (Desktop)";
  },

  async claimAndWatch(uid) {
    if (!db || !uid) return;
    this.stop();
    this.kickedReason = "";
    const ref = db.collection("users").doc(uid).collection("dados").doc("sessao_ativa");

    // Registra este dispositivo como a sessão ativa exclusiva
    await ref.set({
      sessionId: this.id,
      device: this.getDeviceLabel(),
      updatedAt: Date.now()
    });

    // Monitora em tempo real: se outro dispositivo assumir, derruba esta sessão
    this.unsub = ref.onSnapshot((doc) => {
      if (!doc.exists || !currentUser) return;
      const data = doc.data() || {};
      if (data.sessionId && data.sessionId !== this.id) {
        clearTimeout(saveTimer);
        hasPendingSync = false;
        CloudSync.cloudReady = false;
        this.stop();
        this.kickedReason = `Sua conta foi aberta em outro dispositivo (${data.device || "outro aparelho"}). Esta sessão foi encerrada para proteger seu progresso contra sobrescrita.`;
        if (auth) auth.signOut().catch(() => {});
      }
    }, (err) => {
      console.warn("Aviso listener sessao_ativa:", err);
    });
  },

  stop() {
    if (this.unsub) {
      try { this.unsub(); } catch {}
      this.unsub = null;
    }
  }
};

const AuthLock = {
  mode: "login",

  ensureOverlay() {
    let el = document.getElementById("authLockScreen");
    if (el) return el;
    el = document.createElement("div");
    el.id = "authLockScreen";
    el.className = "fixed inset-0 z-[60] bg-slate-950/95 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto";
    document.body.appendChild(el);
    return el;
  },

  show(loadingMsg = "") {
    const shell = document.getElementById("appShell");
    if (shell) shell.classList.add("hidden");

    const el = this.ensureOverlay();
    el.classList.remove("hidden");

    if (loadingMsg) {
      el.innerHTML = `
        <div class="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 text-center space-y-3">
          <div class="w-12 h-12 mx-auto rounded-2xl bg-brand-600 text-white flex items-center justify-center text-2xl font-black shadow">⚖️</div>
          <h2 class="font-black text-lg text-slate-900 dark:text-white">Decorei TJSP</h2>
          <p class="text-xs font-bold text-brand-600 dark:text-brand-400 animate-pulse">${UI.esc(loadingMsg)}</p>
        </div>
      `;
      return;
    }

    const hasFb = !!getActiveFirebaseConfig();
    const kickedBanner = SessionGuard.kickedReason ? `
      <div class="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-800 text-xs font-bold text-amber-900 dark:text-amber-200">
        🔒 ${UI.esc(SessionGuard.kickedReason)}
      </div>
    ` : "";

    el.innerHTML = `
      <div class="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4">
        <div class="text-center space-y-1">
          <div class="w-12 h-12 mx-auto rounded-2xl bg-brand-600 text-white flex items-center justify-center text-2xl font-black shadow">⚖️</div>
          <h2 class="font-black text-xl text-slate-900 dark:text-white">Decorei TJSP</h2>
          <p class="text-xs text-slate-500 dark:text-slate-400">Acesso exclusivo para conta autenticada (Sessão Única).</p>
        </div>

        ${kickedBanner}

        ${!hasFb ? `
          <div class="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-800 text-xs text-rose-800 dark:text-rose-200 space-y-2">
            <div class="font-extrabold">⚠️ Firebase não configurado</div>
            <div>Preencha <code>DEFAULT_FIREBASE_CONFIG</code> em <code>js/core.js</code> ou cole o JSON abaixo para liberar o login:</div>
            <textarea id="lockFbCfg" rows="3" placeholder='{"apiKey":"...","authDomain":"...","projectId":"..."}' class="w-full p-2 rounded-lg border border-rose-300 dark:border-rose-700 bg-white dark:bg-slate-950 font-mono text-[11px]"></textarea>
            <button onclick="AuthLock.saveInlineFbConfig()" class="w-full py-2 rounded-xl bg-rose-600 text-white font-extrabold text-xs">Salvar Firebase e Recarregar</button>
          </div>
        ` : `
          <div class="flex gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs font-bold">
            <button onclick="AuthLock.setMode('login')" class="flex-1 py-1.5 rounded-lg transition ${this.mode === "login" ? "bg-white dark:bg-slate-700 shadow-sm text-brand-600 dark:text-brand-300" : "text-slate-500"}">Entrar</button>
            <button onclick="AuthLock.setMode('signup')" class="flex-1 py-1.5 rounded-lg transition ${this.mode === "signup" ? "bg-white dark:bg-slate-700 shadow-sm text-brand-600 dark:text-brand-300" : "text-slate-500"}">Criar Conta</button>
          </div>

          <div class="space-y-2.5">
            <input id="lockEmail" type="email" placeholder="Seu e-mail" class="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm" />
            <input id="lockPass" type="password" placeholder="Sua senha (mín. 6 caracteres)" onkeydown="if(event.key==='Enter') AuthLock.submitEmail()" class="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm" />
            <div id="lockErr" class="hidden text-xs font-bold text-rose-600 dark:text-rose-400"></div>
            <button onclick="AuthLock.submitEmail()" class="w-full py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-extrabold text-sm transition">
              ${this.mode === "login" ? "🔐 Entrar na Plataforma" : "✨ Criar Conta e Entrar"}
            </button>
            <button onclick="AuthLock.loginGoogle()" class="w-full py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 font-bold text-sm transition">
              🌐 Entrar com Google
            </button>
          </div>
        `}
      </div>
    `;
  },

  hide() {
    document.getElementById("authLockScreen")?.classList.add("hidden");
    document.getElementById("appShell")?.classList.remove("hidden");
  },

  setMode(m) {
    this.mode = m;
    this.show();
  },

  showError(err) {
    const el = document.getElementById("lockErr");
    if (!el) return;
    const map = {
      "auth/invalid-credential": "E-mail ou senha incorretos.",
      "auth/wrong-password": "Senha incorreta.",
      "auth/user-not-found": "Usuário não encontrado.",
      "auth/email-already-in-use": "Este e-mail já possui conta.",
      "auth/weak-password": "A senha precisa ter pelo menos 6 caracteres.",
      "auth/unauthorized-domain": "Domínio não autorizado no Firebase Console."
    };
    el.textContent = map[err?.code] || err?.message || "Erro na autenticação.";
    el.classList.remove("hidden");
  },

  saveInlineFbConfig() {
    const raw = document.getElementById("lockFbCfg")?.value.trim();
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw);
      if (!isValidFirebaseConfig(parsed)) throw new Error("Campos obrigatórios ausentes.");
      localStorage.setItem(FIREBASE_CFG_LS_KEY, JSON.stringify(parsed));
      location.reload();
    } catch (err) {
      UI.toast("JSON inválido: " + err.message, "error");
    }
  },

  async submitEmail() {
    if (!auth && !initFirebase()) return this.showError({ message: "Firebase não configurado." });
    const email = document.getElementById("lockEmail")?.value.trim();
    const pass = document.getElementById("lockPass")?.value || "";
    if (!email || pass.length < 6) return this.showError({ message: "Informe e-mail válido e senha (mín. 6 caracteres)." });
    try {
      this.show("Autenticando e baixando seus dados...");
      if (this.mode === "login") await auth.signInWithEmailAndPassword(email, pass);
      else await auth.createUserWithEmailAndPassword(email, pass);
    } catch (err) {
      this.show();
      this.showError(err);
    }
  },

  async loginGoogle() {
    if (!auth && !initFirebase()) return this.showError({ message: "Firebase não configurado." });
    try {
      this.show("Conectando com Google...");
      await auth.signInWithPopup(new firebase.auth.GoogleAuthProvider());
    } catch (err) {
      this.show();
      this.showError(err);
    }
  }
};

// =========================================================
// 5. FIRESTORE FRAGMENTADO EM 6 SUBCOLEÇÕES + TRAVAS ANTI-SOBRESCRITA
// =========================================================
const CloudSync = {
  busy: false,
  cloudReady: false,
  lastCloudUpdatedAt: 0,
  lastError: null,
  lastSyncAt: null,

  setBadge(text, ok = false) {
    const desk = document.getElementById("deskSyncBadge");
    const dot = document.getElementById("mobSyncDot");
    if (desk) desk.textContent = text;
    if (dot) dot.className = "w-2 h-2 rounded-full " + (ok ? "bg-emerald-500" : "bg-amber-400");
  },

  sanitizeBasicTrailForCloud(trail) {
    const copy = { ...trail };
    delete copy.theoryNodes;
    return copy;
  },

  // Converte linhas de tabelasResumo de [[...]] para [{ cells: [...] }] (exigência do Firestore)
  sanitizeLeiTrailForCloud(trail) {
    if (!Array.isArray(trail?.tabelasResumo) || !trail.tabelasResumo.length) return trail;
    return {
      ...trail,
      tabelasResumo: trail.tabelasResumo.map(tb => ({
        ...tb,
        linhas: (tb.linhas || []).map(row => Array.isArray(row) ? { cells: row } : row)
      }))
    };
  },

  async syncCollection(colRef, items, sanitizeFn = null) {
    if (!items || !items.length) return;
    for (let i = 0; i < items.length; i += 350) {
      const batch = db.batch();
      items.slice(i, i + 350).forEach(item => {
        if (!item?.id) return;
        const payload = sanitizeFn ? sanitizeFn(item) : item;
        batch.set(colRef.doc(item.id), payload, { merge: true });
      });
      await batch.commit();
    }
  },

  async deleteCloudDoc(collectionName, docId) {
    if (!currentUser || !db || !docId) return;
    try {
      await db.collection("users").doc(currentUser.uid).collection(collectionName).doc(docId).delete();
    } catch (err) {
      console.warn(`Aviso ao excluir ${collectionName}/${docId} na nuvem:`, err);
    }
  },

  async pushAll(showToast = true, forceOverwrite = false) {
    if (!currentUser || !db) {
      if (showToast) UI.toast("Faça login na sua conta para sincronizar na nuvem.", "warn");
      return false;
    }
    if (!forceOverwrite && !this.cloudReady) {
      if (showToast) UI.toast("Aguardando sincronização inicial com a nuvem...", "info");
      return false;
    }
    if (this.busy) return false;
    this.busy = true;
    this.lastError = null;
    this.setBadge("☁️ Verificando...", false);

    try {
      const userRef = db.collection("users").doc(currentUser.uid);

      if (!forceOverwrite) {
        const remoteMeta = await userRef.collection("dados").doc("meta_v3").get();
        const remoteUpdatedAt = remoteMeta.exists ? Number(remoteMeta.data()?.updatedAt || 0) : 0;
        if (remoteUpdatedAt > this.lastCloudUpdatedAt && this.lastCloudUpdatedAt > 0) {
          this.busy = false;
          this.setBadge("☁️ Atualizando...", false);
          UI.toast("⚠️ Outro dispositivo salvou dados mais recentes. Baixando atualização...", "warn");
          await this.pullAll(true);
          return false;
        }
      }

      this.setBadge("☁️ Enviando...", false);
      const syncStamp = Date.now();
      state.updatedAt = syncStamp;

      await userRef.collection("dados").doc("meta_v3").set({
        leiDisciplines: state.leiSeca.disciplines,
        basicDisciplines: state.basicos.disciplines,
        settings: state.settings,
        global: state.global,
        updatedAt: syncStamp
      }, { merge: true });

      await userRef.collection("dados").doc("progresso_v3").set({
        leiProgress: state.leiSeca.progress,
        basicosProgress: state.basicos.progress,
        flashcardsSrs: state.flashcards.srs,
        bancoHistory: state.banco.history,
        bancoFavorites: state.banco.favorites,
        simuladosHistory: state.simulados.history,
        updatedAt: syncStamp
      }, { merge: true });

      await this.syncCollection(userRef.collection("trilhas"), state.leiSeca.trails, this.sanitizeLeiTrailForCloud);
      await this.syncCollection(userRef.collection("trilhas_basicas"), state.basicos.trails, this.sanitizeBasicTrailForCloud);
      await this.syncCollection(userRef.collection("flashcards"), state.flashcards.cards);
      await this.syncCollection(userRef.collection("banco_questoes"), state.banco.questions);
      await this.syncCollection(userRef.collection("simulados"), state.simulados.exams);
      await this.syncCollection(userRef.collection("redacoes"), state.redacao.essays);

      hasPendingSync = false;
      this.lastCloudUpdatedAt = syncStamp;
      this.lastSyncAt = syncStamp;
      this.cloudReady = true;
      this.setBadge("☁️ Sincronizado", true);
      if (showToast) UI.toast("Sincronização segura concluída!", "success");
      return true;
    } catch (err) {
      console.error("Erro pushAll:", err);
      this.lastError = err?.message || String(err);
      this.setBadge("⚠️ Erro na nuvem", false);
      UI.toast("Falha ao enviar para o Firebase: " + this.lastError, "error");
      return false;
    } finally {
      this.busy = false;
    }
  },

  async pullAll(showToast = false) {
    if (!currentUser || !db) return;
    this.setBadge("☁️ Baixando...", false);
    this.lastError = null;
    try {
      const userRef = db.collection("users").doc(currentUser.uid);
      const [metaDoc, progDoc, leiSnap, basSnap, fcSnap, bqSnap, simSnap, redSnap] = await Promise.all([
        userRef.collection("dados").doc("meta_v3").get(),
        userRef.collection("dados").doc("progresso_v3").get(),
        userRef.collection("trilhas").get(),
        userRef.collection("trilhas_basicas").get(),
        userRef.collection("flashcards").get(),
        userRef.collection("banco_questoes").get(),
        userRef.collection("simulados").get(),
        userRef.collection("redacoes").get()
      ]);

      const readSnap = (s) => { const arr = []; s.forEach(d => arr.push(d.data())); return arr; };
      const leiTrails = readSnap(leiSnap);
      const basTrails = readSnap(basSnap);
      const fcCards   = readSnap(fcSnap);
      const bqItems   = readSnap(bqSnap);
      const simExams  = readSnap(simSnap);
      const redItems  = readSnap(redSnap);

      if (!metaDoc.exists && !leiTrails.length && !basTrails.length && !bqItems.length && !redItems.length) {
        this.cloudReady = true;
        await this.pushAll(false, true);
        return;
      }

      if (metaDoc.exists) {
        const md = metaDoc.data();
        if (md.leiDisciplines?.length) state.leiSeca.disciplines = md.leiDisciplines;
        if (md.basicDisciplines?.length) state.basicos.disciplines = md.basicDisciplines;
        if (md.settings) state.settings = { ...state.settings, ...md.settings };
        if (md.global) state.global = { ...state.global, ...md.global };
        this.lastCloudUpdatedAt = Number(md.updatedAt || Date.now());
      }

      if (progDoc.exists) {
        const pd = progDoc.data();
        if (pd.leiProgress) {
          state.leiSeca.progress = {
            completedTrails: { ...(pd.leiProgress.completedTrails || {}) },
            srs: { ...(pd.leiProgress.srs || {}) },
            errors: { ...(pd.leiProgress.errors || {}) }
          };
        }
        if (pd.basicosProgress) {
          state.basicos.progress = {
            completedTrails: { ...(pd.basicosProgress.completedTrails || {}) },
            srs: { ...(pd.basicosProgress.srs || {}) }
          };
        }
        if (pd.flashcardsSrs) state.flashcards.srs = pd.flashcardsSrs;
        if (pd.bancoHistory) state.banco.history = pd.bancoHistory;
        if (pd.bancoFavorites) state.banco.favorites = pd.bancoFavorites;
        if (pd.simuladosHistory) state.simulados.history = pd.simuladosHistory;
      }

      if (leiTrails.length) state.leiSeca.trails = leiTrails.sort((a, b) => (a.order || 0) - (b.order || 0));
      if (basTrails.length) state.basicos.trails = basTrails.sort((a, b) => (a.order || 0) - (b.order || 0));
      if (fcCards.length)   state.flashcards.cards = fcCards;
      if (bqItems.length)   state.banco.questions = bqItems;
      if (simExams.length)  state.simulados.exams = simExams;
      if (redItems.length)  state.redacao.essays = redItems.sort((a, b) => (b.date || 0) - (a.date || 0));

      await LocalDB.set("main_state_v3", state);
      this.cloudReady = true;
      this.lastSyncAt = Date.now();
      this.setBadge("☁️ Sincronizado", true);
      App.applySettingsUI();
      App.render();
      if (showToast) UI.toast("Dados atualizados da nuvem!", "success");
    } catch (err) {
      console.error("Erro pullAll:", err);
      this.lastError = err?.message || String(err);
      this.setBadge("⚠️ Erro ao baixar", false);
      UI.toast("Erro ao baixar do Firebase: " + this.lastError, "error");
    }
  },

  async openDiagnosticsModal() {
    const src = getFirebaseConfigSource();
    const cfg = getActiveFirebaseConfig();
    const localLeiQ = state.leiSeca.trails.reduce((s, t) => s + (t.questions || []).length, 0);
    const localBasQ = state.basicos.trails.reduce((s, t) => s + (t.questions || []).length, 0);
    const localDoneLei = Object.keys(state.leiSeca.progress.completedTrails || {}).length;
    const localDoneBas = Object.keys(state.basicos.progress.completedTrails || {}).length;

    UI.openModal("🔍 Diagnóstico de Sincronização (Firebase)", `
      <div class="space-y-3 text-xs">
        <div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1">
          <div><b>Origem das chaves:</b> ${src === "code" ? '<span class="text-emerald-600 font-bold">✅ Fixas em js/core.js</span>' : src === "localStorage" ? '<span class="text-amber-600 font-bold">⚠️ Apenas neste navegador (localStorage)</span>' : '<span class="text-rose-600 font-bold">❌ Não configurado</span>'}</div>
          <div><b>Projeto Firebase:</b> <code>${UI.esc(cfg?.projectId || "—")}</code></div>
          <div><b>Conta conectada:</b> ${currentUser ? `<span class="text-emerald-600 font-bold">${UI.esc(currentUser.email || currentUser.uid)}</span>` : '<span class="text-rose-600 font-bold">Desconectado</span>'}</div>
          <div><b>Sessão Única:</b> <span class="text-emerald-600 font-bold">✅ Ativa (${UI.esc(SessionGuard.getDeviceLabel())})</span></div>
          <div><b>Trilhas concluídas (Local):</b> Lei Seca: <b>${localDoneLei}</b> • Básicos: <b>${localDoneBas}</b></div>
          ${this.lastError ? `<div class="text-rose-600 font-bold pt-1">Último erro: ${UI.esc(this.lastError)}</div>` : ""}
        </div>
        <div id="syncDiagCloudArea" class="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
          ${currentUser && db ? "⏳ Consultando documentos na nuvem..." : "Faça login para comparar Local vs. Nuvem."}
        </div>
        <div class="flex flex-wrap gap-2">
          <button onclick="CloudSync.pushAll(true, true)" class="flex-1 py-2 rounded-xl bg-brand-600 text-white font-extrabold">⬆️ Forçar Envio (Local → Nuvem)</button>
          <button onclick="CloudSync.pullAll(true)" class="flex-1 py-2 rounded-xl border border-slate-300 dark:border-slate-700 font-extrabold">⬇️ Baixar da Nuvem</button>
        </div>
      </div>
    `);

    if (!currentUser || !db) return;
    try {
      const userRef = db.collection("users").doc(currentUser.uid);
      const [progDoc, leiSnap, basSnap, fcSnap, bqSnap, simSnap, redSnap] = await Promise.all([
        userRef.collection("dados").doc("progresso_v3").get(),
        userRef.collection("trilhas").get(),
        userRef.collection("trilhas_basicas").get(),
        userRef.collection("flashcards").get(),
        userRef.collection("banco_questoes").get(),
        userRef.collection("simulados").get(),
        userRef.collection("redacoes").get()
      ]);

      let cloudLeiQ = 0; leiSnap.forEach(d => { cloudLeiQ += (d.data().questions || []).length; });
      let cloudBasQ = 0; basSnap.forEach(d => { cloudBasQ += (d.data().questions || []).length; });
      const pd = progDoc.exists ? progDoc.data() : {};
      const cloudDoneLei = Object.keys(pd.leiProgress?.completedTrails || {}).length;
      const cloudDoneBas = Object.keys(pd.basicosProgress?.completedTrails || {}).length;

      const area = document.getElementById("syncDiagCloudArea");
      if (area) {
        area.innerHTML = `
          <div class="font-extrabold mb-2">📊 Comparativo Local (IndexedDB) vs. Nuvem (Firestore)</div>
          <table class="w-full text-left border-collapse">
            <thead><tr class="border-b border-slate-200 dark:border-slate-800"><th class="py-1">Módulo</th><th class="py-1">Local</th><th class="py-1">Nuvem</th></tr></thead>
            <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
              <tr><td class="py-1">Trilhas Lei Seca</td><td>${state.leiSeca.trails.length} (${localLeiQ}q • ${localDoneLei} ok)</td><td><b>${leiSnap.size} (${cloudLeiQ}q • ${cloudDoneLei} ok)</b></td></tr>
              <tr><td class="py-1">Trilhas Básicos</td><td>${state.basicos.trails.length} (${localBasQ}q • ${localDoneBas} ok)</td><td><b>${basSnap.size} (${cloudBasQ}q • ${cloudDoneBas} ok)</b></td></tr>
              <tr><td class="py-1">Flashcards</td><td>${state.flashcards.cards.length}</td><td><b>${fcSnap.size}</b></td></tr>
              <tr><td class="py-1">Banco de Questões</td><td>${state.banco.questions.length}</td><td><b>${bqSnap.size}</b></td></tr>
              <tr><td class="py-1">Simulados</td><td>${state.simulados.exams.length}</td><td><b>${simSnap.size}</b></td></tr>
              <tr><td class="py-1">Redações</td><td>${state.redacao.essays.length}</td><td><b>${redSnap.size}</b></td></tr>
            </tbody>
          </table>
        `;
      }
    } catch (err) {
      const area = document.getElementById("syncDiagCloudArea");
      if (area) area.innerHTML = `<div class="text-rose-600 font-bold">❌ Erro ao ler Firestore: ${UI.esc(err.message || err)}</div>`;
    }
  },

  async syncNow() {
    await this.pushAll(true, false);
  },

  async wipeCloud() {
    if (!currentUser || !db) return;
    const userRef = db.collection("users").doc(currentUser.uid);
    const cols = ["trilhas", "trilhas_basicas", "flashcards", "banco_questoes", "simulados", "redacoes"];
    for (const c of cols) {
      const snap = await userRef.collection(c).get();
      for (let i = 0; i < snap.docs.length; i += 400) {
        const batch = db.batch();
        snap.docs.slice(i, i + 400).forEach(d => batch.delete(d.ref));
        await batch.commit();
      }
    }
    await userRef.collection("dados").doc("meta_v3").delete().catch(() => {});
    await userRef.collection("dados").doc("progresso_v3").delete().catch(() => {});
    this.lastCloudUpdatedAt = 0;
  }
};

// =========================================================
// 6. UTILITÁRIOS COMPARTILHADOS (UI)
// =========================================================
const UI = {
  esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  },

  toast(msg, type = "info") {
    const container = document.getElementById("toastContainer");
    if (!container) return;
    const colors = {
      success: "bg-emerald-600 text-white",
      error:   "bg-rose-600 text-white",
      warn:    "bg-amber-500 text-slate-950",
      info:    "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900"
    };
    const el = document.createElement("div");
    el.className = `pointer-events-auto px-3.5 py-2.5 rounded-xl shadow-lg text-xs font-bold transition-all duration-200 ${colors[type] || colors.info}`;
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transform = "translateY(-6px)";
      setTimeout(() => el.remove(), 220);
    }, 3400);
  },

  openModal(title, bodyHtml) {
    document.getElementById("appModalTitle").textContent = title;
    document.getElementById("appModalBody").innerHTML = bodyHtml;
    document.getElementById("appModal").classList.remove("hidden");
  },

  closeModal() { document.getElementById("appModal")?.classList.add("hidden"); },

  nowMs() { return Date.now() + Number(state.settings?.simulatedDaysOffset || 0) * 86400000; },

  todayKey() {
    const d = new Date(this.nowMs());
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  },

  formatDateShort(ts) {
    if (!ts) return "—";
    return new Date(ts).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });
  },

  touchStreak(xpGain = 0) {
    const today = this.todayKey();
    const g = state.global;
    if (g.lastStudyDate !== today) {
      const y = new Date(this.nowMs() - 86400000);
      const yKey = `${y.getFullYear()}-${String(y.getMonth() + 1).padStart(2, "0")}-${String(y.getDate()).padStart(2, "0")}`;
      g.streak = (g.lastStudyDate === yKey) ? (g.streak || 0) + 1 : 1;
      g.lastStudyDate = today;
    }
    g.xp = (g.xp || 0) + xpGain;
    App.updateTopStats();
  },

  copyText(text, successMsg = "Copiado!") {
    navigator.clipboard?.writeText(text)
      .then(() => this.toast(successMsg, "success"))
      .catch(() => this.toast("Não foi possível copiar automaticamente.", "warn"));
  },

  downloadJson(obj, filename) {
    const blob = new Blob([JSON.stringify(obj, null, 2)], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    this.toast(`Arquivo ${filename} baixado!`, "success");
  },

  async readFilesAsText(fileList) {
    const files = Array.from(fileList || []);
    return Promise.all(files.map(f => new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve({ name: f.name, text: r.result || "" });
      r.onerror = () => reject(new Error(`Erro ao ler ${f.name}`));
      r.readAsText(f, "UTF-8");
    })));
  },

  async extractDocxText(file) {
    if (typeof mammoth === "undefined") throw new Error("Biblioteca mammoth.js não carregada.");
    const buffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer: buffer });
    return result.value || "";
  },

  async extractDocxHtml(file) {
    if (typeof mammoth === "undefined") throw new Error("Biblioteca mammoth.js não carregada.");
    const buffer = await file.arrayBuffer();
    const [htmlRes, rawRes] = await Promise.all([
      mammoth.convertToHtml({ arrayBuffer: buffer }),
      mammoth.extractRawText({ arrayBuffer: buffer })
    ]);
    return { html: htmlRes.value || "", rawText: rawRes.value || "" };
  }
};

// =========================================================
// 6B. MOTOR DE GRIFO AUTOMÁTICO (JSON) + MANUAL (4 CORES)
// =========================================================
const DEFAULT_HIGHLIGHT_RULES = {
  versao: "1.0",
  banca: "VUNESP",
  categorias: [
    {
      id: "prazo",
      nome: "Prazos, Números e Quóruns",
      classeCss: "v-prazo",
      regexPadroes: [
        "\\b\\d+(?:[\\.,]\\d+)?\\s*(?:%|por\\s+cento)\\b",
        "\\b\\d+\\s*(?:dias?\\s+úteis|dias?\\s+corridos|dias?|horas?|minutos?|meses?|mês|anos?)\\b",
        "\\b\\d+\\s*(?:salários?[-\\s]mínimos?|vezes|folhas?|testemunhas?|jurados?)\\b",
        "\\b\\d+\\/\\d+\\b"
      ],
      termos: ["um terço", "dois terços", "três quintos", "sexta parte", "terça parte", "metade", "maioria absoluta", "maioria simples", "unanimidade"]
    },
    {
      id: "excecao",
      nome: "Exceções, Vedações e Obrigações",
      classeCss: "v-exc",
      regexPadroes: ["\\bressalvad[oa]s?\\b", "\\bvedad[oa]s?\\b", "\\bproibid[oa]s?\\b", "\\bfacultativ[oa]s?\\b"],
      termos: ["salvo", "exceto", "nunca", "jamais", "somente", "apenas", "exclusivamente", "obrigatoriamente", "independentemente", "sem prejuízo", "sob pena de", "em nenhuma hipótese"]
    },
    {
      id: "competencia",
      nome: "Competências e Sujeitos",
      classeCss: "v-comp",
      regexPadroes: ["\\bCorregedor(?:ia)?\\s+Geral\\s+da\\s+Justiça\\b", "\\bEscrivão(?:\\s+Judicial)?\\b"],
      termos: ["Supremo Tribunal Federal", "Superior Tribunal de Justiça", "Tribunal de Justiça", "Órgão Especial", "Conselho Superior da Magistratura", "Juiz Corregedor Permanente", "Ministério Público", "Defensoria Pública", "Oficial de Justiça", "Chefe de Secretaria", "Chefe de Gabinete", "Procurador do Estado", "Comitê de Recursos Humanos"]
    },
    {
      id: "conceito",
      nome: "Conceitos Nucleares",
      classeCss: "v-conc",
      regexPadroes: ["\\bdolo(?:sa|so|samente)?\\b", "\\bculp(?:a|oso|osa|osamente)\\b"],
      termos: ["reclusão", "detenção", "impedimento", "suspeição", "prescrição", "decadência", "trânsito em julgado", "segredo de justiça", "revelia", "efeito suspensivo", "extingue a punibilidade", "inafiançável", "imprescritível", "vitaliciedade", "inamovibilidade", "estabilidade", "reintegração", "disponibilidade", "demissão a bem do serviço público"]
    }
  ]
};

const HighlightEngine = {
  getRules() {
    const custom = state.settings?.highlightRules;
    if (custom && Array.isArray(custom.categorias) && custom.categorias.length) return custom;
    return DEFAULT_HIGHLIGHT_RULES;
  },

  escapeRegex(str) { return String(str).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); },

  buildCategoryRegex(cat) {
    const parts = [];
    if (Array.isArray(cat.regexPadroes)) cat.regexPadroes.forEach(p => { if (p && String(p).trim()) parts.push(`(?:${p})`); });
    if (Array.isArray(cat.termos)) {
      const sorted = [...cat.termos].map(t => String(t).trim()).filter(Boolean).sort((a, b) => b.length - a.length);
      sorted.forEach(t => parts.push(`\\b${this.escapeRegex(t)}\\b`));
    }
    if (!parts.length) return null;
    try { return new RegExp(`(${parts.join("|")})`, "gi"); } catch { return null; }
  },

  applyToPlainLine(rawLine) {
    let html = UI.esc(rawLine);
    const rules = this.getRules();
    (rules.categorias || []).forEach(cat => {
      const re = this.buildCategoryRegex(cat);
      if (!re) return;
      const cls = UI.esc(cat.classeCss || "v-prazo");
      html = html.replace(/(<[^>]+>)|([^<]+)/g, (m, tag, text) => tag ? tag : text.replace(re, `<span class="${cls}">$1</span>`));
    });
    return html;
  },

  applyToHtml(htmlStr) {
    if (!htmlStr) return "";
    const rules = this.getRules();
    let out = String(htmlStr);
    (rules.categorias || []).forEach(cat => {
      const re = this.buildCategoryRegex(cat);
      if (!re) return;
      const cls = UI.esc(cat.classeCss || "v-prazo");
      out = out.replace(/(<[^>]+>)|([^<]+)/g, (m, tag, text) => tag ? tag : text.replace(re, `<span class="${cls}">$1</span>`));
    });
    return out;
  },

  renderToolbarHtml(onApplyFnName, argStr, onClearFnName = "") {
    return `
      <div class="inline-flex flex-wrap items-center gap-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-2 py-1 shadow-sm">
        <span class="text-[10px] font-extrabold text-slate-500 mr-1">🖍️ Grifar:</span>
        <button onclick="${onApplyFnName}(${argStr}, 'yellow')" title="Amarelo (Regra geral)" class="w-5 h-5 rounded-full bg-yellow-300 border border-yellow-500 hover:scale-110 transition"></button>
        <button onclick="${onApplyFnName}(${argStr}, 'green')"  title="Verde (Exemplo/Chave)" class="w-5 h-5 rounded-full bg-emerald-300 border border-emerald-500 hover:scale-110 transition"></button>
        <button onclick="${onApplyFnName}(${argStr}, 'pink')"   title="Rosa (Exceção/Pegadinha)" class="w-5 h-5 rounded-full bg-pink-300 border border-pink-500 hover:scale-110 transition"></button>
        <button onclick="${onApplyFnName}(${argStr}, 'blue')"   title="Azul (Prazo/Competência)" class="w-5 h-5 rounded-full bg-blue-300 border border-blue-500 hover:scale-110 transition"></button>
        ${onClearFnName ? `<button onclick="${onClearFnName}(${argStr})" title="Limpar grifos manuais" class="ml-1 px-1.5 py-0.5 rounded-lg text-[10px] font-bold text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40">🧹</button>` : ""}
      </div>
    `;
  },

  applyManualHighlight(containerEl, color = "yellow") {
    const sel = window.getSelection();
    if (!containerEl || !sel || sel.isCollapsed || !sel.rangeCount) {
      UI.toast("Selecione um trecho do texto primeiro para grifar.", "warn");
      return null;
    }
    const range = sel.getRangeAt(0);
    if (!containerEl.contains(range.commonAncestorContainer)) {
      UI.toast("Selecione um trecho dentro do conteúdo de leitura.", "warn");
      return null;
    }
    try {
      const mark = document.createElement("mark");
      mark.className = `user-hl user-hl-${color}`;
      mark.setAttribute("data-user-hl", color);
      range.surroundContents(mark);
      sel.removeAllRanges();
      return containerEl.innerHTML;
    } catch {
      UI.toast("Selecione o trecho dentro de um mesmo parágrafo ou linha.", "warn");
      return null;
    }
  },

  handleHighlightClick(evt, containerEl, onSave) {
    const mark = evt.target.closest("mark.user-hl");
    if (!mark || !containerEl.contains(mark)) return;
    if (!confirm("Remover este grifo?")) return;
    const parent = mark.parentNode;
    while (mark.firstChild) parent.insertBefore(mark.firstChild, mark);
    parent.removeChild(mark);
    parent.normalize();
    onSave(containerEl.innerHTML);
    UI.toast("Grifo removido.", "info");
  },

  openImportModal() {
    const current = this.getRules();
    const totalTerms = (current.categorias || []).reduce((s, c) => s + (c.termos?.length || 0) + (c.regexPadroes?.length || 0), 0);
    UI.openModal("🎨 Banco de Regras de Grifo Automático (JSON)", `
      <div class="space-y-3">
        <div class="text-xs text-slate-500">Regras ativas: <b>${(current.categorias || []).length} categorias</b> • <b>${totalTerms} padrões/termos</b>.</div>
        <div class="flex flex-wrap justify-between items-center gap-2">
          <input type="file" accept=".json,application/json" onchange="HighlightEngine.handleFile(event)" class="text-xs file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-brand-600 file:text-white file:font-bold" />
          <div class="flex gap-1.5">
            <button onclick="HighlightEngine.exportCurrent()" class="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-bold">⬇️ Exportar Atual</button>
            <button onclick="HighlightEngine.resetDefault()" class="px-2.5 py-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-600 text-xs font-bold">↺ Restaurar Padrão</button>
          </div>
        </div>
        <textarea id="hlJsonTextarea" rows="11" class="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs">${UI.esc(JSON.stringify(current, null, 2))}</textarea>
        <button onclick="HighlightEngine.saveFromModal()" class="w-full py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-extrabold">✅ Salvar Regras de Grifo</button>
      </div>
    `);
  },

  handleFile(e) {
    const f = e.target.files?.[0]; if (!f) return;
    const r = new FileReader();
    r.onload = () => { const el = document.getElementById("hlJsonTextarea"); if (el) el.value = r.result || ""; };
    r.readAsText(f, "UTF-8");
  },

  saveFromModal() {
    const raw = document.getElementById("hlJsonTextarea")?.value.trim();
    if (!raw) return UI.toast("Cole o JSON de regras.", "warn");
    try {
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.categorias) || !parsed.categorias.length) {
        throw new Error("O JSON deve conter a chave 'categorias' (array).");
      }
      state.settings.highlightRules = parsed;
      persistState(true, true);
      UI.closeModal();
      UI.toast("Regras de grifo automático atualizadas!", "success");
      App.render();
    } catch (err) { UI.toast("Erro no JSON: " + err.message, "error"); }
  },

  exportCurrent() { UI.downloadJson(this.getRules(), "regras_grifo_vunesp.json"); },

  resetDefault() {
    if (!confirm("Restaurar as regras padrão de grifo VUNESP?")) return;
    state.settings.highlightRules = null;
    persistState(true, true);
    UI.closeModal();
    UI.toast("Regras padrão restauradas.", "info");
    App.render();
  }
};

// =========================================================
// 6C. AUTENTICAÇÃO (AuthUI — FLUSH OBRIGATÓRIO ANTES DE SAIR)
// =========================================================
const AuthUI = {
  openModal() {
    if (!currentUser) return AuthLock.show();
    const modal = document.getElementById("authModal");
    const loggedBox = document.getElementById("authLoggedInfo");
    const formsBox = document.getElementById("authForms");
    const emailEl = document.getElementById("authUserEmail");
    if (loggedBox) loggedBox.classList.remove("hidden");
    if (formsBox) formsBox.classList.add("hidden");
    if (emailEl) emailEl.textContent = currentUser.email || currentUser.displayName || currentUser.uid;
    modal?.classList.remove("hidden");
  },

  closeModal() { document.getElementById("authModal")?.classList.add("hidden"); },

  async logout() {
    clearTimeout(saveTimer);
    // Garante envio de qualquer progresso pendente ANTES de sair da conta
    if (currentUser && db && CloudSync.cloudReady) {
      UI.toast("Salvando progresso na nuvem antes de sair...", "info");
      await CloudSync.pushAll(false, false);
    }
    SessionGuard.stop();
    SessionGuard.kickedReason = "";
    if (auth) await auth.signOut().catch(() => {});
    currentUser = null;
    CloudSync.cloudReady = false;
    CloudSync.lastCloudUpdatedAt = 0;
    CloudSync.setBadge("🔒 Bloqueado", false);
    this.closeModal();
    AuthLock.show();
    UI.toast("Progresso salvo e sessão encerrada.", "success");
  }
};

// =========================================================
// 7. ROUTER PRINCIPAL & ABA AJUSTES (App)
// =========================================================
const App = {
  tab: "dashboard",

  async init() {
    state = await LocalDB.loadState();
    this.applySettingsUI();

    // Bloqueia a tela imediatamente até confirmar login + download da nuvem
    AuthLock.show("Verificando sessão...");

    if (initFirebase() && auth) {
      auth.onAuthStateChanged(async (user) => {
        currentUser = user || null;
        if (currentUser) {
          CloudSync.cloudReady = false;
          AuthLock.show("Sincronizando dados da nuvem...");
          try {
            await SessionGuard.claimAndWatch(currentUser.uid);
            await CloudSync.pullAll(false);
            AuthLock.hide();
            this.render();
          } catch (err) {
            console.error("Erro na inicialização da sessão:", err);
            AuthLock.show();
            AuthLock.showError(err);
          }
        } else {
          SessionGuard.stop();
          CloudSync.cloudReady = false;
          CloudSync.setBadge("🔒 Bloqueado", false);
          AuthLock.show();
        }
      });
    } else {
      CloudSync.setBadge("🔒 Bloqueado", false);
      AuthLock.show();
    }

    // Se o usuário voltar à aba depois de algum tempo, envia pendências ou checa nuvem
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden" && hasPendingSync && currentUser && db && CloudSync.cloudReady) {
        clearTimeout(saveTimer);
        CloudSync.pushAll(false, false);
      }
    });

    if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(() => {});
  },

  goTab(tab) {
    if (!currentUser) return AuthLock.show();
    if (window.LeiSecaModule?.stopTimers) LeiSecaModule.stopTimers();
    if (window.SimuladosModule?.stopTimer) SimuladosModule.stopTimer();
    this.tab = tab;
    this.render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  },

  applySettingsUI() {
    const isDark = state.settings?.theme === "dark";
    document.documentElement.classList.toggle("dark", isDark);
    const deskTheme = document.getElementById("deskThemeBtn");
    const mobTheme = document.getElementById("mobThemeBtn");
    if (deskTheme) deskTheme.textContent = isDark ? "☀️ Modo Claro" : "🌙 Modo Escuro";
    if (mobTheme) mobTheme.textContent = isDark ? "☀️" : "🌙";

    const vm = state.settings?.viewMode || "auto";
    const shell = document.getElementById("appShell");
    if (shell) {
      shell.classList.remove("view-auto", "view-pc", "view-mobile");
      shell.classList.add(`view-${vm}`);
    }
    ["auto", "pc", "mobile"].forEach((m) => {
      const btn = document.getElementById("deskView" + m.charAt(0).toUpperCase() + m.slice(1));
      if (!btn) return;
      btn.className = vm === m
        ? "flex-1 py-1 rounded-lg bg-white dark:bg-slate-700 text-brand-600 dark:text-brand-300 shadow-sm transition"
        : "flex-1 py-1 rounded-lg text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition";
    });
    const mobToggle = document.getElementById("mobViewToggle");
    if (mobToggle) mobToggle.textContent = vm === "mobile" ? "📱" : vm === "pc" ? "💻" : "🖥️";
  },

  toggleTheme() { state.settings.theme = state.settings.theme === "dark" ? "light" : "dark"; this.applySettingsUI(); persistState(false); },
  setViewMode(mode) { state.settings.viewMode = mode; this.applySettingsUI(); persistState(false); },
  cycleViewMode() { const order = ["auto", "mobile", "pc"]; this.setViewMode(order[(order.indexOf(state.settings.viewMode || "auto") + 1) % order.length]); },

  updateTopStats() {
    const streak = state.global?.streak || 0;
    const xp = state.global?.xp || 0;
    ["deskStreak", "mobStreak"].forEach(id => { const el = document.getElementById(id); if (el) el.textContent = streak; });
    ["deskXp", "mobXp"].forEach(id => { const el = document.getElementById(id); if (el) el.textContent = xp; });

    const leiDue = window.LeiSecaModule?.getDueCount ? LeiSecaModule.getDueCount() : 0;
    const fcDue  = window.FlashcardsModule?.getDueCount ? FlashcardsModule.getDueCount() : 0;
    [["badgeLeiRevDesk", leiDue], ["badgeLeiRevMob", leiDue], ["badgeFcDesk", fcDue], ["badgeFcMob", fcDue]].forEach(([id, val]) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.textContent = val;
      el.classList.toggle("hidden", val <= 0);
    });
  },

  updateNavActive() {
    document.querySelectorAll(".nav-btn").forEach(btn => {
      const active = btn.dataset.tab === this.tab;
      btn.className = "nav-btn w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold transition " + (
        active ? "bg-brand-600 text-white shadow-sm" : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
      );
    });
    document.querySelectorAll(".nav-btn-mob").forEach(btn => {
      const active = btn.dataset.tab === this.tab;
      btn.className = "nav-btn-mob shrink-0 relative flex flex-col items-center py-1 px-2 rounded-xl text-[10px] font-bold " + (
        active ? "text-brand-600 dark:text-brand-400" : "text-slate-500 dark:text-slate-400"
      );
    });
  },

  render() {
    if (!currentUser) return AuthLock.show();
    this.updateTopStats();
    this.updateNavActive();
    const container = document.getElementById("mainContent");
    if (!container) return;

    if (this.tab === "dashboard" && window.DashboardModule) return DashboardModule.render(container);
    if (this.tab === "lei-seca" && window.LeiSecaModule) return LeiSecaModule.render(container);
    if (this.tab === "basicos" && window.BasicosModule) return BasicosModule.render(container);
    if (this.tab === "flashcards" && window.FlashcardsModule) return FlashcardsModule.render(container);
    if (this.tab === "banco" && window.BancoModule) return BancoModule.render(container);
    if (this.tab === "simulados" && window.SimuladosModule) return SimuladosModule.render(container);
    if (this.tab === "redacao" && window.RedacaoModule) return RedacaoModule.render(container);
    if (this.tab === "ajustes") return this.renderAjustes(container);

    container.innerHTML = `<div class="p-8 text-center text-sm text-slate-500">Módulo <b>${UI.esc(this.tab)}</b> ainda não carregado.</div>`;
  },

  toggleHighIncidence() { state.settings.prioritizeHighIncidence = !state.settings.prioritizeHighIncidence; persistState(true); this.render(); },

  saveFirebaseConfigFromUI() {
    const raw = document.getElementById("fbConfigTextarea")?.value.trim();
    if (!raw) return UI.toast("Cole o JSON de configuração do Firebase.", "warn");
    try {
      const parsed = JSON.parse(raw);
      if (!isValidFirebaseConfig(parsed)) throw new Error("Campos obrigatórios ausentes.");
      localStorage.setItem(FIREBASE_CFG_LS_KEY, JSON.stringify(parsed));
      UI.toast("Salvo neste navegador! Para funcionar no celular/trabalho, cole também em js/core.js.", "success");
      setTimeout(() => location.reload(), 1000);
    } catch (err) { UI.toast("JSON inválido: " + (err.message || err), "error"); }
  },

  exportBackup() { UI.downloadJson(state, `decorei_tjsp_backup_${UI.todayKey()}.json`); },

  buildTrailsMap(filterKey = "all") {
    const [scope, targetId] = filterKey === "all" ? ["all", null] : filterKey.split(":");

    const leiSeca = (scope === "all" || scope === "lei")
      ? (state.leiSeca?.disciplines || [])
          .filter(d => !targetId || d.id === targetId)
          .map(d => {
            const trails = (state.leiSeca?.trails || [])
              .filter(t => t.disciplineId === d.id)
              .sort((a, b) => (a.order || 0) - (b.order || 0))
              .map(t => ({
                trailId: t.id,
                order: t.order || 0,
                title: t.title,
                hierarchy: t.hierarchy || "",
                artigos: (t.articles || []).map(a => a.num),
                qtdGlossarioAtual: (t.glossarioPrevio || []).length,
                qtdContrastesAtual: (t.cartoesContraste || []).length,
                qtdQuestoesAtual: (t.questions || []).length
              }));
            return { disciplineId: d.id, short: d.short, name: d.name, totalTrilhas: trails.length, trilhas: trails };
          })
          .filter(d => d.totalTrilhas > 0)
      : [];

    const basicos = (scope === "all" || scope === "bas")
      ? (state.basicos?.disciplines || [])
          .filter(d => !targetId || d.id === targetId)
          .map(d => {
            const trails = (state.basicos?.trails || [])
              .filter(t => t.disciplineId === d.id)
              .sort((a, b) => (a.order || 0) - (b.order || 0))
              .map(t => ({
                trailId: t.id,
                order: t.order || 0,
                title: t.title,
                summary: t.summary || "",
                qtdRevisaoAtual: (t.revisaoEstrategica || []).length,
                qtdQuestoesAtual: (t.questions || []).length
              }));
            return { disciplineId: d.id, short: d.short, name: d.name, totalTrilhas: trails.length, trilhas: trails };
          })
          .filter(d => d.totalTrilhas > 0)
      : [];

    return { geradoEm: UI.todayKey(), plataforma: "Decorei TJSP", filtro: filterKey, leiSeca, basicos };
  },

  exportTrailsMapJson() {
    const filterKey = document.getElementById("mapDiscFilter")?.value || "all";
    const map = this.buildTrailsMap(filterKey);
    if (!map.leiSeca.length && !map.basicos.length) return UI.toast("Nenhuma trilha cadastrada neste filtro.", "warn");
    const suffix = filterKey === "all" ? "completo" : filterKey.split(":")[1];
    UI.downloadJson(map, `mapa_trilhas_${suffix}_${UI.todayKey()}.json`);
  },

  copyTrailsMapForAI() {
    const filterKey = document.getElementById("mapDiscFilter")?.value || "all";
    const map = this.buildTrailsMap(filterKey);
    if (!map.leiSeca.length && !map.basicos.length) return UI.toast("Nenhuma trilha cadastrada neste filtro.", "warn");
    const label = filterKey === "all" ? "COMPLETO" : filterKey.split(":")[1].toUpperCase();
    const lines = [`=== MAPA DE TRILHAS — DECOREI TJSP (${label}) ===`, ""];

    if (map.leiSeca.length) {
      lines.push("## LEI SECA");
      map.leiSeca.forEach(d => {
        lines.push(`\n[${d.disciplineId}] ${d.name}`);
        d.trilhas.forEach(t => lines.push(`- trailId: ${t.trailId} | #${t.order} ${t.title} | Artigos: ${t.artigos.join(", ")} | Gloss: ${t.qtdGlossarioAtual} | Contr: ${t.qtdContrastesAtual} | Questões: ${t.qtdQuestoesAtual}/10`));
      });
      lines.push("");
    }
    if (map.basicos.length) {
      lines.push("## CONHECIMENTOS BÁSICOS");
      map.basicos.forEach(d => {
        lines.push(`\n[${d.disciplineId}] ${d.name}`);
        d.trilhas.forEach(t => lines.push(`- trailId: ${t.trailId} | #${t.order} ${t.title} | Rev: ${t.qtdRevisaoAtual} | Questões: ${t.qtdQuestoesAtual}/15`));
      });
    }
    UI.copyText(lines.join("\n"), "Mapa copiado para colar na IA!");
  },

  importBackup(evt) {
    const file = evt.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const parsed = JSON.parse(reader.result);
        state = LocalDB.normalizeState(parsed);
        await LocalDB.set("main_state_v3", state);
        if (currentUser && db) await CloudSync.pushAll(true, true);
        this.applySettingsUI();
        this.render();
        UI.toast("Backup restaurado com sucesso!", "success");
      } catch (err) { UI.toast("Erro no backup: " + (err.message || err), "error"); }
    };
    reader.readAsText(file, "UTF-8");
  },

  renderAjustes(container) {
    const cfgSrc = getFirebaseConfigSource();
    const leiMapOpts = (state.leiSeca?.disciplines || []).map(d => {
      const cnt = (state.leiSeca?.trails || []).filter(t => t.disciplineId === d.id).length;
      return `<option value="lei:${d.id}">${UI.esc(d.short)} — ${UI.esc(d.name)} (${cnt} trilha${cnt === 1 ? "" : "s"})</option>`;
    }).join("");
    const basMapOpts = (state.basicos?.disciplines || []).map(d => {
      const cnt = (state.basicos?.trails || []).filter(t => t.disciplineId === d.id).length;
      return `<option value="bas:${d.id}">${UI.esc(d.short)} — ${UI.esc(d.name)} (${cnt} trilha${cnt === 1 ? "" : "s"})</option>`;
    }).join("");

    container.innerHTML = `
      <div class="space-y-4 max-w-2xl">
        <h2 class="font-black text-xl sm:text-2xl">⚙️ Ajustes & Sincronização</h2>

        <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="font-extrabold text-sm">☁️ Firebase & Sessão Única (Anti-Sobrescrita)</div>
            <span class="text-xs font-bold ${cfgSrc === "code" ? "text-emerald-600" : cfgSrc === "localStorage" ? "text-amber-600" : "text-rose-600"}">
              ${cfgSrc === "code" ? "✅ Fixo em js/core.js" : cfgSrc === "localStorage" ? "⚠️ Só neste navegador" : "❌ Não configurado"}
            </span>
          </div>
          <div class="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 text-[11px] font-semibold text-emerald-800 dark:text-emerald-200">
            🔒 Sessão Única ativa: apenas 1 dispositivo pode ficar conectado por vez. Ao sair, o progresso é salvo na nuvem antes de encerrar.
          </div>
          <div class="flex flex-wrap gap-2">
            <button onclick="AuthUI.openModal()" class="px-3.5 py-2 rounded-xl bg-brand-600 text-white text-xs font-bold">🔐 Gerenciar Conta</button>
            <button onclick="CloudSync.openDiagnosticsModal()" class="px-3.5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold">🔍 Diagnóstico Local vs. Nuvem</button>
            ${currentUser ? `<button onclick="CloudSync.syncNow()" class="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold">🔄 Sincronizar Agora</button>` : ""}
          </div>
        </div>

        <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between gap-3">
          <div>
            <div class="font-extrabold text-sm">🔥 Priorizar 482 Artigos de Alta Incidência (Lei Seca)</div>
            <div class="text-xs text-slate-500">Ciclos SRS mais curtos (1d/2d/4d, teto 14d) para os artigos mais cobrados pela VUNESP.</div>
          </div>
          <button onclick="App.toggleHighIncidence()" class="px-3.5 py-1.5 rounded-xl text-xs font-extrabold ${state.settings.prioritizeHighIncidence ? "bg-emerald-600 text-white" : "bg-slate-200 dark:bg-slate-800"}">
            ${state.settings.prioritizeHighIncidence ? "ATIVADO" : "DESATIVADO"}
          </button>
        </div>

        <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div class="font-extrabold text-sm">🎨 Banco de Regras de Grifo Automático (JSON)</div>
            <div class="text-xs text-slate-500">Importe ou edite os termos de prazos, exceções, competências e conceitos da banca VUNESP.</div>
          </div>
          <button onclick="HighlightEngine.openImportModal()" class="px-3.5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-extrabold">📥 Importar / Editar JSON</button>
        </div>

        <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
          <div>
            <div class="font-extrabold text-sm">🗺️ Mapa das Trilhas (para gerar Questões, Glossário e Contrastes em Lote)</div>
            <div class="text-xs text-slate-500">Exporte todas as matérias ou selecione apenas uma disciplina específica (ex.: CP, CF/88, CPP, Português).</div>
          </div>
          <select id="mapDiscFilter" class="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold">
            <option value="all">Todas as Disciplinas (Lei Seca + Básicos)</option>
            <optgroup label="Lei Seca">${leiMapOpts}</optgroup>
            <optgroup label="Conhecimentos Básicos">${basMapOpts}</optgroup>
          </select>
          <div class="flex flex-wrap gap-2">
            <button onclick="App.copyTrailsMapForAI()" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold">📋 Copiar Mapa p/ IA</button>
            <button onclick="App.exportTrailsMapJson()" class="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-extrabold hover:bg-slate-100 dark:hover:bg-slate-800">⬇️ Baixar Mapa (.json)</button>
          </div>
        </div>

        <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
          <div class="font-extrabold text-sm">💾 Backup Completo (Todos os 6 Módulos)</div>
          <div class="flex flex-wrap items-center gap-2">
            <button onclick="App.exportBackup()" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold">⬇️ Exportar Backup (.json)</button>
            <label class="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-extrabold cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800">
              ⬆️ Importar Backup (.json)
              <input type="file" accept=".json,application/json" onchange="App.importBackup(event)" class="hidden" />
            </label>
          </div>
        </div>

        <div class="bg-rose-50 dark:bg-rose-950/30 rounded-2xl border border-rose-300 dark:border-rose-900 p-4 space-y-2">
          <div class="font-extrabold text-sm text-rose-700 dark:text-rose-300">⚠️ Zona de Perigo</div>
          <p class="text-xs text-rose-700/80 dark:text-rose-300/80">Apaga todos os dados dos 6 módulos no IndexedDB e no Firestore.</p>
          <button onclick="App.openDangerModal()" class="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold">🗑️ Zerar Plataforma</button>
        </div>
      </div>
    `;
  },

  openDangerModal() { document.getElementById("dangerConfirmInput").value = ""; document.getElementById("dangerModal").classList.remove("hidden"); },
  closeDangerModal() { document.getElementById("dangerModal")?.classList.add("hidden"); },

  async confirmWipeAll() {
    const val = document.getElementById("dangerConfirmInput").value.trim().toUpperCase();
    if (val !== "ZERAR") return UI.toast("Digite ZERAR exatamente para confirmar.", "warn");
    try {
      if (currentUser && db) await CloudSync.wipeCloud();
      await LocalDB.clear();
      state = createEmptyState();
      await LocalDB.set("main_state_v3", state);
      this.closeDangerModal();
      UI.toast("Plataforma zerada com sucesso!", "success");
      this.render();
    } catch (err) { UI.toast("Erro ao zerar: " + (err.message || err), "error"); }
  }
};

document.addEventListener("DOMContentLoaded", () => App.init());