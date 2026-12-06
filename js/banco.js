// =========================================================
// js/banco.js — Módulo 4: Banco de Questões Independente (TJSP)
// 100% Isolado das Trilhas • Conectado ao state.banco
// Filtros do Edital + Importação JSON + Favoritos + Resolução
// =========================================================

window.BancoModule = (() => {
  const BANCO_JSON_TEMPLATE = {
    modelo: "Banco de Questões TJSP — Padrão VUNESP Escrevente",
    questoes: [
      {
        disciplineId: "portugues",
        assunto: "Concordância Verbal",
        dificuldade: "media",
        enunciado: "(Padrão VUNESP — TJSP) Assinale a alternativa em que a concordância verbal está de acordo com a norma-padrão.",
        opcoes: [
          "Fazem dois anos que o processo foi arquivado.",
          "Houveram muitos recursos protocolados no prazo.",
          "Aluga-se salas comerciais próximas ao fórum.",
          "Deve haver soluções mais rápidas para o atendimento.",
          "Existia diversas pendências no cartório."
        ],
        respostaCorreta: "D",
        correcao: "Gabarito: D (Deve haver soluções mais rápidas).",
        justificativa: "O verbo 'haver' no sentido de existir é impessoal e transmite sua impessoalidade ao auxiliar 'dever' (fica no singular). Em A, 'fazer' indicando tempo é impessoal ('Faz'). Em B, 'haver' é impessoal ('Houve'). Em C, voz passiva sintética exige plural ('Alugam-se salas'). Em E, 'existir' é pessoal ('Existiam').",
        dicaBanca: "A VUNESP testa constantemente 'deve haver' (singular) vs. 'devem existir' (plural)."
      },
      {
        disciplineId: "cp",
        assunto: "Crimes contra a Administração Pública",
        dificuldade: "facil",
        enunciado: "(Padrão VUNESP — TJSP) Exigir, para si ou para outrem, direta ou indiretamente, ainda que fora da função ou antes de assumi-la, mas em razão dela, vantagem indevida configura o crime de:",
        opcoes: [
          "Corrupção passiva.",
          "Peculato.",
          "Concussão.",
          "Prevaricação.",
          "Advocacia administrativa."
        ],
        respostaCorreta: "C",
        correcao: "Gabarito: C (Concussão — Art. 316 do Código Penal).",
        justificativa: "O núcleo verbal 'exigir' caracteriza a concussão (art. 316). Na corrupção passiva (art. 317), os verbos são 'solicitar', 'receber' ou 'aceitar promessa'.",
        dicaBanca: "Memorize o verbo: EXIGIR = Concussão; SOLICITAR = Corrupção Passiva."
      }
    ]
  };

  // Filtros internos
  let filterDisc = "all";
  let filterAssunto = "all";
  let filterDiff = "all";
  let filterStatus = "all"; // all | unanswered | wrong | correct | favorites
  let filterSearch = "";
  let session = null; // null | { questions, idx, answered, selectedIdx, correct }

  const bq = () => state.banco;

  function getAllEditalDisciplines() {
    const lei = state.leiSeca?.disciplines || [];
    const bas = state.basicos?.disciplines || [];
    return [...bas, ...lei];
  }

  function getDisc(id) {
    return getAllEditalDisciplines().find(d => d.id === id) || { id, name: id || "Geral", short: id || "Geral", color: "slate" };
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
      id: raw.id || `bank_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      disciplineId: String(raw.disciplineId || raw.disciplina || "portugues").trim(),
      assunto: String(raw.assunto || raw.topico || "Geral").trim(),
      dificuldade: String(raw.dificuldade || "media").toLowerCase(),
      enunciado,
      opcoes,
      respostaCorreta: ans,
      correcao: String(raw.correcao || `Gabarito: ${letter} (${opcoes[ans]})`).trim(),
      justificativa: String(raw.justificativa || raw.explicacao || raw.comentario || "").trim(),
      dicaBanca: String(raw.dicaBanca || raw.dica || "").trim(),
      createdAt: Date.now()
    };
  }

  function getFilteredQuestions() {
    return bq().questions.filter(q => {
      if (filterDisc !== "all" && q.disciplineId !== filterDisc) return false;
      if (filterAssunto !== "all" && q.assunto !== filterAssunto) return false;
      if (filterDiff !== "all" && (q.dificuldade || "media") !== filterDiff) return false;

      const hist = bq().history[q.id];
      const isFav = !!bq().favorites[q.id];
      if (filterStatus === "unanswered" && hist) return false;
      if (filterStatus === "wrong" && (!hist || hist.correct)) return false;
      if (filterStatus === "correct" && (!hist || !hist.correct)) return false;
      if (filterStatus === "favorites" && !isFav) return false;

      if (filterSearch) {
        const s = filterSearch.toLowerCase();
        const hay = `${q.assunto} ${q.enunciado} ${q.justificativa}`.toLowerCase();
        if (!hay.includes(s)) return false;
      }
      return true;
    });
  }

  function getAvailableAssuntos() {
    const set = new Set();
    bq().questions.forEach(q => {
      if (filterDisc === "all" || q.disciplineId === filterDisc) {
        if (q.assunto) set.add(q.assunto);
      }
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }

  // =========================================================
  // RENDERIZAÇÃO PRINCIPAL E MODO RESOLUÇÃO
  // =========================================================
  function render(container) {
    if (session) return renderSession(container);

    const all = bq().questions;
    const filtered = getFilteredQuestions();
    const solvedCount = Object.keys(bq().history).length;
    const correctCount = Object.values(bq().history).filter(h => h.correct).length;
    const accPct = solvedCount ? Math.round((correctCount / solvedCount) * 100) : 0;

    const discOpts = `<option value="all">Todas as Disciplinas do Edital</option>` +
      getAllEditalDisciplines().map(d => `<option value="${d.id}" ${filterDisc === d.id ? "selected" : ""}>${UI.esc(d.short)} — ${UI.esc(d.name)}</option>`).join("");

    const assuntos = getAvailableAssuntos();
    const assuntoOpts = `<option value="all">Todos os Assuntos (${assuntos.length})</option>` +
      assuntos.map(a => `<option value="${UI.esc(a)}" ${filterAssunto === a ? "selected" : ""}>${UI.esc(a)}</option>`).join("");

    const listHtml = filtered.length ? filtered.slice(0, 50).map((q, idx) => {
      const disc = getDisc(q.disciplineId);
      const st = COLOR_STYLES[disc.color] || COLOR_STYLES.slate;
      const hist = bq().history[q.id];
      const fav = !!bq().favorites[q.id];
      const statusBadge = !hist
        ? '<span class="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500">Não resolvida</span>'
        : hist.correct
          ? '<span class="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">✓ Acertou</span>'
          : '<span class="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300">✕ Errou</span>';

      return `
        <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-2 shadow-sm">
          <div class="flex items-start justify-between gap-2">
            <div class="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
              <span class="px-2 py-0.5 rounded-full ${st.badge}">${UI.esc(disc.short)}</span>
              <span class="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800">${UI.esc(q.assunto)}</span>
              <span class="px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 uppercase">${UI.esc(q.dificuldade || "média")}</span>
              ${statusBadge}
            </div>
            <div class="flex items-center gap-1">
              <button onclick="BancoModule.toggleFav('${q.id}')" title="Favoritar" class="p-1 text-sm">${fav ? "⭐" : "☆"}</button>
              <button onclick="BancoModule.deleteQuestion('${q.id}')" title="Excluir" class="p-1 text-xs text-slate-400 hover:text-rose-600">🗑️</button>
            </div>
          </div>
          <div class="text-sm leading-relaxed line-clamp-3">${UI.esc(q.enunciado)}</div>
          <div class="pt-1 flex justify-end">
            <button onclick="BancoModule.startFromIndex(${idx})" class="px-3 py-1.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-extrabold">Resolver a partir desta →</button>
          </div>
        </div>
      `;
    }).join("") : `
      <div class="bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center space-y-3">
        <div class="text-3xl">📚</div>
        <div class="font-extrabold text-sm">Nenhuma questão encontrada neste filtro</div>
        <p class="text-xs text-slate-500">Importe lotes de questões em JSON para montar seu banco independente do edital TJSP.</p>
        <button onclick="BancoModule.openImportModal()" class="px-4 py-2 rounded-xl bg-brand-600 text-white text-xs font-extrabold">📥 Importar Questões JSON</button>
      </div>
    `;

    container.innerHTML = `
      <div class="space-y-5">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="font-black text-xl sm:text-2xl">📚 Banco de Questões — Edital TJSP</h2>
            <p class="text-xs text-slate-500 dark:text-slate-400">Acervo 100% independente das trilhas de Lei Seca e Conhecimentos Básicos.</p>
          </div>
          <div class="flex flex-wrap gap-2">
            <button onclick="BancoModule.openImportModal()" class="px-3.5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-extrabold shadow">📥 Importar JSON</button>
            ${all.length ? `<button onclick="BancoModule.clearBank()" class="px-3 py-2 rounded-xl border border-rose-300 dark:border-rose-800 text-rose-600 text-xs font-bold">🗑️ Limpar Banco</button>` : ""}
          </div>
        </div>

        <div class="grid grid-cols-3 gap-2.5 sm:gap-3">
          <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5">
            <div class="text-[11px] font-bold text-slate-500">Total no Banco</div>
            <div class="text-lg sm:text-xl font-black mt-0.5">${all.length}</div>
          </div>
          <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5">
            <div class="text-[11px] font-bold text-slate-500">Resolvidas</div>
            <div class="text-lg sm:text-xl font-black mt-0.5 text-brand-600">${solvedCount}</div>
          </div>
          <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5">
            <div class="text-[11px] font-bold text-slate-500">Aproveitamento</div>
            <div class="text-lg sm:text-xl font-black mt-0.5 text-emerald-600">${accPct}%</div>
          </div>
        </div>

        <!-- FILTROS DO EDITAL -->
        <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            <select onchange="BancoModule.setFilter('disc', this.value)" class="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold">${discOpts}</select>
            <select onchange="BancoModule.setFilter('assunto', this.value)" class="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold">${assuntoOpts}</select>
            <select onchange="BancoModule.setFilter('diff', this.value)" class="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold">
              <option value="all" ${filterDiff === "all" ? "selected" : ""}>Todas Dificuldades</option>
              <option value="facil" ${filterDiff === "facil" ? "selected" : ""}>Fácil</option>
              <option value="media" ${filterDiff === "media" ? "selected" : ""}>Média</option>
              <option value="dificil" ${filterDiff === "dificil" ? "selected" : ""}>Difícil</option>
            </select>
            <select onchange="BancoModule.setFilter('status', this.value)" class="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold">
              <option value="all" ${filterStatus === "all" ? "selected" : ""}>Todos os Status</option>
              <option value="unanswered" ${filterStatus === "unanswered" ? "selected" : ""}>Não resolvidas</option>
              <option value="wrong" ${filterStatus === "wrong" ? "selected" : ""}>Erradas</option>
              <option value="correct" ${filterStatus === "correct" ? "selected" : ""}>Acertadas</option>
              <option value="favorites" ${filterStatus === "favorites" ? "selected" : ""}>⭐ Favoritas</option>
            </select>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <input type="text" value="${UI.esc(filterSearch)}" oninput="BancoModule.setFilter('search', this.value)" placeholder="Buscar por palavra-chave no enunciado ou assunto..." class="flex-1 min-w-[200px] px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs" />
            <button onclick="BancoModule.startSession()" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold shadow">
              🚀 Resolver Filtradas (${filtered.length})
            </button>
          </div>
        </div>

        <div class="space-y-3">${listHtml}</div>
      </div>
    `;
  }

  function renderSession(container) {
    if (session.finished) {
      const pct = Math.round((session.correct / session.questions.length) * 100);
      container.innerHTML = `
        <div class="max-w-lg mx-auto bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 text-center space-y-4">
          <div class="text-5xl">${pct >= 80 ? "🏆" : "📚"}</div>
          <h2 class="font-extrabold text-lg">Sessão do Banco Concluída</h2>
          <div class="text-4xl font-black text-brand-600">${pct}%</div>
          <p class="text-xs text-slate-500">Acertos: <b>${session.correct}/${session.questions.length}</b></p>
          <button onclick="BancoModule.exitSession()" class="px-5 py-2.5 rounded-xl bg-brand-600 text-white text-xs font-extrabold">Voltar ao Banco</button>
        </div>
      `;
      return;
    }

    const q = session.questions[session.idx];
    const disc = getDisc(q.disciplineId);
    const fav = !!bq().favorites[q.id];

    const optsHtml = q.opcoes.map((opt, i) => {
      let cls = "border-slate-200 dark:border-slate-700 hover:border-brand-500";
      if (session.answered) {
        if (i === q.respostaCorreta) cls = "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50";
        else if (i === session.selectedIdx) cls = "border-rose-500 bg-rose-50 dark:bg-rose-950/50";
        else cls = "border-slate-200 dark:border-slate-800 opacity-60";
      }
      return `
        <button ${session.answered ? "disabled" : ""} onclick="BancoModule.answer(${i})" class="w-full text-left p-3.5 rounded-xl border-2 flex gap-3 transition ${cls}">
          <span class="w-6 h-6 shrink-0 rounded-lg bg-slate-100 dark:bg-slate-800 font-black text-xs flex items-center justify-center">${String.fromCharCode(65 + i)}</span>
          <span class="text-sm">${UI.esc(opt)}</span>
        </button>
      `;
    }).join("");

    let fbHtml = "";
    if (session.answered) {
      const ok = session.selectedIdx === q.respostaCorreta;
      fbHtml = `
        <div class="mt-4 space-y-3">
          <div class="p-4 rounded-2xl border ${ok ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300" : "bg-rose-50 dark:bg-rose-950/40 border-rose-300"} text-xs space-y-1.5">
            <div class="font-extrabold text-sm">${ok ? "✅ Resposta Correta!" : "❌ Resposta Incorreta"}</div>
            ${q.correcao ? `<div class="font-bold">📌 ${UI.esc(q.correcao)}</div>` : ""}
            ${q.justificativa ? `<div class="leading-relaxed"><b>Justificativa:</b> ${UI.esc(q.justificativa)}</div>` : ""}
            ${q.dicaBanca ? `<div class="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 font-semibold">💡 Dica VUNESP: ${UI.esc(q.dicaBanca)}</div>` : ""}
          </div>
          <button onclick="BancoModule.next()" class="w-full py-3 rounded-xl bg-brand-600 text-white font-extrabold text-sm">
            ${session.idx + 1 < session.questions.length ? "Próxima Questão →" : "Encerrar Sessão 🏁"}
          </button>
        </div>
      `;
    }

    container.innerHTML = `
      <div class="max-w-3xl mx-auto space-y-4">
        <div class="flex items-center justify-between">
          <button onclick="BancoModule.exitSession()" class="px-3 py-1.5 rounded-xl bg-slate-200/70 dark:bg-slate-800 text-xs font-bold">✕ Sair</button>
          <div class="flex items-center gap-2">
            <button onclick="BancoModule.toggleFav('${q.id}')" class="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-bold">${fav ? "⭐ Favorita" : "☆ Favoritar"}</button>
            <span class="text-xs font-extrabold">Questão ${session.idx + 1} de ${session.questions.length}</span>
          </div>
        </div>
        <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-6 space-y-4">
          <div class="flex flex-wrap gap-1.5 text-[11px] font-bold">
            <span class="px-2 py-0.5 rounded-full bg-brand-100 text-brand-800 dark:bg-brand-950 dark:text-brand-300">${UI.esc(disc.short)}</span>
            <span class="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800">${UI.esc(q.assunto)}</span>
            <span class="px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 uppercase">${UI.esc(q.dificuldade || "média")}</span>
          </div>
          <div class="text-sm sm:text-base leading-relaxed whitespace-pre-line">${UI.esc(q.enunciado)}</div>
          <div class="space-y-2">${optsHtml}</div>
          ${fbHtml}
        </div>
      </div>
    `;
  }

  return {
    render,

    setFilter(kind, val) {
      if (kind === "disc") { filterDisc = val; filterAssunto = "all"; }
      else if (kind === "assunto") filterAssunto = val;
      else if (kind === "diff") filterDiff = val;
      else if (kind === "status") filterStatus = val;
      else if (kind === "search") filterSearch = val;
      App.render();
    },

    toggleFav(qId) {
      if (bq().favorites[qId]) delete bq().favorites[qId];
      else bq().favorites[qId] = true;
      persistState(true);
      App.render();
    },

    deleteQuestion(qId) {
      bq().questions = bq().questions.filter(q => q.id !== qId);
      delete bq().history[qId];
      delete bq().favorites[qId];
      persistState(true);
      App.render();
    },

    clearBank() {
      if (!confirm("Deseja limpar TODO o Banco de Questões? (Suas trilhas de Lei Seca e Conhecimentos Básicos NÃO serão afetadas.)")) return;
      bq().questions = [];
      bq().history = {};
      bq().favorites = {};
      persistState(true);
      UI.toast("Banco de Questões limpo!", "info");
      App.render();
    },

    openImportModal() {
      const discOpts = `<option value="">Usar disciplineId do JSON</option>` +
        getAllEditalDisciplines().map(d => `<option value="${d.id}">${UI.esc(d.short)} — ${UI.esc(d.name)}</option>`).join("");

      UI.openModal("📥 Importar Questões JSON no Banco", `
        <div class="space-y-3">
          <div class="flex flex-wrap justify-between gap-2">
            <select id="bqImpDisc" class="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold">${discOpts}</select>
            <div class="flex gap-1.5">
              <button onclick="BancoModule.copyTemplate()" class="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-bold">📋 Modelo</button>
              <button onclick="BancoModule.downloadTemplate()" class="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-bold">⬇️ .json</button>
            </div>
          </div>
          <input type="file" accept=".json,application/json" onchange="BancoModule.handleFile(event)" class="w-full text-xs file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-brand-600 file:text-white file:font-bold" />
          <textarea id="bqImpText" rows="10" placeholder='Cole aqui { "questoes": [...] } ou array [...]' class="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs"></textarea>
          <button onclick="BancoModule.submitImport()" class="w-full py-2.5 rounded-xl bg-brand-600 text-white text-xs font-extrabold">✅ Importar para o Banco</button>
        </div>
      `);
    },

    handleFile(e) {
      const f = e.target.files?.[0]; if (!f) return;
      const r = new FileReader();
      r.onload = () => { const el = document.getElementById("bqImpText"); if (el) el.value = r.result || ""; };
      r.readAsText(f, "UTF-8");
    },

    submitImport() {
      const raw = document.getElementById("bqImpText")?.value.trim();
      const defaultDisc = document.getElementById("bqImpDisc")?.value || "";
      if (!raw) return UI.toast("Cole o JSON ou selecione um arquivo.", "warn");
      try {
        const parsed = JSON.parse(raw);
        const list = Array.isArray(parsed) ? parsed : (parsed.questoes || parsed.questions || []);
        if (!list.length) throw new Error("Nenhuma questão encontrada no JSON.");

        const existingKeys = new Set(bq().questions.map(q => q.enunciado.toLowerCase().trim()));
        let added = 0, skipped = 0;

        list.forEach(item => {
          const q = normalizeQuestion({ ...item, disciplineId: item.disciplineId || defaultDisc || "portugues" });
          const k = q.enunciado.toLowerCase().trim();
          if (existingKeys.has(k)) { skipped++; return; }
          existingKeys.add(k);
          bq().questions.push(q);
          added++;
        });

        persistState(true);
        UI.closeModal();
        UI.toast(`${added} questão(ões) adicionada(s) ao Banco!${skipped ? ` (${skipped} duplicada(s))` : ""}`, "success");
        App.render();
      } catch (err) {
        UI.toast("Erro no JSON: " + err.message, "error");
      }
    },

    copyTemplate: () => UI.copyText(JSON.stringify(BANCO_JSON_TEMPLATE, null, 2), "Modelo JSON do Banco copiado!"),
    downloadTemplate: () => UI.downloadJson(BANCO_JSON_TEMPLATE, "modelo_banco_questoes_tjsp.json"),

    startSession() {
      const list = getFilteredQuestions();
      if (!list.length) return UI.toast("Nenhuma questão neste filtro.", "warn");
      session = { questions: [...list], idx: 0, answered: false, selectedIdx: null, correct: 0, finished: false };
      App.render();
    },

    startFromIndex(idx) {
      const list = getFilteredQuestions();
      if (!list.length) return;
      session = { questions: list.slice(idx), idx: 0, answered: false, selectedIdx: null, correct: 0, finished: false };
      App.render();
    },

    answer(i) {
      if (!session || session.answered) return;
      const q = session.questions[session.idx];
      session.answered = true;
      session.selectedIdx = i;
      const ok = i === q.respostaCorreta;
      if (ok) session.correct++;

      const prev = bq().history[q.id] || { attempts: 0 };
      bq().history[q.id] = { correct: ok, attempts: prev.attempts + 1, lastAt: Date.now() };
      UI.touchStreak(ok ? 10 : 2);
      persistState(true);
      App.render();
    },

    next() {
      if (!session) return;
      if (session.idx + 1 < session.questions.length) {
        session.idx++; session.answered = false; session.selectedIdx = null;
      } else {
        session.finished = true;
      }
      App.render();
    },

    exitSession() { session = null; App.render(); }
  };
})();