// =========================================================
// js/simulados.js — Módulo 5: Simulados Exclusivos (TJ-SP / VUNESP)
// Critério Oficial: 70q (0–10 pts) • Bloco I (16q, mín 50%) •
// Bloco II (30q, mín 50%) • Bloco III (24q: 4 At, 4 Mat, 9 Info, 7 RLM)
// Modos: Prova Online • Cartão Bolha • Gerar PDF (+ Redação & Textos-Base)
// Compatível com JSON padrão antigo e completo (meta, textos_base, alternativas obj, redacao)
// =========================================================

window.SimuladosModule = (() => {
  const SIMULADO_JSON_TEMPLATE = {
    meta: {
      titulo: "Caderno 01 — Simulado Oficial TJ-SP Escrevente (VUNESP)",
      edital: "Edital nº 02/2026",
      duracao_horas: 5
    },
    textos_base: [
      {
        id: "texto_1",
        titulo: "Texto de Apoio — Exemplo",
        questoes_vinculadas: [1],
        conteudo: "Texto base para as questões de interpretação e gramática da prova de Língua Portuguesa."
      }
    ],
    questoes: [
      {
        numero: 1,
        bloco: "Bloco I",
        disciplina: "Língua Portuguesa",
        assunto: "Crase e Regência",
        texto_base_id: "texto_1",
        dificuldade: "Fácil",
        enunciado: "(VUNESP — TJSP) Assinale a alternativa em que o emprego do acento indicativo de **crase** está correto.",
        alternativas: {
          A: "O escrevente entregou os autos à juíza responsável pela vara.",
          B: "O prazo começa à contar a partir da publicação.",
          C: "O documento foi enviado à Vossa Excelência ontem.",
          D: "O atendimento ocorre de segunda à sexta-feira.",
          E: "Ficou frente à frente com o advogado."
        },
        gabarito: "A",
        comentario: "Preposição 'a' exigida por 'entregar' + artigo feminino 'a' antes de 'juíza'.",
        dicaBanca: "Antes de verbo no infinitivo e palavras repetidas não ocorre crase."
      },
      {
        numero: 2,
        bloco: "Bloco II",
        disciplina: "Direito Penal",
        assunto: "Crimes contra a Administração Pública",
        dificuldade: "Médio",
        enunciado: "(VUNESP — TJSP) Retardar ou deixar de praticar, indevidamente, ato de ofício, para satisfazer interesse ou sentimento pessoal, configura:",
        alternativas: {
          A: "Corrupção passiva privilegiada.",
          B: "Prevaricação.",
          C: "Condescendência criminosa.",
          D: "Peculato-desvio.",
          E: "Concussão."
        },
        gabarito: "B",
        comentario: "Interesse ou sentimento pessoal caracteriza prevaricação (art. 319, CP).",
        dicaBanca: "Interesse pessoal = Prevaricação; pedido de outrem = Corrupção Passiva Privilegiada."
      },
      {
        numero: 3,
        bloco: "Bloco III",
        disciplina: "Informática",
        assunto: "Windows / Atalhos",
        dificuldade: "Fácil",
        enunciado: "(VUNESP — TJSP) No Windows 10/11, o atalho que abre diretamente o Gerenciador de Tarefas é:",
        alternativas: {
          A: "Ctrl + Esc",
          B: "Alt + Tab",
          C: "Ctrl + Shift + Esc",
          D: "Win + R",
          E: "Ctrl + Alt + F4"
        },
        gabarito: "C",
        comentario: "Ctrl + Shift + Esc abre o Gerenciador de Tarefas diretamente sem passar pela tela de segurança.",
        dicaBanca: "Ctrl + Esc abre o Menu Iniciar."
      }
    ]
  };

  let activeRun = null; // { mode: 'online' | 'bolha', exam, idx, answers, secondsLeft, finished, result, reviewFilter, textCollapsed, showRedacao }
  let timerId = null;

  const sm = () => state.simulados;
  const getAllDiscs = () => [...(state.basicos?.disciplines || []), ...(state.leiSeca?.disciplines || [])];
  const getDisc = (id) => getAllDiscs().find(d => d.id === id) || { id, name: id || "Geral", short: id || "Geral", color: "slate" };

  function stopTimer() {
    if (timerId) { clearInterval(timerId); timerId = null; }
  }

  function fmtTime(sec) {
    const s = Math.max(0, sec);
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const r = s % 60;
    return h > 0
      ? `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`
      : `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
  }

  // Escapa HTML e converte **negrito** e quebras de linha
  function formatRichText(str) {
    return UI.esc(str ?? "")
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/\n/g, "<br>");
  }

  // Mapeia nomes por extenso para IDs padrão do Decorei TJSP
  function mapDisciplineId(rawDisc) {
    const raw = String(rawDisc || "").trim();
    if (!raw) return "geral";
    const norm = raw.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

    if (norm === "portugues" || norm.includes("lingua portuguesa") || norm.includes("portugues")) return "portugues";
    if (norm === "matematica" || norm.includes("matematica")) return "matematica";
    if (norm === "informatica" || norm.includes("informatica")) return "informatica";
    if (norm === "rlm" || norm.includes("raciocinio logico")) return "rlm";
    if (norm === "atualidades" || norm.includes("atualidades")) return "atualidades";
    if (norm === "cf88" || norm.includes("constitucional")) return "cf88";
    if (norm === "cpp" || norm.includes("processual penal") || norm.includes("processo penal")) return "cpp";
    if (norm === "cpc" || norm.includes("processual civil") || norm.includes("processo civil")) return "cpc";
    if (norm === "cp" || norm.includes("direito penal") || norm === "penal") return "cp";
    if (norm === "nscgj" || norm.includes("corregedoria")) return "nscgj";
    if (norm === "estatuto" || norm.includes("administrativo") || norm.includes("10.261")) return "estatuto";
    if (norm === "improbidade" || norm.includes("8.429")) return "improbidade";
    if (norm === "lbi" || norm.includes("13.146") || norm.includes("deficiencia")) return "lbi";
    return raw;
  }

  // Interpreta bloco tanto numérico (1/2/3) quanto textual ("Bloco I", "Bloco II", "Bloco III")
  function parseBlockValue(rawBloco) {
    if (rawBloco === 1 || rawBloco === "1" || rawBloco === "b1") return "b1";
    if (rawBloco === 2 || rawBloco === "2" || rawBloco === "b2") return "b2";
    if (rawBloco === 3 || rawBloco === "3" || rawBloco === "b3") return "b3";
    const s = String(rawBloco || "").trim();
    if (!s) return null;
    // Ordem obrigatória: III antes de II antes de I
    if (/bloco\s*(?:iii|3)\b/i.test(s)) return "b3";
    if (/bloco\s*(?:ii|2)\b/i.test(s)) return "b2";
    if (/bloco\s*(?:i|1)\b/i.test(s)) return "b1";
    return null;
  }

  // Classificação oficial nos 3 Blocos do TJ-SP
  function getQuestionBlock(q) {
    const parsed = parseBlockValue(q.bloco);
    if (parsed) return parsed;
    const d = mapDisciplineId(q.disciplineId || q.disciplina);
    if (d === "portugues") return "b1";
    if (["atualidades", "matematica", "informatica", "rlm"].includes(d)) return "b3";
    return "b2"; // Conhecimentos em Direito
  }

  function getQuestionDiscLabel(q) {
    if (q.disciplinaLabel) return q.disciplinaLabel;
    return getDisc(q.disciplineId).short;
  }

  function getTextBase(exam, textoBaseId) {
    if (!textoBaseId || !Array.isArray(exam?.textosBase)) return null;
    return exam.textosBase.find(t => t.id === textoBaseId) || null;
  }

  function evaluateAnswers(exam, answersMap) {
    const total = exam.questions.length;
    let score = 0;
    const byDiscipline = {};
    const blocks = {
      b1: { label: "Bloco I — Língua Portuguesa", correct: 0, total: 0, eliminatorio: true, ok: true },
      b2: { label: "Bloco II — Conhecimentos em Direito", correct: 0, total: 0, eliminatorio: true, ok: true },
      b3: { label: "Bloco III — Conhecimentos Gerais", correct: 0, total: 0, eliminatorio: false, ok: true }
    };

    exam.questions.forEach((q, idx) => {
      const dId = q.disciplineId || "geral";
      const blk = getQuestionBlock(q);
      if (!byDiscipline[dId]) byDiscipline[dId] = { correct: 0, total: 0 };
      byDiscipline[dId].total++;
      blocks[blk].total++;

      if (answersMap[idx] === q.respostaCorreta) {
        score++;
        byDiscipline[dId].correct++;
        blocks[blk].correct++;
      }
    });

    // Mínimos eliminatórios: 50% no Bloco I e 50% no Bloco II
    blocks.b1.minRequired = blocks.b1.total ? Math.ceil(blocks.b1.total * 0.5) : 0;
    blocks.b2.minRequired = blocks.b2.total ? Math.ceil(blocks.b2.total * 0.5) : 0;
    blocks.b1.ok = blocks.b1.total === 0 || blocks.b1.correct >= blocks.b1.minRequired;
    blocks.b2.ok = blocks.b2.total === 0 || blocks.b2.correct >= blocks.b2.minRequired;

    const pct = total ? Math.round((score / total) * 100) : 0;
    const nota10 = total ? Number(((score / total) * 10).toFixed(2)) : 0;
    const habilitado = nota10 >= 5.0 && blocks.b1.ok && blocks.b2.ok;

    return { score, total, pct, nota10, habilitado, blocks, byDiscipline };
  }

  function extractOptionsArray(rawOpts) {
    if (Array.isArray(rawOpts)) {
      return rawOpts.map(o => String(o).trim()).filter(Boolean);
    }
    if (rawOpts && typeof rawOpts === "object") {
      const keys = Object.keys(rawOpts).sort((a, b) => a.localeCompare(b, "pt-BR"));
      return keys.map(k => String(rawOpts[k] ?? "").trim()).filter(Boolean);
    }
    return [];
  }

  function normalizeQuestion(raw) {
    const enunciado = String(raw.enunciado || raw.question || raw.texto || "").trim();
    const opcoes = extractOptionsArray(raw.opcoes || raw.options || raw.alternativas);
    if (!enunciado) throw new Error("Questão sem 'enunciado'.");
    if (opcoes.length < 2 || opcoes.length > 5) throw new Error("Cada questão deve ter entre 2 e 5 opções.");

    let ans = raw.respostaCorreta ?? raw.answer ?? raw.gabarito ?? 0;
    if (typeof ans === "string") {
      const letter = ans.trim().toUpperCase().replace(/[^A-E0-9]/g, "");
      ans = /^[A-E]$/.test(letter) ? letter.charCodeAt(0) - 65 : Number(letter);
    }
    if (!Number.isInteger(ans) || ans < 0 || ans >= opcoes.length) {
      throw new Error("'respostaCorreta' / 'gabarito' inválido (use A–E ou 0–4).");
    }

    const rawDisc = raw.disciplineId || raw.disciplina || "geral";
    const disciplineId = mapDisciplineId(rawDisc);
    const disciplinaLabel = raw.disciplina ? String(raw.disciplina).trim() : "";
    const parsedBloco = parseBlockValue(raw.bloco);
    const letter = String.fromCharCode(65 + ans);

    return {
      id: raw.id || `sq_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      numero: raw.numero ? Number(raw.numero) : null,
      bloco: parsedBloco || null,
      disciplineId,
      disciplinaLabel,
      assunto: String(raw.assunto || raw.topico || "Geral").trim(),
      dificuldade: String(raw.dificuldade || "").trim(),
      textoBaseId: raw.texto_base_id || raw.textoBaseId || null,
      enunciado,
      opcoes,
      respostaCorreta: ans,
      correcao: String(raw.correcao || `Gabarito: ${letter}`).trim(),
      justificativa: String(raw.justificativa || raw.comentario || raw.explicacao || "").trim(),
      dicaBanca: String(raw.dicaBanca || raw.dica || "").trim()
    };
  }

  function normalizeTextosBase(rawList) {
    if (!Array.isArray(rawList)) return [];
    return rawList
      .filter(t => t && (t.id || t.conteudo))
      .map((t, i) => ({
        id: String(t.id || `texto_${i + 1}`),
        titulo: String(t.titulo || `Texto ${i + 1}`).trim(),
        questoesVinculadas: Array.isArray(t.questoes_vinculadas || t.questoesVinculadas)
          ? (t.questoes_vinculadas || t.questoesVinculadas)
          : [],
        conteudo: String(t.conteudo || "").trim()
      }));
  }

  // =========================================================
  // GERADOR DE PDF PARA IMPRESSÃO (TEXTOS-BASE + PROVA + REDAÇÃO + BOLHA)
  // =========================================================
  function printExamPdf(examId) {
    const exam = sm().exams.find(e => e.id === examId);
    if (!exam) return;
    const win = window.open("", "_blank");
    if (!win) return UI.toast("Libere pop-ups no navegador para gerar o PDF.", "warn");

    const printedTextIds = new Set();

    const qHtml = exam.questions.map((q, idx) => {
      const blk = getQuestionBlock(q);
      const blkName = blk === "b1" ? "Bloco I" : blk === "b2" ? "Bloco II" : "Bloco III";
      let textBlockHtml = "";

      if (q.textoBaseId && !printedTextIds.has(q.textoBaseId)) {
        const tb = getTextBase(exam, q.textoBaseId);
        if (tb) {
          printedTextIds.add(q.textoBaseId);
          const qRange = tb.questoesVinculadas?.length
            ? ` (Questões ${tb.questoesVinculadas[0]} a ${tb.questoesVinculadas[tb.questoesVinculadas.length - 1]})`
            : "";
          textBlockHtml = `
            <div class="tb-box">
              <div class="tb-title">${UI.esc(tb.titulo)}${qRange}</div>
              <div class="tb-body">${formatRichText(tb.conteudo)}</div>
            </div>
          `;
        }
      }

      const opts = q.opcoes.map((o, i) => `<li><b>(${String.fromCharCode(65 + i)})</b> ${formatRichText(o)}</li>`).join("");
      return `
        ${textBlockHtml}
        <div class="q-item">
          <div class="q-head"><b>Questão ${String(q.numero || idx + 1).padStart(2, "0")}</b> — ${blkName} • ${UI.esc(getQuestionDiscLabel(q))}${q.assunto ? ` (${UI.esc(q.assunto)})` : ""}</div>
          <div class="q-enun">${formatRichText(q.enunciado)}</div>
          <ul class="q-opts">${opts}</ul>
        </div>
      `;
    }).join("");

    let redacaoHtml = "";
    if (exam.redacao) {
      const red = exam.redacao;
      const instrHtml = Array.isArray(red.instrucoes) && red.instrucoes.length
        ? `<ul class="red-list">${red.instrucoes.map(i => `<li>${formatRichText(i)}</li>`).join("")}</ul>`
        : "";
      const motivHtml = Array.isArray(red.textos_motivadores) && red.textos_motivadores.length
        ? red.textos_motivadores.map(t => `
            <div class="tb-box">
              <div class="tb-title">${UI.esc(t.id || "Texto Motivador")}</div>
              <div class="tb-body">${formatRichText(t.conteudo || "")}</div>
            </div>
          `).join("")
        : "";
      const ruledLines = Array.from({ length: 30 }, (_, i) => `
        <div class="ruled-line"><span class="ruled-num">${String(i + 1).padStart(2, "0")}</span></div>
      `).join("");

      redacaoHtml = `
        <div class="page-break">
          <div class="header">
            <h1>PROVA DE REDAÇÃO — ${UI.esc(exam.title)}</h1>
            <div class="meta">${UI.esc(red.tipo || "Dissertativo-argumentativo")} • Valor máximo: ${red.valor_maximo || 40} pts • Corte: ${red.nota_corte_ampla_concorrencia || 24} pts (Ampla) / ${red.nota_corte_vagas_reservadas || 19.2} pts (Reservadas)</div>
          </div>
          ${instrHtml}
          ${motivHtml}
          <div class="red-tema"><b>TEMA:</b> ${formatRichText(red.tema || "")}</div>
        </div>
        <div class="page-break">
          <div class="header">
            <h1>FOLHA DE REDAÇÃO DEFINITIVA (30 LINHAS)</h1>
            <div class="meta">Tema: ${UI.esc(red.tema || "")}</div>
          </div>
          <div class="ruled-sheet">${ruledLines}</div>
        </div>
      `;
    }

    const bubbleRows = exam.questions.map((q, idx) => `
      <div class="b-row">
        <span class="b-num">${String(q.numero || idx + 1).padStart(2, "0")}</span>
        ${["A", "B", "C", "D", "E"].map(l => `<span class="b-dot">${l}</span>`).join("")}
      </div>
    `).join("");

    win.document.write(`<!DOCTYPE html>
      <html lang="pt-BR"><head><meta charset="UTF-8"><title>${UI.esc(exam.title)}</title>
      <style>
        body { font-family: Arial, sans-serif; color: #111; margin: 22px; font-size: 12px; line-height: 1.48; }
        .header { border: 2px solid #111; padding: 12px; margin-bottom: 16px; }
        .header h1 { margin: 0 0 4px; font-size: 15px; }
        .meta { font-size: 11px; color: #333; }
        .tb-box { border: 1px solid #94a3b8; background: #f8fafc; padding: 10px 12px; margin: 14px 0; border-radius: 6px; page-break-inside: avoid; }
        .tb-title { font-weight: bold; font-size: 12px; margin-bottom: 6px; color: #0f172a; border-bottom: 1px solid #cbd5e1; padding-bottom: 3px; }
        .tb-body { text-align: justify; font-size: 11.5px; }
        .q-item { margin-bottom: 14px; page-break-inside: avoid; }
        .q-head { font-size: 11px; background: #f1f5f9; padding: 3px 7px; border-left: 3px solid #1d4ed8; margin-bottom: 5px; }
        .q-enun { margin-bottom: 5px; text-align: justify; }
        .q-opts { list-style: none; padding-left: 8px; margin: 0; }
        .q-opts li { margin-bottom: 3px; }
        .red-list { margin: 0 0 12px 18px; padding: 0; font-size: 11.5px; }
        .red-tema { border: 2px solid #1d4ed8; background: #eff6ff; padding: 10px 12px; margin-top: 12px; font-size: 12.5px; border-radius: 6px; }
        .ruled-sheet { margin-top: 10px; }
        .ruled-line { border-bottom: 1px solid #94a3b8; height: 24px; display: flex; align-items: flex-end; }
        .ruled-num { width: 22px; font-size: 10px; color: #64748b; padding-bottom: 2px; }
        .page-break { page-break-before: always; }
        .b-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px 18px; margin-top: 12px; }
        .b-row { display: flex; align-items: center; gap: 6px; padding: 3px 0; border-bottom: 1px dashed #ccc; }
        .b-num { width: 22px; font-weight: bold; font-size: 11px; }
        .b-dot { width: 18px; height: 18px; border: 1.5px solid #111; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 10px; font-weight: bold; }
      </style></head><body>
        <div class="header">
          <h1>${UI.esc(exam.title)}${exam.caderno ? ` — ${UI.esc(exam.caderno)}` : ""}</h1>
          <div class="meta">Decorei TJSP • Padrão VUNESP Escrevente • ${exam.questions.length} questões • Duração: ${exam.durationMin || 300} min • Nota: 0 a 10 (Mín. 5,0 + 50% nos Blocos I e II)</div>
        </div>
        ${qHtml}
        ${redacaoHtml}
        <div class="page-break">
          <div class="header">
            <h1>FOLHA DE RESPOSTAS (BOLHA) — ${UI.esc(exam.title)}</h1>
            <div class="meta">Preencha a bolha correspondente e depois lance no modo <b>Cartão Bolha</b> do app para correção automática.</div>
          </div>
          <div class="b-grid">${bubbleRows}</div>
        </div>
        <script>window.onload = () => window.print();<\/script>
      </body></html>`);
    win.document.close();
  }

  // =========================================================
  // RENDERIZAÇÃO PRINCIPAL (LISTA DE CADERNOS + HISTÓRICO)
  // =========================================================
  function render(container) {
    if (activeRun) return renderRunner(container);

    const exams = sm().exams || [];
    const history = sm().history || [];
    const bankCount = (state.banco?.questions || []).length;

    const examsHtml = exams.length ? exams.map(ex => {
      const lastTry = history.find(h => h.examId === ex.id);
      const b1 = ex.questions.filter(q => getQuestionBlock(q) === "b1").length;
      const b2 = ex.questions.filter(q => getQuestionBlock(q) === "b2").length;
      const b3 = ex.questions.filter(q => getQuestionBlock(q) === "b3").length;
      const hasTexts = (ex.textosBase || []).length > 0;
      const hasRed = !!ex.redacao;

      return `
        <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm flex flex-col justify-between gap-3">
          <div>
            <div class="flex items-start justify-between gap-2">
              <div class="flex flex-wrap gap-1.5 text-[11px] font-extrabold">
                ${ex.caderno ? `<span class="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300">📓 ${UI.esc(ex.caderno)}</span>` : ""}
                <span class="px-2 py-0.5 rounded-full bg-brand-100 text-brand-800 dark:bg-brand-950 dark:text-brand-300">${ex.questions.length}q • ⏱️ ${ex.durationMin || 300}m</span>
                ${hasRed ? `<span class="px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300">✍️ +Redação</span>` : ""}
              </div>
              <button onclick="SimuladosModule.deleteExam('${ex.id}')" title="Excluir" class="text-xs text-slate-400 hover:text-rose-600 p-1">🗑️</button>
            </div>
            <h3 class="font-extrabold text-sm sm:text-base mt-2">${UI.esc(ex.title)}</h3>
            <div class="text-[11px] text-slate-500 mt-1">BI: ${b1}q • BII: ${b2}q • BIII: ${b3}q${hasTexts ? ` • 📄 ${ex.textosBase.length} texto(s)-base` : ""}</div>
            <div class="text-[11px] text-slate-500 mt-0.5">
              ${lastTry ? `Última: <b class="${lastTry.habilitado ? "text-emerald-600" : "text-rose-600"}">Nota ${Number(lastTry.nota10 ?? (lastTry.pct / 10)).toFixed(2)}/10 (${lastTry.habilitado ? "Habilitado" : "Inabilitado"})</b>` : "Ainda não realizado"}
            </div>
          </div>
          <div class="grid grid-cols-3 gap-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
            <button onclick="SimuladosModule.startExam('${ex.id}', 'online')" class="py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-[11px] font-extrabold">💻 Online</button>
            <button onclick="SimuladosModule.startExam('${ex.id}', 'bolha')" class="py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-extrabold">⚪ Bolha</button>
            <button onclick="SimuladosModule.printExamPdf('${ex.id}')" class="py-2 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-[11px] font-extrabold">🖨️ PDF</button>
          </div>
        </div>
      `;
    }).join("") : `
      <div class="col-span-full bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center space-y-3">
        <div class="text-3xl">📝</div>
        <div class="font-extrabold text-sm">Nenhum caderno de simulado cadastrado</div>
        <p class="text-xs text-slate-500">Importe um caderno JSON (com ou sem textos-base e redação) ou monte um simulado no padrão TJ-SP (70 questões) a partir do Banco.</p>
        <div class="flex flex-wrap justify-center gap-2">
          <button onclick="SimuladosModule.openImportModal()" class="px-4 py-2 rounded-xl bg-brand-600 text-white text-xs font-extrabold">📥 Importar Caderno JSON</button>
          ${bankCount ? `<button onclick="SimuladosModule.openGenerateModal()" class="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-extrabold">⚡ Montar Padrão TJ-SP</button>` : ""}
        </div>
      </div>
    `;

    const historyHtml = history.length ? history.slice(0, 15).map(h => {
      const nota = Number(h.nota10 ?? (h.pct / 10)).toFixed(2);
      const ok = h.habilitado !== undefined ? h.habilitado : Number(nota) >= 5;
      return `
        <div class="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs">
          <div>
            <div class="font-extrabold">${UI.esc(h.title)}</div>
            <div class="text-[11px] text-slate-500">${UI.formatDateShort(h.date)} • ${h.score}/${h.total} acertos</div>
          </div>
          <span class="px-2.5 py-1 rounded-lg font-black ${ok ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300" : "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300"}">
            ${nota}/10 • ${ok ? "HABILITADO" : "INABILITADO"}
          </span>
        </div>
      `;
    }).join("") : `<div class="text-xs text-slate-500 text-center py-4">Nenhum simulado finalizado ainda.</div>`;

    container.innerHTML = `
      <div class="space-y-5">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="font-black text-xl sm:text-2xl">📝 Simulados Exclusivos — Padrão TJ-SP</h2>
            <p class="text-xs text-slate-500 dark:text-slate-400">70 questões (0–10 pts) • Bloco I (16q, mín. 8) • Bloco II (30q, mín. 15) • Bloco III (24q) • Mín. geral 5,0.</p>
          </div>
          <div class="flex flex-wrap gap-2">
            <button onclick="SimuladosModule.openImportModal()" class="px-3.5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-extrabold shadow">📥 Importar JSON</button>
            <button onclick="SimuladosModule.openGenerateModal()" class="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold shadow">⚡ Montar do Banco (${bankCount})</button>
          </div>
        </div>

        <div class="resp-grid-2 grid grid-cols-1 md:grid-cols-2 gap-3">${examsHtml}</div>

        <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="font-extrabold text-sm">📊 Histórico de Simulados</h3>
            ${history.length ? `<button onclick="SimuladosModule.clearHistory()" class="text-[11px] font-bold text-rose-600 hover:underline">Limpar histórico</button>` : ""}
          </div>
          <div class="space-y-2">${historyHtml}</div>
        </div>
      </div>
    `;
  }

  function renderRedacaoPanel(red) {
    if (!red) return "";
    const instrHtml = Array.isArray(red.instrucoes) && red.instrucoes.length
      ? `<ul class="list-disc pl-5 text-xs text-slate-600 dark:text-slate-300 space-y-1">${red.instrucoes.map(i => `<li>${formatRichText(i)}</li>`).join("")}</ul>`
      : "";
    const motivHtml = Array.isArray(red.textos_motivadores) && red.textos_motivadores.length
      ? red.textos_motivadores.map(t => `
          <div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1">
            <div class="text-xs font-extrabold text-brand-700 dark:text-brand-400">${UI.esc(t.id || "Texto Motivador")}</div>
            <div class="text-xs leading-relaxed text-slate-700 dark:text-slate-300">${formatRichText(t.conteudo || "")}</div>
          </div>
        `).join("")
      : "";
    const gradeHtml = Array.isArray(red.grade_correcao) && red.grade_correcao.length
      ? `<div class="grid grid-cols-1 sm:grid-cols-3 gap-2">${red.grade_correcao.map(g => `
          <div class="p-2.5 rounded-xl bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-900 text-[11px]">
            <div class="font-extrabold text-indigo-800 dark:text-indigo-300">${UI.esc(g.criterio)} (máx. ${g.pontuacao_maxima})</div>
            <div class="text-slate-600 dark:text-slate-300 mt-0.5">${UI.esc(g.descricao)}</div>
          </div>
        `).join("")}</div>`
      : "";

    return `
      <div class="bg-white dark:bg-slate-900 rounded-2xl border border-purple-300 dark:border-purple-800 p-4 sm:p-5 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="font-extrabold text-sm text-purple-700 dark:text-purple-300">✍️ Proposta de Redação (${red.valor_maximo || 40} pts)</div>
          <span class="text-[11px] font-bold text-slate-500">Corte: ${red.nota_corte_ampla_concorrencia || 24} (Ampla) • ${red.nota_corte_vagas_reservadas || 19.2} (Reservadas)</span>
        </div>
        <div class="p-3 rounded-xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-900 text-sm font-extrabold text-purple-950 dark:text-purple-100">
          Tema: ${formatRichText(red.tema || "")}
        </div>
        ${instrHtml}
        <div class="space-y-2">${motivHtml}</div>
        ${gradeHtml}
      </div>
    `;
  }

  // =========================================================
  // EXECUÇÃO: PROVA ONLINE, CARTÃO BOLHA E RESULTADO TJ-SP
  // =========================================================
  function renderRunner(container) {
    const run = activeRun;
    const exam = run.exam;

    // 1. RESULTADO FINAL + CRITÉRIO ELIMINATÓRIO + FILTRO DE ERROS NO GABARITO
    if (run.finished && run.result) {
      const r = run.result;
      const wrongCount = r.total - r.score;
      const filter = run.reviewFilter || "all";

      const blocksHtml = ["b1", "b2", "b3"].map(k => {
        const b = r.blocks[k];
        return `
          <div class="p-3.5 rounded-xl border ${b.ok ? "border-emerald-300 dark:border-emerald-800 bg-emerald-50/60 dark:bg-emerald-950/30" : "border-rose-300 dark:border-rose-800 bg-rose-50/60 dark:bg-rose-950/30"}">
            <div class="text-[11px] font-bold text-slate-600 dark:text-slate-300">${b.label}</div>
            <div class="text-lg font-black mt-0.5 ${b.ok ? "text-emerald-700 dark:text-emerald-300" : "text-rose-700 dark:text-rose-300"}">${b.correct}/${b.total}</div>
            <div class="text-[10px] font-bold mt-0.5">${b.eliminatorio ? (b.ok ? `✅ Atingiu mínimo (${b.minRequired})` : `❌ Abaixo do mínimo (${b.minRequired})`) : "Classificatório"}</div>
          </div>
        `;
      }).join("");

      const filteredItems = exam.questions
        .map((q, idx) => ({ q, idx, chosen: run.answers[idx], ok: run.answers[idx] === q.respostaCorreta }))
        .filter(item => {
          if (filter === "wrong") return !item.ok;
          if (filter === "correct") return item.ok;
          return true;
        });

      const reviewHtml = filteredItems.length ? filteredItems.map(({ q, idx, chosen, ok }) => {
        const cLet = chosen !== undefined ? String.fromCharCode(65 + chosen) : "Em branco";
        const rLet = String.fromCharCode(65 + q.respostaCorreta);
        const rightText = q.opcoes[q.respostaCorreta] || "";
        return `
          <div class="bg-white dark:bg-slate-900 rounded-2xl border ${ok ? "border-emerald-300 dark:border-emerald-800" : "border-rose-300 dark:border-rose-900"} p-4 space-y-2">
            <div class="flex flex-wrap justify-between gap-2 text-[11px] font-bold">
              <div class="flex flex-wrap items-center gap-1.5">
                <span>Q${String(q.numero || idx + 1).padStart(2, "0")} • ${UI.esc(getQuestionDiscLabel(q))} • ${UI.esc(q.assunto)}</span>
                ${q.dificuldade ? `<span class="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px]">${UI.esc(q.dificuldade)}</span>` : ""}
              </div>
              <span class="${ok ? "text-emerald-600" : "text-rose-600"}">${ok ? `✅ Acertou (${rLet})` : `❌ Marcou: ${cLet} • Gabarito: ${rLet}`}</span>
            </div>
            <div class="text-sm leading-relaxed">${formatRichText(q.enunciado)}</div>
            <div class="text-xs font-bold text-emerald-700 dark:text-emerald-400">📌 Gabarito: ${rLet} — ${formatRichText(rightText)}</div>
            ${q.justificativa ? `<div class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed"><b>Comentário:</b> ${formatRichText(q.justificativa)}</div>` : ""}
            ${q.dicaBanca ? `<div class="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-xs font-semibold text-amber-900 dark:text-amber-200">💡 Dica VUNESP: ${formatRichText(q.dicaBanca)}</div>` : ""}
          </div>
        `;
      }).join("") : `<div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 text-center text-xs text-slate-500">Nenhuma questão neste filtro.</div>`;

      const pill = (id, label) => `
        <button onclick="SimuladosModule.setReviewFilter('${id}')" class="px-3 py-1.5 rounded-xl text-xs font-extrabold transition ${filter === id ? "bg-brand-600 text-white shadow-sm" : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300"}">${label}</button>
      `;

      container.innerHTML = `
        <div class="max-w-4xl mx-auto space-y-5">
          <div class="bg-white dark:bg-slate-900 rounded-2xl border ${r.habilitado ? "border-emerald-400" : "border-rose-400"} p-6 text-center space-y-3 shadow-sm">
            <div class="text-4xl">${r.habilitado ? "🏆" : "⚠️"}</div>
            <h2 class="font-black text-xl">${UI.esc(exam.title)}</h2>
            <div class="text-4xl font-black ${r.habilitado ? "text-emerald-600" : "text-rose-600"}">${r.nota10.toFixed(2)} <span class="text-base text-slate-400">/ 10,00</span></div>
            <div class="inline-block px-3 py-1 rounded-full text-xs font-black ${r.habilitado ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-700"}">
              ${r.habilitado ? "✅ HABILITADO (Nota ≥ 5,0 + Mínimos dos Blocos I e II)" : "❌ INABILITADO (Verifique nota ≥ 5,0 e mínimos de 50% nos Blocos I e II)"}
            </div>
            <p class="text-xs text-slate-500">Total de acertos: <b>${r.score}/${r.total}</b> (${r.pct}%)</p>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-left pt-2">${blocksHtml}</div>
            <div class="pt-3 flex justify-center gap-2">
              <button onclick="SimuladosModule.exitExam()" class="px-5 py-2.5 rounded-xl bg-brand-600 text-white text-xs font-extrabold">Voltar aos Simulados</button>
            </div>
          </div>

          ${exam.redacao ? renderRedacaoPanel(exam.redacao) : ""}

          <div class="space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <h3 class="font-extrabold text-base">📖 Gabarito Comentado</h3>
              <div class="flex flex-wrap gap-1.5">
                ${pill("all", `Todas (${r.total})`)}
                ${pill("wrong", `❌ Erros / Em branco (${wrongCount})`)}
                ${pill("correct", `✅ Acertos (${r.score})`)}
              </div>
            </div>
            ${reviewHtml}
          </div>
        </div>
      `;
      return;
    }

    const answeredCount = Object.keys(run.answers).length;

    // 2. MODO CARTÃO-RESPOSTA BOLHA (COM DESMARCAR AO CLICAR NOVAMENTE)
    if (run.mode === "bolha") {
      const rowsHtml = exam.questions.map((q, i) => {
        const sel = run.answers[i];
        const dots = q.opcoes.map((_, optIdx) => {
          const active = sel === optIdx;
          return `<button onclick="SimuladosModule.selectBubble(${i}, ${optIdx})" title="${active ? "Clique novamente para desmarcar" : "Marcar alternativa"}" class="w-8 h-8 rounded-full border-2 font-black text-xs transition ${active ? "bg-brand-600 border-brand-600 text-white shadow" : "border-slate-300 dark:border-slate-700 hover:border-brand-500"}">${String.fromCharCode(65 + optIdx)}</button>`;
        }).join("");
        return `
          <div class="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
            <div class="text-xs font-extrabold">Q${String(q.numero || i + 1).padStart(2, "0")} <span class="text-[10px] font-semibold text-slate-500">(${UI.esc(getQuestionDiscLabel(q))})</span></div>
            <div class="flex gap-1.5">${dots}</div>
          </div>
        `;
      }).join("");

      container.innerHTML = `
        <div class="max-w-4xl mx-auto space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5 sticky top-2 z-20 shadow-sm">
            <button onclick="SimuladosModule.confirmExit()" class="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold">✕ Sair</button>
            <div class="text-center">
              <div class="text-xs font-extrabold">⚪ Cartão Bolha — ${UI.esc(exam.title)}</div>
              <div class="text-[10px] text-slate-500">Toque novamente na bolha marcada para desmarcar</div>
            </div>
            <button onclick="SimuladosModule.finishExam()" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold">Corrigir (${answeredCount}/${exam.questions.length})</button>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">${rowsHtml}</div>
        </div>
      `;
      return;
    }

    // 3. MODO PROVA ONLINE + TEXTOS-BASE + PROPOSTA DE REDAÇÃO + CARTÃO LATERAL
    const q = exam.questions[run.idx];
    const selected = run.answers[run.idx];
    const blk = getQuestionBlock(q);
    const blkLabel = blk === "b1" ? "Bloco I (Port.)" : blk === "b2" ? "Bloco II (Dir.)" : "Bloco III (Ger.)";
    const textBase = getTextBase(exam, q.textoBaseId);

    const textBaseHtml = textBase ? `
      <div class="rounded-2xl border border-blue-200 dark:border-blue-900 bg-blue-50/50 dark:bg-blue-950/30 p-4 space-y-2">
        <div class="flex items-center justify-between gap-2">
          <div class="text-xs font-extrabold text-brand-700 dark:text-brand-300">📄 ${UI.esc(textBase.titulo)}</div>
          <button onclick="SimuladosModule.toggleTextBase()" class="text-[11px] font-bold text-brand-600 dark:text-brand-400 hover:underline">
            ${run.textCollapsed ? "▼ Mostrar texto" : "▲ Recolher texto"}
          </button>
        </div>
        ${!run.textCollapsed ? `<div class="text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-slate-200 text-justify max-h-72 overflow-y-auto pr-1">${formatRichText(textBase.conteudo)}</div>` : ""}
      </div>
    ` : "";

    const optsHtml = q.opcoes.map((opt, i) => {
      const isSel = selected === i;
      return `
        <button onclick="SimuladosModule.selectOption(${i})" class="w-full text-left p-3.5 rounded-xl border-2 flex gap-3 transition ${isSel ? "border-brand-600 bg-brand-50 dark:bg-brand-950/50" : "border-slate-200 dark:border-slate-700 hover:border-brand-400"}">
          <span class="w-6 h-6 shrink-0 rounded-full font-black text-xs flex items-center justify-center ${isSel ? "bg-brand-600 text-white" : "bg-slate-100 dark:bg-slate-800"}">${String.fromCharCode(65 + i)}</span>
          <span class="text-sm">${formatRichText(opt)}</span>
        </button>
      `;
    }).join("");

    const navGridHtml = exam.questions.map((_, i) => {
      const isCurr = i === run.idx && !run.showRedacao;
      const isAns = run.answers[i] !== undefined;
      const cls = isCurr ? "bg-brand-600 text-white ring-2 ring-brand-300" : isAns ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300" : "bg-slate-100 dark:bg-slate-800 text-slate-500";
      return `<button onclick="SimuladosModule.jumpTo(${i})" class="h-8 rounded-lg text-xs font-extrabold ${cls}">${i + 1}</button>`;
    }).join("");

    container.innerHTML = `
      <div class="max-w-4xl mx-auto space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-3">
          <button onclick="SimuladosModule.confirmExit()" class="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold">✕ Sair</button>
          <div class="text-xs font-extrabold truncate max-w-[180px] sm:max-w-xs">${UI.esc(exam.title)}</div>
          <div class="flex items-center gap-2">
            <span class="px-3 py-1.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 text-xs font-black">⏱️ <span id="simTimerDisplay">${fmtTime(run.secondsLeft)}</span></span>
            <button onclick="SimuladosModule.finishExam()" class="px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-extrabold">Entregar (${answeredCount}/${exam.questions.length})</button>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-4 gap-4">
          <div class="lg:col-span-3 space-y-4">
            ${run.showRedacao && exam.redacao ? `
              ${renderRedacaoPanel(exam.redacao)}
              <button onclick="SimuladosModule.toggleRedacaoView()" class="px-4 py-2 rounded-xl bg-brand-600 text-white text-xs font-extrabold">← Voltar às Questões</button>
            ` : `
              ${textBaseHtml}
              <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-6 space-y-4">
                <div class="flex flex-wrap justify-between gap-2 text-[11px] font-bold">
                  <div class="flex flex-wrap gap-1.5">
                    <span class="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300">${blkLabel}</span>
                    <span class="px-2 py-0.5 rounded-full bg-brand-100 text-brand-800 dark:bg-brand-950 dark:text-brand-300">${UI.esc(getQuestionDiscLabel(q))}</span>
                    ${q.dificuldade ? `<span class="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">${UI.esc(q.dificuldade)}</span>` : ""}
                  </div>
                  <span class="text-slate-500">Questão ${q.numero || run.idx + 1} de ${exam.questions.length}</span>
                </div>
                <div class="text-sm sm:text-base leading-relaxed">${formatRichText(q.enunciado)}</div>
                <div class="space-y-2">${optsHtml}</div>
                <div class="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center">
                  <button ${run.idx === 0 ? "disabled" : ""} onclick="SimuladosModule.jumpTo(${run.idx - 1})" class="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold disabled:opacity-40">← Anterior</button>
                  ${selected !== undefined ? `<button onclick="SimuladosModule.clearCurrentAnswer()" class="text-[11px] font-bold text-slate-400 hover:text-rose-600">Limpar resposta</button>` : ""}
                  ${run.idx + 1 < exam.questions.length
                    ? `<button onclick="SimuladosModule.jumpTo(${run.idx + 1})" class="px-4 py-2 rounded-xl bg-brand-600 text-white text-xs font-extrabold">Próxima →</button>`
                    : `<button onclick="SimuladosModule.finishExam()" class="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-extrabold">🏁 Finalizar</button>`}
                </div>
              </div>
            `}
          </div>

          <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-3 h-fit">
            <div class="text-xs font-extrabold">📋 Cartão-Resposta</div>
            <div class="grid grid-cols-5 gap-1.5">${navGridHtml}</div>
            ${exam.redacao ? `<button onclick="SimuladosModule.toggleRedacaoView()" class="w-full py-2 rounded-xl ${run.showRedacao ? "bg-purple-600 text-white" : "bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800"} text-xs font-extrabold">✍️ Proposta de Redação</button>` : ""}
          </div>
        </div>
      </div>
    `;
  }

  return {
    render,
    stopTimer,
    printExamPdf,

    openImportModal() {
      UI.openModal("📥 Importar Caderno de Simulado (JSON)", `
        <div class="space-y-3">
          <div class="p-2.5 rounded-xl bg-brand-50 dark:bg-brand-950/40 text-[11px] text-brand-900 dark:text-brand-200">
            Aceita o formato completo (<code>meta</code>, <code>textos_base</code>, <code>alternativas</code> em objeto A–E, <code>bloco</code> por extenso e <code>redacao</code>) ou o formato simplificado com lista <code>opcoes</code>.
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input id="simImpTitle" placeholder="Título (opcional — usa o do JSON)" class="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold" />
            <input id="simImpCaderno" placeholder="Caderno / Edital (opcional)" class="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold" />
          </div>
          <div class="flex flex-wrap justify-between items-center gap-2">
            <input type="file" accept=".json,application/json" onchange="SimuladosModule.handleFile(event)" class="text-xs file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-brand-600 file:text-white file:font-bold" />
            <div class="flex gap-1.5">
              <button onclick="SimuladosModule.copyTemplate()" class="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-bold">📋 Modelo</button>
              <button onclick="SimuladosModule.downloadTemplate()" class="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-bold">⬇️ .json</button>
            </div>
          </div>
          <textarea id="simImpText" rows="10" placeholder='Cole aqui o JSON do simulado ou selecione o arquivo acima...' class="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs"></textarea>
          <button onclick="SimuladosModule.submitImport()" class="w-full py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-extrabold">✅ Salvar Caderno e Sincronizar</button>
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
      const customCaderno = document.getElementById("simImpCaderno")?.value.trim();
      if (!raw) return UI.toast("Cole o JSON do simulado.", "warn");
      try {
        const parsed = JSON.parse(raw);
        const list = Array.isArray(parsed) ? parsed : (parsed.questoes || parsed.questions || []);
        if (!list.length) throw new Error("Nenhuma questão encontrada.");

        const questions = list.map(normalizeQuestion);
        const textosBase = normalizeTextosBase(parsed.textos_base || parsed.textosBase);
        const meta = parsed.meta || {};
        const durationMin = Number(
          parsed.duracaoMin || parsed.durationMin || (meta.duracao_horas ? Number(meta.duracao_horas) * 60 : 300)
        );

        sm().exams.unshift({
          id: `sim_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          title: customTitle || parsed.titulo || parsed.title || meta.titulo || `Simulado TJ-SP #${sm().exams.length + 1}`,
          caderno: customCaderno || parsed.caderno || meta.edital || "Caderno Único",
          durationMin,
          createdAt: Date.now(),
          textosBase,
          redacao: parsed.redacao || null,
          questions
        });
        persistState(true, true);
        UI.closeModal();
        UI.toast(`Caderno salvo com ${questions.length} questões${textosBase.length ? ` e ${textosBase.length} texto(s)-base` : ""}!`, "success");
        App.render();
      } catch (err) { UI.toast("Erro no JSON: " + err.message, "error"); }
    },

    openGenerateModal() {
      const bank = state.banco?.questions || [];
      if (!bank.length) return UI.toast("Importe questões no Banco de Questões primeiro.", "warn");
      UI.openModal("⚡ Montar Simulado Padrão TJ-SP (70q)", `
        <div class="space-y-3">
          <div class="p-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-xs text-indigo-900 dark:text-indigo-200">
            Distribuição oficial: <b>16 Português</b> (Bloco I) + <b>30 Direito</b> (Bloco II) + <b>24 Gerais</b> (4 Atual., 4 Mat., 9 Info., 7 RLM). Se o banco tiver menos em alguma matéria, usa o máximo disponível.
          </div>
          <input id="simGenTitle" value="Simulado TJ-SP — ${UI.todayKey()}" class="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold" />
          <input id="simGenCaderno" value="Caderno Banco" class="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold" />
          <button onclick="SimuladosModule.generateFromBank()" class="w-full py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-extrabold">🚀 Gerar Caderno TJ-SP</button>
        </div>
      `);
    },

    generateFromBank() {
      const bank = [...(state.banco?.questions || [])].sort(() => Math.random() - 0.5);
      const take = (pred, n) => bank.filter(pred).slice(0, n);

      const b1 = take(q => mapDisciplineId(q.disciplineId) === "portugues", 16);
      const b2 = take(q => getQuestionBlock(q) === "b2", 30);
      const b3 = [
        ...take(q => mapDisciplineId(q.disciplineId) === "atualidades", 4),
        ...take(q => mapDisciplineId(q.disciplineId) === "matematica", 4),
        ...take(q => mapDisciplineId(q.disciplineId) === "informatica", 9),
        ...take(q => mapDisciplineId(q.disciplineId) === "rlm", 7)
      ];

      const picked = [...b1, ...b2, ...b3];
      if (!picked.length) return UI.toast("Nenhuma questão compatível no Banco.", "warn");

      sm().exams.unshift({
        id: `sim_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        title: document.getElementById("simGenTitle")?.value.trim() || "Simulado TJ-SP",
        caderno: document.getElementById("simGenCaderno")?.value.trim() || "Caderno Banco",
        durationMin: 300,
        createdAt: Date.now(),
        textosBase: [],
        redacao: null,
        questions: picked
      });
      persistState(true, true);
      UI.closeModal();
      UI.toast(`Simulado gerado com ${picked.length} questões!`, "success");
      App.render();
    },

    deleteExam(id) {
      if (!confirm("Excluir este caderno de simulado?")) return;
      sm().exams = sm().exams.filter(e => e.id !== id);
      if (window.CloudSync?.deleteCloudDoc) CloudSync.deleteCloudDoc("simulados", id);
      persistState(true, true);
      App.render();
    },

    clearHistory() {
      if (!confirm("Limpar histórico de simulados?")) return;
      sm().history = [];
      persistState(true, true);
      App.render();
    },

    copyTemplate: () => UI.copyText(JSON.stringify(SIMULADO_JSON_TEMPLATE, null, 2), "Modelo JSON TJ-SP copiado!"),
    downloadTemplate: () => UI.downloadJson(SIMULADO_JSON_TEMPLATE, "modelo_simulado_tjsp_70q.json"),

    startExam(examId, mode = "online") {
      const exam = sm().exams.find(e => e.id === examId);
      if (!exam || !(exam.questions || []).length) return UI.toast("Simulado vazio.", "warn");
      stopTimer();
      activeRun = {
        mode,
        exam,
        idx: 0,
        answers: {},
        secondsLeft: (exam.durationMin || 300) * 60,
        finished: false,
        result: null,
        reviewFilter: "all",
        textCollapsed: false,
        showRedacao: false
      };
      App.render();
      if (mode === "online") {
        timerId = setInterval(() => {
          if (!activeRun || activeRun.finished) return stopTimer();
          if (activeRun.secondsLeft > 0) {
            activeRun.secondsLeft--;
            const el = document.getElementById("simTimerDisplay");
            if (el) el.textContent = fmtTime(activeRun.secondsLeft);
          } else {
            UI.toast("Tempo esgotado!", "warn");
            SimuladosModule.finishExam(true);
          }
        }, 1000);
      }
    },

    selectOption(optIdx) {
      if (!activeRun || activeRun.finished) return;
      activeRun.answers[activeRun.idx] = optIdx;
      App.render();
    },

    clearCurrentAnswer() {
      if (!activeRun || activeRun.finished) return;
      delete activeRun.answers[activeRun.idx];
      App.render();
    },

    selectBubble(qIdx, optIdx) {
      if (!activeRun || activeRun.finished) return;
      if (activeRun.answers[qIdx] === optIdx) {
        delete activeRun.answers[qIdx];
      } else {
        activeRun.answers[qIdx] = optIdx;
      }
      App.render();
    },

    toggleTextBase() {
      if (!activeRun) return;
      activeRun.textCollapsed = !activeRun.textCollapsed;
      App.render();
    },

    toggleRedacaoView() {
      if (!activeRun) return;
      activeRun.showRedacao = !activeRun.showRedacao;
      App.render();
    },

    setReviewFilter(f) {
      if (!activeRun) return;
      activeRun.reviewFilter = f;
      App.render();
    },

    jumpTo(i) {
      if (!activeRun || activeRun.finished) return;
      if (i >= 0 && i < activeRun.exam.questions.length) {
        activeRun.idx = i;
        activeRun.showRedacao = false;
        App.render();
      }
    },

    finishExam(forced = false) {
      if (!activeRun || activeRun.finished) return;
      const total = activeRun.exam.questions.length;
      const answered = Object.keys(activeRun.answers).length;
      if (!forced && answered < total && !confirm(`Você respondeu ${answered} de ${total} questões. Entregar mesmo assim?`)) return;

      stopTimer();
      const ev = evaluateAnswers(activeRun.exam, activeRun.answers);
      const record = {
        id: `sh_${Date.now()}`,
        examId: activeRun.exam.id,
        title: activeRun.exam.title,
        date: Date.now(),
        ...ev
      };
      sm().history.unshift(record);
      UI.touchStreak(30);
      persistState(true, true);

      activeRun.finished = true;
      activeRun.result = record;
      activeRun.reviewFilter = "all";
      activeRun.showRedacao = false;
      App.render();
    },

    confirmExit() { if (confirm("Sair do simulado em andamento?")) this.exitExam(); },
    exitExam() { stopTimer(); activeRun = null; App.render(); }
  };
})();