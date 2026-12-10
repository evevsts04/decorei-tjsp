// =========================================================
// js/basicos.js — Módulo 2: Conhecimentos Básicos (TJSP)
// 100% Independente • Conectado ao state.basicos
// Teoria Estruturada + Grifo 4 Cores + Revisão Rica/Clássica + Lote Multi-Arquivo
// =========================================================

window.BasicosModule = (() => {
  const MAX_Q_PER_TRAIL = 15;

  const REVISAO_JSON_TEMPLATE = {
    titulo: "Card de Revisão Rápida — Exemplo VUNESP",
    modulo: "Módulo 1: Tema Principal",
    conceitos_fundamentais: {
      formula_vunesp: "Regra central resumida em 1 frase.",
      pegadinhas_classicas: [
        "Pegadinha 1 que a banca costuma cobrar.",
        "Pegadinha 2 com exceção clássica."
      ]
    },
    mapa_rapido: [
      { item: "Conceito A", regra: "Aplicação direta", gatilho: "O que checar na prova" }
    ],
    frases_curtas_para_nao_esquecer: [
      "Frase-âncora 1 para memorização rápida.",
      "Frase-âncora 2 para não cair na pegadinha."
    ]
  };

  const EXERCICIOS_JSON_TEMPLATE = {
    modelo: "Exercícios Conhecimentos Básicos — Padrão VUNESP Escrevente",
    questoes: [
      {
        disciplineId: "portugues",
        trailId: "",
        trilhaNumero: 1,
        dificuldade: "media",
        enunciado: "(Padrão VUNESP) Assinale a alternativa em que o acento indicativo de crase está empregado corretamente.",
        opcoes: [
          "O servidor entregou o processo à ela ontem.",
          "Referiu-se àquela decisão proferida pelo juiz.",
          "O atendimento inicia às 9h e vai até à noite, de segunda à sexta.",
          "Ficou frente à frente com a testemunha.",
          "Começou à redigir o mandado imediatamente."
        ],
        respostaCorreta: "B",
        correcao: "Gabarito: B (Referiu-se àquela decisão).",
        justificativa: "Quem se refere, refere-se A algo (preposição 'a') + pronome demonstrativo 'aquela' = àquela.",
        dicaBanca: "A VUNESP cobra muito crase com 'aquele/aquela/aquilo'."
      }
    ]
  };

  let selectedDisc = null;
  let activeView = null;
  let pendingDocxHtml = "";

  const bs = () => state.basicos;
  const getDisc = (id) => bs().disciplines.find(d => d.id === id) || { id, name: id || "Disciplina", short: id || "Básico", color: "slate" };

  // =========================================================
  // MOTOR DE RENDERIZAÇÃO DE REVISÃO RÁPIDA (CLÁSSICA + RICA)
  // =========================================================
  const META_KEYS = new Set([
    "id", "titulo", "title", "topico", "modulo", "module",
    "disciplineId", "disciplina", "trailId", "trilhaNumero", "order", "tituloTrilha", "trailTitle",
    "pontoChave", "conteudo", "regra", "resumo", "excecao", "pegadinha", "atencao",
    "isRich", "richData"
  ]);

  function humanizeKey(key) {
    return String(key || "")
      .replace(/_/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .replace(/^\w/, c => c.toUpperCase());
  }

  function formatInlineText(str) {
    return UI.esc(str ?? "")
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/\n/g, "<br>");
  }

  function isWarningKey(key) {
    return /(pegadinha|excecao|excecoes|alerta|cuidado|erro|nao_esquecer|nunca_muda)/i.test(String(key || ""));
  }

  function isRichRevisaoObject(obj) {
    if (!obj || typeof obj !== "object" || Array.isArray(obj)) return false;
    const extraKeys = Object.keys(obj).filter(k => !META_KEYS.has(k));
    return extraKeys.length > 0;
  }

  function renderRichValue(key, val) {
    if (val === null || val === undefined || val === "") return "";

    // 1. String simples
    if (typeof val === "string" || typeof val === "number" || typeof val === "boolean") {
      const warn = isWarningKey(key);
      return `
        <div class="p-3 rounded-xl text-xs sm:text-sm leading-relaxed ${warn ? "bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-rose-900 dark:text-rose-200 font-semibold" : "bg-brand-50/70 dark:bg-brand-950/30 border border-brand-200 dark:border-brand-900/60 text-slate-800 dark:text-slate-100 font-semibold"}">
          ${formatInlineText(val)}
        </div>
      `;
    }

    // 2. Array
    if (Array.isArray(val)) {
      if (!val.length) return "";

      // 2A. Array de strings
      if (val.every(item => typeof item === "string" || typeof item === "number")) {
        const warn = isWarningKey(key);
        return `
          <ul class="space-y-1.5 ${warn ? "p-3 rounded-xl bg-rose-50/80 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50" : ""}">
            ${val.map(line => `
              <li class="flex items-start gap-2 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                <span class="shrink-0 mt-0.5 ${warn ? "text-rose-500" : "text-amber-500"}">▸</span>
                <span>${formatInlineText(line)}</span>
              </li>
            `).join("")}
          </ul>
        `;
      }

      // 2B. Array de objetos
      if (val.every(item => item && typeof item === "object" && !Array.isArray(item))) {
        const cols = Object.keys(val[0]);
        const isTableLike = cols.length >= 3 && val.length >= 4 && cols.every(c =>
          val.every(row => String(row[c] ?? "").length <= 95)
        );

        // Renderiza como tabela compacta quando for mapa/quadro (ex: mapa_rapido_9_classes)
        if (isTableLike) {
          return `
            <div class="theory-table-wrap">
              <table class="theory-table">
                <thead>
                  <tr>${cols.map(c => `<th>${UI.esc(humanizeKey(c))}</th>`).join("")}</tr>
                </thead>
                <tbody>
                  ${val.map(row => `
                    <tr>${cols.map((c, idx) => `<td class="${idx === 0 ? "font-extrabold text-brand-700 dark:text-brand-300" : ""}">${formatInlineText(row[c])}</td>`).join("")}</tr>
                  `).join("")}
                </tbody>
              </table>
            </div>
          `;
        }

        // Renderiza como sub-cards estruturados (âncoras, camaleões, passo a passo, testes)
        return `
          <div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            ${val.map(obj => {
              const entries = Object.entries(obj);
              const firstVal = entries[0]?.[1];
              const isNumberedStep = entries[0]?.[0] === "passo" && entries.length >= 2;
              const headerText = isNumberedStep ? `Passo ${firstVal} — ${entries[1][1]}` : String(firstVal ?? "");
              const bodyEntries = isNumberedStep ? entries.slice(2) : entries.slice(1);

              return `
                <div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1.5">
                  <div class="font-extrabold text-xs sm:text-sm text-brand-700 dark:text-brand-400">${formatInlineText(headerText)}</div>
                  ${bodyEntries.map(([k, v]) => `
                    <div class="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                      <span class="font-bold text-slate-900 dark:text-slate-100">${UI.esc(humanizeKey(k))}:</span> ${formatInlineText(v)}
                    </div>
                  `).join("")}
                </div>
              `;
            }).join("")}
          </div>
        `;
      }
    }

    // 3. Objeto aninhado (ex: conceitos_fundamentais)
    if (typeof val === "object") {
      return `
        <div class="space-y-3">
          ${Object.entries(val).map(([subK, subV]) => `
            <div class="space-y-1.5">
              <div class="text-[11px] font-extrabold uppercase tracking-wide text-slate-500 dark:text-slate-400">${UI.esc(humanizeKey(subK))}</div>
              ${renderRichValue(subK, subV)}
            </div>
          `).join("")}
        </div>
      `;
    }

    return "";
  }

  function renderRichCardBody(richData) {
    if (!richData || typeof richData !== "object") return "";
    const entries = Object.entries(richData).filter(([k]) => !META_KEYS.has(k));
    return `
      <div class="space-y-3 pt-1">
        ${entries.map(([key, val], idx) => `
          <details ${idx < 2 ? "open" : ""} class="group rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 overflow-hidden">
            <summary class="cursor-pointer select-none px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950/80 flex items-center justify-between gap-2 text-xs sm:text-sm font-extrabold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition">
              <span>${isWarningKey(key) ? "⚠️ " : "📌 "}${UI.esc(humanizeKey(key))}</span>
              <span class="text-[10px] text-slate-400 group-open:rotate-180 transition-transform">▼</span>
            </summary>
            <div class="p-3.5 border-t border-slate-100 dark:border-slate-800">
              ${renderRichValue(key, val)}
            </div>
          </details>
        `).join("")}
      </div>
    `;
  }

  // =========================================================
  // PARSER LINEAR DE TEORIA (.DOCX HTML OU TEXTO COLADO)
  // =========================================================
  const TheoryParser = {
    isAsciiLine(line) {
      const s = String(line || "");
      return /[┌┐└┘├┤┬┴┼│─═║╔╗╚╝╠╣╦╩╬]/.test(s) ||
        /^\s*(?:\+[-=]{2,}\+|\|.*\|)/.test(s) ||
        /(?:-->|<--|==>|->\s+\S+.*->)/.test(s);
    },

    classifyLawLine(text) {
      const t = String(text || "").trim();
      if (/^(?:Art\.?|Artigo)\s*\d+/i.test(t)) return { cls: "theory-law-caput", re: /^((?:Art\.?|Artigo)\s*\d+(?:\.\d+)?(?:º|°)?(?:\s*-\s*[A-Za-z])?\.?)/i };
      if (/^(?:§\s*\d+|Parágrafo\s+único)/i.test(t)) return { cls: "theory-law-par", re: /^((?:§\s*\d+(?:º|°)?|Parágrafo\s+único)\.?)/i };
      if (/^[IVXLCDM]+\s*[-–—.]\s+/i.test(t)) return { cls: "theory-law-inciso", re: /^([IVXLCDM]+\s*[-–—.])/i };
      if (/^[a-z]\)\s+/i.test(t)) return { cls: "theory-law-alinea", re: /^([a-z]\))/i };
      return null;
    },

    formatInlineLawPrefix(html, plainText) {
      const law = this.classifyLawLine(plainText);
      if (!law) return { cls: "", html };
      return { cls: law.cls, html: html.replace(law.re, '<span class="theory-law-prefix">$1</span>') };
    },

    detectCalloutVariant(text) {
      const t = String(text || "").toLowerCase();
      if (/(pegadinha|atenção|cuidado|vunesp|exceção|não confunda|alerta|importante)/.test(t)) return "theory-callout-warn";
      if (/(art\.?\s*\d+|lei\s+n|súmula|constituição|dispositivo)/.test(t)) return "theory-callout-law";
      if (/(exemplo|na prática|questão comentada|caso concreto)/.test(t)) return "theory-callout-example";
      return "";
    },

    sanitizeCellHtml(cellEl) {
      const clone = cellEl.cloneNode(true);
      clone.querySelectorAll("script, style, iframe").forEach(n => n.remove());
      const ps = clone.querySelectorAll("p");
      if (ps.length > 1) return Array.from(ps).map(p => p.innerHTML.trim()).filter(Boolean).join("<br>");
      return clone.innerHTML.trim() || UI.esc(clone.textContent.trim());
    },

    extractNodesFromHtml(html) {
      const doc = new DOMParser().parseFromString(html || "", "text/html");
      const nodes = [];
      let asciiBuf = [];
      const flushAscii = () => { if (asciiBuf.length) { nodes.push({ type: "ascii", text: asciiBuf.join("\n") }); asciiBuf = []; } };

      const walk = (el) => {
        const tag = el.tagName ? el.tagName.toLowerCase() : "";
        if (!tag) return;
        if (/^h[1-6]$/.test(tag)) {
          flushAscii();
          const txt = el.textContent.trim();
          if (txt) nodes.push({ type: "heading", level: Number(tag[1]), html: el.innerHTML.trim(), text: txt });
          return;
        }
        if (tag === "pre") {
          flushAscii();
          const txt = el.textContent.replace(/\r\n/g, "\n");
          if (txt.trim()) nodes.push({ type: "ascii", text: txt });
          return;
        }
        if (tag === "ul" || tag === "ol") {
          flushAscii();
          const items = Array.from(el.children).filter(c => c.tagName?.toLowerCase() === "li").map(li => li.innerHTML.trim()).filter(Boolean);
          if (items.length) nodes.push({ type: "list", ordered: tag === "ol", items });
          return;
        }
        if (tag === "table") {
          flushAscii();
          const rows = Array.from(el.querySelectorAll("tr")).map(tr =>
            Array.from(tr.children).filter(c => c.tagName === "TD" || c.tagName === "TH").map(cell => ({
              isHeader: cell.tagName === "TH",
              html: this.sanitizeCellHtml(cell),
              text: cell.textContent.trim()
            }))
          ).filter(r => r.length > 0);
          if (rows.length) nodes.push({ type: "table", rows });
          return;
        }
        if (tag === "p" || tag === "blockquote") {
          const text = el.textContent.replace(/\u00a0/g, " ");
          if (!text.trim()) return;
          if (this.isAsciiLine(text)) { asciiBuf.push(text.replace(/\s+$/, "")); return; }
          flushAscii();
          nodes.push({ type: "paragraph", html: el.innerHTML.trim(), text: text.trim() });
          return;
        }
        Array.from(el.children).forEach(walk);
      };

      Array.from(doc.body.children).forEach(walk);
      flushAscii();
      return nodes;
    },

    extractNodesFromText(rawText) {
      const lines = String(rawText || "").replace(/\r\n/g, "\n").split("\n");
      const nodes = [];
      let asciiBuf = [], listBuf = [];
      const flushAscii = () => { if (asciiBuf.length) { nodes.push({ type: "ascii", text: asciiBuf.join("\n") }); asciiBuf = []; } };
      const flushList = () => { if (listBuf.length) { nodes.push({ type: "list", ordered: false, items: listBuf }); listBuf = []; } };

      for (const rawLine of lines) {
        const trimmed = rawLine.trim();
        if (!trimmed) { flushAscii(); flushList(); continue; }
        if (this.isAsciiLine(rawLine)) { flushList(); asciiBuf.push(rawLine.replace(/\s+$/, "")); continue; }
        flushAscii();
        if (/^[•\-*]\s+/.test(trimmed)) { listBuf.push(UI.esc(trimmed.replace(/^[•\-*]\s+/, ""))); continue; }
        flushList();
        if (/^#{1,3}\s+/.test(trimmed)) {
          const lvl = trimmed.match(/^(#{1,3})/)[1].length;
          const clean = trimmed.replace(/^#{1,3}\s+/, "");
          nodes.push({ type: "heading", level: lvl, html: UI.esc(clean), text: clean });
          continue;
        }
        nodes.push({ type: "paragraph", html: UI.esc(trimmed), text: trimmed });
      }
      flushAscii(); flushList();
      return nodes;
    },

    renderNodesToHtml(nodes) {
      return (nodes || []).map(node => {
        if (node.type === "heading") { const lvl = Math.min(4, Math.max(1, node.level || 2)); return `<h${lvl}>${node.html}</h${lvl}>`; }
        if (node.type === "ascii") return `<pre class="theory-ascii">${UI.esc(node.text)}</pre>`;
        if (node.type === "list") { const tag = node.ordered ? "ol" : "ul"; return `<${tag}>${node.items.map(i => `<li>${i}</li>`).join("")}</${tag}>`; }
        if (node.type === "table") {
          const rows = node.rows || [];
          const m = rows.length, n = rows[0]?.length || 0;
          if (m === 1 && n === 1) return `<div class="theory-callout ${this.detectCalloutVariant(rows[0][0].text)}">${rows[0][0].html}</div>`;
          if (m === 1 && n > 1) return `<div class="theory-1xn">${rows[0].map(c => `<div class="theory-1xn-card">${c.html}</div>`).join("")}</div>`;
          const trs = rows.map((r, rIdx) => `<tr>${r.map(c => `<${(c.isHeader || rIdx === 0) ? "th" : "td"}>${c.html}</${(c.isHeader || rIdx === 0) ? "th" : "td"}>`).join("")}</tr>`).join("");
          return `<div class="theory-table-wrap"><table class="theory-table">${trs}</table></div>`;
        }
        const lawStyled = this.formatInlineLawPrefix(node.html, node.text);
        if (lawStyled.cls) return `<div class="${lawStyled.cls}">${lawStyled.html}</div>`;
        return `<p>${node.html}</p>`;
      }).join("\n");
    }
  };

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
    if (!Number.isInteger(ans) || ans < 0 || ans >= opcoes.length) throw new Error("'respostaCorreta' inválida (use A–E ou 0–4).");

    const letter = String.fromCharCode(65 + ans);
    return {
      id: raw.id || `bq_tr_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      dificuldade: String(raw.dificuldade || "media").toLowerCase(),
      enunciado,
      opcoes,
      respostaCorreta: ans,
      correcao: String(raw.correcao || `Gabarito: ${letter} (${opcoes[ans]})`).trim(),
      justificativa: String(raw.justificativa || raw.fundamentacao || raw.explicacao || "").trim(),
      dicaBanca: String(raw.dicaBanca || raw.dica || "").trim()
    };
  }

  function normalizeRevisaoItem(raw) {
    if (!raw || typeof raw !== "object") throw new Error("Item de revisão inválido.");

    // Suporte ao formato estruturado rico (ex: card_revisao_morfossintaxe_tjsp_mod01.json)
    if (isRichRevisaoObject(raw)) {
      const titulo = String(raw.titulo || raw.title || raw.modulo || "Card de Revisão Rápida").trim();
      const modulo = String(raw.modulo || raw.module || "").trim();
      const richData = {};
      Object.entries(raw).forEach(([k, v]) => {
        if (!META_KEYS.has(k)) richData[k] = v;
      });
      return {
        id: raw.id || `rev_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        isRich: true,
        titulo,
        modulo,
        richData
      };
    }

    // Suporte ao formato clássico (titulo + pontoChave + excecao)
    const titulo = String(raw.titulo || raw.title || raw.topico || "").trim();
    const pontoChave = String(raw.pontoChave || raw.conteudo || raw.regra || raw.resumo || "").trim();
    const excecao = String(raw.excecao || raw.pegadinha || raw.atencao || "").trim();
    if (!titulo && !pontoChave) throw new Error("Item de revisão sem 'titulo' ou 'pontoChave'.");
    return {
      id: raw.id || `rev_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      isRich: false,
      titulo: titulo || "Ponto-Chave",
      pontoChave,
      excecao
    };
  }

  // =========================================================
  // IMPORTADOR EM LOTE MULTI-ARQUIVO (EXERCÍCIOS OU REVISÃO)
  // =========================================================
  function findBasicTrail(raw, defaultDisc) {
    if (raw.trailId) {
      const byId = bs().trails.find(t => t.id === raw.trailId);
      if (byId) return byId;
    }
    const disc = String(raw.disciplineId || defaultDisc || "").trim();
    const orderNum = Number(raw.trilhaNumero ?? raw.order ?? 0);
    const titleHint = String(raw.tituloTrilha || raw.trailTitle || "").trim().toLowerCase();

    if (disc && orderNum > 0) {
      const byOrder = bs().trails.find(t => t.disciplineId === disc && Number(t.order) === orderNum);
      if (byOrder) return byOrder;
    }
    if (disc && titleHint) {
      const byTitle = bs().trails.find(t => t.disciplineId === disc && t.title.toLowerCase().includes(titleHint));
      if (byTitle) return byTitle;
    }
    return null;
  }

  function extractRevisaoListFromParsed(parsed) {
    if (Array.isArray(parsed)) return parsed;
    if (Array.isArray(parsed.revisaoRapida)) return parsed.revisaoRapida;
    if (Array.isArray(parsed.revisaoEstrategica)) return parsed.revisaoEstrategica;
    if (Array.isArray(parsed.cards)) return parsed.cards;
    // Se for um único card rico (ex: card_revisao_morfossintaxe_tjsp_mod01.json)
    if (isRichRevisaoObject(parsed) || parsed.titulo || parsed.pontoChave) return [parsed];
    return [];
  }

  function extractBasicBatchItems(parsed, kind) {
    if (Array.isArray(parsed)) return parsed;
    if (kind === "questoes") {
      if (Array.isArray(parsed.questoes)) return parsed.questoes;
      if (Array.isArray(parsed.questions)) return parsed.questions;
    } else {
      if (Array.isArray(parsed.revisaoRapida)) return parsed.revisaoRapida;
      if (Array.isArray(parsed.revisaoEstrategica)) return parsed.revisaoEstrategica;
      if (Array.isArray(parsed.cards)) return parsed.cards;
    }
    if (Array.isArray(parsed.trilhas)) {
      const flat = [];
      parsed.trilhas.forEach(tr => {
        const arr = kind === "questoes"
          ? (tr.questoes || tr.questions || [])
          : (tr.revisaoRapida || tr.revisaoEstrategica || tr.cards || (isRichRevisaoObject(tr) ? [tr] : []));
        arr.forEach(item => flat.push({
          ...item,
          trailId: item.trailId || tr.trailId || tr.id || "",
          disciplineId: item.disciplineId || tr.disciplineId || parsed.disciplineId || "",
          trilhaNumero: item.trilhaNumero ?? tr.order ?? tr.trilhaNumero ?? null,
          tituloTrilha: item.tituloTrilha || tr.title || tr.titulo || ""
        }));
      });
      return flat;
    }
    if (kind === "revisao" && isRichRevisaoObject(parsed)) return [parsed];
    return [];
  }

  function runBasicBatchPayloads(payloads, kind, defaultDisc, mode) {
    let added = 0, skippedDup = 0, skippedLimit = 0, unmatched = 0;
    const touched = new Set();
    const grouped = new Map();

    payloads.forEach(({ text }) => {
      const parsed = JSON.parse(text);
      const list = extractBasicBatchItems(parsed, kind);
      list.forEach(raw => {
        const trail = findBasicTrail(raw, defaultDisc);
        if (!trail) { unmatched++; return; }
        if (!grouped.has(trail.id)) grouped.set(trail.id, { trail, items: [] });
        grouped.get(trail.id).items.push(raw);
      });
    });

    grouped.forEach(({ trail, items }) => {
      if (kind === "questoes") {
        const base = mode === "replace" ? [] : [...(trail.questions || [])];
        const keys = new Set(base.map(q => q.enunciado.toLowerCase().trim()));
        items.forEach(raw => {
          if (base.length >= MAX_Q_PER_TRAIL) { skippedLimit++; return; }
          const q = normalizeQuestion(raw);
          const k = q.enunciado.toLowerCase().trim();
          if (keys.has(k)) { skippedDup++; return; }
          keys.add(k);
          base.push(q);
          added++;
        });
        trail.questions = base;
      } else {
        const base = mode === "replace" ? [] : [...(trail.revisaoEstrategica || [])];
        const keys = new Set(base.map(r => `${r.titulo}|${r.modulo || ""}`.toLowerCase().trim()));
        items.forEach(raw => {
          const it = normalizeRevisaoItem(raw);
          const k = `${it.titulo}|${it.modulo || ""}`.toLowerCase().trim();
          if (keys.has(k)) { skippedDup++; return; }
          keys.add(k);
          base.push(it);
          added++;
        });
        trail.revisaoEstrategica = base;
      }
      touched.add(trail.id);
    });

    if (added > 0) persistState(true, true);
    return { added, skippedDup, skippedLimit, unmatched, trailsCount: touched.size };
  }

  // =========================================================
  // RENDERIZAÇÃO PRINCIPAL
  // =========================================================
  function render(container) {
    if (activeView) return renderActiveView(container);
    if (selectedDisc) return renderDisciplineTrails(container, selectedDisc);
    return renderDisciplinesGrid(container);
  }

  function renderDisciplinesGrid(container) {
    const totalTrails = bs().trails.length;
    const doneTrails = bs().trails.filter(t => !!bs().progress.completedTrails[t.id]).length;
    const totalQ = bs().trails.reduce((s, t) => s + (t.questions || []).length, 0);
    const totalRev = bs().trails.reduce((s, t) => s + (t.revisaoEstrategica || []).length, 0);

    const cardsHtml = bs().disciplines.map(d => {
      const st = COLOR_STYLES[d.color] || COLOR_STYLES.slate;
      const trails = bs().trails.filter(t => t.disciplineId === d.id);
      const done = trails.filter(t => !!bs().progress.completedTrails[t.id]).length;
      const pct = trails.length ? Math.round((done / trails.length) * 100) : 0;
      const qCount = trails.reduce((s, t) => s + (t.questions || []).length, 0);
      const revCount = trails.reduce((s, t) => s + (t.revisaoEstrategica || []).length, 0);

      return `
        <div onclick="BasicosModule.selectDisc('${d.id}')" class="cursor-pointer rounded-2xl border ${st.border} ${st.bg} p-4 hover:shadow-md transition flex flex-col justify-between gap-3">
          <div>
            <div class="flex items-center justify-between gap-2">
              <span class="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold ${st.badge}">${UI.esc(d.short)}</span>
              <span class="text-[11px] font-bold text-slate-500">${trails.length} trilha(s)</span>
            </div>
            <h3 class="font-extrabold text-sm mt-2">${UI.esc(d.name)}</h3>
          </div>
          <div>
            <div class="flex justify-between text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
              <span>⚡ ${revCount} rev. • 🧩 ${qCount} quest.</span>
              <span>${pct}%</span>
            </div>
            <div class="w-full h-1.5 rounded-full bg-white/80 dark:bg-slate-800 overflow-hidden">
              <div class="h-full ${st.bar}" style="width:${pct}%"></div>
            </div>
          </div>
        </div>
      `;
    }).join("");

    container.innerHTML = `
      <div class="space-y-5">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="font-black text-xl sm:text-2xl">📘 Conhecimentos Básicos — TJSP</h2>
            <p class="text-xs text-slate-500 dark:text-slate-400">Apostilas teóricas estruturadas (.docx/texto) com grifo em 4 cores, Revisão Estratégica e Exercícios.</p>
          </div>
          <div class="flex flex-wrap gap-2">
            <button onclick="BasicosModule.openBatchJsonModal('')" class="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold shadow">📦 Importar Lote JSON</button>
            <button onclick="BasicosModule.openNewDiscModal()" class="px-3.5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-extrabold shadow">➕ Nova Disciplina</button>
          </div>
        </div>

        <div class="grid grid-cols-3 gap-2.5 sm:gap-3">
          <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5">
            <div class="text-[11px] font-bold text-slate-500">Trilhas Concluídas</div>
            <div class="text-lg sm:text-xl font-black mt-0.5">${doneTrails}/${totalTrails}</div>
          </div>
          <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5">
            <div class="text-[11px] font-bold text-slate-500">Cards Revisão</div>
            <div class="text-lg sm:text-xl font-black mt-0.5 text-amber-600 dark:text-amber-400">${totalRev}</div>
          </div>
          <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5">
            <div class="text-[11px] font-bold text-slate-500">Exercícios</div>
            <div class="text-lg sm:text-xl font-black mt-0.5 text-indigo-600 dark:text-indigo-400">${totalQ}</div>
          </div>
        </div>

        <div class="resp-grid-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">${cardsHtml}</div>
      </div>
    `;
  }

  function renderDisciplineTrails(container, discId) {
    const disc = getDisc(discId);
    const trails = bs().trails.filter(t => t.disciplineId === discId).sort((a, b) => (a.order || 0) - (b.order || 0));

    const listHtml = trails.length ? trails.map((t, idx) => {
      const done = !!bs().progress.completedTrails[t.id];
      const hasTheory = !!(t.theoryHtml || (t.theoryRaw && t.theoryRaw.trim().length > 0));
      const revCount = (t.revisaoEstrategica || []).length;
      const qCount = (t.questions || []).length;

      return `
        <div class="bg-white dark:bg-slate-900 rounded-2xl border ${done ? "border-emerald-300 dark:border-emerald-800" : "border-slate-200 dark:border-slate-800"} p-4 shadow-sm">
          <div class="flex items-start justify-between gap-2">
            <div class="min-w-0 flex-1">
              <div class="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
                <span class="px-2 py-0.5 rounded-full ${done ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300" : "bg-brand-100 text-brand-800 dark:bg-brand-950 dark:text-brand-300"}">
                  ${done ? "✅ Concluída" : `Trilha #${idx + 1}`}
                </span>
                <span class="px-2 py-0.5 rounded-full ${hasTheory ? "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300" : "bg-slate-100 text-slate-500 dark:bg-slate-800"}">
                  ${hasTheory ? "📄 Apostila OK" : "Sem apostila"}
                </span>
                <span class="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">⚡ ${revCount} rev.</span>
                <span class="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300">🧩 ${qCount} quest.</span>
              </div>
              <h3 class="font-extrabold text-sm sm:text-base mt-1.5">${UI.esc(t.title)}</h3>
              ${t.summary ? `<p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">${UI.esc(t.summary)}</p>` : ""}
            </div>
            <div class="flex items-center gap-1">
              <button onclick="BasicosModule.openTrailModal('${discId}', '${t.id}')" title="Editar trilha / apostila" class="p-1.5 rounded-lg text-slate-400 hover:text-brand-600 text-xs">✏️</button>
              <button onclick="BasicosModule.deleteTrail('${t.id}')" title="Excluir trilha" class="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 text-xs">🗑️</button>
            </div>
          </div>

          <div class="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-2">
            <button onclick="BasicosModule.openView('teoria', '${t.id}')" class="px-3.5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-extrabold">📖 Teoria</button>
            <button onclick="BasicosModule.openView('revisao', '${t.id}')" class="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-extrabold">⚡ Revisão Estratégica (${revCount})</button>
            <button onclick="BasicosModule.startQuiz('${t.id}')" class="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold">🧩 Exercícios (${qCount})</button>
            <button onclick="BasicosModule.openImportRevisaoModal('${t.id}')" class="px-2.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold">+ Rev. JSON</button>
            <button onclick="BasicosModule.openImportQuestoesModal('${t.id}')" class="px-2.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold">+ Quest. JSON</button>
          </div>
        </div>
      `;
    }).join("") : `
      <div class="bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center space-y-3">
        <div class="text-3xl">📘</div>
        <div class="font-extrabold text-sm">Nenhuma trilha criada em ${UI.esc(disc.short)}</div>
        <button onclick="BasicosModule.openTrailModal('${discId}')" class="px-4 py-2 rounded-xl bg-brand-600 text-white text-xs font-extrabold">➕ Nova Trilha + Apostila</button>
      </div>
    `;

    container.innerHTML = `
      <div class="space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <button onclick="BasicosModule.selectDisc(null)" class="px-3 py-1.5 rounded-xl bg-slate-200/70 dark:bg-slate-800 text-xs font-bold">← Todas as Disciplinas</button>
          <div class="flex flex-wrap gap-2">
            <button onclick="BasicosModule.openBatchJsonModal('${discId}')" class="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold shadow">📦 Importar Lote JSON</button>
            <button onclick="BasicosModule.openTrailModal('${discId}')" class="px-3.5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-extrabold shadow">➕ Nova Trilha</button>
          </div>
        </div>
        <div>
          <h2 class="font-black text-xl">${UI.esc(disc.name)}</h2>
          <p class="text-xs text-slate-500">${trails.length} trilha(s) • Teoria estruturada, Revisão Estratégica e Exercícios próprios.</p>
        </div>
        <div class="space-y-3">${listHtml}</div>
      </div>
    `;
  }

  function renderActiveView(container) {
    const trail = bs().trails.find(t => t.id === activeView.trailId);
    if (!trail) { activeView = null; return render(container); }
    const disc = getDisc(trail.disciplineId);

    if (activeView.mode === "teoria") {
      const hasTheory = !!(trail.theoryHtml || (trail.theoryRaw && trail.theoryRaw.trim()));
      const marksClass = state.settings.showMarks ? "" : "marks-off";
      const finalHtml = trail.theoryHtml
        ? trail.theoryHtml
        : (hasTheory ? HighlightEngine.applyToHtml(TheoryParser.renderNodesToHtml(TheoryParser.extractNodesFromText(trail.theoryRaw))) : "");

      container.innerHTML = `
        <div class="space-y-4 max-w-4xl mx-auto">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <button onclick="BasicosModule.closeView()" class="px-3 py-1.5 rounded-xl bg-slate-200/70 dark:bg-slate-800 text-xs font-bold">← Voltar às Trilhas</button>
            <div class="flex flex-wrap items-center gap-2">
              ${hasTheory ? `
                ${HighlightEngine.renderToolbarHtml("BasicosModule.highlightSelection", `'${trail.id}'`, "BasicosModule.clearHighlights")}
                <button onclick="BasicosModule.toggleAutoMarks()" class="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold">${state.settings.showMarks ? "🎨 Auto: ON" : "🎨 Auto: OFF"}</button>
              ` : ""}
              <button onclick="BasicosModule.openTrailModal('${trail.disciplineId}', '${trail.id}')" class="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold">📄 Editar Apostila</button>
              <button onclick="BasicosModule.toggleComplete('${trail.id}')" class="px-3 py-1.5 rounded-xl ${bs().progress.completedTrails[trail.id] ? "bg-emerald-600 text-white" : "bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900"} text-xs font-extrabold">
                ${bs().progress.completedTrails[trail.id] ? "✅ Concluída" : "☑️ Concluir"}
              </button>
            </div>
          </div>

          <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
            <div class="text-[11px] font-bold uppercase text-brand-600 dark:text-brand-400">${UI.esc(disc.short)} • Teoria Estruturada</div>
            <h2 class="font-black text-lg sm:text-xl mt-1">${UI.esc(trail.title)}</h2>
            ${trail.summary ? `<p class="text-xs text-slate-500 mt-1">${UI.esc(trail.summary)}</p>` : ""}
          </div>

          <div id="theoryReaderBody" onclick="BasicosModule.onTheoryClick(event, '${trail.id}')" class="theory-prose ${marksClass} bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-7 text-sm sm:text-[15px] text-slate-800 dark:text-slate-100">
            ${hasTheory ? finalHtml : `
              <div class="text-center py-8 space-y-3">
                <div class="text-3xl">📄</div>
                <div class="font-bold text-sm">Nenhuma apostila enviada para esta trilha ainda.</div>
                <button onclick="BasicosModule.openTrailModal('${trail.disciplineId}', '${trail.id}')" class="px-4 py-2 rounded-xl bg-brand-600 text-white text-xs font-extrabold">📥 Enviar Apostila (.docx ou Texto)</button>
              </div>
            `}
          </div>

          <div class="flex flex-wrap justify-between gap-2">
            <button onclick="BasicosModule.openView('revisao', '${trail.id}')" class="px-4 py-2.5 rounded-xl bg-amber-500 text-slate-950 text-xs font-extrabold">⚡ Ir para Revisão Estratégica (${(trail.revisaoEstrategica || []).length})</button>
            <button onclick="BasicosModule.startQuiz('${trail.id}')" class="px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-extrabold">🧩 Fazer Exercícios (${(trail.questions || []).length})</button>
          </div>
        </div>
      `;
      return;
    }

    if (activeView.mode === "revisao") {
      const items = trail.revisaoEstrategica || [];
      const hasRichCards = items.some(it => it.isRich && it.richData);

      const cardsHtml = items.length ? items.map((it, idx) => {
        if (it.isRich && it.richData) {
          return `
            <div class="col-span-full bg-white dark:bg-slate-900 rounded-2xl border border-amber-300/80 dark:border-amber-800/70 p-4 sm:p-5 space-y-3 shadow-sm">
              <div class="flex items-start justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <div class="flex flex-wrap items-center gap-1.5">
                    <span class="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">⚡ Card Completo #${idx + 1}</span>
                    ${it.modulo ? `<span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300">${UI.esc(it.modulo)}</span>` : ""}
                  </div>
                  <h3 class="font-black text-base sm:text-lg mt-1.5">${UI.esc(it.titulo)}</h3>
                </div>
                <button onclick="BasicosModule.deleteRevisaoItem('${trail.id}', '${it.id}')" title="Excluir card" class="text-xs text-slate-400 hover:text-rose-600 p-1">🗑️</button>
              </div>
              ${renderRichCardBody(it.richData)}
            </div>
          `;
        }

        return `
          <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-2.5 shadow-sm">
            <div class="flex items-start justify-between gap-2">
              <span class="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">⚡ Card #${idx + 1}</span>
              <button onclick="BasicosModule.deleteRevisaoItem('${trail.id}', '${it.id}')" class="text-xs text-slate-400 hover:text-rose-600">🗑️</button>
            </div>
            <h3 class="font-extrabold text-sm sm:text-base">${UI.esc(it.titulo)}</h3>
            <div class="text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-slate-200 whitespace-pre-line">${formatInlineText(it.pontoChave)}</div>
            ${it.excecao ? `<div class="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-xs font-semibold text-rose-800 dark:text-rose-200">⚠️ ${formatInlineText(it.excecao)}</div>` : ""}
          </div>
        `;
      }).join("") : `
        <div class="col-span-full bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center space-y-3">
          <div class="text-3xl">⚡</div>
          <div class="font-bold text-sm">Nenhum card de Revisão Estratégica nesta trilha.</div>
          <button onclick="BasicosModule.openImportRevisaoModal('${trail.id}')" class="px-4 py-2 rounded-xl bg-amber-500 text-slate-950 text-xs font-extrabold">📥 Importar Revisão JSON</button>
        </div>
      `;

      container.innerHTML = `
        <div class="space-y-4 max-w-4xl mx-auto">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <button onclick="BasicosModule.closeView()" class="px-3 py-1.5 rounded-xl bg-slate-200/70 dark:bg-slate-800 text-xs font-bold">← Voltar às Trilhas</button>
            <div class="flex flex-wrap gap-2">
              ${hasRichCards ? `<button onclick="BasicosModule.toggleAllRichDetails()" class="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold">↕️ Expandir / Recolher Tudo</button>` : ""}
              <button onclick="BasicosModule.openImportRevisaoModal('${trail.id}')" class="px-3.5 py-2 rounded-xl bg-amber-500 text-slate-950 text-xs font-extrabold">📥 Importar Revisão JSON</button>
            </div>
          </div>
          <div>
            <div class="text-[11px] font-bold uppercase text-amber-600">${UI.esc(disc.short)} • Revisão Estratégica</div>
            <h2 class="font-black text-xl">${UI.esc(trail.title)}</h2>
          </div>
          <div class="resp-grid-2 grid grid-cols-1 md:grid-cols-2 gap-3">${cardsHtml}</div>
        </div>
      `;
      return;
    }

    if (activeView.mode === "summary") {
      const pct = Math.round((activeView.correct / activeView.questions.length) * 100);
      container.innerHTML = `
        <div class="max-w-lg mx-auto bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 text-center space-y-4">
          <div class="text-5xl">${pct >= 80 ? "🏆" : "📘"}</div>
          <h2 class="font-extrabold text-lg">${UI.esc(trail.title)}</h2>
          <div class="text-4xl font-black text-indigo-600">${pct}%</div>
          <p class="text-xs text-slate-500">Você acertou <b>${activeView.correct}</b> de <b>${activeView.questions.length}</b> exercícios.</p>
          <div class="flex justify-center gap-2">
            <button onclick="BasicosModule.startQuiz('${trail.id}')" class="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold">🔁 Refazer</button>
            <button onclick="BasicosModule.closeView()" class="px-5 py-2 rounded-xl bg-brand-600 text-white text-xs font-extrabold">Voltar às Trilhas</button>
          </div>
        </div>
      `;
      return;
    }

    const q = activeView.questions[activeView.idx];
    const optsHtml = q.opcoes.map((opt, i) => {
      let cls = "border-slate-200 dark:border-slate-700 hover:border-indigo-500";
      if (activeView.answered) {
        if (i === q.respostaCorreta) cls = "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50";
        else if (i === activeView.selectedIdx) cls = "border-rose-500 bg-rose-50 dark:bg-rose-950/50";
        else cls = "border-slate-200 dark:border-slate-800 opacity-60";
      }
      return `
        <button ${activeView.answered ? "disabled" : ""} onclick="BasicosModule.answerQuiz(${i})" class="w-full text-left p-3.5 rounded-xl border-2 flex gap-3 transition ${cls}">
          <span class="w-6 h-6 shrink-0 rounded-lg bg-slate-100 dark:bg-slate-800 font-black text-xs flex items-center justify-center">${String.fromCharCode(65 + i)}</span>
          <span class="text-sm">${UI.esc(opt)}</span>
        </button>
      `;
    }).join("");

    let fbHtml = "";
    if (activeView.answered) {
      const ok = activeView.selectedIdx === q.respostaCorreta;
      fbHtml = `
        <div class="mt-4 space-y-3">
          <div class="p-4 rounded-2xl border ${ok ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300" : "bg-rose-50 dark:bg-rose-950/40 border-rose-300"} text-xs space-y-1.5">
            <div class="font-extrabold text-sm">${ok ? "✅ Resposta Correta!" : "❌ Resposta Incorreta"}</div>
            ${q.correcao ? `<div class="font-bold">📌 ${UI.esc(q.correcao)}</div>` : ""}
            ${q.justificativa ? `<div class="leading-relaxed"><b>Justificativa:</b> ${UI.esc(q.justificativa)}</div>` : ""}
            ${q.dicaBanca ? `<div class="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 font-semibold">💡 Dica VUNESP: ${UI.esc(q.dicaBanca)}</div>` : ""}
          </div>
          <button onclick="BasicosModule.nextQuiz()" class="w-full py-3 rounded-xl bg-indigo-600 text-white font-extrabold text-sm">
            ${activeView.idx + 1 < activeView.questions.length ? "Próxima Questão →" : "Finalizar Exercícios 🏁"}
          </button>
        </div>
      `;
    }

    container.innerHTML = `
      <div class="max-w-3xl mx-auto space-y-4">
        <div class="flex justify-between items-center">
          <button onclick="BasicosModule.closeView()" class="px-3 py-1.5 rounded-xl bg-slate-200/70 dark:bg-slate-800 text-xs font-bold">✕ Sair</button>
          <span class="text-xs font-extrabold">Exercício ${activeView.idx + 1} de ${activeView.questions.length}</span>
        </div>
        <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-6 space-y-4">
          <div class="flex flex-wrap gap-1.5 text-[11px] font-bold">
            <span class="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300">${UI.esc(disc.short)}</span>
            <span class="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 uppercase">${UI.esc(q.dificuldade || "média")}</span>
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
    selectDisc(id) { selectedDisc = id; activeView = null; App.render(); },
    openView(mode, trailId) { activeView = { mode, trailId }; App.render(); },
    closeView() { activeView = null; App.render(); },

    toggleAllRichDetails() {
      const list = Array.from(document.querySelectorAll("#mainContent details"));
      if (!list.length) return;
      const shouldOpen = list.some(d => !d.open);
      list.forEach(d => { d.open = shouldOpen; });
    },

    toggleComplete(trailId) {
      if (bs().progress.completedTrails[trailId]) delete bs().progress.completedTrails[trailId];
      else { bs().progress.completedTrails[trailId] = { completedAt: UI.nowMs() }; UI.touchStreak(15); }
      persistState(true);
      App.render();
    },

    toggleAutoMarks() { state.settings.showMarks = !state.settings.showMarks; persistState(false); App.render(); },

    openBatchJsonModal(defaultDisc = "") {
      const discOpts = `<option value="">Usar disciplineId do JSON</option>` +
        bs().disciplines.map(d => `<option value="${d.id}" ${defaultDisc === d.id ? "selected" : ""}>${UI.esc(d.short)} — ${UI.esc(d.name)}</option>`).join("");

      UI.openModal("📦 Importar Lote JSON — Conhecimentos Básicos", `
        <div class="space-y-3">
          <div class="p-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-xs text-indigo-900 dark:text-indigo-200">
            Distribui automaticamente nas trilhas usando <code>trailId</code>, <code>trilhaNumero</code> (order) ou <code>tituloTrilha</code>. Aceita vários arquivos <b>.json</b> (formato clássico ou card completo estruturado).
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <select id="bsBatchKind" class="px-2.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold">
              <option value="questoes">🧩 Exercícios (até ${MAX_Q_PER_TRAIL}/trilha)</option>
              <option value="revisao">⚡ Revisão Estratégica</option>
            </select>
            <select id="bsBatchDisc" class="px-2.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold">${discOpts}</select>
            <select id="bsBatchMode" class="px-2.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold">
              <option value="append">Adicionar</option>
              <option value="replace">Substituir</option>
            </select>
          </div>
          <div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1.5">
            <label class="block text-xs font-extrabold">Selecionar múltiplos arquivos .json:</label>
            <input type="file" accept=".json,application/json" multiple onchange="BasicosModule.handleBatchFiles(event)" class="w-full text-xs file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-indigo-600 file:text-white file:font-bold" />
          </div>
          <textarea id="bsBatchText" rows="8" placeholder="Ou cole aqui o JSON do lote..." class="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs"></textarea>
          <button onclick="BasicosModule.submitBatchText()" class="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold">✅ Importar Lote Colado e Sincronizar</button>
        </div>
      `);
    },

    async handleBatchFiles(e) {
      const files = e.target.files;
      if (!files || !files.length) return;
      try {
        const payloads = await UI.readFilesAsText(files);
        const kind = document.getElementById("bsBatchKind")?.value || "questoes";
        const disc = document.getElementById("bsBatchDisc")?.value || "";
        const mode = document.getElementById("bsBatchMode")?.value || "append";
        const res = runBasicBatchPayloads(payloads, kind, disc, mode);
        UI.closeModal();
        UI.toast(`${res.added} item(ns) importado(s) em ${res.trailsCount} trilha(s)!${res.unmatched ? ` (${res.unmatched} sem trilha)` : ""}`, res.added ? "success" : "warn");
        App.render();
      } catch (err) {
        UI.toast("Erro no lote JSON: " + err.message, "error");
      }
    },

    submitBatchText() {
      const raw = document.getElementById("bsBatchText")?.value.trim();
      if (!raw) return UI.toast("Cole o JSON ou selecione os arquivos acima.", "warn");
      try {
        const kind = document.getElementById("bsBatchKind")?.value || "questoes";
        const disc = document.getElementById("bsBatchDisc")?.value || "";
        const mode = document.getElementById("bsBatchMode")?.value || "append";
        const res = runBasicBatchPayloads([{ name: "Texto", text: raw }], kind, disc, mode);
        UI.closeModal();
        UI.toast(`${res.added} item(ns) importado(s) em ${res.trailsCount} trilha(s)!${res.unmatched ? ` (${res.unmatched} sem trilha)` : ""}`, res.added ? "success" : "warn");
        App.render();
      } catch (err) {
        UI.toast("Erro no JSON: " + err.message, "error");
      }
    },

    openNewDiscModal() {
      UI.openModal("➕ Nova Disciplina (Conhecimentos Básicos)", `
        <div class="space-y-3">
          <input id="bsDiscName" placeholder="Nome da disciplina (ex: Redação Oficial)" class="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm" />
          <input id="bsDiscShort" placeholder="Sigla curta" class="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm" />
          <select id="bsDiscColor" class="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm">
            <option value="blue">Azul</option><option value="emerald">Verde</option><option value="indigo">Índigo</option><option value="amber">Âmbar</option><option value="purple">Roxo</option><option value="rose">Rosa</option>
          </select>
          <button onclick="BasicosModule.saveNewDisc()" class="w-full py-2.5 rounded-xl bg-brand-600 text-white text-xs font-extrabold">Salvar Disciplina</button>
        </div>
      `);
    },

    saveNewDisc() {
      const name = document.getElementById("bsDiscName")?.value.trim();
      const short = document.getElementById("bsDiscShort")?.value.trim();
      const color = document.getElementById("bsDiscColor")?.value || "blue";
      if (!name || !short) return UI.toast("Preencha nome e sigla.", "warn");
      bs().disciplines.push({ id: "bas_" + Date.now().toString(36), name, short, color });
      persistState(true, true);
      UI.closeModal();
      App.render();
    },

    openTrailModal(discId, editTrailId = null) {
      pendingDocxHtml = "";
      const existing = editTrailId ? bs().trails.find(t => t.id === editTrailId) : null;
      UI.openModal(existing ? "✏️ Editar Trilha / Apostila" : "➕ Nova Trilha + Apostila", `
        <div class="space-y-3">
          <input id="bsTrailTitle" value="${UI.esc(existing?.title || "")}" placeholder="Título da Trilha (ex: Aula 01 — Crase e Regência)" class="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-bold" />
          <input id="bsTrailSummary" value="${UI.esc(existing?.summary || "")}" placeholder="Resumo curto do conteúdo (opcional)" class="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs" />
          <div>
            <label class="block text-xs font-bold mb-1">Enviar Apostila (.docx — preserva títulos, listas e tabelas)</label>
            <input type="file" accept=".docx" onchange="BasicosModule.handleApostilaDocx(event)" class="w-full text-xs file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-brand-600 file:text-white file:font-bold" />
          </div>
          <div>
            <label class="block text-xs font-bold mb-1">Conteúdo Teórico (extraído do .docx ou colado aqui)</label>
            <textarea id="bsTrailTheory" rows="10" placeholder="Cole o texto da apostila ou carregue um arquivo .docx acima..." class="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs">${UI.esc(existing?.theoryRaw || "")}</textarea>
          </div>
          <button onclick="BasicosModule.saveTrail('${discId}', '${editTrailId || ""}')" class="w-full py-2.5 rounded-xl bg-brand-600 text-white text-xs font-extrabold">✅ Salvar Trilha</button>
        </div>
      `);
    },

    async handleApostilaDocx(e) {
      const f = e.target.files?.[0]; if (!f) return;
      try {
        UI.toast("Extraindo estrutura da apostila (.docx)...", "info");
        const { html, rawText } = await UI.extractDocxHtml(f);
        pendingDocxHtml = html;
        document.getElementById("bsTrailTheory").value = rawText;
        const titleEl = document.getElementById("bsTrailTitle");
        if (titleEl && !titleEl.value.trim()) titleEl.value = f.name.replace(/\.docx$/i, "");
        UI.toast("Apostila estruturada carregada!", "success");
      } catch (err) { UI.toast("Erro no .docx: " + err.message, "error"); }
    },

    saveTrail(discId, editTrailId) {
      const title = document.getElementById("bsTrailTitle")?.value.trim();
      const summary = document.getElementById("bsTrailSummary")?.value.trim() || "";
      const theoryRaw = document.getElementById("bsTrailTheory")?.value || "";
      if (!title) return UI.toast("Informe o título da trilha.", "warn");

      const buildTheoryPayload = (existing) => {
        if (pendingDocxHtml) {
          const nodes = TheoryParser.extractNodesFromHtml(pendingDocxHtml);
          const html = HighlightEngine.applyToHtml(TheoryParser.renderNodesToHtml(nodes));
          pendingDocxHtml = "";
          return { theoryRaw, theoryNodes: nodes, theoryHtml: html };
        }
        if (existing && existing.theoryRaw === theoryRaw && existing.theoryHtml) {
          return { theoryRaw, theoryNodes: existing.theoryNodes || [], theoryHtml: existing.theoryHtml };
        }
        const nodes = TheoryParser.extractNodesFromText(theoryRaw);
        return { theoryRaw, theoryNodes: nodes, theoryHtml: HighlightEngine.applyToHtml(TheoryParser.renderNodesToHtml(nodes)) };
      };

      if (editTrailId) {
        const t = bs().trails.find(x => x.id === editTrailId);
        if (t) Object.assign(t, { title, summary, ...buildTheoryPayload(t) });
      } else {
        const order = bs().trails.filter(t => t.disciplineId === discId).length + 1;
        bs().trails.push({
          id: `btr_${discId}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          disciplineId: discId,
          order,
          title,
          summary,
          ...buildTheoryPayload(null),
          revisaoEstrategica: [],
          questions: []
        });
      }

      persistState(true, true);
      UI.closeModal();
      UI.toast("Trilha salva e sincronizada!", "success");
      App.render();
    },

    deleteTrail(id) {
      if (!confirm("Excluir esta trilha, sua apostila, revisão e exercícios?")) return;
      bs().trails = bs().trails.filter(t => t.id !== id);
      delete bs().progress.completedTrails[id];
      if (window.CloudSync?.deleteCloudDoc) CloudSync.deleteCloudDoc("trilhas_basicas", id);
      persistState(true, true);
      App.render();
    },

    highlightSelection(trailId, color = "yellow") {
      const container = document.getElementById("theoryReaderBody");
      const newHtml = HighlightEngine.applyManualHighlight(container, color);
      if (!newHtml) return;
      const t = bs().trails.find(x => x.id === trailId);
      if (t) { t.theoryHtml = newHtml; persistState(true); UI.toast("Trecho grifado e salvo!", "success"); }
    },

    onTheoryClick(evt, trailId) {
      const container = document.getElementById("theoryReaderBody");
      HighlightEngine.handleHighlightClick(evt, container, (newHtml) => {
        const t = bs().trails.find(x => x.id === trailId);
        if (t) { t.theoryHtml = newHtml; persistState(true); }
      });
    },

    clearHighlights(trailId) {
      const t = bs().trails.find(x => x.id === trailId);
      if (!t) return;
      if (!confirm("Remover todos os grifos manuais desta apostila?")) return;
      const nodes = t.theoryNodes?.length ? t.theoryNodes : TheoryParser.extractNodesFromText(t.theoryRaw || "");
      t.theoryHtml = HighlightEngine.applyToHtml(TheoryParser.renderNodesToHtml(nodes));
      persistState(true);
      UI.toast("Grifos manuais limpos.", "info");
      App.render();
    },

    openImportRevisaoModal(trailId) {
      const t = bs().trails.find(x => x.id === trailId); if (!t) return;
      UI.openModal(`⚡ Revisão Estratégica — ${t.title}`, `
        <div class="space-y-3">
          <div class="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-[11px] text-amber-900 dark:text-amber-200">
            Aceita tanto o formato <b>completo estruturado</b> (com seções, tabelas, passo a passo e frases-chave) quanto o formato clássico (<code>revisaoRapida</code>).
          </div>
          <div class="flex flex-wrap justify-between gap-2">
            <select id="bsRevMode" class="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold">
              <option value="append">Adicionar cards</option>
              <option value="replace">Substituir cards</option>
            </select>
            <div class="flex gap-1.5">
              <button onclick="BasicosModule.copyRevTemplate()" class="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-bold">📋 Modelo</button>
              <button onclick="BasicosModule.downloadRevTemplate()" class="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-bold">⬇️ .json</button>
            </div>
          </div>
          <input type="file" accept=".json,application/json" onchange="BasicosModule.readFileInto(event,'bsRevJson')" class="w-full text-xs file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-amber-500 file:text-slate-950 file:font-bold" />
          <textarea id="bsRevJson" rows="9" placeholder='Cole aqui o JSON do card estruturado ou { "revisaoRapida": [...] }...' class="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs"></textarea>
          <button onclick="BasicosModule.submitRevisaoJson('${t.id}')" class="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-extrabold">✅ Importar Revisão e Sincronizar</button>
        </div>
      `);
    },

    submitRevisaoJson(trailId) {
      const t = bs().trails.find(x => x.id === trailId); if (!t) return;
      const raw = document.getElementById("bsRevJson")?.value.trim();
      const mode = document.getElementById("bsRevMode")?.value || "append";
      if (!raw) return UI.toast("Cole o JSON da revisão.", "warn");
      try {
        const parsed = JSON.parse(raw);
        const list = extractRevisaoListFromParsed(parsed);
        if (!list.length) throw new Error("Nenhum card de revisão encontrado no JSON.");
        const items = list.map(normalizeRevisaoItem);
        t.revisaoEstrategica = mode === "replace" ? items : [...(t.revisaoEstrategica || []), ...items];
        persistState(true, true);
        UI.closeModal();
        UI.toast(`${items.length} card(s) importado(s)!`, "success");
        App.render();
      } catch (err) { UI.toast("Erro JSON: " + err.message, "error"); }
    },

    deleteRevisaoItem(trailId, itemId) {
      const t = bs().trails.find(x => x.id === trailId); if (!t) return;
      if (!confirm("Excluir este card de revisão?")) return;
      t.revisaoEstrategica = (t.revisaoEstrategica || []).filter(i => i.id !== itemId);
      persistState(true, true);
      App.render();
    },

    openImportQuestoesModal(trailId) {
      const t = bs().trails.find(x => x.id === trailId); if (!t) return;
      UI.openModal(`🧩 Exercícios JSON — ${t.title}`, `
        <div class="space-y-3">
          <div class="flex flex-wrap justify-between gap-2">
            <select id="bsQMode" class="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold">
              <option value="append">Adicionar (até ${MAX_Q_PER_TRAIL})</option>
              <option value="replace">Substituir exercícios</option>
            </select>
            <div class="flex gap-1.5">
              <button onclick="BasicosModule.copyQTemplate()" class="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-bold">📋 Modelo</button>
              <button onclick="BasicosModule.downloadQTemplate()" class="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-bold">⬇️ .json</button>
            </div>
          </div>
          <input type="file" accept=".json,application/json" onchange="BasicosModule.readFileInto(event,'bsQJson')" class="w-full text-xs" />
          <textarea id="bsQJson" rows="9" placeholder='Cole aqui { "questoes": [...] } ou array [...]' class="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs"></textarea>
          <button onclick="BasicosModule.submitQuestoesJson('${t.id}')" class="w-full py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-extrabold">✅ Importar Exercícios</button>
        </div>
      `);
    },

    submitQuestoesJson(trailId) {
      const t = bs().trails.find(x => x.id === trailId); if (!t) return;
      const raw = document.getElementById("bsQJson")?.value.trim();
      const mode = document.getElementById("bsQMode")?.value || "append";
      if (!raw) return UI.toast("Cole o JSON das questões.", "warn");
      try {
        const parsed = JSON.parse(raw);
        const list = Array.isArray(parsed) ? parsed : (parsed.questoes || parsed.questions || []);
        if (!list.length) throw new Error("Nenhuma questão encontrada.");
        const base = mode === "replace" ? [] : [...(t.questions || [])];
        let added = 0;
        for (const item of list) {
          if (base.length >= MAX_Q_PER_TRAIL) break;
          base.push(normalizeQuestion(item));
          added++;
        }
        t.questions = base;
        persistState(true, true);
        UI.closeModal();
        UI.toast(`${added} exercício(s) importado(s)!`, "success");
        App.render();
      } catch (err) { UI.toast("Erro JSON: " + err.message, "error"); }
    },

    readFileInto(e, targetId) {
      const f = e.target.files?.[0]; if (!f) return;
      const r = new FileReader();
      r.onload = () => { const el = document.getElementById(targetId); if (el) el.value = r.result || ""; };
      r.readAsText(f, "UTF-8");
    },

    copyRevTemplate: () => UI.copyText(JSON.stringify(REVISAO_JSON_TEMPLATE, null, 2), "Modelo Revisão Estratégica copiado!"),
    downloadRevTemplate: () => UI.downloadJson(REVISAO_JSON_TEMPLATE, "modelo_revisao_estrategica_tjsp.json"),
    copyQTemplate: () => UI.copyText(JSON.stringify(EXERCICIOS_JSON_TEMPLATE, null, 2), "Modelo Exercícios Básicos copiado!"),
    downloadQTemplate: () => UI.downloadJson(EXERCICIOS_JSON_TEMPLATE, "modelo_exercicios_basicos_vunesp.json"),

    startQuiz(trailId) {
      const t = bs().trails.find(x => x.id === trailId);
      if (!t || !(t.questions || []).length) return UI.toast("Importe exercícios JSON nesta trilha primeiro.", "warn");
      activeView = { mode: "quiz", trailId, questions: t.questions, idx: 0, correct: 0, answered: false, selectedIdx: null };
      App.render();
    },

    answerQuiz(i) {
      if (!activeView || activeView.answered) return;
      const q = activeView.questions[activeView.idx];
      activeView.answered = true;
      activeView.selectedIdx = i;
      if (i === q.respostaCorreta) { activeView.correct++; UI.touchStreak(10); }
      else UI.touchStreak(2);
      persistState(true);
      App.render();
    },

    nextQuiz() {
      if (!activeView) return;
      if (activeView.idx + 1 < activeView.questions.length) {
        activeView.idx++; activeView.answered = false; activeView.selectedIdx = null;
      } else {
        if (activeView.correct / activeView.questions.length >= 0.7) {
          bs().progress.completedTrails[activeView.trailId] = { completedAt: UI.nowMs() };
          persistState(true);
        }
        activeView.mode = "summary";
      }
      App.render();
    }
  };
})();