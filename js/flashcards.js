// =========================================================
// js/flashcards.js — Módulo 3: Flashcards (Básicos + Manuais)
// 100% Independente • Conectado ao state.flashcards
// Criação Manual Rápida + Colagem Ctrl+C/Ctrl+V + SRS próprio
// =========================================================

window.FlashcardsModule = (() => {
  const FLASHCARDS_JSON_TEMPLATE = {
    modelo: "Flashcards — TJSP Escrevente",
    flashcards: [
      {
        disciplineId: "portugues",
        caderno: "Crase e Regência",
        frente: "Quando a crase é FACULTATIVA segundo a norma culta?",
        verso: "1) Antes de pronome possessivo feminino singular; 2) Antes de nome próprio feminino; 3) Depois da preposição 'até'.",
        dica: "Mnemônico VUNESP: 'Até Minha Maria' (até / minha / Maria)."
      },
      {
        disciplineId: "manual",
        caderno: "Anotações Pessoais",
        frente: "Qual o prazo geral de recurso no CPC/15 (exceto embargos de declaração)?",
        verso: "15 dias úteis (Embargos de Declaração = 5 dias úteis).",
        dica: "Art. 1.003, § 5º, CPC."
      }
    ]
  };

  let filterDisc = "all";
  let filterSearch = "";
  let session = null;

  const fc = () => state.flashcards;
  const basicDiscs = () => state.basicos?.disciplines || [];
  const leiDiscs = () => state.leiSeca?.disciplines || [];

  const MANUAL_DISC = { id: "manual", name: "Caderno Manual / Livre", short: "📝 Manual", color: "emerald" };

  function getAllSelectableDiscs() {
    return [MANUAL_DISC, ...basicDiscs(), ...leiDiscs()];
  }

  function getDisc(id) {
    if (id === "manual") return MANUAL_DISC;
    return getAllSelectableDiscs().find(d => d.id === id) || { id, name: id || "Manual", short: id || "Manual", color: "slate" };
  }

  // =========================================================
  // 1. MOTOR SRS PRÓPRIO DOS FLASHCARDS
  // =========================================================
  function isDue(card) {
    const rec = fc().srs[card.id];
    if (!rec) return true;
    return rec.nextReview <= UI.nowMs();
  }

  function getDueCards(discId = "all") {
    return fc().cards
      .filter(c => (discId === "all" || c.disciplineId === discId) && isDue(c))
      .sort((a, b) => (fc().srs[a.id]?.nextReview || 0) - (fc().srs[b.id]?.nextReview || 0));
  }

  function getDueCount() {
    return getDueCards("all").length;
  }

  function rateCard(cardId, quality) {
    const now = UI.nowMs();
    const prev = fc().srs[cardId] || { reps: 0, intervalDays: 0 };
    let reps = prev.reps || 0;
    let intervalDays = 1;

    if (quality === "again") {
      reps = 0;
      intervalDays = 0;
      UI.touchStreak(2);
    } else if (quality === "hard") {
      reps = Math.max(1, reps);
      intervalDays = 1;
      UI.touchStreak(5);
    } else if (quality === "good") {
      reps = reps + 1;
      intervalDays = reps === 1 ? 2 : reps === 2 ? 4 : Math.min(30, Math.round((prev.intervalDays || 4) * 1.8));
      UI.touchStreak(8);
    } else if (quality === "easy") {
      reps = reps + 1;
      intervalDays = reps === 1 ? 5 : Math.min(60, Math.round((prev.intervalDays || 5) * 2.3));
      UI.touchStreak(10);
    }

    fc().srs[cardId] = {
      reps,
      intervalDays,
      lastReviewed: now,
      nextReview: now + intervalDays * 86400000
    };
    persistState(true);
  }

  // =========================================================
  // 2. PARSER CTRL+C / CTRL+V (TEXTO OU JSON)
  // =========================================================
  function parsePastedContent(rawText, defaultDiscId, defaultCaderno = "") {
    const trimmed = String(rawText || "").trim();
    if (!trimmed) throw new Error("Cole algum conteúdo antes de importar.");

    const results = [];

    if (trimmed.startsWith("[") || trimmed.startsWith("{")) {
      const parsed = JSON.parse(trimmed);
      const list = Array.isArray(parsed) ? parsed : (parsed.flashcards || parsed.cards || []);
      if (!list.length) throw new Error("Nenhum flashcard encontrado no JSON.");
      list.forEach(item => {
        const frente = String(item.frente || item.front || item.pergunta || item.titulo || "").trim();
        const verso = String(item.verso || item.back || item.resposta || item.pontoChave || "").trim();
        const dica = String(item.dica || item.tip || item.mnemonico || item.excecao || "").trim();
        if (frente && verso) {
          results.push({
            disciplineId: String(item.disciplineId || defaultDiscId || "manual").trim(),
            caderno: String(item.caderno || item.trailTitle || defaultCaderno || "").trim(),
            frente,
            verso,
            dica
          });
        }
      });
      if (!results.length) throw new Error("JSON sem campos válidos ('frente'/'verso' ou 'front'/'back').");
      return results;
    }

    if (/^(?:P|Pergunta|Frente)\s*:/im.test(trimmed) && /^(?:R|Resposta|Verso)\s*:/im.test(trimmed)) {
      const blocks = trimmed.split(/\r?\n(?=(?:P|Pergunta|Frente)\s*:)/i);
      blocks.forEach(blk => {
        const mF = blk.match(/(?:^|\n)(?:P|Pergunta|Frente)\s*:\s*([\s\S]*?)(?=\n(?:R|Resposta|Verso)\s*:)/i);
        const mV = blk.match(/(?:^|\n)(?:R|Resposta|Verso)\s*:\s*([\s\S]*?)(?=\n(?:D|Dica|Obs)\s*:|$)/i);
        const mD = blk.match(/(?:^|\n)(?:D|Dica|Obs)\s*:\s*([\s\S]*?)$/i);
        const frente = mF ? mF[1].trim() : "";
        const verso = mV ? mV[1].trim() : "";
        const dica = mD ? mD[1].trim() : "";
        if (frente && verso) {
          results.push({ disciplineId: defaultDiscId, caderno: defaultCaderno, frente, verso, dica });
        }
      });
      if (results.length) return results;
    }

    const lines = trimmed.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    for (const line of lines) {
      let parts = null;
      if (line.includes("\t")) parts = line.split("\t");
      else if (line.includes("::")) parts = line.split("::");
      else if (line.includes("|")) parts = line.split("|");
      else if (line.includes(" -> ")) parts = line.split(" -> ");
      else if (line.includes(" — ")) parts = line.split(" — ");

      if (parts && parts.length >= 2) {
        const frente = parts[0].trim();
        const verso = parts[1].trim();
        const dica = parts[2] ? parts.slice(2).join(" | ").trim() : "";
        if (frente && verso) {
          results.push({ disciplineId: defaultDiscId, caderno: defaultCaderno, frente, verso, dica });
        }
      }
    }

    if (!results.length) {
      throw new Error("Formato não reconhecido. Use 'Frente | Verso', 'Pergunta :: Resposta', tabela (TAB), blocos 'P: / R:' ou JSON.");
    }
    return results;
  }

  function addParsedCards(items) {
    const existingKeys = new Set(fc().cards.map(c => `${c.disciplineId}::${c.frente.toLowerCase().trim()}`));
    let added = 0;
    let skippedDup = 0;

    items.forEach(it => {
      const key = `${it.disciplineId}::${it.frente.toLowerCase().trim()}`;
      if (existingKeys.has(key)) { skippedDup++; return; }
      existingKeys.add(key);
      fc().cards.push({
        id: `fc_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        disciplineId: it.disciplineId || "manual",
        caderno: it.caderno || "",
        frente: it.frente,
        verso: it.verso,
        dica: it.dica || "",
        manual: it.disciplineId === "manual",
        createdAt: Date.now()
      });
      added++;
    });

    persistState(true);
    return { added, skippedDup };
  }

  // =========================================================
  // 3. RENDERIZAÇÃO PRINCIPAL E SESSÃO DE ESTUDO
  // =========================================================
  function render(container) {
    if (session) return renderSession(container);

    const allCards = fc().cards;
    const dueAll = getDueCards("all");
    const dueFiltered = getDueCards(filterDisc);

    const filtered = allCards.filter(c => {
      if (filterDisc !== "all" && c.disciplineId !== filterDisc) return false;
      if (filterSearch) {
        const s = filterSearch.toLowerCase();
        const hay = `${c.frente} ${c.verso} ${c.dica} ${c.caderno}`.toLowerCase();
        if (!hay.includes(s)) return false;
      }
      return true;
    });

    // Chips: Todas + Manuais + Conhecimentos Básicos + outras disciplinas que tenham cards
    const extraDiscIds = Array.from(new Set(
      allCards
        .map(c => c.disciplineId)
        .filter(id => id && id !== "manual" && !basicDiscs().some(b => b.id === id))
    ));

    const chipBtn = (id, label) => `
      <button onclick="FlashcardsModule.setFilterDisc('${id}')" class="px-3 py-1.5 rounded-xl text-xs font-extrabold transition ${filterDisc === id ? "bg-indigo-600 text-white shadow-sm" : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300"}">${label}</button>
    `;

    const manualCount = allCards.filter(c => c.disciplineId === "manual").length;
    const discChips = [
      chipBtn("all", `Todas (${allCards.length})`),
      chipBtn("manual", `📝 Manuais (${manualCount})`),
      ...basicDiscs().map(d => chipBtn(d.id, `${UI.esc(d.short)} (${allCards.filter(c => c.disciplineId === d.id).length})`)),
      ...extraDiscIds.map(id => {
        const d = getDisc(id);
        return chipBtn(id, `${UI.esc(d.short)} (${allCards.filter(c => c.disciplineId === id).length})`);
      })
    ].join("");

    const cardsListHtml = filtered.length ? filtered.slice(0, 80).map(c => {
      const disc = getDisc(c.disciplineId);
      const st = COLOR_STYLES[disc.color] || COLOR_STYLES.slate;
      const rec = fc().srs[c.id];
      const pending = isDue(c);

      return `
        <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-2 shadow-sm">
          <div class="flex items-start justify-between gap-2">
            <div class="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
              <span class="px-2 py-0.5 rounded-full ${st.badge}">${UI.esc(disc.short)}</span>
              ${c.caderno ? `<span class="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">📓 ${UI.esc(c.caderno)}</span>` : ""}
              <span class="px-2 py-0.5 rounded-full ${pending ? "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300" : "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"}">
                ${pending ? "⏰ Revisar Hoje" : `✓ Próx. ${UI.formatDateShort(rec?.nextReview)}`}
              </span>
            </div>
            <div class="flex items-center gap-1">
              <button onclick="FlashcardsModule.openEditCardModal('${c.id}')" title="Editar" class="p-1 text-xs text-slate-400 hover:text-brand-600">✏️</button>
              <button onclick="FlashcardsModule.deleteCard('${c.id}')" title="Excluir" class="p-1 text-xs text-slate-400 hover:text-rose-600">🗑️</button>
            </div>
          </div>
          <div class="text-sm font-extrabold text-slate-900 dark:text-slate-100 whitespace-pre-line">${UI.esc(c.frente)}</div>
          <div class="text-xs sm:text-sm text-slate-600 dark:text-slate-300 pt-1 border-t border-slate-100 dark:border-slate-800 whitespace-pre-line">${UI.esc(c.verso)}</div>
          ${c.dica ? `<div class="text-[11px] font-semibold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 px-2.5 py-1.5 rounded-lg">💡 ${UI.esc(c.dica)}</div>` : ""}
        </div>
      `;
    }).join("") : `
      <div class="col-span-full bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center space-y-3">
        <div class="text-3xl">🗂️</div>
        <div class="font-extrabold text-sm">Nenhum flashcard neste filtro</div>
        <p class="text-xs text-slate-500">Crie flashcards manualmente ou cole direto dos seus cadernos com Ctrl+V.</p>
        <div class="flex flex-wrap justify-center gap-2">
          <button onclick="FlashcardsModule.openEditCardModal()" class="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-extrabold">➕ Criar Card Manual</button>
          <button onclick="FlashcardsModule.openPasteModal()" class="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-extrabold">📋 Colar (Ctrl+V) / JSON</button>
        </div>
      </div>
    `;

    container.innerHTML = `
      <div class="space-y-5">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="font-black text-xl sm:text-2xl">🗂️ Flashcards — Básicos & Manuais</h2>
            <p class="text-xs text-slate-500 dark:text-slate-400">Crie cartões manualmente, cole dos seus cadernos (Ctrl+V) ou importe em JSON com revisão espaçada.</p>
          </div>
          <div class="flex flex-wrap gap-2">
            <button onclick="FlashcardsModule.openEditCardModal()" class="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold shadow">➕ Criar Card Manual</button>
            <button onclick="FlashcardsModule.openPasteModal()" class="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold shadow">📋 Colar (Ctrl+V) / JSON</button>
          </div>
        </div>

        <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
          <div class="space-y-0.5">
            <div class="font-extrabold text-sm">🧠 Sessão de Revisão Ativa</div>
            <div class="text-xs text-slate-500">
              Pendentes no filtro atual: <b class="text-rose-600">${dueFiltered.length}</b> • Total pendentes: <b>${dueAll.length}</b> • Total de cards: <b>${allCards.length}</b>
            </div>
          </div>
          <div class="flex flex-wrap gap-2">
            <button onclick="FlashcardsModule.startSession(true)" class="px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-extrabold shadow">
              🚀 Revisar Pendentes (${dueFiltered.length})
            </button>
            <button onclick="FlashcardsModule.startSession(false)" class="px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold">
              🔁 Treinar Todos (${filtered.length})
            </button>
          </div>
        </div>

        <div class="flex flex-wrap gap-1.5">${discChips}</div>

        <div class="flex flex-wrap items-center justify-between gap-2">
          <input type="text" value="${UI.esc(filterSearch)}" oninput="FlashcardsModule.setSearch(this.value)" placeholder="Buscar por palavra-chave ou caderno..." class="flex-1 min-w-[200px] px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs" />
          ${filtered.length ? `<button onclick="FlashcardsModule.clearFiltered()" class="px-3 py-2 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40">🗑️ Limpar Filtro</button>` : ""}
        </div>

        <div class="resp-grid-2 grid grid-cols-1 md:grid-cols-2 gap-3">${cardsListHtml}</div>
      </div>
    `;
  }

  function renderSession(container) {
    if (session.finished) {
      container.innerHTML = `
        <div class="max-w-lg mx-auto bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 text-center space-y-4 shadow-sm">
          <div class="text-5xl">🎉</div>
          <h2 class="font-extrabold text-lg">${UI.esc(session.title)}</h2>
          <p class="text-xs text-slate-500">Você revisou <b>${session.cards.length}</b> flashcard(s).</p>
          <div class="grid grid-cols-3 gap-2 text-xs">
            <div class="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40"><div class="text-rose-600 font-bold">Errei</div><div class="text-lg font-black">${session.againCount}</div></div>
            <div class="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40"><div class="text-amber-600 font-bold">Difícil</div><div class="text-lg font-black">${session.hardCount}</div></div>
            <div class="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40"><div class="text-emerald-600 font-bold">Bom/Fácil</div><div class="text-lg font-black">${session.doneCount}</div></div>
          </div>
          <button onclick="FlashcardsModule.exitSession()" class="px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-extrabold">Voltar aos Flashcards</button>
        </div>
      `;
      return;
    }

    const card = session.cards[session.idx];
    const disc = getDisc(card.disciplineId);
    const pct = Math.round(((session.idx + (session.flipped ? 1 : 0)) / session.cards.length) * 100);

    container.innerHTML = `
      <div class="max-w-2xl mx-auto space-y-4">
        <div class="flex items-center justify-between">
          <button onclick="FlashcardsModule.exitSession()" class="px-3 py-1.5 rounded-xl bg-slate-200/70 dark:bg-slate-800 text-xs font-bold">✕ Encerrar</button>
          <span class="text-xs font-extrabold text-slate-500">Card ${session.idx + 1} de ${session.cards.length}</span>
        </div>

        <div class="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
          <div class="h-full bg-indigo-600 transition-all" style="width:${pct}%"></div>
        </div>

        <div onclick="FlashcardsModule.flip()" class="cursor-pointer bg-white dark:bg-slate-900 rounded-3xl border-2 ${session.flipped ? "border-indigo-400 dark:border-indigo-600" : "border-slate-200 dark:border-slate-800"} p-6 sm:p-8 min-h-[260px] flex flex-col justify-between shadow-sm transition">
          <div class="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold">
            <span class="px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300">${UI.esc(disc.short)}${card.caderno ? ` • ${UI.esc(card.caderno)}` : ""}</span>
            <span class="text-slate-400">${session.flipped ? "VERSO (RESPOSTA)" : "FRENTE (PERGUNTA)"}</span>
          </div>

          <div class="my-6 space-y-4">
            <div class="text-base sm:text-lg font-extrabold leading-relaxed text-slate-900 dark:text-slate-100 whitespace-pre-line">${UI.esc(card.frente)}</div>

            ${session.flipped ? `
              <div class="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
                <div class="text-sm sm:text-base leading-relaxed text-emerald-800 dark:text-emerald-200 whitespace-pre-line">${UI.esc(card.verso)}</div>
                ${card.dica ? `<div class="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-xs font-semibold text-amber-900 dark:text-amber-200">💡 ${UI.esc(card.dica)}</div>` : ""}
              </div>
            ` : `
              <div class="text-center pt-4 text-xs font-bold text-slate-400">👆 Toque no cartão ou clique abaixo para ver a resposta</div>
            `}
          </div>

          <div class="text-[11px] text-slate-400 text-right">Flashcards • Revisão Ativa</div>
        </div>

        ${!session.flipped ? `
          <button onclick="FlashcardsModule.flip()" class="w-full py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-sm shadow">👁️ Mostrar Resposta</button>
        ` : `
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <button onclick="FlashcardsModule.answer('again')" class="py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold">❌ Errei<div class="text-[10px] font-normal opacity-90">Rever hoje</div></button>
            <button onclick="FlashcardsModule.answer('hard')" class="py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-extrabold">😅 Difícil<div class="text-[10px] font-normal opacity-90">1 dia</div></button>
            <button onclick="FlashcardsModule.answer('good')" class="py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-extrabold">👍 Bom<div class="text-[10px] font-normal opacity-90">2–4+ dias</div></button>
            <button onclick="FlashcardsModule.answer('easy')" class="py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold">⚡ Fácil<div class="text-[10px] font-normal opacity-90">5+ dias</div></button>
          </div>
        `}
      </div>
    `;
  }

  function buildDiscSelectOptions(selectedId) {
    const manualOpt = `<optgroup label="Criação Livre"><option value="manual" ${selectedId === "manual" ? "selected" : ""}>📝 Caderno Manual / Livre</option></optgroup>`;
    const basOpts = `<optgroup label="Conhecimentos Básicos">${basicDiscs().map(d => `<option value="${d.id}" ${selectedId === d.id ? "selected" : ""}>${UI.esc(d.short)} — ${UI.esc(d.name)}</option>`).join("")}</optgroup>`;
    const leiOpts = `<optgroup label="Lei Seca / Direito">${leiDiscs().map(d => `<option value="${d.id}" ${selectedId === d.id ? "selected" : ""}>${UI.esc(d.short)} — ${UI.esc(d.name)}</option>`).join("")}</optgroup>`;
    return manualOpt + basOpts + leiOpts;
  }

  // =========================================================
  // 4. API PÚBLICA DO MÓDULO
  // =========================================================
  return {
    render,
    getDueCount,
    setFilterDisc(id) { filterDisc = id; App.render(); },
    setSearch(v) { filterSearch = v; App.render(); },

    openPasteModal() {
      const defDisc = filterDisc !== "all" ? filterDisc : "portugues";
      const basicTrails = state.basicos?.trails || [];
      const cadernoOpts = basicTrails.map(t => `<option value="${UI.esc(t.title)}">`).join("");

      UI.openModal("📋 Colar Flashcards (Ctrl+C / Ctrl+V) ou JSON", `
        <div class="space-y-3">
          <div class="p-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-xs text-indigo-900 dark:text-indigo-200 space-y-1">
            <div class="font-extrabold">Formatos aceitos no Ctrl+V:</div>
            <div>• <code>Pergunta | Resposta | Dica opcional</code> (1 por linha)</div>
            <div>• <code>Pergunta :: Resposta</code> ou tabela colada do Word/Excel (TAB)</div>
            <div>• Blocos <code>P: ...</code> / <code>R: ...</code> / <code>D: ...</code> ou <b>JSON</b></div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <label class="block text-xs font-bold mb-1">Categoria / Disciplina</label>
              <select id="fcPasteDisc" class="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold">${buildDiscSelectOptions(defDisc)}</select>
            </div>
            <div>
              <label class="block text-xs font-bold mb-1">Caderno / Assunto</label>
              <input id="fcPasteCaderno" list="fcCadernoList" placeholder="Ex: Crase, Excel, Anotações" class="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs" />
              <datalist id="fcCadernoList">${cadernoOpts}</datalist>
            </div>
          </div>

          <div class="flex flex-wrap justify-between items-center gap-2">
            <input type="file" accept=".json,.txt" onchange="FlashcardsModule.handleFile(event)" class="text-xs" />
            <div class="flex gap-1.5">
              <button onclick="FlashcardsModule.copyTemplate()" class="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-bold">📋 Modelo JSON</button>
              <button onclick="FlashcardsModule.downloadTemplate()" class="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-bold">⬇️ .json</button>
            </div>
          </div>

          <textarea id="fcPasteArea" rows="10" placeholder="Cole aqui com Ctrl+V os trechos dos seus cadernos...&#10;&#10;Exemplo:&#10;O que é a tecla Win + D? | Minimiza todas as janelas e mostra a Área de Trabalho | VUNESP cobra muito!" class="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs"></textarea>

          <button onclick="FlashcardsModule.submitPaste()" class="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold">✅ Importar Flashcards</button>
        </div>
      `);
    },

    handleFile(e) {
      const f = e.target.files?.[0]; if (!f) return;
      const r = new FileReader();
      r.onload = () => { const el = document.getElementById("fcPasteArea"); if (el) el.value = r.result || ""; };
      r.readAsText(f, "UTF-8");
    },

    submitPaste() {
      const raw = document.getElementById("fcPasteArea")?.value || "";
      const discId = document.getElementById("fcPasteDisc")?.value || "manual";
      const caderno = document.getElementById("fcPasteCaderno")?.value.trim() || "";
      try {
        const parsed = parsePastedContent(raw, discId, caderno);
        const res = addParsedCards(parsed);
        UI.closeModal();
        UI.toast(`${res.added} flashcard(s) criado(s)!${res.skippedDup ? ` (${res.skippedDup} duplicado(s) ignorado(s))` : ""}`, "success");
        App.render();
      } catch (err) {
        UI.toast(err.message || "Erro ao importar flashcards.", "error");
      }
    },

    openEditCardModal(cardId = null, presetDisc = null, presetCaderno = "") {
      const existing = cardId ? fc().cards.find(c => c.id === cardId) : null;
      const selDisc = existing?.disciplineId || presetDisc || (filterDisc !== "all" ? filterDisc : "manual");
      const cadernoVal = existing?.caderno || presetCaderno || "";
      const existingCadernos = Array.from(new Set([
        ...(state.basicos?.trails || []).map(t => t.title),
        ...fc().cards.map(c => c.caderno).filter(Boolean)
      ]));
      const datalistOpts = existingCadernos.map(c => `<option value="${UI.esc(c)}">`).join("");

      UI.openModal(existing ? "✏️ Editar Flashcard" : "➕ Criar Flashcard Manual", `
        <div class="space-y-3">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <label class="block text-xs font-bold mb-1">Categoria / Disciplina</label>
              <select id="fcEditDisc" class="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold">${buildDiscSelectOptions(selDisc)}</select>
            </div>
            <div>
              <label class="block text-xs font-bold mb-1">Caderno / Assunto (opcional)</label>
              <input id="fcEditCaderno" list="fcEditCadList" value="${UI.esc(cadernoVal)}" placeholder="Ex: Prazos, Fórmulas, Meus Erros" class="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs" />
              <datalist id="fcEditCadList">${datalistOpts}</datalist>
            </div>
          </div>
          <div>
            <label class="block text-xs font-bold mb-1">Frente (Pergunta ou Conceito)</label>
            <textarea id="fcEditFrente" rows="3" placeholder="Digite a pergunta, regra ou conceito..." class="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm">${UI.esc(existing?.frente || "")}</textarea>
          </div>
          <div>
            <label class="block text-xs font-bold mb-1">Verso (Resposta)</label>
            <textarea id="fcEditVerso" rows="4" placeholder="Digite a resposta objetiva..." class="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm">${UI.esc(existing?.verso || "")}</textarea>
          </div>
          <div>
            <label class="block text-xs font-bold mb-1">Dica / Mnemônico (opcional)</label>
            <input id="fcEditDica" value="${UI.esc(existing?.dica || "")}" placeholder="Ex: Pegadinha VUNESP ou macete de memorização" class="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs" />
          </div>
          <div class="flex flex-wrap gap-2 pt-1">
            ${!existing ? `<button onclick="FlashcardsModule.saveCard('', true)" class="flex-1 py-2.5 rounded-xl border border-emerald-600 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-xs font-extrabold">➕ Salvar e Criar Outro</button>` : ""}
            <button onclick="FlashcardsModule.saveCard('${existing?.id || ""}', false)" class="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold">✅ Salvar Flashcard</button>
          </div>
        </div>
      `);
    },

    saveCard(editId, keepOpen = false) {
      const disciplineId = document.getElementById("fcEditDisc")?.value || "manual";
      const caderno = document.getElementById("fcEditCaderno")?.value.trim() || "";
      const frente = document.getElementById("fcEditFrente")?.value.trim();
      const verso = document.getElementById("fcEditVerso")?.value.trim();
      const dica = document.getElementById("fcEditDica")?.value.trim() || "";
      if (!frente || !verso) return UI.toast("Preencha Frente e Verso.", "warn");

      if (editId) {
        const c = fc().cards.find(x => x.id === editId);
        if (c) Object.assign(c, { disciplineId, caderno, frente, verso, dica, manual: disciplineId === "manual" });
      } else {
        fc().cards.unshift({
          id: `fc_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          disciplineId,
          caderno,
          frente,
          verso,
          dica,
          manual: disciplineId === "manual",
          createdAt: Date.now()
        });
      }

      persistState(true);
      App.render();

      if (keepOpen && !editId) {
        UI.toast("Card salvo! Pronto para o próximo.", "success");
        this.openEditCardModal(null, disciplineId, caderno);
      } else {
        UI.closeModal();
        UI.toast("Flashcard salvo!", "success");
      }
    },

    deleteCard(id) {
      fc().cards = fc().cards.filter(c => c.id !== id);
      delete fc().srs[id];
      persistState(true);
      App.render();
    },

    clearFiltered() {
      const label = filterDisc === "all" ? "TODOS os flashcards" : `todos os flashcards de ${getDisc(filterDisc).short}`;
      if (!confirm(`Deseja apagar ${label}?`)) return;
      const toRemove = new Set(fc().cards.filter(c => filterDisc === "all" || c.disciplineId === filterDisc).map(c => c.id));
      fc().cards = fc().cards.filter(c => !toRemove.has(c.id));
      toRemove.forEach(id => delete fc().srs[id]);
      persistState(true);
      UI.toast("Flashcards removidos.", "info");
      App.render();
    },

    copyTemplate: () => UI.copyText(JSON.stringify(FLASHCARDS_JSON_TEMPLATE, null, 2), "Modelo JSON de Flashcards copiado!"),
    downloadTemplate: () => UI.downloadJson(FLASHCARDS_JSON_TEMPLATE, "modelo_flashcards_tjsp.json"),

    startSession(onlyDue = true) {
      const list = onlyDue
        ? getDueCards(filterDisc)
        : fc().cards.filter(c => filterDisc === "all" || c.disciplineId === filterDisc);

      if (!list.length) return UI.toast(onlyDue ? "Nenhum flashcard pendente para hoje!" : "Nenhum flashcard cadastrado neste filtro.", "info");
      session = {
        title: onlyDue ? "🧠 Revisão SRS de Flashcards" : "🔁 Treino Livre de Flashcards",
        cards: [...list].sort(() => Math.random() - 0.5),
        idx: 0,
        flipped: false,
        doneCount: 0,
        hardCount: 0,
        againCount: 0,
        finished: false
      };
      App.render();
    },

    flip() {
      if (!session || session.finished) return;
      session.flipped = !session.flipped;
      App.render();
    },

    answer(quality) {
      if (!session || session.finished) return;
      const card = session.cards[session.idx];
      rateCard(card.id, quality);
      if (quality === "again") session.againCount++;
      else if (quality === "hard") session.hardCount++;
      else session.doneCount++;

      if (session.idx + 1 < session.cards.length) {
        session.idx++;
        session.flipped = false;
      } else {
        session.finished = true;
      }
      App.render();
    },

    exitSession() {
      session = null;
      App.render();
    }
  };
})();