// =========================================================
// js/dashboard.js — Painel Principal (Decorei TJSP)
// Integrado ao CicloModule (Ciclo de Estudos 6×3 + 45/30/15 + Coringa)
// + Contagem Regressiva + Resumo dos 6 Módulos Independentes
// =========================================================

window.DashboardModule = (() => {
  function getCountdownInfo() {
    const rawDate = state.settings?.examDate;
    const examName = state.settings?.examName || "Prova Escrevente TJ-SP";
    if (!rawDate) {
      return { examName, hasDate: false, daysLeft: null, label: "Defina a data da prova" };
    }
    const target = new Date(`${rawDate}T00:00:00`);
    const now = new Date(UI.nowMs());
    now.setHours(0, 0, 0, 0);
    const diffDays = Math.ceil((target.getTime() - now.getTime()) / 86400000);
    if (diffDays > 0) return { examName, hasDate: true, daysLeft: diffDays, label: `Faltam ${diffDays} dia(s)` };
    if (diffDays === 0) return { examName, hasDate: true, daysLeft: 0, label: "É HOJE! Boa prova!" };
    return { examName, hasDate: true, daysLeft: diffDays, label: `Realizada há ${Math.abs(diffDays)} dia(s)` };
  }

  function render(container) {
    const cd = getCountdownInfo();

    // Métricas dos 6 módulos
    const leiTrails = state.leiSeca?.trails || [];
    const leiDone = leiTrails.filter(t => !!state.leiSeca?.progress?.completedTrails?.[t.id]).length;
    const leiPct = leiTrails.length ? Math.round((leiDone / leiTrails.length) * 100) : 0;
    const leiDue = window.LeiSecaModule?.getDueCount ? LeiSecaModule.getDueCount() : 0;
    const leiErrs = Object.keys(state.leiSeca?.progress?.errors || {}).length;

    const basTrails = state.basicos?.trails || [];
    const basDone = basTrails.filter(t => !!state.basicos?.progress?.completedTrails?.[t.id]).length;
    const basPct = basTrails.length ? Math.round((basDone / basTrails.length) * 100) : 0;

    const fcCards = state.flashcards?.cards || [];
    const fcDue = window.FlashcardsModule?.getDueCount ? FlashcardsModule.getDueCount() : 0;

    const bqTotal = (state.banco?.questions || []).length;
    const bqHistory = Object.values(state.banco?.history || {});
    const bqAnswered = bqHistory.length;
    const bqCorrect = bqHistory.filter(h => !!h.correct).length;
    const bqAcc = bqAnswered ? Math.round((bqCorrect / bqAnswered) * 100) : 0;

    const simHistory = state.simulados?.history || [];
    const lastSim = simHistory[0] || null;
    const lastSimNota = lastSim ? Number(lastSim.nota10 ?? (lastSim.pct / 10)).toFixed(2) : null;

    const redEssays = state.redacao?.essays || [];

    container.innerHTML = `
      <div class="space-y-5">
        <!-- Cabeçalho + Contagem Regressiva -->
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="font-black text-xl sm:text-2xl">📊 Painel de Controle — TJ-SP</h2>
            <p class="text-xs text-slate-500 dark:text-slate-400">Acompanhe seu ciclo flexível, revisões vencidas e evolução nos 6 módulos.</p>
          </div>
          <button onclick="DashboardModule.openExamDateModal()" class="px-3.5 py-2 rounded-2xl bg-slate-900 dark:bg-slate-800 text-white text-xs font-extrabold flex items-center gap-2 shadow-sm hover:opacity-95 transition">
            <span>📅</span>
            <div class="text-left leading-tight">
              <div class="text-[10px] text-slate-300 font-bold">${UI.esc(cd.examName)}</div>
              <div class="text-xs font-black ${cd.daysLeft !== null && cd.daysLeft <= 30 ? "text-amber-300" : "text-emerald-300"}">${UI.esc(cd.label)}</div>
            </div>
          </button>
        </div>

        <!-- WIDGET DO CICLO DE ESTUDOS (6×3 + 45/30/15 + CORINGA) -->
        ${window.CicloModule ? CicloModule.renderDashboardWidget() : ""}

        <!-- Alertas Rápidos de Retenção (SRS / Erros) -->
        ${(leiDue > 0 || fcDue > 0 || leiErrs > 0) ? `
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            ${leiDue > 0 ? `
              <button onclick="App.goTab('lei-seca'); if(window.LeiSecaModule) LeiSecaModule.setSubTab('revisoes');" class="text-left p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 hover:shadow transition">
                <div class="text-[11px] font-extrabold text-rose-700 dark:text-rose-300">🧠 Revisões Lei Seca (SRS)</div>
                <div class="text-lg font-black text-rose-800 dark:text-rose-200 mt-0.5">${leiDue} pendente(s)</div>
              </button>
            ` : ""}
            ${fcDue > 0 ? `
              <button onclick="App.goTab('flashcards')" class="text-left p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 hover:shadow transition">
                <div class="text-[11px] font-extrabold text-amber-800 dark:text-amber-300">🗂️ Flashcards Vencidos</div>
                <div class="text-lg font-black text-amber-900 dark:text-amber-200 mt-0.5">${fcDue} para revisar</div>
              </button>
            ` : ""}
            ${leiErrs > 0 ? `
              <button onclick="App.goTab('lei-seca'); if(window.LeiSecaModule) LeiSecaModule.setSubTab('erros');" class="text-left p-3.5 rounded-2xl bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-900 hover:shadow transition">
                <div class="text-[11px] font-extrabold text-indigo-800 dark:text-indigo-300">📕 Caderno de Erros</div>
                <div class="text-lg font-black text-indigo-900 dark:text-indigo-200 mt-0.5">${leiErrs} questão(ões)</div>
              </button>
            ` : ""}
          </div>
        ` : ""}

        <!-- Resumo dos 6 Módulos -->
        <div class="resp-grid-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <div onclick="App.goTab('lei-seca')" class="cursor-pointer bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 hover:shadow-md transition space-y-2.5">
            <div class="flex items-center justify-between">
              <span class="text-xs font-extrabold text-brand-600 dark:text-brand-400">⚖️ Lei Seca</span>
              <span class="text-xs font-black">${leiPct}%</span>
            </div>
            <div class="text-xl font-black">${leiDone}/${leiTrails.length} <span class="text-xs font-semibold text-slate-500">trilhas</span></div>
            <div class="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div class="h-full bg-brand-600" style="width:${leiPct}%"></div>
            </div>
          </div>

          <div onclick="App.goTab('basicos')" class="cursor-pointer bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 hover:shadow-md transition space-y-2.5">
            <div class="flex items-center justify-between">
              <span class="text-xs font-extrabold text-emerald-600 dark:text-emerald-400">📘 Básicos</span>
              <span class="text-xs font-black">${basPct}%</span>
            </div>
            <div class="text-xl font-black">${basDone}/${basTrails.length} <span class="text-xs font-semibold text-slate-500">trilhas</span></div>
            <div class="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div class="h-full bg-emerald-600" style="width:${basPct}%"></div>
            </div>
          </div>

          <div onclick="App.goTab('flashcards')" class="cursor-pointer bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 hover:shadow-md transition space-y-1.5">
            <div class="flex items-center justify-between">
              <span class="text-xs font-extrabold text-amber-600 dark:text-amber-400">🗂️ Flashcards</span>
              <span class="text-[11px] font-bold text-slate-500">${fcDue} hoje</span>
            </div>
            <div class="text-xl font-black">${fcCards.length} <span class="text-xs font-semibold text-slate-500">cartões</span></div>
            <div class="text-[11px] text-slate-500">Revisão espaçada ativa</div>
          </div>

          <div onclick="App.goTab('banco')" class="cursor-pointer bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 hover:shadow-md transition space-y-1.5">
            <div class="flex items-center justify-between">
              <span class="text-xs font-extrabold text-indigo-600 dark:text-indigo-400">🎯 Banco de Questões</span>
              <span class="text-xs font-black ${bqAcc >= 75 ? "text-emerald-600" : "text-indigo-600"}">${bqAcc}%</span>
            </div>
            <div class="text-xl font-black">${bqAnswered}/${bqTotal} <span class="text-xs font-semibold text-slate-500">resolvidas</span></div>
            <div class="text-[11px] text-slate-500">Aproveitamento geral</div>
          </div>

          <div onclick="App.goTab('simulados')" class="cursor-pointer bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 hover:shadow-md transition space-y-1.5">
            <div class="flex items-center justify-between">
              <span class="text-xs font-extrabold text-purple-600 dark:text-purple-400">📝 Simulados</span>
              <span class="text-[11px] font-bold text-slate-500">${simHistory.length} feito(s)</span>
            </div>
            <div class="text-xl font-black">${lastSimNota ? `${lastSimNota}/10` : "—"}</div>
            <div class="text-[11px] text-slate-500">${lastSim ? (lastSim.habilitado ? "✅ Último: Habilitado" : "⚠️ Último: Inabilitado") : "Nenhum simulado finalizado"}</div>
          </div>

          <div onclick="App.goTab('redacao')" class="cursor-pointer bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 hover:shadow-md transition space-y-1.5">
            <div class="flex items-center justify-between">
              <span class="text-xs font-extrabold text-rose-600 dark:text-rose-400">✍️ Redação</span>
              <span class="text-[11px] font-bold text-slate-500">0–40 pts</span>
            </div>
            <div class="text-xl font-black">${redEssays.length} <span class="text-xs font-semibold text-slate-500">texto(s)</span></div>
            <div class="text-[11px] text-slate-500">Corte TJ-SP: 24,0 pts</div>
          </div>
        </div>
      </div>
    `;
  }

  function openExamDateModal() {
    UI.openModal("📅 Configurar Contagem Regressiva", `
      <div class="space-y-3">
        <div>
          <label class="block text-xs font-bold mb-1">Nome da Prova</label>
          <input id="dashExamName" value="${UI.esc(state.settings?.examName || "Prova Escrevente TJ-SP")}" class="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-bold" />
        </div>
        <div>
          <label class="block text-xs font-bold mb-1">Data Prevista</label>
          <input id="dashExamDate" type="date" value="${UI.esc(state.settings?.examDate || "")}" class="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-bold" />
        </div>
        <button onclick="DashboardModule.saveExamDate()" class="w-full py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-extrabold">✅ Salvar e Sincronizar</button>
      </div>
    `);
  }

  function saveExamDate() {
    state.settings.examName = document.getElementById("dashExamName")?.value.trim() || "Prova Escrevente TJ-SP";
    state.settings.examDate = document.getElementById("dashExamDate")?.value || "";
    persistState(true, true);
    UI.closeModal();
    UI.toast("Data da prova atualizada!", "success");
    App.render();
  }

  return {
    render,
    openExamDateModal,
    saveExamDate
  };
})();
