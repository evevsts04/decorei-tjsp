// =========================================================
// js/simulados.js — Módulo 5: Simulados Exclusivos (TJSP)
// 100% Independente • Conectado ao state.simulados
// Provas fechadas em JSON + Cronômetro + Cartão-Resposta
// =========================================================

window.SimuladosModule = (() => {
  const SIMULADO_JSON_TEMPLATE = {
    titulo: "Simulado Exclusivo VUNESP — Escrevente TJSP #01",
    duracaoMin: 60,
    questoes: [
      {
        disciplineId: "portugues",
        assunto: "Interpretação e Crase",
        enunciado: "(Padrão VUNESP — TJSP) Assinale a alternativa em que o emprego do acento indicativo de crase está correto.",
        opcoes: [
          "O escrevente entregou os autos à juíza responsável pela vara.",
          "O prazo começa à contar a partir da publicação.",
          "O documento foi enviado à Vossa Excelência ontem.",
          "O atendimento ocorre de segunda à sexta-feira.",
          "Ficou frente à frente com o advogado."
        ],
        respostaCorreta: "A",
        correcao: "Gabarito: A (entregou os autos à juíza).",
        justificativa: "Quem entrega, entrega algo A alguém (preposição 'a') + artigo feminino 'a' antes de 'juíza' = à juíza.",
        dicaBanca: "Antes de verbo no infinitivo, pronomes de tratamento (salvo Senhora/Senhorita/Dona) e palavras repetidas não ocorre crase."
      },
      {
        disciplineId: "cp",
        assunto: "Crimes contra a Administração Pública",
        enunciado: "(Padrão VUNESP — TJSP) Retardar ou deixar de praticar, indevidamente, ato de ofício, ou praticá-lo contra disposição expressa de lei, para satisfazer interesse ou sentimento pessoal, caracteriza:",
        opcoes: [
          "Corrupção passiva privilegiada.",
          "Prevaricação.",
          "Condescendência criminosa.",
          "Peculato-desvio.",
          "Concussão."
        ],
        respostaCorreta: "B",
        correcao: "Gabarito: B (Prevaricação — Art. 319 do Código Penal).",
        justificativa: "A finalidade especial de agir 'para satisfazer interesse ou sentimento pessoal' é a marca registrada da prevaricação (art. 319). Na corrupção passiva privilegiada (art. 317, § 2º), o agente cede a pedido ou influência de outrem.",
        dicaBanca: "Interesse/sentimento PESSOAL = Prevaricação. Pedido/influência de OUTREM = Corrupção Passiva Privilegiada."
      }
    ]
  };

  // Estado interno
  let activeRun = null; // null | { exam, idx, answers: { [qIdx]: optIdx }, secondsLeft, finished, result }
  let timerId = null;

  const sm = () => state.simulados;

  function getAllDiscs() {
    return [...(state.basicos?.disciplines || []), ...(state.leiSeca?.disciplines || [])];
  }

  function getDisc(id) {
    return getAllDiscs().find(d => d.id === id) || { id, name: id || "Geral", short: id || "Geral", color: "slate" };
  }

  function stopTimer() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function fmtTime(sec) {
    const s = Math.max(0, sec);
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const r = s % 60;
    if (h > 0) return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
    return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
  }

  function normalizeQuestion(raw) {
    const enunciado = String(raw.enunciado || raw.question || raw.texto || "").trim();
    const opcoes = (raw.opcoes || raw.options || raw.alternativas || []).map(o => String(o).trim()).filter(Boolean);
    if (!enunciado) throw new Error("Questão sem 'enunciado'.");
    if (opcoes.length < 2 || opcoes.length > 5) throw new Error("Cada questão deve ter entre 2 e 5 opções.");

    let ans = raw.respostaCorreta ?? raw.answer ?? raw.gabarito ?? 0;
    if (typeof ans === "string") {
      const letter = ans.trim().toUpperCase().replace(/[^A-E0-9]/g, "");
      ans = /^[A-E]$/.test(letter) ? letter.charCodeAt(0) - 65 : Number(letter);
    }
    if (!Number.isInteger(ans) || ans < 0 || ans >= opcoes.length) {
      throw new Error("'respostaCorreta' inválida (use A–E ou 0–4).");
    }

    const letter = String.fromCharCode(65 + ans);
    return {
      id: raw.id || `sq_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      disciplineId: String(raw.disciplineId || raw.disciplina || "geral").trim(),
      assunto: String(raw.assunto || raw.topico || "Geral").trim(),
      enunciado,
      opcoes,
      respostaCorreta: ans,
      correcao: String(raw.correcao || `Gabarito: ${letter} (${opcoes[ans]})`).trim(),
      justificativa: String(raw.justificativa || raw.explicacao || raw.comentario || "").trim(),
      dicaBanca: String(raw.dicaBanca || raw.dica || "").trim()
    };
  }

  // =========================================================
  // RENDERIZAÇÃO PRINCIPAL
  // =========================================================
  function render(container) {
    if (activeRun) return renderExamRunner(container);

    const exams = sm().exams || [];
    const history = sm().history || [];
    const bankCount = (state.banco?.questions || []).length;

    const examsHtml = exams.length ? exams.map(ex => {
      const lastTry = history.find(h => h.examId === ex.id);
      return `
        <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm flex flex-col justify-between gap-3">
          <div>
            <div class="flex items-start justify-between gap-2">
              <span class="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-brand-100 text-brand-800 dark:bg-brand-950 dark:text-brand-300">
                📝 ${(ex.questions || []).length} questões • ⏱️ ${ex.durationMin || 60} min
              </span>
              <button onclick="SimuladosModule.deleteExam('${ex.id}')" title="Excluir simulado" class="text-xs text-slate-400 hover:text-rose-600 p-1">🗑️</button>
            </div>
            <h3 class="font-extrabold text-sm sm:text-base mt-2">${UI.esc(ex.title)}</h3>
            <div class="text-[11px] text-slate-500 mt-1">
              ${lastTry ? `Última nota: <b class="${lastTry.pct >= 70 ? "text-emerald-600" : "text-amber-600"}">${lastTry.score}/${lastTry.total} (${lastTry.pct}%)</b> em ${UI.formatDateShort(lastTry.date)}` : "Ainda não realizado"}
            </div>
          </div>
          <button onclick="SimuladosModule.startExam('${ex.id}')" class="w-full py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-extrabold shadow">
            🚀 Iniciar Simulado
          </button>
        </div>
      `;
    }).join("") : `
      <div class="col-span-full bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center space-y-3">
        <div class="text-3xl">📝</div>
        <div class="font-extrabold text-sm">Nenhum simulado cadastrado ainda</div>
        <p class="text-xs text-slate-500">Importe uma prova fechada em JSON ou monte um simulado exclusivo a partir do seu Banco de Questões.</p>
        <div class="flex flex-wrap justify-center gap-2">
          <button onclick="SimuladosModule.openImportModal()" class="px-4 py-2 rounded-xl bg-brand-600 text-white text-xs font-extrabold">📥 Importar Simulado JSON</button>
          ${bankCount ? `<button onclick="SimuladosModule.openGenerateModal()" class="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-extrabold">⚡ Montar do Banco (${bankCount})</button>` : ""}
        </div>
      </div>
    `;

    const historyHtml = history.length ? history.slice(0, 15).map(h => `
      <div class="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs">
        <div>
          <div class="font-extrabold">${UI.esc(h.title)}</div>
          <div class="text-[11px] text-slate-500">${UI.formatDateShort(h.date)} • ${h.score}/${h.total} acertos</div>
        </div>
        <span class="px-2.5 py-1 rounded-lg font-black ${h.pct >= 80 ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300" : h.pct >= 60 ? "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300" : "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300"}">
          ${h.pct}%
        </span>
      </div>
    `).join("") : `<div class="text-xs text-slate-500 text-center py-4">Nenhum simulado finalizado ainda.</div>`;

    container.innerHTML = `
      <div class="space-y-5">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="font-black text-xl sm:text-2xl">📝 Simulados Exclusivos — TJSP</h2>
            <p class="text-xs text-slate-500 dark:text-slate-400">Ambiente real de prova com cronômetro, cartão-resposta e correção comentada ao final.</p>
          </div>
          <div class="flex flex-wrap gap-2">
            <button onclick="SimuladosModule.openImportModal()" class="px-3.5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-extrabold shadow">📥 Importar JSON</button>
            <button onclick="SimuladosModule.openGenerateModal()" class="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold shadow">⚡ Montar do Banco (${bankCount})</button>
          </div>
        </div>

        <div class="resp-grid-2 grid grid-cols-1 md:grid-cols-2 gap-3">${examsHtml}</div>

        <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="font-extrabold text-sm">📊 Histórico de Desempenho</h3>
            ${history.length ? `<button onclick="SimuladosModule.clearHistory()" class="text-[11px] font-bold text-rose-600 hover:underline">Limpar histórico</button>` : ""}
          </div>
          <div class="space-y-2">${historyHtml}</div>
        </div>
      </div>
    `;
  }

  // =========================================================
  // AMBIENTE DE PROVA + RESULTADO COMENTADO
  // =========================================================
  function renderExamRunner(container) {
    const run = activeRun;
    const exam = run.exam;

    // TELA DE RESULTADO FINAL + REVISÃO COMENTADA
    if (run.finished && run.result) {
      const r = run.result;
      const byDiscHtml = Object.entries(r.byDiscipline).map(([dId, stat]) => {
        const d = getDisc(dId);
        const p = Math.round((stat.correct / stat.total) * 100);
        return `
          <div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
            <span class="font-bold">${UI.esc(d.short)}</span>
            <span class="font-black ${p >= 70 ? "text-emerald-600" : "text-rose-600"}">${stat.correct}/${stat.total} (${p}%)</span>
          </div>
        `;
      }).join("");

      const reviewHtml = exam.questions.map((q, idx) => {
        const chosen = run.answers[idx];
        const ok = chosen === q.respostaCorreta;
        const chosenLetter = chosen !== undefined ? String.fromCharCode(65 + chosen) : "—";
        const rightLetter = String.fromCharCode(65 + q.respostaCorreta);

        return `
          <div class="bg-white dark:bg-slate-900 rounded-2xl border ${ok ? "border-emerald-300 dark:border-emerald-800" : "border-rose-300 dark:border-rose-900"} p-4 space-y-2">
            <div class="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold">
              <div class="flex items-center gap-1.5">
                <span class="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800">Q${idx + 1}</span>
                <span class="px-2 py-0.5 rounded-full bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-300">${UI.esc(getDisc(q.disciplineId).short)}</span>
                <span class="text-slate-500">${UI.esc(q.assunto)}</span>
              </div>
              <span class="${ok ? "text-emerald-600" : "text-rose-600"}">
                ${ok ? `✅ Acertou (${rightLetter})` : `❌ Marcou ${chosenLetter} • Gabarito: ${rightLetter}`}
              </span>
            </div>
            <div class="text-sm leading-relaxed whitespace-pre-line">${UI.esc(q.enunciado)}</div>
            <div class="text-xs font-bold text-emerald-700 dark:text-emerald-400">📌 ${UI.esc(q.correcao)}</div>
            ${q.justificativa ? `<div class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed"><b>Justificativa:</b> ${UI.esc(q.justificativa)}</div>` : ""}
            ${q.dicaBanca ? `<div class="text-xs p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 font-semibold">💡 ${UI.esc(q.dicaBanca)}</div>` : ""}
          </div>
        `;
      }).join("");

      container.innerHTML = `
        <div class="max-w-4xl mx-auto space-y-5">
          <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 text-center space-y-3 shadow-sm">
            <div class="text-5xl">${r.pct >= 80 ? "🏆" : r.pct >= 60 ? "🎯" : "📚"}</div>
            <h2 class="font-black text-xl">${UI.esc(exam.title)}</h2>
            <div class="text-4xl font-black ${r.pct >= 70 ? "text-emerald-600" : "text-brand-600"}">${r.pct}%</div>
            <p class="text-sm text-slate-600 dark:text-slate-300">Você acertou <b>${r.score}</b> de <b>${r.total}</b> questões.</p>
            <div class="pt-2 flex justify-center gap-2">
              <button onclick="SimuladosModule.startExam('${exam.id}')" class="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold">🔁 Refazer Simulado</button>
              <button onclick="SimuladosModule.exitExam()" class="px-5 py-2 rounded-xl bg-brand-600 text-white text-xs font-extrabold">Voltar aos Simulados</button>
            </div>
          </div>

          <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-2.5">
            <h3 class="font-extrabold text-sm">📊 Desempenho por Disciplina</h3>
            <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">${byDiscHtml}</div>
          </div>

          <div class="space-y-3">
            <h3 class="font-extrabold text-base">📖 Gabarito Comentado</h3>
            ${reviewHtml}
          </div>
        </div>
      `;
      return;
    }

    // PROVA EM ANDAMENTO
    const q = exam.questions[run.idx];
    const answeredCount = Object.keys(run.answers).length;
    const selected = run.answers[run.idx];

    const optsHtml = q.opcoes.map((opt, i) => {
      const isSel = selected === i;
      return `
        <button onclick="SimuladosModule.selectOption(${i})" class="w-full text-left p-3.5 rounded-xl border-2 flex gap-3 transition ${isSel ? "border-brand-600 bg-brand-50 dark:bg-brand-950/50" : "border-slate-200 dark:border-slate-700 hover:border-brand-400"}">
          <span class="w-6 h-6 shrink-0 rounded-lg font-black text-xs flex items-center justify-center ${isSel ? "bg-brand-600 text-white" : "bg-slate-100 dark:bg-slate-800"}">${String.fromCharCode(65 + i)}</span>
          <span class="text-sm">${UI.esc(opt)}</span>
        </button>
      `;
    }).join("");

    const navGridHtml = exam.questions.map((_, i) => {
      const isCurr = i === run.idx;
      const isAns = run.answers[i] !== undefined;
      const cls = isCurr
        ? "bg-brand-600 text-white ring-2 ring-brand-300"
        : isAns
          ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800"
          : "bg-slate-100 dark:bg-slate-800 text-slate-500";
      return `<button onclick="SimuladosModule.jumpTo(${i})" class="h-8 rounded-lg text-xs font-extrabold transition ${cls}">${i + 1}</button>`;
    }).join("");

    container.innerHTML = `
      <div class="max-w-4xl mx-auto space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-3">
          <button onclick="SimuladosModule.confirmExit()" class="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold">✕ Sair</button>
          <div class="text-xs font-extrabold truncate max-w-[200px] sm:max-w-xs">${UI.esc(exam.title)}</div>
          <div class="flex items-center gap-2">
            <span class="px-3 py-1.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 text-xs font-black">⏱️ <span id="simTimerDisplay">${fmtTime(run.secondsLeft)}</span></span>
            <button onclick="SimuladosModule.finishExam()" class="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold">Entregar (${answeredCount}/${exam.questions.length})</button>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-4 gap-4">
          <div class="lg:col-span-3 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-6 space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold">
              <div class="flex gap-1.5">
                <span class="px-2 py-0.5 rounded-full bg-brand-100 text-brand-800 dark:bg-brand-950 dark:text-brand-300">${UI.esc(getDisc(q.disciplineId).short)}</span>
                <span class="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800">${UI.esc(q.assunto)}</span>
              </div>
              <span class="text-slate-500">Questão ${run.idx + 1} de ${exam.questions.length}</span>
            </div>

            <div class="text-sm sm:text-base leading-relaxed whitespace-pre-line">${UI.esc(q.enunciado)}</div>
            <div class="space-y-2">${optsHtml}</div>

            <div class="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-between">
              <button ${run.idx === 0 ? "disabled" : ""} onclick="SimuladosModule.jumpTo(${run.idx - 1})" class="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold disabled:opacity-40">← Anterior</button>
              ${run.idx + 1 < exam.questions.length
                ? `<button onclick="SimuladosModule.jumpTo(${run.idx + 1})" class="px-4 py-2 rounded-xl bg-brand-600 text-white text-xs font-extrabold">Próxima →</button>`
                : `<button onclick="SimuladosModule.finishExam()" class="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-extrabold">🏁 Finalizar Prova</button>`}
            </div>
          </div>

          <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-3 h-fit">
            <div class="text-xs font-extrabold">📋 Cartão-Resposta</div>
            <div class="grid grid-cols-5 gap-1.5">${navGridHtml}</div>
            <div class="text-[11px] text-slate-500 pt-1">Respondidas: <b>${answeredCount}/${exam.questions.length}</b></div>
          </div>
        </div>
      </div>
    `;
  }

  // =========================================================
  // API PÚBLICA
  // =========================================================
  return {
    render,
    stopTimer,

    openImportModal() {
      UI.openModal("📥 Importar Simulado Exclusivo (JSON)", `
        <div class="space-y-3">
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input id="simImpTitle" placeholder="Título (opcional se vier no JSON)" class="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold" />
            <input id="simImpMin" type="number" min="5" value="60" placeholder="Minutos" class="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold" />
          </div>
          <div class="flex flex-wrap justify-between items-center gap-2">
            <input type="file" accept=".json,application/json" onchange="SimuladosModule.handleFile(event)" class="text-xs" />
            <div class="flex gap-1.5">
              <button onclick="SimuladosModule.copyTemplate()" class="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-bold">📋 Modelo</button>
              <button onclick="SimuladosModule.downloadTemplate()" class="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-bold">⬇️ .json</button>
            </div>
          </div>
          <textarea id="simImpText" rows="10" placeholder='Cole aqui { "titulo": "...", "duracaoMin": 60, "questoes": [...] }' class="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs"></textarea>
          <button onclick="SimuladosModule.submitImport()" class="w-full py-2.5 rounded-xl bg-brand-600 text-white text-xs font-extrabold">✅ Salvar Simulado</button>
        </div>
      `);
    },

    handleFile(e) {
      const f = e.target.files?.[0]; if (!f) return;
      const r = new FileReader();
      r.onload = () => { const el = document.getElementById("simImpText"); if (el) el.value = r.result || ""; };
      r.readAsText(f, "UTF-8");
    },

    submitImport() {
      const raw = document.getElementById("simImpText")?.value.trim();
      const customTitle = document.getElementById("simImpTitle")?.value.trim();
      const customMin = Number(document.getElementById("simImpMin")?.value || 60);
      if (!raw) return UI.toast("Cole o JSON do simulado.", "warn");
      try {
        const parsed = JSON.parse(raw);
        const list = Array.isArray(parsed) ? parsed : (parsed.questoes || parsed.questions || []);
        if (!list.length) throw new Error("Nenhuma questão encontrada no JSON.");
        const questions = list.map(normalizeQuestion);
        const exam = {
          id: `sim_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          title: customTitle || parsed.titulo || parsed.title || `Simulado TJSP #${sm().exams.length + 1}`,
          durationMin: Number(parsed.duracaoMin || parsed.durationMin || customMin || 60),
          createdAt: Date.now(),
          questions
        };
        sm().exams.unshift(exam);
        persistState(true);
        UI.closeModal();
        UI.toast(`Simulado "${exam.title}" salvo com ${questions.length} questões!`, "success");
        App.render();
      } catch (err) {
        UI.toast("Erro no JSON: " + err.message, "error");
      }
    },

    openGenerateModal() {
      const bank = state.banco?.questions || [];
      if (!bank.length) return UI.toast("Importe questões no Banco de Questões primeiro.", "warn");
      UI.openModal("⚡ Montar Simulado a partir do Banco", `
        <div class="space-y-3">
          <input id="simGenTitle" value="Simulado do Banco — ${UI.todayKey()}" class="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold" />
          <div class="grid grid-cols-2 gap-2">
            <div>
              <label class="block text-xs font-bold mb-1">Qtd. de Questões (máx. ${bank.length})</label>
              <input id="simGenQty" type="number" min="1" max="${bank.length}" value="${Math.min(20, bank.length)}" class="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold" />
            </div>
            <div>
              <label class="block text-xs font-bold mb-1">Duração (minutos)</label>
              <input id="simGenMin" type="number" min="5" value="60" class="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold" />
            </div>
          </div>
          <button onclick="SimuladosModule.generateFromBank()" class="w-full py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-extrabold">🚀 Criar e Salvar Simulado</button>
        </div>
      `);
    },

    generateFromBank() {
      const bank = state.banco?.questions || [];
      const title = document.getElementById("simGenTitle")?.value.trim() || "Simulado do Banco";
      const qty = Math.min(bank.length, Math.max(1, Number(document.getElementById("simGenQty")?.value || 10)));
      const durationMin = Math.max(5, Number(document.getElementById("simGenMin")?.value || 60));
      const picked = [...bank].sort(() => Math.random() - 0.5).slice(0, qty);

      sm().exams.unshift({
        id: `sim_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        title,
        durationMin,
        createdAt: Date.now(),
        questions: picked
      });
      persistState(true);
      UI.closeModal();
      UI.toast(`Simulado criado com ${picked.length} questões!`, "success");
      App.render();
    },

    deleteExam(id) {
      if (!confirm("Excluir este simulado?")) return;
      sm().exams = sm().exams.filter(e => e.id !== id);
      persistState(true);
      App.render();
    },

    clearHistory() {
      if (!confirm("Limpar todo o histórico de simulados?")) return;
      sm().history = [];
      persistState(true);
      App.render();
    },

    copyTemplate: () => UI.copyText(JSON.stringify(SIMULADO_JSON_TEMPLATE, null, 2), "Modelo JSON de Simulado copiado!"),
    downloadTemplate: () => UI.downloadJson(SIMULADO_JSON_TEMPLATE, "modelo_simulado_tjsp_vunesp.json"),

    // Execução da prova
    startExam(examId) {
      const exam = sm().exams.find(e => e.id === examId);
      if (!exam || !(exam.questions || []).length) return UI.toast("Simulado vazio.", "warn");
      stopTimer();
      activeRun = {
        exam,
        idx: 0,
        answers: {},
        secondsLeft: (exam.durationMin || 60) * 60,
        finished: false,
        result: null
      };
      App.render();

      timerId = setInterval(() => {
        if (!activeRun || activeRun.finished) return stopTimer();
        if (activeRun.secondsLeft > 0) {
          activeRun.secondsLeft--;
          const el = document.getElementById("simTimerDisplay");
          if (el) el.textContent = fmtTime(activeRun.secondsLeft);
        } else {
          UI.toast("Tempo esgotado! Prova entregue automaticamente.", "warn");
          SimuladosModule.finishExam(true);
        }
      }, 1000);
    },

    selectOption(optIdx) {
      if (!activeRun || activeRun.finished) return;
      activeRun.answers[activeRun.idx] = optIdx;
      App.render();
    },

    jumpTo(newIdx) {
      if (!activeRun || activeRun.finished) return;
      if (newIdx < 0 || newIdx >= activeRun.exam.questions.length) return;
      activeRun.idx = newIdx;
      App.render();
    },

    finishExam(forced = false) {
      if (!activeRun || activeRun.finished) return;
      const total = activeRun.exam.questions.length;
      const answered = Object.keys(activeRun.answers).length;
      if (!forced && answered < total) {
        if (!confirm(`Você respondeu ${answered} de ${total} questões. Deseja entregar a prova mesmo assim?`)) return;
      }

      stopTimer();
      let score = 0;
      const byDiscipline = {};

      activeRun.exam.questions.forEach((q, idx) => {
        const dId = q.disciplineId || "geral";
        if (!byDiscipline[dId]) byDiscipline[dId] = { correct: 0, total: 0 };
        byDiscipline[dId].total++;
        if (activeRun.answers[idx] === q.respostaCorreta) {
          score++;
          byDiscipline[dId].correct++;
        }
      });

      const pct = Math.round((score / total) * 100);
      const record = {
        id: `sh_${Date.now()}`,
        examId: activeRun.exam.id,
        title: activeRun.exam.title,
        date: Date.now(),
        score,
        total,
        pct,
        byDiscipline
      };

      sm().history.unshift(record);
      UI.touchStreak(30);
      persistState(true);

      activeRun.finished = true;
      activeRun.result = record;
      App.render();
    },

    confirmExit() {
      if (confirm("Sair do simulado em andamento? As respostas atuais não serão salvas.")) {
        this.exitExam();
      }
    },

    exitExam() {
      stopTimer();
      activeRun = null;
      App.render();
    }
  };
})();