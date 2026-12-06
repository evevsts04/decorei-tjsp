// =========================================================
// js/dashboard.js — Painel de Desempenho e Evolução (TJSP)
// Inclui Contador Regressivo até a Data da Prova (editável)
// =========================================================

window.DashboardModule = (() => {
  function getCountdownInfo() {
    const rawDate = state.settings?.examDate || "";
    const examName = state.settings?.examName || "Prova Escrevente TJ-SP";
    if (!rawDate) return { configured: false, examName, rawDate: "" };

    const [y, m, d] = rawDate.split("-").map(Number);
    const target = new Date(y, (m || 1) - 1, d || 1, 0, 0, 0, 0);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const diffDays = Math.ceil((target.getTime() - today.getTime()) / 86400000);
    const formatted = target.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" });

    return { configured: true, examName, rawDate, formatted, diffDays };
  }

  function renderCountdownCard() {
    const cd = getCountdownInfo();

    if (!cd.configured) {
      return `
        <div class="bg-gradient-to-r from-brand-600 to-indigo-600 text-white rounded-2xl p-4 sm:p-5 shadow-sm flex flex-wrap items-center justify-between gap-3">
          <div>
            <div class="text-[11px] font-bold uppercase tracking-wider opacity-90">⏳ Contagem Regressiva</div>
            <div class="font-extrabold text-base sm:text-lg mt-0.5">Defina a data da sua prova do TJ-SP</div>
            <div class="text-xs opacity-90">Acompanhe quantos dias faltam direto no topo do painel.</div>
          </div>
          <button onclick="DashboardModule.openExamDateModal()" class="px-4 py-2 rounded-xl bg-white text-brand-700 font-extrabold text-xs shadow hover:bg-slate-100 transition">
            📅 Definir Data da Prova
          </button>
        </div>
      `;
    }

    let badgeText = "";
    let gradClass = "from-brand-600 to-indigo-600";
    if (cd.diffDays > 30) {
      badgeText = `${cd.diffDays} dias restantes`;
    } else if (cd.diffDays > 0) {
      badgeText = `Reta Final • ${cd.diffDays} dia${cd.diffDays > 1 ? "s" : ""}`;
      gradClass = "from-amber-500 to-rose-600";
    } else if (cd.diffDays === 0) {
      badgeText = "É HOJE! Boa prova! 🎯";
      gradClass = "from-emerald-600 to-teal-600";
    } else {
      badgeText = `Prova realizada há ${Math.abs(cd.diffDays)} dia(s)`;
      gradClass = "from-slate-700 to-slate-900";
    }

    return `
      <div class="bg-gradient-to-r ${gradClass} text-white rounded-2xl p-4 sm:p-5 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-4">
          <div class="w-16 h-16 rounded-2xl bg-white/15 backdrop-blur flex flex-col items-center justify-center shrink-0">
            <span class="text-2xl font-black leading-none">${cd.diffDays >= 0 ? cd.diffDays : "✓"}</span>
            <span class="text-[10px] font-bold uppercase mt-0.5">${cd.diffDays === 1 ? "dia" : cd.diffDays >= 0 ? "dias" : "fim"}</span>
          </div>
          <div>
            <div class="text-[11px] font-bold uppercase tracking-wider opacity-90">⏳ ${UI.esc(badgeText)}</div>
            <div class="font-black text-base sm:text-lg leading-tight mt-0.5">${UI.esc(cd.examName)}</div>
            <div class="text-xs opacity-90 mt-0.5">Data prevista: <b>${cd.formatted}</b></div>
          </div>
        </div>
        <button onclick="DashboardModule.openExamDateModal()" class="px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold text-xs backdrop-blur transition">
          ✏️ Alterar Data
        </button>
      </div>
    `;
  }

  function render(container) {
    // 1. Lei Seca
    const leiTrails = state.leiSeca?.trails || [];
    const leiDone = leiTrails.filter(t => !!state.leiSeca?.progress?.completedTrails?.[t.id]).length;
    const leiPct = leiTrails.length ? Math.round((leiDone / leiTrails.length) * 100) : 0;
    const leiDue = window.LeiSecaModule?.getDueCount ? LeiSecaModule.getDueCount() : 0;

    // 2. Conhecimentos Básicos
    const basTrails = state.basicos?.trails || [];
    const basDone = basTrails.filter(t => !!state.basicos?.progress?.completedTrails?.[t.id]).length;
    const basPct = basTrails.length ? Math.round((basDone / basTrails.length) * 100) : 0;

    // 3. Flashcards
    const fcTotal = (state.flashcards?.cards || []).length;
    const fcDue = window.FlashcardsModule?.getDueCount ? FlashcardsModule.getDueCount() : 0;

    // 4. Banco de Questões
    const bqHist = Object.values(state.banco?.history || {});
    const bqSolved = bqHist.length;
    const bqCorrect = bqHist.filter(h => h.correct).length;
    const bqAcc = bqSolved ? Math.round((bqCorrect / bqSolved) * 100) : 0;

    // 5. Simulados (Critério TJSP 0–10)
    const simHist = state.simulados?.history || [];
    const lastSim = simHist[0] || null;
    const avgSimNota = simHist.length
      ? (simHist.reduce((s, h) => s + Number(h.nota10 ?? (h.pct / 10)), 0) / simHist.length).toFixed(2)
      : "—";

    // 6. Redação VUNESP (0–40)
    const essays = state.redacao?.essays || [];
    const avgEssay = essays.length
      ? (essays.reduce((s, e) => s + Number(e.total || 0), 0) / essays.length).toFixed(1)
      : "—";

    const recentSims = [...simHist].slice(0, 6).reverse();
    const simChartHtml = recentSims.length ? recentSims.map(h => {
      const nota = Number(h.nota10 ?? (h.pct / 10));
      const heightPct = Math.max(8, Math.min(100, Math.round(nota * 10)));
      const ok = h.habilitado !== undefined ? h.habilitado : nota >= 5;
      return `
        <div class="flex-1 flex flex-col items-center justify-end gap-1 h-32">
          <span class="text-[10px] font-black ${ok ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}">${nota.toFixed(1)}</span>
          <div class="w-full max-w-[36px] rounded-t-lg ${ok ? "bg-emerald-500" : "bg-rose-500"} transition-all" style="height:${heightPct}%"></div>
          <span class="text-[10px] text-slate-500 truncate max-w-[54px]">${UI.formatDateShort(h.date)}</span>
        </div>
      `;
    }).join("") : `<div class="text-xs text-slate-500 text-center py-8 w-full">Finalize simulados para acompanhar sua curva de notas (0 a 10).</div>`;

    const recentEssaysHtml = essays.slice(0, 4).map(e => `
      <div class="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs">
        <div class="min-w-0 pr-2">
          <div class="font-bold truncate">${UI.esc(e.theme || "Sem tema")}</div>
          <div class="text-[11px] text-slate-500">${UI.formatDateShort(e.date)} • ${e.lines} linhas</div>
        </div>
        <span class="shrink-0 px-2 py-0.5 rounded-lg font-black ${e.approved ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300" : "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300"}">
          ${Number(e.total).toFixed(1)}/40
        </span>
      </div>
    `).join("") || `<div class="text-xs text-slate-500 text-center py-6">Nenhuma redação corrigida ainda.</div>`;

    container.innerHTML = `
      <div class="space-y-5">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="font-black text-xl sm:text-2xl">📊 Dashboard — Evolução TJ-SP</h2>
            <p class="text-xs text-slate-500 dark:text-slate-400">Acompanhamento unificado: Lei Seca, Conhecimentos Básicos, Banco, Simulados (70q) e Redação (40 pts).</p>
          </div>
          <div class="flex flex-wrap gap-2">
            <button onclick="App.goTab('simulados')" class="px-3.5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-extrabold shadow">📝 Novo Simulado</button>
            <button onclick="App.goTab('redacao')" class="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold shadow">✍️ Nova Redação</button>
          </div>
        </div>

        <!-- CONTADOR REGRESSIVO ATÉ A PROVA -->
        ${renderCountdownCard()}

        <!-- CARDS DE RESUMO -->
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div onclick="App.goTab('lei-seca')" class="cursor-pointer bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 hover:border-brand-500 transition">
            <div class="text-[11px] font-bold text-slate-500">⚖️ Lei Seca</div>
            <div class="text-2xl font-black mt-1">${leiPct}%</div>
            <div class="text-[11px] text-slate-500 mt-0.5">${leiDone}/${leiTrails.length} trilhas • <b class="text-rose-600">${leiDue} SRS</b></div>
          </div>

          <div onclick="App.goTab('basicos')" class="cursor-pointer bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 hover:border-brand-500 transition">
            <div class="text-[11px] font-bold text-slate-500">📘 Conhec. Básicos</div>
            <div class="text-2xl font-black mt-1">${basPct}%</div>
            <div class="text-[11px] text-slate-500 mt-0.5">${basDone}/${basTrails.length} trilhas • <b>${fcDue}/${fcTotal} cards</b></div>
          </div>

          <div onclick="App.goTab('simulados')" class="cursor-pointer bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 hover:border-brand-500 transition">
            <div class="text-[11px] font-bold text-slate-500">📝 Média Simulados</div>
            <div class="text-2xl font-black mt-1 text-brand-600 dark:text-brand-400">${avgSimNota}<span class="text-xs font-bold text-slate-400">/10</span></div>
            <div class="text-[11px] text-slate-500 mt-0.5">${simHist.length} prova(s) • Mín. 5,0</div>
          </div>

          <div onclick="App.goTab('redacao')" class="cursor-pointer bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 hover:border-brand-500 transition">
            <div class="text-[11px] font-bold text-slate-500">✍️ Média Redação</div>
            <div class="text-2xl font-black mt-1 text-indigo-600 dark:text-indigo-400">${avgEssay}<span class="text-xs font-bold text-slate-400">/40</span></div>
            <div class="text-[11px] text-slate-500 mt-0.5">${essays.length} texto(s) • Mín. 24,0</div>
          </div>
        </div>

        <!-- EVOLUÇÃO SIMULADOS + REDAÇÃO -->
        <div class="resp-grid-2 grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-3">
            <div class="flex items-center justify-between">
              <h3 class="font-extrabold text-sm">📈 Evolução nos Simulados (Nota 0–10)</h3>
              ${lastSim ? `<span class="text-[11px] font-extrabold px-2 py-0.5 rounded-full ${lastSim.habilitado ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300" : "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300"}">${lastSim.habilitado ? "Último: HABILITADO" : "Último: INABILITADO"}</span>` : ""}
            </div>
            <div class="flex items-end gap-2 pt-2 border-b border-slate-100 dark:border-slate-800 pb-2">
              ${simChartHtml}
            </div>
            ${lastSim?.blocks ? `
              <div class="grid grid-cols-3 gap-2 text-center text-[11px]">
                <div class="p-2 rounded-xl bg-slate-50 dark:bg-slate-950">
                  <div class="text-slate-500">Bloco I (Port.)</div>
                  <div class="font-black ${lastSim.blocks.b1.ok ? "text-emerald-600" : "text-rose-600"}">${lastSim.blocks.b1.correct}/${lastSim.blocks.b1.total}</div>
                </div>
                <div class="p-2 rounded-xl bg-slate-50 dark:bg-slate-950">
                  <div class="text-slate-500">Bloco II (Dir.)</div>
                  <div class="font-black ${lastSim.blocks.b2.ok ? "text-emerald-600" : "text-rose-600"}">${lastSim.blocks.b2.correct}/${lastSim.blocks.b2.total}</div>
                </div>
                <div class="p-2 rounded-xl bg-slate-50 dark:bg-slate-950">
                  <div class="text-slate-500">Bloco III (Ger.)</div>
                  <div class="font-black text-brand-600">${lastSim.blocks.b3.correct}/${lastSim.blocks.b3.total}</div>
                </div>
              </div>
            ` : ""}
          </div>

          <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-3">
            <div class="flex items-center justify-between">
              <h3 class="font-extrabold text-sm">✍️ Últimas Redações VUNESP</h3>
              <span class="text-[11px] font-bold text-slate-500">Eliminatória (não soma na nota)</span>
            </div>
            <div class="space-y-2">${recentEssaysHtml}</div>
          </div>
        </div>

        <!-- RESUMO BANCO DE QUESTÕES -->
        <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div class="font-extrabold text-sm">📚 Banco de Questões Independente</div>
            <div class="text-xs text-slate-500">Resolvidas: <b>${bqSolved}</b> • Aproveitamento geral: <b class="text-emerald-600">${bqAcc}%</b></div>
          </div>
          <div class="flex flex-wrap gap-2">
            <button onclick="App.goTab('lei-seca')" class="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold">⚖️ Revisar Lei Seca (${leiDue})</button>
            <button onclick="App.goTab('flashcards')" class="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold">🗂️ Flashcards (${fcDue})</button>
            <button onclick="App.goTab('banco')" class="px-3 py-2 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-extrabold">📚 Ir ao Banco</button>
          </div>
        </div>
      </div>
    `;
  }

  return {
    render,

    openExamDateModal() {
      const name = state.settings?.examName || "Prova Escrevente TJ-SP";
      const date = state.settings?.examDate || "";
      UI.openModal("📅 Configurar Data da Prova", `
        <div class="space-y-3">
          <div>
            <label class="block text-xs font-bold mb-1">Nome do Concurso / Prova</label>
            <input id="dashExamName" value="${UI.esc(name)}" placeholder="Ex: Prova Escrevente TJ-SP" class="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-bold" />
          </div>
          <div>
            <label class="block text-xs font-bold mb-1">Data da Prova</label>
            <input id="dashExamDate" type="date" value="${UI.esc(date)}" class="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-bold" />
          </div>
          <div class="flex gap-2 pt-1">
            ${date ? `<button onclick="DashboardModule.clearExamDate()" class="px-3 py-2.5 rounded-xl border border-rose-300 dark:border-rose-800 text-rose-600 text-xs font-bold">Remover</button>` : ""}
            <button onclick="DashboardModule.saveExamDate()" class="flex-1 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-extrabold">✅ Salvar Data</button>
          </div>
        </div>
      `);
    },

    saveExamDate() {
      const name = document.getElementById("dashExamName")?.value.trim() || "Prova Escrevente TJ-SP";
      const date = document.getElementById("dashExamDate")?.value || "";
      if (!date) return UI.toast("Selecione uma data válida.", "warn");
      state.settings.examName = name;
      state.settings.examDate = date;
      persistState(true);
      UI.closeModal();
      UI.toast("Data da prova salva no Dashboard!", "success");
      App.render();
    },

    clearExamDate() {
      state.settings.examDate = "";
      persistState(true);
      UI.closeModal();
      UI.toast("Contador removido.", "info");
      App.render();
    }
  };
})();