// =========================================================
// js/redacao.js — Módulo 6: Correção de Redação (VUNESP TJSP)
// 4 Critérios (até 40 pts) • Mín. 24,0 (Ampla) / 19,2 (Reservada)
// Regras: <= 7 linhas = Zero | <= 20 linhas = Trava em Língua e Coesão
// =========================================================

window.RedacaoModule = (() => {
  const rd = () => state.redacao;

  function calcEffectiveLines(text, manualLines) {
    if (manualLines && manualLines > 0) return manualLines;
    const raw = String(text || "").trim();
    if (!raw) return 0;
    // Estimativa padrão de folha definitiva (~70 caracteres por linha)
    return raw.split(/\r?\n/).reduce((sum, p) => {
      const len = p.trim().length;
      return sum + (len ? Math.max(1, Math.ceil(len / 70)) : 0);
    }, 0);
  }

  function evaluateScores({ lines, lista, c1, c2, c3, c4 }) {
    const minScore = lista === "reservada" ? 19.2 : 24.0;

    // Regra 1: 7 linhas ou menos = Nota ZERO
    if (lines <= 7) {
      return {
        c1: 0, c2: 0, c3: 0, c4: 0,
        total: 0,
        minScore,
        approved: false,
        penaltyNote: "⛔ Penalidade VUNESP: Texto com 7 linhas ou menos recebe NOTA ZERO (eliminado)."
      };
    }

    let effC1 = Math.min(10, Math.max(0, Number(c1) || 0));
    let effC2 = Math.min(10, Math.max(0, Number(c2) || 0));
    let effC3 = Math.min(10, Math.max(0, Number(c3) || 0));
    let effC4 = Math.min(10, Math.max(0, Number(c4) || 0));
    let penaltyNote = "";

    // Regra 2: 8 a 20 linhas limita a nota máxima em Coesão (C3) e Língua/Norma-Padrão (C4)
    if (lines <= 20) {
      const cap = lines <= 14 ? 4.0 : 6.0;
      const cappedC3 = Math.min(effC3, cap);
      const cappedC4 = Math.min(effC4, cap);
      if (cappedC3 < effC3 || cappedC4 < effC4) {
        effC3 = cappedC3;
        effC4 = cappedC4;
      }
      penaltyNote = `⚠️ Regra de extensão (${lines} linhas ≤ 20): teto de Coesão e Língua limitado a ${cap.toFixed(1)}/10 cada.`;
    }

    const total = Number((effC1 + effC2 + effC3 + effC4).toFixed(1));
    return {
      c1: effC1, c2: effC2, c3: effC3, c4: effC4,
      total,
      minScore,
      approved: total >= minScore,
      penaltyNote
    };
  }

  function render(container) {
    const essays = rd().essays || [];

    const historyHtml = essays.length ? essays.map(e => `
      <div class="bg-white dark:bg-slate-900 rounded-2xl border ${e.approved ? "border-emerald-300 dark:border-emerald-800" : "border-rose-300 dark:border-rose-900"} p-4 space-y-2 shadow-sm">
        <div class="flex flex-wrap items-start justify-between gap-2">
          <div>
            <div class="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
              <span class="px-2 py-0.5 rounded-full ${e.approved ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300" : "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300"}">
                ${e.approved ? "✅ HABILITADO" : "❌ INABILITADO"} (${Number(e.total).toFixed(1)} / 40)
              </span>
              <span class="text-slate-500">${UI.formatDateShort(e.date)} • ${e.lines} linhas • ${e.lista === "reservada" ? "Lista Reservada (mín. 19,2)" : "Ampla (mín. 24,0)"}</span>
            </div>
            <h4 class="font-extrabold text-sm mt-1">${UI.esc(e.theme)}</h4>
          </div>
          <button onclick="RedacaoModule.deleteEssay('${e.id}')" class="text-xs text-slate-400 hover:text-rose-600 p-1">🗑️</button>
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-[11px] font-bold">
          <div class="p-2 rounded-lg bg-slate-50 dark:bg-slate-950">Tema/Colet.: ${e.c1}/10</div>
          <div class="p-2 rounded-lg bg-slate-50 dark:bg-slate-950">Estrutura: ${e.c2}/10</div>
          <div class="p-2 rounded-lg bg-slate-50 dark:bg-slate-950">Coesão: ${e.c3}/10</div>
          <div class="p-2 rounded-lg bg-slate-50 dark:bg-slate-950">Língua: ${e.c4}/10</div>
        </div>

        ${e.penaltyNote ? `<div class="text-[11px] font-semibold text-amber-700 dark:text-amber-300">${UI.esc(e.penaltyNote)}</div>` : ""}
        ${e.notes ? `<div class="text-xs text-slate-600 dark:text-slate-300"><b>Observações:</b> ${UI.esc(e.notes)}</div>` : ""}
      </div>
    `).join("") : `<div class="bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center text-xs text-slate-500">Nenhuma redação registrada ainda. Escreva ou lance sua correção acima.</div>`;

    container.innerHTML = `
      <div class="space-y-5 max-w-4xl mx-auto">
        <div>
          <h2 class="font-black text-xl sm:text-2xl">✍️ Redação VUNESP — Escrevente TJ-SP</h2>
          <p class="text-xs text-slate-500 dark:text-slate-400">
            Dissertativo-argumentativo na norma-padrão (até 40 pts • eliminatória, não entra na nota classificatória). Mínimo: <b>24,0</b> (Ampla) ou <b>19,2</b> (Reservadas).
          </p>
        </div>

        <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-4 shadow-sm">
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <input id="rdTheme" placeholder="Tema da proposta / coletânea" class="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold" />
            <select id="rdLista" onchange="RedacaoModule.updatePreview()" class="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold">
              <option value="ampla">Ampla Concorrência (mín. 24,0)</option>
              <option value="reservada">Listas Reservadas (mín. 19,2)</option>
            </select>
          </div>

          <div>
            <div class="flex items-center justify-between text-xs font-bold mb-1">
              <span>Texto da Redação (opcional se for apenas lançar nota da folha)</span>
              <span id="rdLineCounter" class="text-brand-600 dark:text-brand-400">0 linhas estimadas</span>
            </div>
            <textarea id="rdText" rows="7" oninput="RedacaoModule.updatePreview()" placeholder="Digite ou cole sua redação dissertativo-argumentativa aqui..." class="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm leading-relaxed"></textarea>
          </div>

          <div class="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            <div>
              <label class="block text-[11px] font-bold mb-1">Linhas (folha)</label>
              <input id="rdManualLines" type="number" min="0" max="40" placeholder="Auto" oninput="RedacaoModule.updatePreview()" class="w-full px-2.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold" />
            </div>
            <div>
              <label class="block text-[11px] font-bold mb-1">1. Tema/Colet. (0–10)</label>
              <input id="rdC1" type="number" step="0.5" min="0" max="10" value="8" oninput="RedacaoModule.updatePreview()" class="w-full px-2.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold" />
            </div>
            <div>
              <label class="block text-[11px] font-bold mb-1">2. Estrutura (0–10)</label>
              <input id="rdC2" type="number" step="0.5" min="0" max="10" value="8" oninput="RedacaoModule.updatePreview()" class="w-full px-2.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold" />
            </div>
            <div>
              <label class="block text-[11px] font-bold mb-1">3. Coesão (0–10)</label>
              <input id="rdC3" type="number" step="0.5" min="0" max="10" value="8" oninput="RedacaoModule.updatePreview()" class="w-full px-2.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold" />
            </div>
            <div>
              <label class="block text-[11px] font-bold mb-1">4. Língua (0–10)</label>
              <input id="rdC4" type="number" step="0.5" min="0" max="10" value="8" oninput="RedacaoModule.updatePreview()" class="w-full px-2.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold" />
            </div>
          </div>

          <input id="rdNotes" placeholder="Anotações da correção / erros gramaticais / pontos a melhorar (opcional)" class="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs" />

          <div id="rdLivePreview" class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs"></div>

          <button onclick="RedacaoModule.saveEssay()" class="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold shadow">💾 Salvar Correção no Histórico</button>
        </div>

        <div class="space-y-3">
          <h3 class="font-extrabold text-sm">📚 Histórico de Redações (${essays.length})</h3>
          ${historyHtml}
        </div>
      </div>
    `;
    this.updatePreview();
  }

  function readForm() {
    const theme = document.getElementById("rdTheme")?.value.trim() || "";
    const lista = document.getElementById("rdLista")?.value || "ampla";
    const text = document.getElementById("rdText")?.value || "";
    const manualLines = Number(document.getElementById("rdManualLines")?.value || 0);
    const lines = calcEffectiveLines(text, manualLines);
    const c1 = Number(document.getElementById("rdC1")?.value || 0);
    const c2 = Number(document.getElementById("rdC2")?.value || 0);
    const c3 = Number(document.getElementById("rdC3")?.value || 0);
    const c4 = Number(document.getElementById("rdC4")?.value || 0);
    const notes = document.getElementById("rdNotes")?.value.trim() || "";
    return { theme, lista, text, lines, c1, c2, c3, c4, notes };
  }

  return {
    render,

    updatePreview() {
      const f = readForm();
      const counter = document.getElementById("rdLineCounter");
      if (counter) counter.textContent = `${f.lines} linha(s)`;

      const ev = evaluateScores(f);
      const box = document.getElementById("rdLivePreview");
      if (!box) return;
      box.innerHTML = `
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span class="font-black text-sm ${ev.approved ? "text-emerald-600" : "text-rose-600"}">
              Nota Final: ${ev.total.toFixed(1)} / 40,0 — ${ev.approved ? "✅ HABILITADO" : "❌ INABILITADO"}
            </span>
            <span class="text-slate-500 ml-2">(Mínimo: ${ev.minScore.toFixed(1)})</span>
          </div>
          <span class="text-[11px] font-bold text-slate-500">Não entra na nota classificatória</span>
        </div>
        ${ev.penaltyNote ? `<div class="mt-1.5 font-bold text-amber-700 dark:text-amber-300">${UI.esc(ev.penaltyNote)}</div>` : ""}
      `;
    },

    saveEssay() {
      const f = readForm();
      if (!f.theme) return UI.toast("Informe o tema da redação.", "warn");
      if (f.lines <= 0) return UI.toast("Digite o texto ou informe a quantidade de linhas.", "warn");

      const ev = evaluateScores(f);
      rd().essays.unshift({
        id: `red_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        date: Date.now(),
        theme: f.theme,
        lista: f.lista,
        lines: f.lines,
        text: f.text,
        notes: f.notes,
        ...ev
      });
      UI.touchStreak(20);
      persistState(true);
      UI.toast(`Redação salva: ${ev.total.toFixed(1)}/40 (${ev.approved ? "Habilitado" : "Inabilitado"})`, ev.approved ? "success" : "warn");
      App.render();
    },

    deleteEssay(id) {
      if (!confirm("Excluir esta redação do histórico?")) return;
      rd().essays = rd().essays.filter(e => e.id !== id);
      persistState(true);
      App.render();
    }
  };
})();