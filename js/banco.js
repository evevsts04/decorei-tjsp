// =========================================================
// js/banco.js — Módulo 4: Banco de Questões (TJ-SP / VUNESP)
// 100% Independente • Conectado ao state.banco
// Compatível com o padrão de blocos JSON (alternativas obj a–e, gabarito,
// comentario, trailId, trailOrder, trailTitle, artigos[]) + Lote Multi-Arquivo
// =========================================================

window.BancoModule = (() => {
  const BANCO_JSON_TEMPLATE = [
    {
      id: "q_cf88_01_01",
      disciplineId: "cf88",
      disciplineName: "Constituição Federal de 1988",
      trailId: "tr_cf88_exemplo",
      trailOrder: 1,
      trailTitle: "TÍTULO I — DOS PRINCÍPIOS FUNDAMENTAIS",
      artigos: ["Art. 1", "Art. 2", "Art. 3", "Art. 4"],
      dificuldade: "Média",
      enunciado: "Assinale a alternativa que apresenta corretamente um fundamento da República Federativa do Brasil (art. 1º, CF/88).",
      alternativas: {
        a: "Dignidade da pessoa humana.",
        b: "Erradicação da pobreza e da marginalização.",
        c: "Solução pacífica dos conflitos.",
        d: "Prevalência dos direitos humanos.",
        e: "Garantia do desenvolvimento nacional."
      },
      gabarito: "a",
      comentario: "Gabarito: A. Art. 1º, III da CF/88 (dignidade da pessoa humana = fundamento)."
    }
  ];

  // Estado de interface e filtros
  const filters = {
    disciplineId: "all",
    trailId: "all",
    dificuldade: "all",
    status: "all", // all | unseen | wrong | right | fav
    search: ""
  };

  let runner = null; // { questions, idx, answered, selectedIdx, correct, sessionTotal }

  const bq = () => state.banco;
  const getAllDiscs = () => [
    ...(state.leiSeca?.disciplines || []),
    ...(state.basicos?.disciplines || [])
  ];
  const getDisc = (id, fallbackName = "") => {
    const found = getAllDiscs().find(d => d.id === id);
    if (found) return found;
    return { id: id || "geral", name: fallbackName || id || "Geral", short: fallbackName || id || "Geral", color: "slate" };
  };

  function formatRichText(str) {
    return UI.esc(str ?? "")
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/\n/g, "<br>");
  }

  function normalizeDifficulty(raw) {
    const s = String(raw || "Média").trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    if (s.startsWith("fac")) return "Fácil";
    if (s.startsWith("dif")) return "Difícil";
    return "Média";
  }

  function extractOptionsArray(rawOpts) {
    if (Array.isArray(rawOpts)) {
      return rawOpts.map(o => String(o ?? "").trim()).filter(Boolean);
    }
    if (rawOpts && typeof rawOpts === "object") {
      // Ordena chaves a, b, c, d, e (case-insensitive)
      const keys = Object.keys(rawOpts).sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase(), "pt-BR"));
      return keys.map(k => String(rawOpts[k] ?? "").trim()).filter(Boolean);
    }
    return [];
  }

  function normalizeQuestion(raw) {
    if (!raw || typeof raw !== "object") throw new Error("Item inválido no JSON.");

    const enunciado = String(raw.enunciado || raw.question || raw.texto || "").trim();
    const opcoes = extractOptionsArray(raw.alternativas || raw.opcoes || raw.options);
    if (!enunciado) throw new Error("Questão sem 'enunciado'.");
    if (opcoes.length < 2 || opcoes.length > 5) throw new Error("Cada questão deve ter entre 2 e 5 alternativas.");

    let ans = raw.respostaCorreta ?? raw.gabarito ?? raw.answer ?? 0;
    if (typeof ans === "string") {
      const letter = ans.trim().toUpperCase().replace(/[^A-E0-9]/g, "");
      ans = /^[A-E]$/.test(letter) ? letter.charCodeAt(0) - 65 : Number(letter);
    }
    if (!Number.isInteger(ans) || ans < 0 || ans >= opcoes.length) {
      throw new Error(`'gabarito' inválido na questão ${raw.id || "(sem id)"} (use a–e ou 0–4).`);
    }

    const letter = String.fromCharCode(65 + ans);
    const artigos = Array.isArray(raw.artigos)
      ? raw.artigos.map(a => String(a).trim()).filter(Boolean)
      : (raw.artigoRef ? [String(raw.artigoRef).trim()] : []);

    const trailTitle = String(raw.trailTitle || raw.tituloTrilha || raw.assunto || raw.topico || "").trim();
    const disciplineId = String(raw.disciplineId || raw.disciplina || "geral").trim();
    const disciplineName = String(raw.disciplineName || getDisc(disciplineId).name).trim();
    const comentario = String(raw.comentario || raw.justificativa || raw.fundamentacao || raw.explicacao || "").trim();

    return {
      id: String(raw.id || `bq_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`).trim(),
      disciplineId,
      disciplineName,
      trailId: String(raw.trailId || "").trim(),
      trailOrder: raw.trailOrder !== undefined && raw.trailOrder !== null ? Number(raw.trailOrder) : null,
      trailTitle,
      assunto: trailTitle || (artigos.length ? artigos.join(", ") : "Geral"),
      artigos,
      dificuldade: normalizeDifficulty(raw.dificuldade),
      enunciado,
      opcoes,
      respostaCorreta: ans,
      correcao: String(raw.correcao || `Gabarito: ${letter}`).trim(),
      justificativa: comentario,
      dicaBanca: String(raw.dicaBanca || raw.dica || "").trim()
    };
  }

  function extractQuestionsList(parsed) {
    if (Array.isArray(parsed)) return parsed;
    if (Array.isArray(parsed.questoes)) return parsed.questoes;
    if (Array.isArray(parsed.questions)) return parsed.questions;
    if (Array.isArray(parsed.trilhas)) {
      const flat = [];
      parsed.trilhas.forEach(tr => {
        const qs = tr.questoes || tr.questions || [];
        qs.forEach(q => flat.push({
          ...q,
          disciplineId: q.disciplineId || tr.disciplineId || parsed.disciplineId || "geral",
          trailId: q.trailId || tr.trailId || tr.id || "",
          trailOrder: q.trailOrder ?? tr.order ?? null,
          trailTitle: q.trailTitle || tr.title || tr.titulo || ""
        }));
      });
      return flat;
    }
    return [];
  }

  function importPayloads(payloads, mode = "append") {
    let added = 0, updated = 0, skippedDup = 0, filesProcessed = 0;
    const errors = [];

    const base = mode === "replace" ? [] : [...(bq().questions || [])];
    const idIndex = new Map(base.map((q, idx) => [q.id, idx]));
    const textKeys = new Set(base.map(q => q.enunciado.toLowerCase().trim()));

    payloads.forEach(({ name, text }) => {
      try {
        const parsed = JSON.parse(text);
        const list = extractQuestionsList(parsed);
        if (!list.length) throw new Error("Nenhuma questão encontrada.");
        filesProcessed++;

        list.forEach(raw => {
          try {
            const q = normalizeQuestion(raw);
            if (idIndex.has(q.id)) {
              if (mode === "update") {
                base[idIndex.get(q.id)] = q;
                updated++;
              } else {
                skippedDup++;
              }
              return;
            }
            const tKey = q.enunciado.toLowerCase().trim();
            if (textKeys.has(tKey)) {
              skippedDup++;
              return;
            }
            idIndex.set(q.id, base.length);
            textKeys.add(tKey);
            base.push(q);
            added++;
          } catch (err) {
            errors.push(err.message);
          }
        });
      } catch (err) {
        errors.push(`${name || "JSON"}: ${err.message}`);
      }
    });

    if (added > 0 || updated > 0 || mode === "replace") {
      bq().questions = base;
      persistState(true, true);
    }
    return { filesProcessed, added, updated, skippedDup, errors };
  }

  // =========================================================
  // FILTRAGEM DE QUESTÕES
  // =========================================================
  function getFilteredQuestions() {
    const all = bq().questions || [];
    const hist = bq().history || {};
    const favs = bq().favorites || {};
    const term = filters.search.trim().toLowerCase();

    return all.filter(q => {
      if (filters.disciplineId !== "all" && q.disciplineId !== filters.disciplineId) return false;
      if (filters.trailId !== "all") {
        const qTrailKey = q.trailId || q.trailTitle || "";
        if (qTrailKey !== filters.trailId) return false;
      }
      if (filters.dificuldade !== "all" && normalizeDifficulty(q.dificuldade) !== filters.dificuldade) return false;

      const rec = hist[q.id];
      if (filters.status === "unseen" && rec) return false;
      if (filters.status === "wrong" && (!rec || rec.correct)) return false;
      if (filters.status === "right" && (!rec || !rec.correct)) return false;
      if (filters.status === "fav" && !favs[q.id]) return false;

      if (term) {
        const hay = `${q.id} ${q.enunciado} ${q.trailTitle || ""} ${(q.artigos || []).join(" ")} ${q.justificativa || ""}`.toLowerCase();
        if (!hay.includes(term)) return false;
      }
      return true;
    });
  }

  function getAvailableDisciplines() {
    const map = new Map();
    (bq().questions || []).forEach(q => {
      const id = q.disciplineId || "geral";
      if (!map.has(id)) {
        const d = getDisc(id, q.disciplineName);
        map.set(id, { id, label: d.short || d.name, count: 0 });
      }
      map.get(id).count++;
    });
    return Array.from(map.values()).sort((a, b) => a.label.localeCompare(b.label, "pt-BR"));
  }

  function getAvailableTrails() {
    const map = new Map();
    (bq().questions || []).forEach(q => {
      if (filters.disciplineId !== "all" && q.disciplineId !== filters.disciplineId) return;
      const key = q.trailId || q.trailTitle;
      if (!key) return;
      if (!map.has(key)) {
        const prefix = q.trailOrder ? `#${q.trailOrder} ` : "";
        map.set(key, {
          key,
          order: q.trailOrder || 999,
          label: `${prefix}${q.trailTitle || q.assunto || key}`,
          count: 0
        });
      }
      map.get(key).count++;
    });
    return Array.from(map.values()).sort((a, b) => a.order - b.order || a.label.localeCompare(b.label, "pt-BR"));
  }

  // =========================================================
  // RENDERIZAÇÃO PRINCIPAL
  // =========================================================
  function render(container) {
    if (runner) return renderRunner(container);

    const all = bq().questions || [];
    const hist = bq().history || {};
    const favs = bq().favorites || {};
    const filtered = getFilteredQuestions();

    const totalAnswered = Object.keys(hist).length;
    const totalCorrect = Object.values(hist).filter(r => !!r.correct).length;
    const accPct = totalAnswered ? Math.round((totalCorrect / totalAnswered) * 100) : 0;

    const discOpts = `<option value="all">Todas as Disciplinas (${all.length})</option>` +
      getAvailableDisciplines().map(d => `<option value="${UI.esc(d.id)}" ${filters.disciplineId === d.id ? "selected" : ""}>${UI.esc(d.label)} (${d.count})</option>`).join("");

    const trailList = getAvailableTrails();
    const trailOpts = `<option value="all">Todas as Trilhas / Assuntos</option>` +
      trailList.map(t => `<option value="${UI.esc(t.key)}" ${filters.trailId === t.key ? "selected" : ""}>${UI.esc(t.label.slice(0, 65))} (${t.count})</option>`).join("");

    const previewHtml = filtered.length ? filtered.slice(0, 30).map((q, idx) => {
      const disc = getDisc(q.disciplineId, q.disciplineName);
      const rec = hist[q.id];
      const isFav = !!favs[q.id];
      const diffCls = q.dificuldade === "Difícil"
        ? "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300"
        : q.dificuldade === "Fácil"
          ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
          : "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300";

      return `
        <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-2 shadow-sm">
          <div class="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold">
            <div class="flex flex-wrap items-center gap-1.5">
              <span class="px-2 py-0.5 rounded-full bg-brand-100 text-brand-800 dark:bg-brand-950 dark:text-brand-300">${UI.esc(disc.short)}</span>
              ${q.trailOrder ? `<span class="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">Trilha #${q.trailOrder}</span>` : ""}
              ${(q.artigos || []).length ? `<span class="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">${UI.esc(q.artigos.slice(0, 4).join(", "))}${q.artigos.length > 4 ? "…" : ""}</span>` : ""}
              <span class="px-2 py-0.5 rounded-full ${diffCls}">${UI.esc(q.dificuldade)}</span>
              ${rec ? `<span class="px-2 py-0.5 rounded-full ${rec.correct ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"}">${rec.correct ? "✅ Acertou" : "❌ Errou"}</span>` : ""}
            </div>
            <div class="flex items-center gap-1.5">
              <button onclick="BancoModule.toggleFavorite('${q.id}')" title="Favoritar" class="text-sm">${isFav ? "⭐" : "☆"}</button>
              <button onclick="BancoModule.startSingle('${q.id}')" class="px-2.5 py-1 rounded-lg bg-brand-600 text-white text-[11px] font-extrabold">Resolver</button>
              <button onclick="BancoModule.deleteQuestion('${q.id}')" title="Excluir questão" class="text-slate-400 hover:text-rose-600 p-1">🗑️</button>
            </div>
          </div>
          ${q.trailTitle ? `<div class="text-[11px] font-semibold text-slate-500 truncate">${UI.esc(q.trailTitle)}</div>` : ""}
          <div class="text-xs sm:text-sm text-slate-800 dark:text-slate-200 line-clamp-3">${formatRichText(q.enunciado)}</div>
        </div>
      `;
    }).join("") : `
      <div class="bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center space-y-3">
        <div class="text-3xl">🎯</div>
        <div class="font-extrabold text-sm">${all.length ? "Nenhuma questão encontrada com os filtros atuais" : "Seu Banco de Questões está vazio"}</div>
        <p class="text-xs text-slate-500">Importe arquivos JSON em lote (ex.: <code>bloco_01_cf88_cp.json</code>) para começar a treinar.</p>
        <button onclick="BancoModule.openImportModal()" class="px-4 py-2 rounded-xl bg-brand-600 text-white text-xs font-extrabold">📥 Importar Blocos JSON</button>
      </div>
    `;

    container.innerHTML = `
      <div class="space-y-5">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="font-black text-xl sm:text-2xl">🎯 Banco de Questões — TJ-SP</h2>
            <p class="text-xs text-slate-500 dark:text-slate-400">Importação em lote multi-arquivo, filtros por disciplina/trilha/dificuldade e treino focado VUNESP.</p>
          </div>
          <div class="flex flex-wrap gap-2">
            <button onclick="BancoModule.openImportModal()" class="px-3.5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-extrabold shadow">📥 Importar Lote JSON</button>
            ${all.length ? `<button onclick="BancoModule.openManageModal()" class="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold">⚙️ Gerenciar</button>` : ""}
          </div>
        </div>

        <div class="grid grid-cols-3 gap-2.5 sm:gap-3">
          <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5">
            <div class="text-[11px] font-bold text-slate-500">Total no Banco</div>
            <div class="text-lg sm:text-xl font-black mt-0.5">${all.length}</div>
          </div>
          <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5">
            <div class="text-[11px] font-bold text-slate-500">Resolvidas</div>
            <div class="text-lg sm:text-xl font-black mt-0.5 text-brand-600 dark:text-brand-400">${totalAnswered}</div>
          </div>
          <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5">
            <div class="text-[11px] font-bold text-slate-500">Aproveitamento</div>
            <div class="text-lg sm:text-xl font-black mt-0.5 ${accPct >= 75 ? "text-emerald-600" : "text-indigo-600"}">${accPct}%</div>
          </div>
        </div>

        <!-- Filtros + Iniciar Bateria -->
        <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            <select onchange="BancoModule.setFilter('disciplineId', this.value)" class="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold">${discOpts}</select>
            <select onchange="BancoModule.setFilter('trailId', this.value)" class="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold">${trailOpts}</select>
            <select onchange="BancoModule.setFilter('dificuldade', this.value)" class="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold">
              <option value="all" ${filters.dificuldade === "all" ? "selected" : ""}>Todas Dificuldades</option>
              <option value="Fácil" ${filters.dificuldade === "Fácil" ? "selected" : ""}>🟢 Fácil</option>
              <option value="Média" ${filters.dificuldade === "Média" ? "selected" : ""}>🟡 Média</option>
              <option value="Difícil" ${filters.dificuldade === "Difícil" ? "selected" : ""}>🔴 Difícil</option>
            </select>
            <select onchange="BancoModule.setFilter('status', this.value)" class="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold">
              <option value="all" ${filters.status === "all" ? "selected" : ""}>Todos os Status</option>
              <option value="unseen" ${filters.status === "unseen" ? "selected" : ""}>🆕 Não resolvidas</option>
              <option value="wrong" ${filters.status === "wrong" ? "selected" : ""}>❌ Erradas</option>
              <option value="right" ${filters.status === "right" ? "selected" : ""}>✅ Acertadas</option>
              <option value="fav" ${filters.status === "fav" ? "selected" : ""}>⭐ Favoritas</option>
            </select>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <input type="text" value="${UI.esc(filters.search)}" oninput="BancoModule.setSearch(this.value)" placeholder="Buscar por artigo (ex: Art. 312), palavra-chave ou ID..." class="flex-1 min-w-[200px] px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs" />
            <button ${!filtered.length ? "disabled" : ""} onclick="BancoModule.startBattery(false)" class="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 disabled:opacity-40 text-white text-xs font-extrabold shadow">🚀 Treinar (${filtered.length})</button>
            <button ${!filtered.length ? "disabled" : ""} onclick="BancoModule.startBattery(true)" class="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white text-xs font-extrabold">🔀 Embaralhar</button>
          </div>
        </div>

        <div class="space-y-2.5">
          ${previewHtml}
          ${filtered.length > 30 ? `<div class="text-center text-xs text-slate-500 py-2">Exibindo 30 de <b>${filtered.length}</b> questões filtradas. Clique em <b>🚀 Treinar</b> para resolver todas em sequência.</div>` : ""}
        </div>
      </div>
    `;
  }

  // =========================================================
  // PLAYER DE RESOLUÇÃO DE QUESTÕES
  // =========================================================
  function renderRunner(container) {
    if (runner.finished) {
      const pct = runner.questions.length ? Math.round((runner.correct / runner.questions.length) * 100) : 0;
      container.innerHTML = `
        <div class="max-w-lg mx-auto bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 text-center space-y-4">
          <div class="text-5xl">${pct >= 80 ? "🏆" : "🎯"}</div>
          <h2 class="font-extrabold text-lg">Bateria Finalizada!</h2>
          <div class="text-4xl font-black text-brand-600">${pct}%</div>
          <p class="text-xs text-slate-500">Você acertou <b>${runner.correct}</b> de <b>${runner.questions.length}</b> questão(ões).</p>
          <button onclick="BancoModule.exitRunner()" class="px-5 py-2.5 rounded-xl bg-brand-600 text-white text-xs font-extrabold">Voltar ao Banco</button>
        </div>
      `;
      return;
    }

    const q = runner.questions[runner.idx];
    const disc = getDisc(q.disciplineId, q.disciplineName);
    const isFav = !!(bq().favorites || {})[q.id];

    const optsHtml = q.opcoes.map((opt, i) => {
      let cls = "border-slate-200 dark:border-slate-700 hover:border-brand-500";
      if (runner.answered) {
        if (i === q.respostaCorreta) cls = "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50";
        else if (i === runner.selectedIdx) cls = "border-rose-500 bg-rose-50 dark:bg-rose-950/50";
        else cls = "border-slate-200 dark:border-slate-800 opacity-60";
      }
      return `
        <button ${runner.answered ? "disabled" : ""} onclick="BancoModule.answer(${i})" class="w-full text-left p-3.5 rounded-xl border-2 flex gap-3 transition ${cls}">
          <span class="w-6 h-6 shrink-0 rounded-lg bg-slate-100 dark:bg-slate-800 font-black text-xs flex items-center justify-center">${String.fromCharCode(65 + i)}</span>
          <span class="text-sm">${formatRichText(opt)}</span>
        </button>
      `;
    }).join("");

    let fbHtml = "";
    if (runner.answered) {
      const ok = runner.selectedIdx === q.respostaCorreta;
      const rightLetter = String.fromCharCode(65 + q.respostaCorreta);
      fbHtml = `
        <div class="mt-4 space-y-3">
          <div class="p-4 rounded-2xl border ${ok ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300" : "bg-rose-50 dark:bg-rose-950/40 border-rose-300"} text-xs space-y-1.5">
            <div class="font-extrabold text-sm">${ok ? "✅ Resposta Correta!" : `❌ Incorreta — Gabarito: ${rightLetter}`}</div>
            ${q.justificativa ? `<div class="leading-relaxed text-slate-700 dark:text-slate-200">${formatRichText(q.justificativa)}</div>` : ""}
            ${q.dicaBanca ? `<div class="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 font-semibold">💡 Dica VUNESP: ${formatRichText(q.dicaBanca)}</div>` : ""}
          </div>
          <button onclick="BancoModule.next()" class="w-full py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-extrabold text-sm">
            ${runner.idx + 1 < runner.questions.length ? "Próxima Questão →" : "Finalizar Bateria 🏁"}
          </button>
        </div>
      `;
    }

    container.innerHTML = `
      <div class="max-w-3xl mx-auto space-y-4">
        <div class="flex justify-between items-center">
          <button onclick="BancoModule.exitRunner()" class="px-3 py-1.5 rounded-xl bg-slate-200/70 dark:bg-slate-800 text-xs font-bold">✕ Sair</button>
          <span class="text-xs font-extrabold">Questão ${runner.idx + 1} de ${runner.questions.length}</span>
          <button onclick="BancoModule.toggleFavorite('${q.id}')" class="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold">${isFav ? "⭐ Favorita" : "☆ Favoritar"}</button>
        </div>

        <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-6 space-y-4">
          <div class="flex flex-wrap gap-1.5 text-[11px] font-bold">
            <span class="px-2 py-0.5 rounded-full bg-brand-100 text-brand-800 dark:bg-brand-950 dark:text-brand-300">${UI.esc(disc.short)}</span>
            ${q.trailOrder ? `<span class="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800">Trilha #${q.trailOrder}</span>` : ""}
            ${(q.artigos || []).length ? `<span class="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">${UI.esc(q.artigos.join(", "))}</span>` : ""}
            <span class="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800">${UI.esc(q.dificuldade)}</span>
          </div>
          ${q.trailTitle ? `<div class="text-[11px] font-semibold text-slate-500">${UI.esc(q.trailTitle)}</div>` : ""}
          <div class="text-sm sm:text-base leading-relaxed">${formatRichText(q.enunciado)}</div>
          <div class="space-y-2">${optsHtml}</div>
          ${fbHtml}
        </div>
      </div>
    `;
  }

  return {
    render,

    setFilter(key, val) {
      filters[key] = val;
      if (key === "disciplineId") filters.trailId = "all";
      App.render();
    },

    setSearch(val) {
      filters.search = val;
      App.render();
    },

    toggleFavorite(qId) {
      if (!bq().favorites) bq().favorites = {};
      if (bq().favorites[qId]) delete bq().favorites[qId];
      else bq().favorites[qId] = true;
      persistState(true, false);
      App.render();
    },

    openImportModal() {
      UI.openModal("📥 Importar Blocos JSON — Banco de Questões", `
        <div class="space-y-3">
          <div class="p-3 rounded-xl bg-brand-50 dark:bg-brand-950/40 text-xs text-brand-900 dark:text-brand-200">
            Compatível com blocos de questões (<code>bloco_01_cf88_cp.json</code>): aceita array direto ou <code>{ questoes }</code>, <code>alternativas</code> em objeto (<code>a–e</code>) ou lista, <code>gabarito</code>, <code>comentario</code>, <code>artigos[]</code> e <code>trailTitle</code>.
          </div>
          <div class="flex flex-wrap justify-between items-center gap-2">
            <select id="bqImpMode" class="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold">
              <option value="append">Adicionar novas (ignorar duplicadas)</option>
              <option value="update">Adicionar + Atualizar mesmo ID</option>
              <option value="replace">Substituir todo o Banco</option>
            </select>
            <div class="flex gap-1.5">
              <button onclick="BancoModule.copyTemplate()" class="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-bold">📋 Modelo</button>
              <button onclick="BancoModule.downloadTemplate()" class="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-bold">⬇️ .json</button>
            </div>
          </div>
          <div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1.5">
            <label class="block text-xs font-extrabold">⚡ Selecionar um ou vários arquivos .json de uma vez:</label>
            <input type="file" accept=".json,application/json" multiple onchange="BancoModule.handleMultiFiles(event)" class="w-full text-xs file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-brand-600 file:text-white file:font-bold" />
          </div>
          <textarea id="bqImpText" rows="8" placeholder="Ou cole aqui o JSON do bloco de questões..." class="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs"></textarea>
          <button onclick="BancoModule.submitImportText()" class="w-full py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-extrabold">✅ Importar JSON Colado e Sincronizar</button>
        </div>
      `);
    },

    async handleMultiFiles(e) {
      const files = e.target.files;
      if (!files || !files.length) return;
      try {
        const mode = document.getElementById("bqImpMode")?.value || "append";
        const payloads = await UI.readFilesAsText(files);
        const res = importPayloads(payloads, mode);
        UI.closeModal();
        UI.toast(`${res.added} adicionada(s)${res.updated ? `, ${res.updated} atualizada(s)` : ""}${res.skippedDup ? ` (${res.skippedDup} dup.)` : ""}!`, (res.added || res.updated) ? "success" : "warn");
        App.render();
      } catch (err) {
        UI.toast("Erro ao ler arquivos: " + err.message, "error");
      }
    },

    submitImportText() {
      const raw = document.getElementById("bqImpText")?.value.trim();
      if (!raw) return UI.toast("Cole o JSON ou selecione os arquivos acima.", "warn");
      const mode = document.getElementById("bqImpMode")?.value || "append";
      const res = importPayloads([{ name: "Texto", text: raw }], mode);
      UI.closeModal();
      UI.toast(`${res.added} adicionada(s)${res.updated ? `, ${res.updated} atualizada(s)` : ""}${res.skippedDup ? ` (${res.skippedDup} dup.)` : ""}!`, (res.added || res.updated) ? "success" : "warn");
      App.render();
    },

    openManageModal() {
      UI.openModal("⚙️ Gerenciar Banco de Questões", `
        <div class="space-y-3 text-xs">
          <div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
            Total de questões: <b>${(bq().questions || []).length}</b> • Histórico registrado: <b>${Object.keys(bq().history || {}).length}</b>
          </div>
          <button onclick="BancoModule.clearHistory()" class="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-extrabold">🧹 Limpar Apenas Histórico de Acertos/Erros</button>
          <button onclick="BancoModule.clearAllQuestions()" class="w-full py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-extrabold">🗑️ Excluir Todas as Questões do Banco</button>
        </div>
      `);
    },

    clearHistory() {
      if (!confirm("Zerar o histórico de acertos/erros do Banco de Questões?")) return;
      bq().history = {};
      persistState(true, true);
      UI.closeModal();
      UI.toast("Histórico do banco zerado!", "info");
      App.render();
    },

    async clearAllQuestions() {
      if (!confirm("Excluir TODAS as questões do Banco? (Suas trilhas de Lei Seca e Básicos não serão afetadas)")) return;
      const ids = (bq().questions || []).map(q => q.id);
      bq().questions = [];
      bq().history = {};
      bq().favorites = {};
      if (window.CloudSync?.deleteCloudDoc) {
        for (const id of ids) CloudSync.deleteCloudDoc("banco_questoes", id);
      }
      persistState(true, true);
      UI.closeModal();
      UI.toast("Banco de questões limpo!", "info");
      App.render();
    },

    deleteQuestion(id) {
      if (!confirm("Excluir esta questão do banco?")) return;
      bq().questions = (bq().questions || []).filter(q => q.id !== id);
      delete bq().history[id];
      delete bq().favorites[id];
      if (window.CloudSync?.deleteCloudDoc) CloudSync.deleteCloudDoc("banco_questoes", id);
      persistState(true, true);
      App.render();
    },

    copyTemplate: () => UI.copyText(JSON.stringify(BANCO_JSON_TEMPLATE, null, 2), "Modelo JSON do Banco copiado!"),
    downloadTemplate: () => UI.downloadJson(BANCO_JSON_TEMPLATE, "modelo_bloco_banco_questoes.json"),

    startSingle(qId) {
      const q = (bq().questions || []).find(x => x.id === qId);
      if (!q) return;
      runner = { questions: [q], idx: 0, answered: false, selectedIdx: null, correct: 0, finished: false };
      App.render();
    },

    startBattery(shuffle = false) {
      const list = getFilteredQuestions();
      if (!list.length) return UI.toast("Nenhuma questão no filtro atual.", "warn");
      const questions = shuffle ? [...list].sort(() => Math.random() - 0.5) : list;
      runner = { questions, idx: 0, answered: false, selectedIdx: null, correct: 0, finished: false };
      App.render();
    },

    answer(optIdx) {
      if (!runner || runner.answered) return;
      const q = runner.questions[runner.idx];
      runner.answered = true;
      runner.selectedIdx = optIdx;
      const ok = optIdx === q.respostaCorreta;
      if (ok) { runner.correct++; UI.touchStreak(10); }
      else UI.touchStreak(2);

      if (!bq().history) bq().history = {};
      const prev = bq().history[q.id] || { attempts: 0, hits: 0 };
      bq().history[q.id] = {
        attempts: (prev.attempts || 0) + 1,
        hits: (prev.hits || 0) + (ok ? 1 : 0),
        correct: ok,
        lastAnswer: optIdx,
        lastAt: Date.now()
      };
      persistState(true, false);
      App.render();
    },

    next() {
      if (!runner) return;
      if (runner.idx + 1 < runner.questions.length) {
        runner.idx++;
        runner.answered = false;
        runner.selectedIdx = null;
      } else {
        runner.finished = true;
        persistState(true, true);
      }
      App.render();
    },

    exitRunner() {
      runner = null;
      App.render();
    }
  };
})();
