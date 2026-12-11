// =========================================================
// js/ciclo.js — Ciclo de Estudos Flexível (6 Rodadas × 3 Blocos de 1h30)
// Regra 45/30/15 + Efeito Cascata (Bloco Coringa) + Timer Flutuante c/ Áudio
// Persistência 100% acoplada em state.global.cicloEstudos (IndexedDB + Firestore meta_v3)
// =========================================================

window.CicloModule = (() => {
  // ---------------------------------------------------------
  // 1. FILA CONTÍNUA DE 18 BLOCOS (6 RODADAS × 3 BLOCOS DE 1h30)
  // ---------------------------------------------------------
  const CYCLE_BLOCKS = [
    // Rodada 1
    { id: "r1b1", rodada: 1, slot: 1, module: "basicos",  disciplineId: "portugues",   label: "Língua Portuguesa",               foco: "Interpretação, Morfossintaxe e Pontuação" },
    { id: "r1b2", rodada: 1, slot: 2, module: "lei-seca", disciplineId: "cpc",         label: "Direito Processual Civil",        foco: "Prazos, Citação, Tutelas e Recursos" },
    { id: "r1b3", rodada: 1, slot: 3, module: "basicos",  disciplineId: "informatica", label: "Informática",                     foco: "Windows, Word, Excel e Teams" },

    // Rodada 2
    { id: "r2b1", rodada: 2, slot: 1, module: "lei-seca", disciplineId: "cp",          label: "Direito Penal",                   foco: "Crimes contra a Administração e Fé Pública" },
    { id: "r2b2", rodada: 2, slot: 2, module: "basicos",  disciplineId: "rlm",         label: "Raciocínio Lógico",               foco: "Proposições, Equivalências e Diagramas" },
    { id: "r2b3", rodada: 2, slot: 3, module: "lei-seca", disciplineId: "nscgj",       label: "Normas da Corregedoria (NSCGJ)",  foco: "Tomo I — Prazos, Certidões e Escrituração" },

    // Rodada 3
    { id: "r3b1", rodada: 3, slot: 1, module: "basicos",  disciplineId: "portugues",   label: "Língua Portuguesa",               foco: "Concordância, Regência, Crase e Reescrita" },
    { id: "r3b2", rodada: 3, slot: 2, module: "lei-seca", disciplineId: "cpp",         label: "Direito Processual Penal",        foco: "Citações, Procedimentos, Testemunhas e Recursos" },
    { id: "r3b3", rodada: 3, slot: 3, module: "coringa",  disciplineId: "coringa",     label: "Bloco Coringa (Efeito Cascata)",  foco: "CF/88 → PcD (LBI) → Menor Desempenho" },

    // Rodada 4
    { id: "r4b1", rodada: 4, slot: 1, module: "lei-seca", disciplineId: "estatuto",    label: "Estatuto dos Servidores SP",      foco: "Lei 10.261/68 — Deveres, Proibições e Penas" },
    { id: "r4b2", rodada: 4, slot: 2, module: "basicos",  disciplineId: "matematica",  label: "Matemática",                      foco: "Razão, Porcentagem, Equações e Geometria" },
    { id: "r4b3", rodada: 4, slot: 3, module: "lei-seca", disciplineId: "cpc",         label: "Direito Processual Civil",        foco: "Atos Processuais, Impedimento e Suspeição" },

    // Rodada 5
    { id: "r5b1", rodada: 5, slot: 1, module: "basicos",  disciplineId: "portugues",   label: "Língua Portuguesa",               foco: "Coesão, Pronomes e Verbos VUNESP" },
    { id: "r5b2", rodada: 5, slot: 2, module: "lei-seca", disciplineId: "improbidade", label: "Improbidade Administrativa",      foco: "Lei 8.429/92 (Dolo, Sanções e Prescrição)" },
    { id: "r5b3", rodada: 5, slot: 3, module: "basicos",  disciplineId: "informatica", label: "Informática",                     foco: "Excel (Fórmulas), Outlook e Atalhos" },

    // Rodada 6
    { id: "r6b1", rodada: 6, slot: 1, module: "lei-seca", disciplineId: "cpp",         label: "Direito Processual Penal",        foco: "Prazos Recursais, Nulidades e Prisões" },
    { id: "r6b2", rodada: 6, slot: 2, module: "basicos",  disciplineId: "atualidades", label: "Atualidades & Redação",           foco: "Temas 2026 + Estrutura Dissertativa TJ-SP" },
    { id: "r6b3", rodada: 6, slot: 3, module: "coringa",  disciplineId: "coringa",     label: "Bloco Coringa (Efeito Cascata)",  foco: "CF/88 → PcD (LBI) → Menor Desempenho" }
  ];

  // Anatomia do Bloco (90 minutos = 45 / 30 / 15)
  const STAGES = [
    { key: "teoria",   label: "Teoria / Lei Seca", mins: 45, badge: "45m", desc: "Leitura ativa + grifos + Glossário/Contrastes" },
    { key: "questoes", label: "Questões / Trilha", mins: 30, badge: "30m", desc: "Bateria VUNESP na trilha ou Banco de Questões" },
    { key: "retencao", label: "Retenção Ativa",    mins: 15, badge: "15m", desc: "Flashcards SRS + Caderno de Erros + Revisão" }
  ];

  // Estado do Timer Flutuante (em memória da sessão)
  const timer = {
    visible: false,
    minimized: false,
    running: false,
    stageIdx: 0,
    secondsLeft: 45 * 60,
    intervalId: null
  };

  let showAllRounds = false;

  // ---------------------------------------------------------
  // 2. PERSISTÊNCIA SEGURA EM state.global.cicloEstudos
  // ---------------------------------------------------------
  function getCycleState() {
    if (!state.global) state.global = { xp: 0, streak: 0, lastStudyDate: null };
    if (!state.global.cicloEstudos || typeof state.global.cicloEstudos !== "object") {
      state.global.cicloEstudos = {
        cycleNumber: 1,
        pointer: 0,              // 0..17
        completedInCycle: {},    // { "0": timestamp, ... }
        totalBlocksDone: 0,
        lastCompletedAt: null
      };
    }
    const c = state.global.cicloEstudos;
    if (!Number.isInteger(c.pointer) || c.pointer < 0 || c.pointer >= CYCLE_BLOCKS.length) c.pointer = 0;
    if (!c.cycleNumber || c.cycleNumber < 1) c.cycleNumber = 1;
    if (!c.completedInCycle || typeof c.completedInCycle !== "object") c.completedInCycle = {};
    return c;
  }

  // ---------------------------------------------------------
  // 3. EFEITO CASCATA (BLOCO CORINGA)
  // Ordem: 1) Direito Constitucional (cf88) -> 2) PcD (lbi) -> 3) Menor % de acertos
  // ---------------------------------------------------------
  function getLeiProgressPct(discId) {
    const trails = (state.leiSeca?.trails || []).filter(t => t.disciplineId === discId);
    if (!trails.length) return { total: 0, done: 0, pct: 0 };
    const done = trails.filter(t => !!state.leiSeca?.progress?.completedTrails?.[t.id]).length;
    return { total: trails.length, done, pct: Math.round((done / trails.length) * 100) };
  }

  function findLowestAccuracyDiscipline() {
    const stats = {}; // { discId: { hits, total, module, name } }
    const ensure = (id, module, name) => {
      if (!stats[id]) stats[id] = { id, module, name, hits: 0, total: 0 };
    };

    (state.leiSeca?.disciplines || []).forEach(d => ensure(d.id, "lei-seca", d.name));
    (state.basicos?.disciplines || []).forEach(d => ensure(d.id, "basicos", d.name));

    // 1. Histórico do Banco de Questões
    const bqMap = new Map((state.banco?.questions || []).map(q => [q.id, q]));
    Object.entries(state.banco?.history || {}).forEach(([qId, rec]) => {
      const q = bqMap.get(qId);
      if (!q?.disciplineId || !stats[q.disciplineId]) return;
      stats[q.disciplineId].total += Number(rec.attempts || 1);
      stats[q.disciplineId].hits += Number(rec.correct ? 1 : (rec.hits || 0));
    });

    // 2. Histórico dos Simulados
    (state.simulados?.history || []).forEach(h => {
      Object.entries(h.byDiscipline || {}).forEach(([dId, dStats]) => {
        if (!stats[dId]) return;
        stats[dId].total += Number(dStats.total || 0);
        stats[dId].hits += Number(dStats.correct || 0);
      });
    });

    // 3. Caderno de Erros da Lei Seca (peso adicional para priorizar matérias com erros abertos)
    const leiQMap = new Map();
    (state.leiSeca?.trails || []).forEach(t => (t.questions || []).forEach(q => leiQMap.set(q.id, t.disciplineId)));
    Object.entries(state.leiSeca?.progress?.errors || {}).forEach(([qId, err]) => {
      const dId = leiQMap.get(qId);
      if (!dId || !stats[dId]) return;
      stats[dId].total += Number(err.count || 1);
    });

    const withData = Object.values(stats)
      .filter(s => s.total > 0)
      .map(s => ({ ...s, pct: Math.round((s.hits / s.total) * 100) }))
      .sort((a, b) => a.pct - b.pct || b.total - a.total);

    if (withData.length) {
      const worst = withData[0];
      return {
        module: worst.module,
        disciplineId: worst.id,
        label: worst.name,
        reason: `Cascata Nível 3 • Menor desempenho atual (${worst.pct}% em ${worst.total}q)`
      };
    }

    // Fallback se ainda não houver histórico de acertos: menor % de trilhas concluídas
    const leiFallback = (state.leiSeca?.disciplines || [])
      .map(d => ({ ...d, ...getLeiProgressPct(d.id) }))
      .filter(d => d.total > 0 && d.pct < 100)
      .sort((a, b) => a.pct - b.pct);

    if (leiFallback.length) {
      const target = leiFallback[0];
      return {
        module: "lei-seca",
        disciplineId: target.id,
        label: target.name,
        reason: `Cascata Nível 3 • Menor avanço em trilhas (${target.pct}%)`
      };
    }

    return {
      module: "basicos",
      disciplineId: "portugues",
      label: "Língua Portuguesa",
      reason: "Cascata Nível 3 • Reforço estratégico (maior peso da prova)"
    };
  }

  function resolveBlock(block) {
    if (block.module !== "coringa") {
      return {
        ...block,
        isWildcard: false,
        resolvedModule: block.module,
        resolvedDisciplineId: block.disciplineId,
        resolvedLabel: block.label,
        cascadeReason: ""
      };
    }

    const cf = getLeiProgressPct("cf88");
    if (cf.total === 0 || cf.pct < 100) {
      return {
        ...block,
        isWildcard: true,
        resolvedModule: "lei-seca",
        resolvedDisciplineId: "cf88",
        resolvedLabel: "Constituição Federal (CF/88)",
        cascadeReason: cf.total
          ? `Cascata Nível 1 • CF/88 em andamento (${cf.done}/${cf.total} trilhas • ${cf.pct}%)`
          : "Cascata Nível 1 • Prioridade inicial: Direito Constitucional (CF/88)"
      };
    }

    const lbi = getLeiProgressPct("lbi");
    if (lbi.total === 0 || lbi.pct < 100) {
      return {
        ...block,
        isWildcard: true,
        resolvedModule: "lei-seca",
        resolvedDisciplineId: "lbi",
        resolvedLabel: "Estatuto da Pessoa com Deficiência (PcD)",
        cascadeReason: lbi.total
          ? `Cascata Nível 2 • CF/88 concluída → PcD (${lbi.done}/${lbi.total} trilhas • ${lbi.pct}%)`
          : "Cascata Nível 2 • CF/88 concluída → Avançando para PcD (Lei 13.146/15)"
      };
    }

    const worst = findLowestAccuracyDiscipline();
    return {
      ...block,
      isWildcard: true,
      resolvedModule: worst.module,
      resolvedDisciplineId: worst.disciplineId,
      resolvedLabel: worst.label,
      cascadeReason: worst.reason
    };
  }

  // ---------------------------------------------------------
  // 4. NAVEGAÇÃO INTEGRADA PARA A DISCIPLINA / ETAPA
  // ---------------------------------------------------------
  function navigateToTarget(resolved, stageKey = "teoria") {
    if (stageKey === "retencao") {
      const leiErrors = Object.keys(state.leiSeca?.progress?.errors || {}).length;
      const fcDue = window.FlashcardsModule?.getDueCount ? FlashcardsModule.getDueCount() : 0;
      if (fcDue > 0) {
        App.goTab("flashcards");
      } else if (leiErrors > 0 && resolved.resolvedModule === "lei-seca") {
        App.goTab("lei-seca");
        if (window.LeiSecaModule?.setSubTab) LeiSecaModule.setSubTab("erros");
      } else {
        App.goTab("flashcards");
      }
      return;
    }

    if (resolved.resolvedModule === "lei-seca") {
      App.goTab("lei-seca");
      if (window.LeiSecaModule?.setSubTab) LeiSecaModule.setSubTab("trilhas");
      if (window.LeiSecaModule?.selectDisc) LeiSecaModule.selectDisc(resolved.resolvedDisciplineId);
      return;
    }

    if (resolved.resolvedModule === "basicos") {
      App.goTab("basicos");
      if (window.BasicosModule?.selectDisc) BasicosModule.selectDisc(resolved.resolvedDisciplineId);
      return;
    }

    App.goTab("banco");
  }

  // ---------------------------------------------------------
  // 5. TIMER FLUTUANTE (45 / 30 / 15) + ALERTA SONORO (WEB AUDIO)
  // ---------------------------------------------------------
  function playAlertSound() {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      [0, 0.25, 0.5].forEach((offset, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(i === 2 ? 1046.5 : 880, ctx.currentTime + offset);
        gain.gain.setValueAtTime(0.001, ctx.currentTime + offset);
        gain.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + offset + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + offset + 0.2);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + offset);
        osc.stop(ctx.currentTime + offset + 0.22);
      });
    } catch {
      // Silencioso se o navegador bloquear áudio sem interação
    }
  }

  function fmtMMSS(sec) {
    const s = Math.max(0, Number(sec || 0));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
  }

  function stopTimerInterval() {
    if (timer.intervalId) {
      clearInterval(timer.intervalId);
      timer.intervalId = null;
    }
    timer.running = false;
  }

  function startTimerInterval() {
    if (timer.intervalId) clearInterval(timer.intervalId);
    timer.running = true;
    timer.intervalId = setInterval(() => {
      if (timer.secondsLeft > 0) {
        timer.secondsLeft--;
        const disp = document.getElementById("cicloFloatDisplay");
        if (disp) disp.textContent = fmtMMSS(timer.secondsLeft);
      } else {
        stopTimerInterval();
        playAlertSound();
        const finishedStage = STAGES[timer.stageIdx];
        if (timer.stageIdx < STAGES.length - 1) {
          timer.stageIdx++;
          timer.secondsLeft = STAGES[timer.stageIdx].mins * 60;
          UI.toast(`🔔 Fim dos ${finishedStage.badge}! Próxima etapa: ${STAGES[timer.stageIdx].badge} (${STAGES[timer.stageIdx].label}).`, "success");
        } else {
          UI.toast("🏁 Bloco de 1h30 finalizado! Clique em 'Concluir Bloco' para avançar o ciclo.", "success");
        }
        renderFloatingTimer();
      }
    }, 1000);
  }

  function ensureFloatingHost() {
    let host = document.getElementById("cicloFloatingTimerHost");
    if (!host) {
      host = document.createElement("div");
      host.id = "cicloFloatingTimerHost";
      document.body.appendChild(host);
    }
    return host;
  }

  function renderFloatingTimer() {
    const host = ensureFloatingHost();
    if (!timer.visible || !currentUser) {
      host.innerHTML = "";
      return;
    }

    const c = getCycleState();
    const resolved = resolveBlock(CYCLE_BLOCKS[c.pointer]);
    const st = STAGES[timer.stageIdx];

    if (timer.minimized) {
      host.innerHTML = `
        <div class="fixed bottom-20 sm:bottom-5 right-4 z-40 flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-slate-900 dark:bg-slate-800 text-white shadow-2xl border border-slate-700">
          <button onclick="CicloModule.toggleTimerRun()" class="text-xs font-black px-2 py-1 rounded-lg ${timer.running ? "bg-amber-500 text-slate-950" : "bg-emerald-600 text-white"}">${timer.running ? "⏸" : "▶"}</button>
          <div onclick="CicloModule.toggleTimerMinimize()" class="cursor-pointer">
            <div class="text-[10px] font-bold text-slate-300 leading-none">${st.badge} • ${UI.esc(resolved.resolvedLabel).slice(0, 18)}</div>
            <div id="cicloFloatDisplay" class="font-mono font-black text-sm leading-tight">${fmtMMSS(timer.secondsLeft)}</div>
          </div>
          <button onclick="CicloModule.toggleTimerMinimize()" title="Expandir" class="text-xs text-slate-300 hover:text-white pl-1">⤢</button>
        </div>
      `;
      return;
    }

    host.innerHTML = `
      <div class="fixed bottom-20 sm:bottom-5 right-4 z-40 w-72 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
        <div class="px-3.5 py-2.5 bg-slate-900 dark:bg-slate-950 text-white flex items-center justify-between gap-2">
          <div class="min-w-0">
            <div class="text-[10px] font-bold text-brand-300">⏱️ R${resolved.rodada} • Bloco ${c.pointer + 1}/18 (45/30/15)</div>
            <div class="text-xs font-extrabold truncate">${UI.esc(resolved.resolvedLabel)}</div>
          </div>
          <div class="flex items-center gap-1 shrink-0">
            <button onclick="CicloModule.toggleTimerMinimize()" title="Minimizar" class="w-6 h-6 rounded-lg hover:bg-slate-800 text-xs font-bold">—</button>
            <button onclick="CicloModule.closeFloatingTimer()" title="Fechar" class="w-6 h-6 rounded-lg hover:bg-rose-600 text-xs font-bold">✕</button>
          </div>
        </div>

        <div class="p-3.5 space-y-3">
          <div class="grid grid-cols-3 gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-[11px] font-extrabold">
            ${STAGES.map((s, idx) => `
              <button onclick="CicloModule.selectTimerStage(${idx})" class="py-1 rounded-lg transition ${timer.stageIdx === idx ? "bg-brand-600 text-white shadow-sm" : "text-slate-600 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-slate-700"}">${s.badge}</button>
            `).join("")}
          </div>

          <div class="text-center">
            <div id="cicloFloatDisplay" class="font-mono text-3xl font-black tracking-tight text-slate-900 dark:text-white">${fmtMMSS(timer.secondsLeft)}</div>
            <div class="text-[11px] font-bold text-brand-600 dark:text-brand-400">${st.label}</div>
          </div>

          <div class="grid grid-cols-2 gap-1.5">
            <button onclick="CicloModule.toggleTimerRun()" class="py-2 rounded-xl text-xs font-extrabold text-white transition ${timer.running ? "bg-amber-500 hover:bg-amber-600 text-slate-950" : "bg-brand-600 hover:bg-brand-700"}">
              ${timer.running ? "⏸ Pausar" : "▶ Iniciar"}
            </button>
            <button onclick="CicloModule.resetTimerStage()" class="py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800">↺ Resetar</button>
          </div>

          <div class="flex gap-1.5 pt-1 border-t border-slate-100 dark:border-slate-800">
            <button onclick="CicloModule.openCurrentStageShortcut()" class="flex-1 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-[11px] font-bold hover:bg-slate-200 dark:hover:bg-slate-700">📂 Ir p/ Etapa</button>
            <button onclick="CicloModule.completeCurrentBlock()" class="flex-1 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-extrabold">✅ Concluir Bloco</button>
          </div>
        </div>
      </div>
    `;
  }

  // ---------------------------------------------------------
  // 6. WIDGET DO DASHBOARD ("PRÓXIMO DA FILA" + 6 RODADAS)
  // ---------------------------------------------------------
  function renderDashboardWidget() {
    const c = getCycleState();
    const currentRaw = CYCLE_BLOCKS[c.pointer];
    const resolved = resolveBlock(currentRaw);
    const doneCount = Object.keys(c.completedInCycle || {}).length;
    const cyclePct = Math.round((doneCount / CYCLE_BLOCKS.length) * 100);

    // Mantém o timer flutuante sincronizado caso já esteja aberto
    if (timer.visible) setTimeout(renderFloatingTimer, 0);

    const roundsHtml = showAllRounds ? `
      <div class="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="text-xs font-extrabold text-slate-700 dark:text-slate-200">🗺️ Fila Contínua — 6 Rodadas × 3 Blocos (1h30 cada)</div>
          <button onclick="CicloModule.resetCyclePointer()" class="text-[11px] font-bold text-slate-400 hover:text-rose-600">↺ Reiniciar Ciclo Atual</button>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
          ${[1, 2, 3, 4, 5, 6].map(rNum => {
            const blocks = CYCLE_BLOCKS.map((b, idx) => ({ ...resolveBlock(b), idx })).filter(b => b.rodada === rNum);
            return `
              <div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1.5">
                <div class="text-[11px] font-black uppercase text-slate-500">Rodada ${rNum}</div>
                ${blocks.map(b => {
                  const isCurr = b.idx === c.pointer;
                  const isDone = !!c.completedInCycle[b.idx];
                  return `
                    <button onclick="CicloModule.jumpToBlock(${b.idx})" class="w-full text-left px-2.5 py-2 rounded-lg border text-xs transition flex items-center justify-between gap-2 ${
                      isCurr
                        ? "bg-brand-600 text-white border-brand-600 shadow-sm font-extrabold"
                        : isDone
                          ? "bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-300 font-semibold"
                          : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-brand-400 font-semibold"
                    }">
                      <span class="truncate">${isDone ? "✅" : isCurr ? "▶" : "○"} B${b.idx + 1}: ${UI.esc(b.resolvedLabel)}</span>
                      ${b.isWildcard ? `<span class="shrink-0 text-[10px] px-1.5 py-0.5 rounded ${isCurr ? "bg-white/20" : "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"}">🃏</span>` : ""}
                    </button>
                  `;
                }).join("")}
              </div>
            `;
          }).join("")}
        </div>
      </div>
    ` : "";

    return `
      <section class="bg-white dark:bg-slate-900 rounded-2xl border-2 border-brand-200 dark:border-brand-900/70 p-4 sm:p-5 shadow-sm space-y-4">
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div class="space-y-1">
            <div class="flex flex-wrap items-center gap-1.5 text-[11px] font-extrabold">
              <span class="px-2.5 py-0.5 rounded-full bg-brand-600 text-white">🎯 PRÓXIMO DA FILA</span>
              <span class="px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">Ciclo #${c.cycleNumber} • Rodada ${resolved.rodada}/6 • Bloco ${c.pointer + 1}/18</span>
              ${resolved.isWildcard ? `<span class="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200">🃏 Bloco Coringa</span>` : ""}
            </div>
            <h3 class="font-black text-lg sm:text-xl text-slate-900 dark:text-white">${UI.esc(resolved.resolvedLabel)}</h3>
            <p class="text-xs text-slate-500 dark:text-slate-400">
              ${resolved.isWildcard ? `<b class="text-amber-700 dark:text-amber-300">${UI.esc(resolved.cascadeReason)}</b>` : UI.esc(resolved.foco)}
            </p>
          </div>

          <div class="flex flex-wrap gap-2">
            <button onclick="CicloModule.startCurrentBlock()" class="px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-extrabold shadow">
              ▶ Iniciar Bloco (1h30)
            </button>
            <button onclick="CicloModule.completeCurrentBlock()" class="px-3.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold">
              ✅ Concluir & Avançar
            </button>
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
          ${STAGES.map((st, idx) => `
            <button onclick="CicloModule.startStage(${idx})" class="text-left p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 hover:border-brand-500 transition group">
              <div class="flex items-center justify-between">
                <span class="text-xs font-black text-brand-700 dark:text-brand-400">${st.badge} • ${st.label}</span>
                <span class="text-[10px] font-bold text-slate-400 group-hover:text-brand-600">Abrir →</span>
              </div>
              <div class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">${st.desc}</div>
            </button>
          `).join("")}
        </div>

        <div class="space-y-1.5">
          <div class="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold text-slate-500">
            <span>Progresso do Ciclo #${c.cycleNumber}: <b>${doneCount}/18 blocos</b> (${cyclePct}%) • Total acumulado: <b>${c.totalBlocksDone || 0}</b></span>
            <div class="flex items-center gap-3">
              <button onclick="CicloModule.openFloatingTimer()" class="text-brand-600 dark:text-brand-400 hover:underline">⏱️ Timer 45/30/15</button>
              <button onclick="CicloModule.toggleAllRounds()" class="text-indigo-600 dark:text-indigo-400 hover:underline">${showAllRounds ? "▲ Ocultar 6 Rodadas" : "▼ Ver 6 Rodadas (18 Blocos)"}</button>
            </div>
          </div>
          <div class="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div class="h-full bg-brand-600 transition-all duration-300" style="width:${cyclePct}%"></div>
          </div>
        </div>

        ${roundsHtml}
      </section>
    `;
  }

  // ---------------------------------------------------------
  // 7. API PÚBLICA DO MÓDULO
  // ---------------------------------------------------------
  return {
    renderDashboardWidget,
    renderFloatingTimer,

    toggleAllRounds() {
      showAllRounds = !showAllRounds;
      App.render();
    },

    startCurrentBlock() {
      const c = getCycleState();
      const resolved = resolveBlock(CYCLE_BLOCKS[c.pointer]);
      timer.visible = true;
      timer.minimized = false;
      timer.stageIdx = 0;
      timer.secondsLeft = STAGES[0].mins * 60;
      startTimerInterval();
      renderFloatingTimer();
      navigateToTarget(resolved, "teoria");
      UI.toast(`Bloco iniciado: ${resolved.resolvedLabel} (45m Teoria/Lei Seca)`, "info");
    },

    startStage(stageIdx) {
      const c = getCycleState();
      const resolved = resolveBlock(CYCLE_BLOCKS[c.pointer]);
      const st = STAGES[stageIdx] || STAGES[0];
      timer.visible = true;
      timer.minimized = false;
      timer.stageIdx = stageIdx;
      timer.secondsLeft = st.mins * 60;
      startTimerInterval();
      renderFloatingTimer();
      navigateToTarget(resolved, st.key);
    },

    completeCurrentBlock() {
      const c = getCycleState();
      const idx = c.pointer;
      const doneBlock = resolveBlock(CYCLE_BLOCKS[idx]);
      c.completedInCycle[idx] = Date.now();
      c.totalBlocksDone = (c.totalBlocksDone || 0) + 1;
      c.lastCompletedAt = Date.now();

      if (c.pointer + 1 >= CYCLE_BLOCKS.length) {
        c.cycleNumber = (c.cycleNumber || 1) + 1;
        c.pointer = 0;
        c.completedInCycle = {};
        UI.toast(`🏆 Ciclo concluído! Iniciando Ciclo #${c.cycleNumber}.`, "success");
      } else {
        c.pointer++;
        const nextBlock = resolveBlock(CYCLE_BLOCKS[c.pointer]);
        UI.toast(`✅ ${doneBlock.resolvedLabel} concluído! Próximo: ${nextBlock.resolvedLabel}.`, "success");
      }

      stopTimerInterval();
      timer.stageIdx = 0;
      timer.secondsLeft = STAGES[0].mins * 60;
      UI.touchStreak(20);
      persistState(true, true);
      renderFloatingTimer();
      App.render();
    },

    jumpToBlock(idx) {
      const c = getCycleState();
      if (idx < 0 || idx >= CYCLE_BLOCKS.length) return;
      c.pointer = idx;
      persistState(true, false);
      renderFloatingTimer();
      App.render();
    },

    resetCyclePointer() {
      if (!confirm("Reiniciar a marcação do ciclo atual para o Bloco 1?")) return;
      const c = getCycleState();
      c.pointer = 0;
      c.completedInCycle = {};
      persistState(true, true);
      App.render();
    },

    openFloatingTimer() {
      timer.visible = true;
      timer.minimized = false;
      renderFloatingTimer();
    },

    closeFloatingTimer() {
      stopTimerInterval();
      timer.visible = false;
      renderFloatingTimer();
    },

    toggleTimerMinimize() {
      timer.minimized = !timer.minimized;
      renderFloatingTimer();
    },

    toggleTimerRun() {
      if (timer.running) stopTimerInterval();
      else startTimerInterval();
      renderFloatingTimer();
    },

    selectTimerStage(idx) {
      if (!STAGES[idx]) return;
      stopTimerInterval();
      timer.stageIdx = idx;
      timer.secondsLeft = STAGES[idx].mins * 60;
      renderFloatingTimer();
    },

    resetTimerStage() {
      stopTimerInterval();
      timer.secondsLeft = STAGES[timer.stageIdx].mins * 60;
      renderFloatingTimer();
    },

    openCurrentStageShortcut() {
      const c = getCycleState();
      const resolved = resolveBlock(CYCLE_BLOCKS[c.pointer]);
      navigateToTarget(resolved, STAGES[timer.stageIdx].key);
    }
  };
})();
