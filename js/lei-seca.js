// =========================================================
// js/lei-seca.js — Módulo 1: Trilhas da Lei Seca (TJSP)
// 100% Independente • Conectado ao state.leiSeca
// HighlightEngine + Glossário Prévio + Cartões de Contraste + Lote Multi-Arquivo
// =========================================================

window.LeiSecaModule = (() => {
  const MAX_Q_PER_TRAIL = 10;

  // 1. Base dos 482 Artigos de Alta Incidência VUNESP
  const HIGH_INCIDENCE_ARTICLES = {
    cf88: ["1","3","5","6","7","12","37","38","41","92","93","95"],
    cp: ["297","298","299","304","305","307","311-A","312","313","313-A","313-B","314","316","317","319","319-A","320","321","325","327","328","329","330","331","332","333","337","339","340","341","342","343","344","347","357"],
    cpc: ["144","145","146","148","149","152","153","154","155","189","203","212","213","218","219","220","224","228","229","231","244","246","247","252","254","256","257","262","272","274","294","300","303","304","308","311","319","321","330","332","334","335","337","344","345","357","485","487","496","515","523","525","528","535","994","1003","1007","1009","1012","1015","1021","1022","1023","1026"],
    cpp: ["252","254","255","258","261","265","274","351","358","359","360","361","362","366","367","368","370","394","395","396","397","400","400-A","401","403","406","413","414","415","416","422","433","447","463","468","492","531","532","574","576","579","580","581","586","588","589","593","600","609","615","619","621","622","626","639","640","647","647-A","648","654","664"],
    lc1111: ["2","4","7","8","11","12","13","14","16","17","18","21","22","23","26","29","30","32","37-A","37-B","40","51"],
    improbidade: ["1","2","3","8","8-A","9","10","11","12","13","16","17","17-B","20","21","23"],
    jec: ["3","4","7","8","9","10","12-A","14","16","18","19"],
    jecrim: ["60","61","62","63","66","69","74","76","77","81","82","83","88","89"],
    estatuto: ["239","240","241","242","243","243-A","244","245","247","248","250","251","253","254","256","257","259","260","261","264","265","266","267","267-B","267-D","267-E","267-F","267-I","267-N","268","269","270","273","277","278","283","292","293","295","307","308","310","312","313","314","315","316","323"],
    jefp: ["1","2","3","4","5","7","8","9","10","11","13","15","17","18"],
    lbi: ["1","2","2-A","3","4","5","6","7","9","10","11","12","13","34","36","37","38"],
    nscgj: ["5","6","7","8","9","13","15","16","17","18","27","27-A","29","63","64","66","67","69","72","74","80","81","82","84","85","87","89","91","92","93","95","96","97","98","99","104","104-A","105","108","111","115","118","122","132","133","135","138","141","157","158","160","161","164","165","166","167","168","171","172","175","176","177","179","181","188","189","1189","1191","1192","1193","1220","1221","1224","1225","1226","1226-A","1239","1250","1251","1252","1253","1254"],
    ritjsp: ["2","4","8","11","15","17","20","24","29","29-A","30","31","33","33-A","34","36","41","43","46","58","63","71","105","108","116","123","127","146","153","155","172","173","190","253","271","277"],
    res850: ["1","3","4","5","7","8","9","10","11","12","13","14","15","18","19","24","25","28","29","32","33","40"],
    res963: ["1","2","4","5","8","9","10","11","14","15","16","18","19","20","21","24","25","26","28","31","32","33","34","35","37","38","40","41"]
  };

  const JSON_TEMPLATE = {
    modelo: "Lei Seca TJSP — Padrão VUNESP (até 10 questões por trilha)",
    questoes: [
      {
        disciplineId: "cp",
        trailId: "",
        artigoRef: "Art. 312",
        tipo: "cloze",
        enunciado: "Art. 312, § 3º — No caso do peculato culposo, a reparação do dano, se precede à [ 1. ______ ], extingue a punibilidade; se lhe é posterior, reduz de [ 2. ______ ] a pena imposta.",
        opcoes: [
          "1. sentença irrecorrível | 2. metade",
          "1. denúncia | 2. um terço",
          "1. sentença condenatória recorrível | 2. dois terços",
          "1. trânsito em julgado | 2. um sexto",
          "1. recebimento da denúncia | 2. metade"
        ],
        respostaCorreta: "A",
        gabaritoLacunas: ["1. sentença irrecorrível", "2. metade"],
        correcao: "Gabarito: A (1. sentença irrecorrível | 2. metade).",
        justificativa: "Literalidade do art. 312, § 3º, do Código Penal. Só se aplica ao peculato culposo."
      }
    ]
  };

  const APOIO_JSON_TEMPLATE = {
    disciplineId: "cp",
    trilhas: [
      {
        trailId: "",
        trilhaNumero: 1,
        artigoRef: "Art. 312",
        glossarioPrevio: [
          {
            termo: "Posse em razão do cargo",
            significado: "Disponibilidade jurídica ou material do bem público/particular confiada ao servidor por força da função.",
            exemplo: "Escrevente que tem a guarda de valor depositado em cartório.",
            artigoRef: "Art. 312"
          }
        ],
        cartoesContraste: [
          {
            titulo: "Peculato-Apropriação vs. Peculato-Furto",
            ladoA: {
              nome: "Peculato-Apropriação (caput)",
              regra: "O servidor JÁ TEM a posse lícita do bem em razão do cargo e passa a agir como dono."
            },
            ladoB: {
              nome: "Peculato-Furto (§ 1º)",
              regra: "O servidor NÃO TEM a posse do bem, mas se vale da facilidade do cargo para subtraí-lo."
            },
            pegadinhaVunesp: "A VUNESP troca 'ter a posse' por 'valer-se da facilidade do cargo' para confundir caput com § 1º.",
            artigoRef: "Art. 312"
          }
        ],
        tabelasResumo: [
          {
            titulo: "Quadro de Penas — Peculato (Art. 312)",
            tipo: "penas",
            colunas: ["Modalidade", "Pena", "Efeito da Reparação do Dano"],
            linhas: [
              ["Peculato Doloso (caput / § 1º)", "**Reclusão**, 2 a 12 anos, e multa", "Não extingue punibilidade (pode gerar arrependimento posterior)"],
              ["Peculato Culposo (§ 2º)", "**Detenção**, 3 meses a 1 ano", "Antes da sentença irrecorrível: **extingue**; depois: **reduz metade**"]
            ],
            notaVunesp: "Só o peculato culposo tem pena de detenção e extinção da punibilidade pela reparação."
          }
        ],
        dinamicasAbsorcao: [
          {
            tipo: "fluxo",
            titulo: "Passo a Passo: Como identificar o tipo de Peculato na questão",
            itens: [
              "O servidor agiu com **culpa** (negligência/imprudência) e um terceiro furtou? -> **Peculato Culposo (§ 2º)**.",
              "O servidor **já tinha a posse** lícita do bem em razão do cargo? -> **Apropriação/Desvio (caput)**.",
              "O servidor **não tinha a posse**, mas usou a facilidade do cargo para subtrair? -> **Peculato-Furto (§ 1º)**."
            ],
            dicaAplicacao: "Leia primeiro o verbo e verifique se havia posse prévia antes de olhar as alternativas."
          }
        ]
      }
    ]
  };

  let subTab = "trilhas";
  let selectedDisc = null;
  let importMode = "lei"; // 'lei' | 'json' | 'apoio'
  let pendingPreview = null;
  let lastBatchReport = null;
  let lastApoioReport = null;
  let player = null;
  let timerId = null;
  let secondsLeft = 0;

  const ls = () => state.leiSeca;
  const getDisc = (id) => ls().disciplines.find(d => d.id === id) || { id, name: id || "Lei", short: id || "Lei", color: "slate" };

  function normalizeArtNum(ref) {
    if (!ref) return "";
    const m = String(ref).match(/(\d+(?:\.\d+)?(?:-[A-Za-z])?)/);
    return m ? m[1].replace(/\./g, "").toUpperCase() : "";
  }

  function isHot(discId, artRef) {
    const list = HIGH_INCIDENCE_ARTICLES[discId];
    if (!list) return false;
    const num = normalizeArtNum(artRef);
    return num ? list.includes(num) : false;
  }

  function applyMarks(line) {
    return HighlightEngine.applyToPlainLine(line);
  }

  function formatInline(str) {
    return UI.esc(str ?? "")
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/\n/g, "<br>");
  }

  function renderArticleHtml(rawText) {
    const lines = String(rawText || "").split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    return lines.map((line, idx) => {
      let cls = "law-caput";
      if (idx > 0) {
        if (/^(?:§|Parágrafo\s+único)/i.test(line)) cls = "law-par";
        else if (/^(?:[IVXLCDM]+\s*[-–—.]|\d+\s*[-–—])/i.test(line)) cls = "law-inciso";
        else if (/^[a-z]\)\s*/i.test(line)) cls = "law-alinea";
        else if (/^Pena\s*[-–—:]/i.test(line)) cls = "law-pena";
      }
      return `<div class="${cls}">${applyMarks(line)}</div>`;
    }).join("");
  }

  // Parser de Lei Seca (.docx / texto)
  function parseLawText(rawText, disciplineId, splitMaxSix = true) {
    const lines = String(rawText || "").replace(/\r\n/g, "\n").split("\n").map(l => l.trim()).filter(Boolean);
    const hierarchy = { livro: "", titulo: "", capitulo: "", secao: "", subsecao: "" };
    const groups = [];
    let currentGroup = null;
    let currentArt = null;

    const headingRe = /^(LIVRO|T[ÍI]TULO|CAP[ÍI]TULO|SE[ÇC][ÃA]O|SUBSE[ÇC][ÃA]O)\b(.*)$/i;
    const artRe = /^Art\.?\s*(\d+(?:\.\d+)?(?:º|°)?(?:\s*-\s*[A-Za-z])?)\b/i;
    const buildPath = () => [hierarchy.livro, hierarchy.titulo, hierarchy.capitulo, hierarchy.secao, hierarchy.subsecao].filter(Boolean).join(" > ");
    const buildTitle = () => hierarchy.subsecao || hierarchy.secao || hierarchy.capitulo || hierarchy.titulo || hierarchy.livro || "Disposições Gerais";

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const hMatch = line.match(headingRe);
      if (hMatch) {
        currentArt = null;
        const kind = hMatch[1].toUpperCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
        let label = line;
        const next = lines[i + 1];
        if (next && next.length <= 140 && !headingRe.test(next) && !artRe.test(next) && !/^(?:§|Parágrafo|[IVXLCDM]+\s*[-–]|[a-z]\)|Pena)/i.test(next)) {
          label = `${line} — ${next}`;
          i++;
        }
        if (kind === "LIVRO") { hierarchy.livro = label; hierarchy.titulo = hierarchy.capitulo = hierarchy.secao = hierarchy.subsecao = ""; }
        else if (kind === "TITULO") { hierarchy.titulo = label; hierarchy.capitulo = hierarchy.secao = hierarchy.subsecao = ""; }
        else if (kind === "CAPITULO") { hierarchy.capitulo = label; hierarchy.secao = hierarchy.subsecao = ""; }
        else if (kind === "SECAO") { hierarchy.secao = label; hierarchy.subsecao = ""; }
        else if (kind === "SUBSECAO") { hierarchy.subsecao = label; }

        currentGroup = { title: buildTitle(), hierarchy: buildPath(), articles: [] };
        groups.push(currentGroup);
        continue;
      }

      const aMatch = line.match(artRe);
      if (aMatch) {
        if (!currentGroup) {
          currentGroup = { title: buildTitle(), hierarchy: buildPath() || "Disposições Gerais", articles: [] };
          groups.push(currentGroup);
        }
        const cleanNum = aMatch[1].replace(/\s+/g, "").replace(/°/g, "º");
        currentArt = { num: `Art. ${cleanNum}`, rawText: line, vunespNote: "" };
        currentGroup.articles.push(currentArt);
        continue;
      }

      if (currentArt) currentArt.rawText += "\n" + line;
    }

    const nonEmpty = groups.filter(g => g.articles.length > 0);
    let order = ls().trails.filter(t => t.disciplineId === disciplineId).length + 1;
    const trails = [];

    nonEmpty.forEach((g) => {
      const chunkSize = splitMaxSix ? 6 : g.articles.length;
      const totalParts = Math.ceil(g.articles.length / chunkSize);
      for (let p = 0; p < totalParts; p++) {
        const slice = g.articles.slice(p * chunkSize, (p + 1) * chunkSize);
        trails.push({
          id: `tr_${disciplineId}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          disciplineId,
          order: order++,
          title: `${g.title}${totalParts > 1 ? ` (Parte ${p + 1}/${totalParts})` : ""}`,
          hierarchy: g.hierarchy,
          readingMin: slice.length <= 4 ? 5 : 10,
          articles: slice,
          glossarioPrevio: [],
          cartoesContraste: [],
          tabelasResumo: [],
          dinamicasAbsorcao: [],
          questions: []
        });
      }
    });

    const totalDetected = (rawText.match(/(?:^|\n)\s*Art\.?\s*\d+/gi) || []).length;
    const mappedArticles = trails.reduce((s, t) => s + t.articles.length, 0);
    const highIncidenceCount = trails.reduce((s, t) => s + t.articles.filter(a => isHot(disciplineId, a.num)).length, 0);
    return { trails, totalDetected, mappedArticles, highIncidenceCount, disciplineId };
  }

  // =========================================================
  // NORMALIZADORES: QUESTÕES, GLOSSÁRIO PRÉVIO E CARTÕES DE CONTRASTE
  // =========================================================
  function normalizeQuestion(raw, fallbackTrail) {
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

    const rawTipo = String(raw.tipo || raw.type || "").toLowerCase();
    const tipo = (rawTipo.includes("cloze") || rawTipo.includes("lacuna") || /\[\s*\d*\s*\.?\s*_+\s*\]/.test(enunciado)) ? "cloze" : "multiple_choice";
    const letterLabel = String.fromCharCode(65 + ans);

    return {
      id: raw.id || `lq_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      trailId: fallbackTrail?.id || raw.trailId || "",
      disciplineId: String(raw.disciplineId || fallbackTrail?.disciplineId || "").trim(),
      artigoRef: String(raw.artigoRef || raw.artigo || fallbackTrail?.articles?.[0]?.num || "").trim(),
      tipo,
      enunciado,
      opcoes,
      respostaCorreta: ans,
      gabaritoLacunas: Array.isArray(raw.gabaritoLacunas) ? raw.gabaritoLacunas.map(String) : [],
      correcao: String(raw.correcao || `Gabarito: ${letterLabel} (${opcoes[ans]})`).trim(),
      justificativa: String(raw.justificativa || raw.explicacao || "").trim()
    };
  }

  function normalizeGlossaryItem(raw) {
    const termo = String(raw.termo || raw.titulo || raw.conceito || raw.palavra || "").trim();
    const significado = String(raw.significado || raw.definicao || raw.explicacao || raw.regra || "").trim();
    const exemplo = String(raw.exemplo || raw.aplicacao || "").trim();
    const artigoRef = String(raw.artigoRef || raw.artigo || "").trim();
    if (!termo || !significado) throw new Error("Item de glossário precisa de 'termo' e 'significado'.");
    return {
      id: raw.id || `gl_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      termo,
      significado,
      exemplo,
      artigoRef
    };
  }

  function normalizeContrastCard(raw) {
    const titulo = String(raw.titulo || raw.title || raw.comparacao || "").trim();
    const rawA = raw.ladoA || raw.lado_a || raw.conceitoA || raw.itemA || {};
    const rawB = raw.ladoB || raw.lado_b || raw.conceitoB || raw.itemB || {};

    const ladoA = typeof rawA === "string"
      ? { nome: "Conceito A", regra: rawA.trim() }
      : {
          nome: String(rawA.nome || rawA.titulo || rawA.rotulo || "Conceito A").trim(),
          regra: String(rawA.regra || rawA.descricao || rawA.definicao || rawA.texto || "").trim()
        };

    const ladoB = typeof rawB === "string"
      ? { nome: "Conceito B", regra: rawB.trim() }
      : {
          nome: String(rawB.nome || rawB.titulo || rawB.rotulo || "Conceito B").trim(),
          regra: String(rawB.regra || rawB.descricao || rawB.definicao || rawB.texto || "").trim()
        };

    const pegadinhaVunesp = String(raw.pegadinhaVunesp || raw.pegadinha || raw.diferencaChave || raw.dica || "").trim();
    const artigoRef = String(raw.artigoRef || raw.artigo || "").trim();

    if (!ladoA.regra && !ladoB.regra) throw new Error("Cartão de contraste precisa de 'ladoA' e 'ladoB'.");
    return {
      id: raw.id || `cc_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      titulo: titulo || `${ladoA.nome} vs. ${ladoB.nome}`,
      ladoA,
      ladoB,
      pegadinhaVunesp,
      artigoRef
    };
  }

  function normalizeTableItem(raw) {
    const titulo = String(raw.titulo || raw.title || "Tabela Resumo").trim();
    const tipo = String(raw.tipo || raw.categoria || "comparacao").toLowerCase().trim();
    const colunas = Array.isArray(raw.colunas || raw.headers) ? (raw.colunas || raw.headers).map(c => String(c).trim()).filter(Boolean) : [];
    const linhas = Array.isArray(raw.linhas || raw.rows)
      ? (raw.linhas || raw.rows)
          .map(r => Array.isArray(r) ? { cells: r.map(c => String(c ?? "").trim()) } : (Array.isArray(r?.cells) ? { cells: r.cells.map(c => String(c ?? "").trim()) } : null))
          .filter(r => r && r.cells.length > 0)
      : [];
    const notaVunesp = String(raw.notaVunesp || raw.nota || raw.pegadinha || "").trim();
    if (!colunas.length || !linhas.length) throw new Error("Tabela precisa de 'colunas' e 'linhas'.");
    return {
      id: raw.id || `tb_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      titulo,
      tipo,
      colunas,
      linhas,
      notaVunesp
    };
  }

  function normalizeDinamicaItem(raw) {
    const titulo = String(raw.titulo || raw.title || "Dinâmica de Absorção").trim();
    const tipo = String(raw.tipo || raw.formato || "checklist").toLowerCase().trim();
    const itens = Array.isArray(raw.itens || raw.passos || raw.regras || raw.items)
      ? (raw.itens || raw.passos || raw.regras || raw.items).map(x => String(x).trim()).filter(Boolean)
      : [];
    const dicaAplicacao = String(raw.dicaAplicacao || raw.dica || raw.gatilho || "").trim();
    if (!itens.length) throw new Error("Dinâmica de absorção precisa de 'itens' (array).");
    return {
      id: raw.id || `dn_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      titulo,
      tipo,
      itens,
      dicaAplicacao
    };
  }

  function extractFlatQuestions(parsed) {
    if (Array.isArray(parsed)) return parsed;
    if (Array.isArray(parsed.questoes)) return parsed.questoes;
    if (Array.isArray(parsed.questions)) return parsed.questions;
    if (Array.isArray(parsed.trilhas)) {
      const flat = [];
      parsed.trilhas.forEach(tr => {
        const qs = tr.questoes || tr.questions || [];
        qs.forEach(q => flat.push({
          ...q,
          trailId: q.trailId || tr.trailId || tr.id || "",
          disciplineId: q.disciplineId || tr.disciplineId || parsed.disciplineId || "",
          trilhaNumero: q.trilhaNumero ?? tr.order ?? tr.trilhaNumero ?? null,
          tituloTrilha: q.tituloTrilha || tr.title || tr.titulo || ""
        }));
      });
      return flat;
    }
    return [];
  }

  function findTargetTrail(raw, defaultDisc) {
    if (raw.trailId) {
      const byId = ls().trails.find(t => t.id === raw.trailId);
      if (byId) return byId;
    }
    const disc = String(raw.disciplineId || defaultDisc || "").trim();
    const orderNum = Number(raw.trilhaNumero ?? raw.order ?? 0);
    const titleHint = String(raw.tituloTrilha || raw.trailTitle || "").trim().toLowerCase();
    const artNum = normalizeArtNum(raw.artigoRef || raw.artigo || raw.enunciado);

    if (disc && orderNum > 0) {
      const byOrder = ls().trails.find(t => t.disciplineId === disc && Number(t.order) === orderNum);
      if (byOrder) return byOrder;
    }
    if (disc && artNum) {
      const byDiscArt = ls().trails.find(t => t.disciplineId === disc && (t.articles || []).some(a => normalizeArtNum(a.num) === artNum));
      if (byDiscArt) return byDiscArt;
    }
    if (disc && titleHint) {
      const byTitle = ls().trails.find(t => t.disciplineId === disc && t.title.toLowerCase().includes(titleHint));
      if (byTitle) return byTitle;
    }
    if (artNum) {
      const byArt = ls().trails.find(t => (t.articles || []).some(a => normalizeArtNum(a.num) === artNum));
      if (byArt) return byArt;
    }
    return null;
  }

  function importJsonPayloads(rawTextList, defaultDisc = "", targetTrailId = "", mode = "append") {
    let totalAdded = 0, totalSkippedDup = 0, totalSkippedLimit = 0, totalUnmatched = 0, filesProcessed = 0;
    const touched = new Set();
    const errors = [];
    const grouped = new Map();

    rawTextList.forEach(({ name, text }) => {
      try {
        const parsed = JSON.parse(text);
        const list = extractFlatQuestions(parsed);
        if (!list.length) throw new Error("Nenhuma questão encontrada.");
        filesProcessed++;

        if (targetTrailId) {
          const t = ls().trails.find(x => x.id === targetTrailId);
          if (!t) throw new Error("Trilha selecionada não encontrada.");
          if (!grouped.has(t.id)) grouped.set(t.id, { trail: t, items: [] });
          grouped.get(t.id).items.push(...list);
        } else {
          list.forEach(raw => {
            const trail = findTargetTrail(raw, defaultDisc);
            if (!trail) { totalUnmatched++; return; }
            if (!grouped.has(trail.id)) grouped.set(trail.id, { trail, items: [] });
            grouped.get(trail.id).items.push(raw);
          });
        }
      } catch (err) {
        errors.push(`${name || "JSON"}: ${err.message}`);
      }
    });

    grouped.forEach(({ trail, items }) => {
      const base = mode === "replace" ? [] : [...(trail.questions || [])];
      const keys = new Set(base.map(q => q.enunciado.toLowerCase().trim()));
      for (const raw of items) {
        if (base.length >= MAX_Q_PER_TRAIL) { totalSkippedLimit++; continue; }
        try {
          const q = normalizeQuestion(raw, trail);
          const k = q.enunciado.toLowerCase().trim();
          if (keys.has(k)) { totalSkippedDup++; continue; }
          keys.add(k);
          base.push(q);
          totalAdded++;
        } catch (err) {
          errors.push(`Questão inválida: ${err.message}`);
        }
      }
      trail.questions = base;
      touched.add(trail.id);
    });

    if (totalAdded > 0) persistState(true, true);
    return { filesProcessed, totalAdded, totalSkippedDup, totalSkippedLimit, totalUnmatched, trailsCount: touched.size, errors };
  }

  // Importador em lote para Glossário + Contrastes + Tabelas + Dinâmicas
  function importApoioPayloads(rawTextList, defaultDisc = "", targetTrailId = "", mode = "append") {
    let glossaryAdded = 0, contrastAdded = 0, tablesAdded = 0, dinamicasAdded = 0, skippedDup = 0, unmatched = 0, filesProcessed = 0;
    const touched = new Set();
    const errors = [];

    const applyToTrail = (trail, glossList, contrList, tabList, dinList) => {
      const baseG = mode === "replace" ? [] : [...(trail.glossarioPrevio || [])];
      const baseC = mode === "replace" ? [] : [...(trail.cartoesContraste || [])];
      const baseT = mode === "replace" ? [] : [...(trail.tabelasResumo || [])];
      const baseD = mode === "replace" ? [] : [...(trail.dinamicasAbsorcao || [])];

      const gKeys = new Set(baseG.map(g => g.termo.toLowerCase().trim()));
      const cKeys = new Set(baseC.map(c => c.titulo.toLowerCase().trim()));
      const tKeys = new Set(baseT.map(t => t.titulo.toLowerCase().trim()));
      const dKeys = new Set(baseD.map(d => d.titulo.toLowerCase().trim()));

      (glossList || []).forEach(raw => {
        try {
          const item = normalizeGlossaryItem(raw);
          const k = item.termo.toLowerCase().trim();
          if (gKeys.has(k)) { skippedDup++; return; }
          gKeys.add(k);
          baseG.push(item);
          glossaryAdded++;
        } catch (err) { errors.push(err.message); }
      });

      (contrList || []).forEach(raw => {
        try {
          const item = normalizeContrastCard(raw);
          const k = item.titulo.toLowerCase().trim();
          if (cKeys.has(k)) { skippedDup++; return; }
          cKeys.add(k);
          baseC.push(item);
          contrastAdded++;
        } catch (err) { errors.push(err.message); }
      });

      (tabList || []).forEach(raw => {
        try {
          const item = normalizeTableItem(raw);
          const k = item.titulo.toLowerCase().trim();
          if (tKeys.has(k)) { skippedDup++; return; }
          tKeys.add(k);
          baseT.push(item);
          tablesAdded++;
        } catch (err) { errors.push(err.message); }
      });

      (dinList || []).forEach(raw => {
        try {
          const item = normalizeDinamicaItem(raw);
          const k = item.titulo.toLowerCase().trim();
          if (dKeys.has(k)) { skippedDup++; return; }
          dKeys.add(k);
          baseD.push(item);
          dinamicasAdded++;
        } catch (err) { errors.push(err.message); }
      });

      trail.glossarioPrevio = baseG;
      trail.cartoesContraste = baseC;
      trail.tabelasResumo = baseT;
      trail.dinamicasAbsorcao = baseD;
      touched.add(trail.id);
    };

    rawTextList.forEach(({ name, text }) => {
      try {
        const parsed = JSON.parse(text);
        filesProcessed++;

        const blocks = Array.isArray(parsed)
          ? parsed
          : (Array.isArray(parsed.trilhas) ? parsed.trilhas : [parsed]);

        blocks.forEach(blk => {
          const glossList = blk.glossarioPrevio || blk.glossario_previo || blk.glossario || [];
          const contrList = blk.cartoesContraste || blk.cartoes_contraste || blk.contrastes || [];
          const tabList   = blk.tabelasResumo || blk.tabelas_resumo || blk.tabelas || [];
          const dinList   = blk.dinamicasAbsorcao || blk.dinamicas_absorcao || blk.dinamicas || [];
          if (!glossList.length && !contrList.length && !tabList.length && !dinList.length) return;

          if (targetTrailId) {
            const t = ls().trails.find(x => x.id === targetTrailId);
            if (!t) { unmatched++; return; }
            applyToTrail(t, glossList, contrList, tabList, dinList);
          } else {
            const hint = {
              trailId: blk.trailId || blk.id || "",
              disciplineId: blk.disciplineId || parsed.disciplineId || defaultDisc,
              trilhaNumero: blk.trilhaNumero ?? blk.order ?? null,
              tituloTrilha: blk.tituloTrilha || blk.title || blk.titulo || "",
              artigoRef: blk.artigoRef || glossList[0]?.artigoRef || contrList[0]?.artigoRef || ""
            };
            const trail = findTargetTrail(hint, defaultDisc);
            if (!trail) { unmatched++; return; }
            applyToTrail(trail, glossList, contrList, tabList, dinList);
          }
        });
      } catch (err) {
        errors.push(`${name || "JSON"}: ${err.message}`);
      }
    });

    if (glossaryAdded + contrastAdded + tablesAdded + dinamicasAdded > 0) persistState(true, true);
    return { filesProcessed, glossaryAdded, contrastAdded, tablesAdded, dinamicasAdded, skippedDup, unmatched, trailsCount: touched.size, errors };
  }

  // Motor SRS Ponderado pelos 482 Artigos
  function getAllQuestions() {
    const out = [];
    ls().trails.forEach(t => (t.questions || []).forEach(q => out.push({ ...q, trailId: q.trailId || t.id, disciplineId: q.disciplineId || t.disciplineId })));
    return out;
  }

  function getDueQuestions(onlyHot = false) {
    const now = UI.nowMs();
    return getAllQuestions()
      .filter(q => {
        const rec = ls().progress.srs[q.id];
        if (!rec || rec.nextReview > now) return false;
        if (onlyHot && !isHot(q.disciplineId, q.artigoRef)) return false;
        return true;
      })
      .sort((a, b) => (isHot(b.disciplineId, b.artigoRef) ? 1 : 0) - (isHot(a.disciplineId, a.artigoRef) ? 1 : 0));
  }

  function getErrorQuestions() {
    return getAllQuestions().filter(q => !!ls().progress.errors[q.id]);
  }

  function registerAnswer(q, isCorrect) {
    const now = UI.nowMs();
    const hot = !!state.settings.prioritizeHighIncidence && isHot(q.disciplineId, q.artigoRef);
    const prev = ls().progress.srs[q.id] || { reps: 0, intervalDays: 0 };

    if (isCorrect) {
      const reps = (prev.reps || 0) + 1;
      const days = hot
        ? (reps === 1 ? 1 : reps === 2 ? 2 : reps === 3 ? 4 : Math.min(14, Math.round((prev.intervalDays || 4) * 1.6)))
        : (reps === 1 ? 1 : reps === 2 ? 3 : reps === 3 ? 7 : Math.min(60, Math.round((prev.intervalDays || 7) * 2.0)));
      ls().progress.srs[q.id] = { reps, intervalDays: days, highIncidence: hot, lastReviewed: now, nextReview: now + days * 86400000 };
      delete ls().progress.errors[q.id];
      UI.touchStreak(10);
    } else {
      ls().progress.srs[q.id] = { reps: 0, intervalDays: 0, highIncidence: hot, lastReviewed: now, nextReview: now };
      ls().progress.errors[q.id] = { count: (ls().progress.errors[q.id]?.count || 0) + 1, lastError: now };
      UI.touchStreak(2);
    }
    persistState(true);
  }

  function stopTimers() {
    if (timerId) { clearInterval(timerId); timerId = null; }
  }

  function findFullArticle(q) {
    const artNum = normalizeArtNum(q.artigoRef);
    const trail = ls().trails.find(t => t.id === q.trailId);
    if (trail && (trail.articles || []).length) {
      if (artNum) {
        const exact = trail.articles.find(a => normalizeArtNum(a.num) === artNum);
        if (exact) return exact;
      }
      return trail.articles[0];
    }
    return null;
  }

  function renderSubNav() {
    const due = getDueQuestions(false).length;
    const errs = getErrorQuestions().length;
    const btn = (id, label) => `
      <button onclick="LeiSecaModule.setSubTab('${id}')" class="px-3 py-1.5 rounded-xl text-xs font-extrabold transition ${subTab === id ? "bg-brand-600 text-white shadow-sm" : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300"}">${label}</button>
    `;
    return `
      <div class="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div class="flex flex-wrap gap-1.5">
          ${btn("trilhas", "🗺️ Trilhas")}
          ${btn("revisoes", `🧠 Revisões SRS (${due})`)}
          ${btn("importar", "📥 Importar .docx / Lote JSON")}
          ${btn("erros", `📕 Erros (${errs})`)}
        </div>
        <button onclick="LeiSecaModule.openNewDiscModal()" class="px-3 py-1.5 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-extrabold">➕ Nova Lei</button>
      </div>
    `;
  }

  function render(container) {
    if (player) return renderPlayer(container);
    if (subTab === "trilhas") renderTrilhas(container);
    else if (subTab === "revisoes") renderRevisoes(container);
    else if (subTab === "importar") renderImportar(container);
    else if (subTab === "erros") renderErros(container);
  }

  function renderTrilhas(container) {
    if (selectedDisc) {
      const disc = getDisc(selectedDisc);
      const trails = ls().trails.filter(t => t.disciplineId === selectedDisc).sort((a, b) => (a.order || 0) - (b.order || 0));
      const listHtml = trails.length ? trails.map((t, idx) => {
        const done = !!ls().progress.completedTrails[t.id];
        const unlocked = done || idx === 0 || !!ls().progress.completedTrails[trails[idx - 1].id];
        const qCount = (t.questions || []).length;
        const gCount = (t.glossarioPrevio || []).length;
        const cCount = (t.cartoesContraste || []).length;
        const tbCount = (t.tabelasResumo || []).length;
        const dnCount = (t.dinamicasAbsorcao || []).length;
        const artCount = (t.articles || []).length;
        const hotCount = (t.articles || []).filter(a => isHot(selectedDisc, a.num)).length;

        return `
          <div class="bg-white dark:bg-slate-900 rounded-2xl border ${done ? "border-emerald-300 dark:border-emerald-800" : "border-slate-200 dark:border-slate-800"} p-4 ${!unlocked ? "opacity-70" : ""}">
            <div class="flex items-start justify-between gap-2">
              <div>
                <div class="flex flex-wrap gap-1.5 text-[11px] font-bold">
                  <span class="px-2 py-0.5 rounded-full ${done ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300" : unlocked ? "bg-brand-100 text-brand-800 dark:bg-brand-950 dark:text-brand-300" : "bg-slate-200 text-slate-600"}">
                    ${done ? "✅ Concluída" : unlocked ? `Trilha #${idx + 1}` : `🔒 Bloqueada`}
                  </span>
                  <span class="text-slate-500">⏱️ ${t.readingMin || 5} min • ${artCount} art.</span>
                  ${hotCount ? `<span class="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300">🔥 ${hotCount}/${artCount} Alta Inc.</span>` : ""}
                  ${(gCount || cCount || tbCount || dnCount) ? `<span class="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">📖 ${gCount} • ⚖️ ${cCount}${tbCount ? ` • 📊 ${tbCount}` : ""}${dnCount ? ` • ⚡ ${dnCount}` : ""}</span>` : ""}
                  <span class="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300">🧩 ${qCount}/${MAX_Q_PER_TRAIL} quest.</span>
                </div>
                <h3 class="font-extrabold text-sm sm:text-base mt-1.5">${UI.esc(t.title)}</h3>
                <div class="text-[11px] text-slate-500">${UI.esc(t.hierarchy)}</div>
              </div>
              <button onclick="LeiSecaModule.deleteTrail('${t.id}')" class="text-xs text-slate-400 hover:text-rose-600 p-1">🗑️</button>
            </div>
            <div class="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-2">
              <button ${!unlocked ? "disabled" : ""} onclick="LeiSecaModule.startReading('${t.id}')" class="px-3.5 py-2 rounded-xl text-xs font-extrabold ${unlocked ? "bg-brand-600 hover:bg-brand-700 text-white" : "bg-slate-200 text-slate-400"}">📖 Estudar Lei</button>
              ${qCount ? `<button ${!unlocked ? "disabled" : ""} onclick="LeiSecaModule.startQuiz('trail','${t.id}')" class="px-3.5 py-2 rounded-xl text-xs font-extrabold ${unlocked ? "bg-indigo-600 hover:bg-indigo-700 text-white" : "bg-slate-200 text-slate-400"}">🚀 Quiz (${qCount})</button>` : ""}
              <button onclick="LeiSecaModule.openTrailApoioModal('${t.id}')" class="px-3 py-2 rounded-xl border border-amber-300 dark:border-amber-800 text-amber-700 dark:text-amber-300 text-xs font-bold">🧠 + Gloss./Contr.</button>
              <button onclick="LeiSecaModule.openTrailJsonModal('${t.id}')" class="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold">📥 + Quest. JSON</button>
            </div>
          </div>
        `;
      }).join("") : `<div class="bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center text-xs text-slate-500">Nenhuma trilha importada para ${UI.esc(disc.short)}. Use a aba <b>Importar .docx / Lote JSON</b>.</div>`;

      container.innerHTML = `
        ${renderSubNav()}
        <div class="space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <button onclick="LeiSecaModule.selectDisc(null)" class="px-3 py-1.5 rounded-xl bg-slate-200/70 dark:bg-slate-800 text-xs font-bold">← Todas as Leis</button>
            <div class="flex flex-wrap gap-2">
              <button onclick="LeiSecaModule.goApoioBatchImport()" class="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-extrabold shadow">🧠 Lote Gloss./Contr.</button>
              <button onclick="LeiSecaModule.goBatchImport()" class="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold shadow">📦 Lote Questões JSON</button>
            </div>
          </div>
          <h2 class="font-black text-xl">${UI.esc(disc.name)}</h2>
          <div class="space-y-3">${listHtml}</div>
        </div>
      `;
      return;
    }

    const cards = ls().disciplines.map(d => {
      const st = COLOR_STYLES[d.color] || COLOR_STYLES.slate;
      const trails = ls().trails.filter(t => t.disciplineId === d.id);
      const done = trails.filter(t => !!ls().progress.completedTrails[t.id]).length;
      const pct = trails.length ? Math.round((done / trails.length) * 100) : 0;
      const qCount = trails.reduce((s, t) => s + (t.questions || []).length, 0);
      const apoioCount = trails.reduce((s, t) => s + (t.glossarioPrevio || []).length + (t.cartoesContraste || []).length + (t.tabelasResumo || []).length + (t.dinamicasAbsorcao || []).length, 0);
      return `
        <div onclick="LeiSecaModule.selectDisc('${d.id}')" class="cursor-pointer rounded-2xl border ${st.border} ${st.bg} p-4 hover:shadow-md transition flex flex-col justify-between gap-3">
          <div>
            <div class="flex items-center justify-between">
              <span class="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold ${st.badge}">${UI.esc(d.short)}</span>
              <span class="text-[11px] font-bold text-slate-500">${trails.length} trilha(s)</span>
            </div>
            <h3 class="font-extrabold text-sm mt-2">${UI.esc(d.name)}</h3>
          </div>
          <div>
            <div class="flex justify-between text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
              <span>${qCount}q${apoioCount ? ` • 🧠 ${apoioCount}` : ""}</span><span>${pct}%</span>
            </div>
            <div class="w-full h-1.5 rounded-full bg-white/80 dark:bg-slate-800 overflow-hidden">
              <div class="h-full ${st.bar}" style="width:${pct}%"></div>
            </div>
          </div>
        </div>
      `;
    }).join("");

    container.innerHTML = `
      ${renderSubNav()}
      <div class="mb-4">
        <h2 class="font-black text-xl sm:text-2xl">⚖️ Lei Seca — Edital TJSP</h2>
        <p class="text-xs text-slate-500">Glossário Prévio + Cartões de Contraste + leitura cirúrgica (JSON/4 cores) + SRS ponderado pelos 482 artigos.</p>
      </div>
      <div class="resp-grid-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">${cards}</div>
    `;
  }

  function renderRevisoes(container) {
    const dueAll = getDueQuestions(false);
    const dueHot = getDueQuestions(true);
    const offset = state.settings.simulatedDaysOffset || 0;
    container.innerHTML = `
      ${renderSubNav()}
      <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-4 max-w-2xl">
        <div class="flex items-center justify-between">
          <h2 class="font-extrabold text-lg">🧠 Revisão Espaçada da Lei Seca</h2>
          <span class="text-xs font-bold text-slate-500">${UI.todayKey()} ${offset ? `(${offset > 0 ? "+" : ""}${offset}d)` : ""}</span>
        </div>
        <p class="text-xs text-slate-600 dark:text-slate-300">Os 482 artigos de <b>🔥 Alta Incidência VUNESP</b> retornam em ciclos mais curtos (1d / 2d / 4d, teto 14d) e ficam no topo da fila.</p>
        <div class="flex flex-wrap gap-2">
          <button onclick="LeiSecaModule.startQuiz('srs')" class="flex-1 py-3 px-4 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-extrabold">🧠 Revisar Todas (${dueAll.length})</button>
          <button onclick="LeiSecaModule.startQuiz('srs_hot')" class="flex-1 py-3 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold">🔥 Só Alta Incidência (${dueHot.length})</button>
        </div>
        <div class="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
          <span class="text-slate-500">Simulador de Data:</span>
          <button onclick="LeiSecaModule.shiftDays(-1)" class="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800">-1d</button>
          <button onclick="LeiSecaModule.shiftDays(0)" class="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800">Hoje</button>
          <button onclick="LeiSecaModule.shiftDays(1)" class="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800">+1d</button>
          <button onclick="LeiSecaModule.shiftDays(3)" class="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800">+3d</button>
          <button onclick="LeiSecaModule.shiftDays(7)" class="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800">+7d</button>
        </div>
      </div>
    `;
  }

  function renderImportar(container) {
    const discOpts = ls().disciplines.map(d => `<option value="${d.id}" ${selectedDisc === d.id ? "selected" : ""}>${UI.esc(d.short)} — ${UI.esc(d.name)}</option>`).join("");
    const trailOpts = `<option value="">Automático (trailId, artigoRef ou nº da trilha)</option>` +
      ls().trails.map(t => `<option value="${t.id}">[${UI.esc(getDisc(t.disciplineId).short)}] #${t.order} ${UI.esc(t.title)} (${(t.questions || []).length}/${MAX_Q_PER_TRAIL})</option>`).join("");

    const reportHtml = lastBatchReport ? `
      <div class="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 text-xs space-y-1">
        <div class="font-extrabold text-emerald-800 dark:text-emerald-200">
          ✅ Lote concluído: <b>${lastBatchReport.totalAdded}</b> questão(ões) adicionada(s) em <b>${lastBatchReport.trailsCount}</b> trilha(s) (${lastBatchReport.filesProcessed} arquivo(s)).
        </div>
        <div class="text-slate-600 dark:text-slate-300">
          Duplicadas ignoradas: <b>${lastBatchReport.totalSkippedDup}</b> • Limite (${MAX_Q_PER_TRAIL}/trilha): <b>${lastBatchReport.totalSkippedLimit}</b> • Não vinculadas: <b class="${lastBatchReport.totalUnmatched ? "text-rose-600" : ""}">${lastBatchReport.totalUnmatched}</b>
        </div>
        ${lastBatchReport.errors?.length ? `<div class="text-rose-600 font-bold">Avisos: ${UI.esc(lastBatchReport.errors.slice(0, 3).join(" | "))}</div>` : ""}
      </div>
    ` : "";

    const apoioReportHtml = lastApoioReport ? `
      <div class="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 text-xs space-y-1">
        <div class="font-extrabold text-emerald-800 dark:text-emerald-200">
          ✅ Camada prévia importada em <b>${lastApoioReport.trailsCount}</b> trilha(s): <b>${lastApoioReport.glossaryAdded}</b> gloss. • <b>${lastApoioReport.contrastAdded}</b> contr. • <b>${lastApoioReport.tablesAdded || 0}</b> tab. • <b>${lastApoioReport.dinamicasAdded || 0}</b> din.
        </div>
        <div class="text-slate-600 dark:text-slate-300">
          Duplicados ignorados: <b>${lastApoioReport.skippedDup}</b> • Blocos sem trilha: <b class="${lastApoioReport.unmatched ? "text-rose-600" : ""}">${lastApoioReport.unmatched}</b>
        </div>
        ${lastApoioReport.errors?.length ? `<div class="text-rose-600 font-bold">Avisos: ${UI.esc(lastApoioReport.errors.slice(0, 3).join(" | "))}</div>` : ""}
      </div>
    ` : "";

    let body = "";
    if (importMode === "lei") {
      body = `
        <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-4">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-bold mb-1">Legislação</label>
              <select id="lsDiscSelect" class="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold">${discOpts}</select>
            </div>
            <div>
              <label class="block text-xs font-bold mb-1">Arquivo .docx da Lei Seca</label>
              <input type="file" accept=".docx" onchange="LeiSecaModule.handleDocx(event)" class="w-full text-xs file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-brand-600 file:text-white file:font-bold" />
            </div>
          </div>
          <label class="flex items-center gap-2 text-xs font-bold"><input id="lsSplitCheck" type="checkbox" checked /> Dividir blocos com mais de 6 artigos automaticamente</label>
          <textarea id="lsRawText" rows="7" placeholder="Cole o texto literal da lei aqui..." class="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs"></textarea>
          <button onclick="LeiSecaModule.previewLaw()" class="w-full py-2.5 rounded-xl bg-brand-600 text-white text-xs font-extrabold">🔍 Analisar e Auditar Trilhas</button>
          ${pendingPreview ? `
            <div class="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 space-y-2">
              <div class="text-xs font-extrabold text-emerald-800 dark:text-emerald-200">
                📊 ${pendingPreview.trails.length} trilha(s) • ${pendingPreview.mappedArticles}/${pendingPreview.totalDetected || pendingPreview.mappedArticles} artigos • 🔥 ${pendingPreview.highIncidenceCount} Alta Incidência
              </div>
              <button onclick="LeiSecaModule.confirmLaw()" class="w-full py-2 rounded-xl bg-emerald-600 text-white text-xs font-extrabold">✅ Salvar Trilhas e Sincronizar</button>
            </div>
          ` : ""}
        </div>
      `;
    } else if (importMode === "json") {
      body = `
        <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-3">
          <div class="flex flex-wrap justify-between gap-2">
            <div class="text-xs font-extrabold">📦 Importação em Lote Multi-Arquivo — Questões (até ${MAX_Q_PER_TRAIL}/trilha)</div>
            <div class="flex gap-1.5">
              <button onclick="LeiSecaModule.copyTemplate()" class="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-bold">📋 Modelo</button>
              <button onclick="LeiSecaModule.downloadTemplate()" class="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-bold">⬇️ .json</button>
            </div>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <select id="lsJsonDisc" class="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold"><option value="">Disciplina pelo JSON</option>${discOpts}</select>
            <select id="lsJsonTrail" class="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold">${trailOpts}</select>
            <select id="lsJsonMode" class="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold">
              <option value="append">Adicionar (até ${MAX_Q_PER_TRAIL})</option>
              <option value="replace">Substituir</option>
            </select>
          </div>
          <div class="p-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-900 space-y-2">
            <label class="block text-xs font-extrabold text-indigo-900 dark:text-indigo-200">⚡ Selecionar vários arquivos .json de uma vez (importação direta):</label>
            <input type="file" accept=".json,application/json" multiple onchange="LeiSecaModule.handleMultiJsonFiles(event)" class="w-full text-xs file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-indigo-600 file:text-white file:font-bold" />
          </div>
          ${reportHtml}
          <textarea id="lsJsonText" rows="8" placeholder='Ou cole aqui um JSON grande (lista plana ou agrupado por trilhas)...' class="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs"></textarea>
          <button onclick="LeiSecaModule.runBatchJson()" class="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold">✅ Importar JSON Colado e Sincronizar</button>
        </div>
      `;
    } else {
      body = `
        <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-3">
          <div class="flex flex-wrap justify-between gap-2">
            <div class="text-xs font-extrabold">🧠 Importação em Lote — Glossário Prévio + Cartões de Contraste</div>
            <div class="flex gap-1.5">
              <button onclick="LeiSecaModule.copyApoioTemplate()" class="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-bold">📋 Modelo</button>
              <button onclick="LeiSecaModule.downloadApoioTemplate()" class="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-bold">⬇️ .json</button>
            </div>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <select id="lsApoioDisc" class="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold"><option value="">Disciplina pelo JSON</option>${discOpts}</select>
            <select id="lsApoioTrail" class="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold">${trailOpts}</select>
            <select id="lsApoioMode" class="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold">
              <option value="append">Adicionar</option>
              <option value="replace">Substituir</option>
            </select>
          </div>
          <div class="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 space-y-2">
            <label class="block text-xs font-extrabold text-amber-900 dark:text-amber-200">⚡ Selecionar vários arquivos .json de Glossário/Contraste:</label>
            <input type="file" accept=".json,application/json" multiple onchange="LeiSecaModule.handleMultiApoioFiles(event)" class="w-full text-xs file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-amber-500 file:text-slate-950 file:font-bold" />
          </div>
          ${apoioReportHtml}
          <textarea id="lsApoioText" rows="8" placeholder='Ou cole aqui o JSON com glossarioPrevio e cartoesContraste (por trilha ou em lote)...' class="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs"></textarea>
          <button onclick="LeiSecaModule.runBatchApoio()" class="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-extrabold">✅ Importar Glossário / Contrastes e Sincronizar</button>
        </div>
      `;
    }

    container.innerHTML = `
      ${renderSubNav()}
      <div class="flex gap-1.5 bg-slate-200/70 dark:bg-slate-900 p-1 rounded-2xl max-w-xl text-xs font-extrabold mb-4">
        <button onclick="LeiSecaModule.setImportMode('lei')" class="flex-1 py-2 rounded-xl ${importMode === "lei" ? "bg-white dark:bg-slate-800 shadow text-brand-600" : "text-slate-500"}">📄 Lei (.docx)</button>
        <button onclick="LeiSecaModule.setImportMode('apoio')" class="flex-1 py-2 rounded-xl ${importMode === "apoio" ? "bg-white dark:bg-slate-800 shadow text-amber-600" : "text-slate-500"}">🧠 Glossário / Contr.</button>
        <button onclick="LeiSecaModule.setImportMode('json')" class="flex-1 py-2 rounded-xl ${importMode === "json" ? "bg-white dark:bg-slate-800 shadow text-indigo-600" : "text-slate-500"}">📦 Questões JSON</button>
      </div>
      ${body}
    `;
  }

  function renderErros(container) {
    const errs = getErrorQuestions();
    const list = errs.length ? errs.map(q => `
      <div class="bg-white dark:bg-slate-900 rounded-2xl border border-rose-200 dark:border-rose-900/60 p-4 space-y-1.5">
        <div class="flex justify-between text-[11px] font-bold">
          <span>${UI.esc(getDisc(q.disciplineId).short)} • ${UI.esc(q.artigoRef)}</span>
          <button onclick="LeiSecaModule.clearError('${q.id}')" class="text-emerald-600">✓ Resolvido</button>
        </div>
        <div class="text-sm">${UI.esc(q.enunciado)}</div>
        <div class="text-xs font-bold text-emerald-700 dark:text-emerald-400">📌 ${UI.esc(q.correcao)}</div>
      </div>
    `).join("") : `<div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8 text-center text-xs text-slate-500">🎉 Caderno de Erros da Lei Seca zerado!</div>`;

    container.innerHTML = `
      ${renderSubNav()}
      <div class="flex items-center justify-between mb-3">
        <h2 class="font-black text-xl">📕 Caderno de Erros — Lei Seca</h2>
        ${errs.length ? `<button onclick="LeiSecaModule.startQuiz('errors')" class="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-extrabold">🔁 Revisar (${errs.length})</button>` : ""}
      </div>
      <div class="space-y-2.5">${list}</div>
    `;
  }

  // Renderiza a camada de Glossário + Contrastes + Tabelas + Dinâmicas no topo da leitura
  function renderPreReadingLayer(trail) {
    const gloss = trail.glossarioPrevio || [];
    const contr = trail.cartoesContraste || [];
    const tabs  = trail.tabelasResumo || [];
    const dins  = trail.dinamicasAbsorcao || [];
    if (!gloss.length && !contr.length && !tabs.length && !dins.length) return "";

    const glossHtml = gloss.length ? `
      <div class="space-y-2">
        <div class="text-[11px] font-extrabold uppercase tracking-wide text-amber-700 dark:text-amber-300">📖 Glossário Prévio (${gloss.length})</div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          ${gloss.map(g => `
            <div class="p-3 rounded-xl bg-white dark:bg-slate-900 border border-amber-200/80 dark:border-amber-900/60 space-y-1">
              <div class="flex items-start justify-between gap-2">
                <div class="font-extrabold text-xs sm:text-sm text-brand-700 dark:text-brand-400">${UI.esc(g.termo)}</div>
                <div class="flex items-center gap-1.5 shrink-0">
                  ${g.artigoRef ? `<span class="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-bold">${UI.esc(g.artigoRef)}</span>` : ""}
                  <button onclick="LeiSecaModule.deleteGlossaryItem('${trail.id}', '${g.id}')" title="Remover termo" class="text-[10px] text-slate-400 hover:text-rose-600">✕</button>
                </div>
              </div>
              <div class="text-xs leading-relaxed text-slate-700 dark:text-slate-200">${formatInline(g.significado)}</div>
              ${g.exemplo ? `<div class="text-[11px] text-slate-500 dark:text-slate-400 italic">Ex.: ${formatInline(g.exemplo)}</div>` : ""}
            </div>
          `).join("")}
        </div>
      </div>
    ` : "";

    const contrHtml = contr.length ? `
      <div class="space-y-2">
        <div class="text-[11px] font-extrabold uppercase tracking-wide text-indigo-700 dark:text-indigo-300">⚖️ Cartões de Contraste (${contr.length})</div>
        <div class="space-y-2.5">
          ${contr.map(c => `
            <div class="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-indigo-200/80 dark:border-indigo-900/60 space-y-2.5">
              <div class="flex items-start justify-between gap-2">
                <div class="font-extrabold text-xs sm:text-sm text-slate-900 dark:text-slate-100">${UI.esc(c.titulo)}</div>
                <div class="flex items-center gap-1.5 shrink-0">
                  ${c.artigoRef ? `<span class="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-bold">${UI.esc(c.artigoRef)}</span>` : ""}
                  <button onclick="LeiSecaModule.deleteContrastCard('${trail.id}', '${c.id}')" title="Remover cartão" class="text-[10px] text-slate-400 hover:text-rose-600">✕</button>
                </div>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div class="p-2.5 rounded-lg bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/60 text-xs space-y-0.5">
                  <div class="font-extrabold text-blue-800 dark:text-blue-300">${UI.esc(c.ladoA?.nome || "Conceito A")}</div>
                  <div class="leading-relaxed text-slate-700 dark:text-slate-200">${formatInline(c.ladoA?.regra || "")}</div>
                </div>
                <div class="p-2.5 rounded-lg bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-900/60 text-xs space-y-0.5">
                  <div class="font-extrabold text-purple-800 dark:text-purple-300">${UI.esc(c.ladoB?.nome || "Conceito B")}</div>
                  <div class="leading-relaxed text-slate-700 dark:text-slate-200">${formatInline(c.ladoB?.regra || "")}</div>
                </div>
              </div>
              ${c.pegadinhaVunesp ? `<div class="p-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-xs font-semibold text-rose-800 dark:text-rose-200">⚠️ Pegadinha VUNESP: ${formatInline(c.pegadinhaVunesp)}</div>` : ""}
            </div>
          `).join("")}
        </div>
      </div>
    ` : "";

    const tabsHtml = tabs.length ? `
      <div class="space-y-2">
        <div class="text-[11px] font-extrabold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">📊 Tabelas de Penas, Prazos e Comparações (${tabs.length})</div>
        <div class="space-y-3">
          ${tabs.map(tb => `
            <div class="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-emerald-200/80 dark:border-emerald-900/60 space-y-2">
              <div class="flex items-start justify-between gap-2">
                <div class="flex flex-wrap items-center gap-1.5">
                  <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">${UI.esc(tb.tipo || "quadro")}</span>
                  <span class="font-extrabold text-xs sm:text-sm text-slate-900 dark:text-slate-100">${UI.esc(tb.titulo)}</span>
                </div>
                <button onclick="LeiSecaModule.deleteTableItem('${trail.id}', '${tb.id}')" title="Remover tabela" class="text-[10px] text-slate-400 hover:text-rose-600 shrink-0">✕</button>
              </div>
              <div class="theory-table-wrap">
                <table class="theory-table">
                  <thead><tr>${tb.colunas.map(c => `<th>${UI.esc(c)}</th>`).join("")}</tr></thead>
                  <tbody>
                    ${tb.linhas.map(row => {
                      const cells = Array.isArray(row) ? row : (row?.cells || []);
                      return `<tr>${cells.map((cell, ci) => `<td class="${ci === 0 ? "font-extrabold text-brand-700 dark:text-brand-300" : ""}">${formatInline(cell)}</td>`).join("")}</tr>`;
                    }).join("")}
                  </tbody>
                </table>
              </div>
              ${tb.notaVunesp ? `<div class="p-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-xs font-semibold text-rose-800 dark:text-rose-200">⚠️ Nota VUNESP: ${formatInline(tb.notaVunesp)}</div>` : ""}
            </div>
          `).join("")}
        </div>
      </div>
    ` : "";

    const dinIcons = { mnemonico: "🧠 Mnemônico", fluxo: "🔀 Fluxo / Passo a Passo", checklist: "☑️ Checklist de Prova", linha_tempo: "⏳ Linha do Tempo", mapa_mental: "🗺️ Mapa Mental" };
    const dinsHtml = dins.length ? `
      <div class="space-y-2">
        <div class="text-[11px] font-extrabold uppercase tracking-wide text-purple-700 dark:text-purple-300">⚡ Dinâmicas de Absorção (${dins.length})</div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          ${dins.map(dn => {
            const badge = dinIcons[dn.tipo] || `⚡ ${dn.tipo || "Dinâmica"}`;
            const isFlow = dn.tipo === "fluxo" || dn.tipo === "linha_tempo";
            const isCheck = dn.tipo === "checklist";
            return `
              <div class="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-purple-200/80 dark:border-purple-900/60 space-y-2">
                <div class="flex items-start justify-between gap-2">
                  <div>
                    <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300">${UI.esc(badge)}</span>
                    <div class="font-extrabold text-xs sm:text-sm text-slate-900 dark:text-slate-100 mt-1">${UI.esc(dn.titulo)}</div>
                  </div>
                  <button onclick="LeiSecaModule.deleteDinamicaItem('${trail.id}', '${dn.id}')" title="Remover dinâmica" class="text-[10px] text-slate-400 hover:text-rose-600 shrink-0">✕</button>
                </div>
                <ul class="space-y-1.5">
                  ${dn.itens.map((it, i) => `
                    <li class="flex items-start gap-2 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                      <span class="shrink-0 font-black text-purple-600 dark:text-purple-400">${isFlow ? `${i + 1}.` : isCheck ? "☐" : "▸"}</span>
                      <span>${formatInline(it)}</span>
                    </li>
                  `).join("")}
                </ul>
                ${dn.dicaAplicacao ? `<div class="p-2 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-[11px] font-semibold text-amber-900 dark:text-amber-200">💡 ${formatInline(dn.dicaAplicacao)}</div>` : ""}
              </div>
            `;
          }).join("")}
        </div>
      </div>
    ` : "";

    return `
      <details open class="rounded-2xl border border-amber-300 dark:border-amber-800/70 bg-amber-50/50 dark:bg-amber-950/20 overflow-hidden">
        <summary class="cursor-pointer select-none px-4 py-3 flex items-center justify-between gap-2 text-xs sm:text-sm font-extrabold text-amber-900 dark:text-amber-200">
          <span>🧠 Preparação Antes da Lei Seca — ${gloss.length} Gloss. • ${contr.length} Contr.${tabs.length ? ` • ${tabs.length} Tab.` : ""}${dins.length ? ` • ${dins.length} Din.` : ""}</span>
          <span class="text-[11px] font-bold opacity-75">Mostrar / Recolher</span>
        </summary>
        <div class="px-4 pb-4 space-y-4">
          ${glossHtml}
          ${contrHtml}
          ${tabsHtml}
          ${dinsHtml}
        </div>
      </details>
    `;
  }

  function renderPlayer(container) {
    if (player.mode === "reading") {
      const trail = ls().trails.find(t => t.id === player.trailId);
      if (!trail) { player = null; return render(container); }
      const qCount = (trail.questions || []).length;
      const marksClass = state.settings.showMarks ? "" : "marks-off";

      const artsHtml = (trail.articles || []).map((a, aIdx) => `
        <article class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5">
          <div class="flex flex-wrap justify-between items-center gap-2 mb-2 pb-2 border-b border-slate-100 dark:border-slate-800">
            <div class="flex items-center gap-2">
              <span class="font-extrabold text-sm text-brand-700 dark:text-brand-400">${UI.esc(a.num)}</span>
              ${isHot(trail.disciplineId, a.num) ? '<span class="px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300">🔥 Alta Incidência</span>' : ""}
            </div>
            ${HighlightEngine.renderToolbarHtml("LeiSecaModule.highlightArticle", `'${trail.id}', ${aIdx}`, "LeiSecaModule.clearArticleHighlights")}
          </div>
          <div id="lsArt_${aIdx}" onclick="LeiSecaModule.onArtClick(event, '${trail.id}', ${aIdx})" class="text-sm sm:text-[15px] ${marksClass}">
            ${a.customHtml ? a.customHtml : renderArticleHtml(a.rawText)}
          </div>
          ${a.vunespNote ? `<div class="mt-3 p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-xs font-semibold text-amber-900 dark:text-amber-200">${UI.esc(a.vunespNote)}</div>` : ""}
        </article>
      `).join("");

      container.innerHTML = `
        <div class="space-y-4">
          <div class="flex flex-wrap justify-between gap-2">
            <button onclick="LeiSecaModule.exitPlayer()" class="px-3 py-1.5 rounded-xl bg-slate-200/70 dark:bg-slate-800 text-xs font-bold">← Voltar</button>
            <div class="flex flex-wrap gap-2">
              <span class="px-3 py-1.5 rounded-xl bg-brand-50 dark:bg-brand-950/50 text-brand-700 dark:text-brand-300 text-xs font-black">⏱️ <span id="lsReadTimer">${String(Math.floor(secondsLeft/60)).padStart(2,"0")}:${String(secondsLeft%60).padStart(2,"0")}</span></span>
              <button onclick="LeiSecaModule.openTrailApoioModal('${trail.id}')" class="px-3 py-1.5 rounded-xl border border-amber-300 dark:border-amber-800 text-amber-700 dark:text-amber-300 text-xs font-bold">🧠 + Gloss./Contr.</button>
              <button onclick="LeiSecaModule.toggleMarks()" class="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold">${state.settings.showMarks ? "🎨 Auto: ON" : "🎨 Auto: OFF"}</button>
            </div>
          </div>
          <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4">
            <div class="text-[11px] font-bold text-brand-600">${UI.esc(getDisc(trail.disciplineId).short)} • ${UI.esc(trail.hierarchy)}</div>
            <h2 class="font-extrabold text-lg mt-1">${UI.esc(trail.title)}</h2>
          </div>
          ${renderPreReadingLayer(trail)}
          <div class="space-y-3">${artsHtml}</div>
          <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex flex-wrap justify-between items-center gap-2">
            <div class="text-xs font-bold">${qCount}/${MAX_Q_PER_TRAIL} questões JSON na trilha</div>
            <div class="flex gap-2">
              <button onclick="LeiSecaModule.openTrailJsonModal('${trail.id}')" class="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold">📥 JSON</button>
              ${qCount ? `<button onclick="LeiSecaModule.startQuiz('trail','${trail.id}')" class="px-4 py-2 rounded-xl bg-brand-600 text-white text-xs font-extrabold">🚀 Iniciar Quiz (${qCount})</button>`
                : `<button onclick="LeiSecaModule.completeReadOnly('${trail.id}')" class="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-extrabold">✅ Concluir Leitura</button>`}
            </div>
          </div>
        </div>
      `;
      return;
    }

    if (player.mode === "summary") {
      const pct = Math.round((player.correct / player.questions.length) * 100);
      const passed = player.kind === "trail" && pct === 100;
      container.innerHTML = `
        <div class="max-w-lg mx-auto bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 text-center space-y-4">
          <div class="text-5xl">${pct === 100 ? "🏆" : "📚"}</div>
          <h2 class="font-extrabold text-lg">${UI.esc(player.title)}</h2>
          <div class="text-4xl font-black ${pct === 100 ? "text-emerald-600" : "text-brand-600"}">${pct}%</div>
          <p class="text-xs text-slate-500">Acertos: <b>${player.correct}/${player.questions.length}</b></p>
          ${player.kind === "trail" ? (passed
            ? `<div class="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-xs font-bold text-emerald-700 dark:text-emerald-300">✅ 100% atingido! Trilha concluída e agendada no SRS.</div>`
            : `<div class="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-xs font-bold text-amber-800 dark:text-amber-200">⚠️ Atinja 100% para desbloquear a próxima trilha.</div>`) : ""}
          <div class="flex justify-center gap-2">
            ${player.kind === "trail" && !passed ? `<button onclick="LeiSecaModule.startQuiz('trail','${player.trailId}')" class="px-4 py-2 rounded-xl bg-amber-500 text-slate-950 text-xs font-extrabold">🔁 Refazer</button>` : ""}
            <button onclick="LeiSecaModule.exitPlayer()" class="px-5 py-2 rounded-xl bg-brand-600 text-white text-xs font-extrabold">Voltar</button>
          </div>
        </div>
      `;
      return;
    }

    const q = player.questions[player.idx];
    const enunciadoHtml = UI.esc(q.enunciado).replace(/(\[\s*\d*\.?\s*_+\s*\]|_{3,})/g, '<span class="cloze-blank">$1</span>');
    const optsHtml = q.opcoes.map((opt, i) => {
      let cls = "border-slate-200 dark:border-slate-700 hover:border-brand-500";
      if (player.answered) {
        if (i === q.respostaCorreta) cls = "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50";
        else if (i === player.selectedIdx) cls = "border-rose-500 bg-rose-50 dark:bg-rose-950/50";
        else cls = "border-slate-200 dark:border-slate-800 opacity-60";
      }
      return `<button ${player.answered ? "disabled" : ""} onclick="LeiSecaModule.answer(${i})" class="w-full text-left p-3.5 rounded-xl border-2 flex gap-3 transition ${cls}">
        <span class="w-6 h-6 shrink-0 rounded-lg bg-slate-100 dark:bg-slate-800 font-black text-xs flex items-center justify-center">${String.fromCharCode(65 + i)}</span>
        <span class="text-sm">${UI.esc(opt)}</span>
      </button>`;
    }).join("");

    let fbHtml = "";
    if (player.answered) {
      const ok = player.selectedIdx === q.respostaCorreta;
      const fullArt = findFullArticle(q);
      fbHtml = `
        <div class="mt-4 space-y-3">
          <div class="p-4 rounded-2xl border ${ok ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300" : "bg-rose-50 dark:bg-rose-950/40 border-rose-300"} text-xs space-y-1.5">
            <div class="font-extrabold text-sm">${ok ? "✅ Correta!" : "❌ Incorreta"}</div>
            ${q.gabaritoLacunas?.length ? `<div><b>🔑 Lacunas:</b> ${q.gabaritoLacunas.map(UI.esc).join(" | ")}</div>` : ""}
            ${q.correcao ? `<div class="font-bold">📌 ${UI.esc(q.correcao)}</div>` : ""}
            ${q.justificativa ? `<div><b>Justificativa:</b> ${UI.esc(q.justificativa)}</div>` : ""}
          </div>
          ${fullArt ? `
            <div class="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
              <div class="text-xs font-extrabold text-brand-700 dark:text-brand-400 mb-2">📖 Artigo Completo — ${UI.esc(fullArt.num)}</div>
              <div class="text-xs sm:text-sm ${state.settings.showMarks ? "" : "marks-off"}">${renderArticleHtml(fullArt.rawText)}</div>
            </div>
          ` : ""}
          <button onclick="LeiSecaModule.nextQ()" class="w-full py-3 rounded-xl bg-brand-600 text-white font-extrabold text-sm">${player.idx + 1 < player.questions.length ? "Próxima →" : "Finalizar 🏁"}</button>
        </div>
      `;
    }

    container.innerHTML = `
      <div class="max-w-3xl mx-auto space-y-4">
        <div class="flex justify-between items-center">
          <button onclick="LeiSecaModule.exitPlayer()" class="px-3 py-1.5 rounded-xl bg-slate-200/70 dark:bg-slate-800 text-xs font-bold">✕ Sair</button>
          <span class="text-xs font-extrabold">Questão ${player.idx + 1} de ${player.questions.length}</span>
        </div>
        <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-6 space-y-4">
          <div class="flex flex-wrap gap-1.5 text-[11px] font-bold">
            <span class="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800">${UI.esc(getDisc(q.disciplineId).short)}</span>
            ${q.artigoRef ? `<span class="px-2 py-0.5 rounded-full bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-300">${UI.esc(q.artigoRef)}</span>` : ""}
            ${isHot(q.disciplineId, q.artigoRef) ? '<span class="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700">🔥 Alta Incidência</span>' : ""}
          </div>
          <div class="text-sm sm:text-base leading-relaxed whitespace-pre-line">${enunciadoHtml}</div>
          <div class="space-y-2">${optsHtml}</div>
          ${fbHtml}
        </div>
      </div>
    `;
  }

  return {
    render,
    stopTimers,
    getDueCount: () => getDueQuestions(false).length,
    setSubTab(t) { subTab = t; player = null; stopTimers(); App.render(); },
    selectDisc(id) { selectedDisc = id; App.render(); },
    setImportMode(m) { importMode = m; lastBatchReport = null; lastApoioReport = null; App.render(); },
    goBatchImport() { subTab = "importar"; importMode = "json"; lastBatchReport = null; App.render(); },
    goApoioBatchImport() { subTab = "importar"; importMode = "apoio"; lastApoioReport = null; App.render(); },
    shiftDays(d) { state.settings.simulatedDaysOffset = d === 0 ? 0 : (state.settings.simulatedDaysOffset || 0) + d; persistState(false); App.render(); },
    copyTemplate: () => UI.copyText(JSON.stringify(JSON_TEMPLATE, null, 2), "Modelo JSON Lei Seca copiado!"),
    downloadTemplate: () => UI.downloadJson(JSON_TEMPLATE, "modelo_lei_seca_vunesp.json"),
    copyApoioTemplate: () => UI.copyText(JSON.stringify(APOIO_JSON_TEMPLATE, null, 2), "Modelo Glossário + Contraste copiado!"),
    downloadApoioTemplate: () => UI.downloadJson(APOIO_JSON_TEMPLATE, "modelo_glossario_contraste_lei_seca.json"),

    async handleDocx(e) {
      const f = e.target.files?.[0]; if (!f) return;
      try {
        document.getElementById("lsRawText").value = await UI.extractDocxText(f);
        UI.toast("Texto extraído do .docx!", "success");
      } catch (err) { UI.toast("Erro no .docx: " + err.message, "error"); }
    },

    async handleMultiJsonFiles(e) {
      const files = e.target.files;
      if (!files || !files.length) return;
      try {
        UI.toast(`Processando ${files.length} arquivo(s) JSON...`, "info");
        const payloads = await UI.readFilesAsText(files);
        const disc = document.getElementById("lsJsonDisc")?.value || "";
        const trailId = document.getElementById("lsJsonTrail")?.value || "";
        const mode = document.getElementById("lsJsonMode")?.value || "append";
        lastBatchReport = importJsonPayloads(payloads, disc, trailId, mode);
        UI.toast(`${lastBatchReport.totalAdded} questão(ões) importada(s) em ${lastBatchReport.trailsCount} trilha(s)!`, lastBatchReport.totalAdded ? "success" : "warn");
        App.render();
      } catch (err) {
        UI.toast("Erro ao ler arquivos: " + err.message, "error");
      }
    },

    async handleMultiApoioFiles(e) {
      const files = e.target.files;
      if (!files || !files.length) return;
      try {
        UI.toast(`Processando ${files.length} arquivo(s) de Glossário/Contraste...`, "info");
        const payloads = await UI.readFilesAsText(files);
        const disc = document.getElementById("lsApoioDisc")?.value || "";
        const trailId = document.getElementById("lsApoioTrail")?.value || "";
        const mode = document.getElementById("lsApoioMode")?.value || "append";
        lastApoioReport = importApoioPayloads(payloads, disc, trailId, mode);
        const total = lastApoioReport.glossaryAdded + lastApoioReport.contrastAdded + lastApoioReport.tablesAdded + lastApoioReport.dinamicasAdded;
        UI.toast(`${total} item(ns) de apoio importado(s) em ${lastApoioReport.trailsCount} trilha(s)!`, total ? "success" : "warn");
        App.render();
      } catch (err) {
        UI.toast("Erro ao ler arquivos: " + err.message, "error");
      }
    },

    handleJsonFile(e, targetId) {
      const f = e.target.files?.[0]; if (!f) return;
      const r = new FileReader();
      r.onload = () => { const el = document.getElementById(targetId); if (el) el.value = r.result || ""; };
      r.readAsText(f, "UTF-8");
    },

    previewLaw() {
      const discId = document.getElementById("lsDiscSelect")?.value;
      const split = !!document.getElementById("lsSplitCheck")?.checked;
      const raw = document.getElementById("lsRawText")?.value.trim();
      if (!raw) return UI.toast("Cole o texto ou envie um .docx.", "warn");
      const pv = parseLawText(raw, discId, split);
      if (!pv.trails.length) return UI.toast("Nenhum Art. identificado.", "error");
      pendingPreview = pv;
      App.render();
    },

    confirmLaw() {
      if (!pendingPreview) return;
      ls().trails.push(...pendingPreview.trails);
      selectedDisc = pendingPreview.disciplineId;
      const n = pendingPreview.trails.length;
      pendingPreview = null;
      persistState(true, true);
      UI.toast(`${n} trilha(s) adicionada(s)!`, "success");
      subTab = "trilhas";
      App.render();
    },

    runBatchJson() {
      const raw = document.getElementById("lsJsonText")?.value.trim();
      if (!raw) return UI.toast("Cole o JSON ou selecione arquivos acima.", "warn");
      const disc = document.getElementById("lsJsonDisc")?.value || "";
      const trailId = document.getElementById("lsJsonTrail")?.value || "";
      const mode = document.getElementById("lsJsonMode")?.value || "append";
      lastBatchReport = importJsonPayloads([{ name: "Texto colado", text: raw }], disc, trailId, mode);
      UI.toast(`${lastBatchReport.totalAdded} questão(ões) importada(s) em ${lastBatchReport.trailsCount} trilha(s)!`, lastBatchReport.totalAdded ? "success" : "warn");
      App.render();
    },

    runBatchApoio() {
      const raw = document.getElementById("lsApoioText")?.value.trim();
      if (!raw) return UI.toast("Cole o JSON ou selecione arquivos acima.", "warn");
      const disc = document.getElementById("lsApoioDisc")?.value || "";
      const trailId = document.getElementById("lsApoioTrail")?.value || "";
      const mode = document.getElementById("lsApoioMode")?.value || "append";
      lastApoioReport = importApoioPayloads([{ name: "Texto colado", text: raw }], disc, trailId, mode);
      const total = lastApoioReport.glossaryAdded + lastApoioReport.contrastAdded + lastApoioReport.tablesAdded + lastApoioReport.dinamicasAdded;
      UI.toast(`${total} item(ns) de apoio importado(s) em ${lastApoioReport.trailsCount} trilha(s)!`, total ? "success" : "warn");
      App.render();
    },

    openTrailApoioModal(trailId) {
      const t = ls().trails.find(x => x.id === trailId);
      if (!t) return;
      UI.openModal(`🧠 Glossário & Contrastes — ${t.title}`, `
        <div class="space-y-3">
          <div class="text-xs text-slate-500">Atuais: <b>${(t.glossarioPrevio || []).length} glossário</b> • <b>${(t.cartoesContraste || []).length} contraste(s)</b></div>
          <div class="flex flex-wrap justify-between gap-2">
            <select id="lsApoioModalMode" class="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold">
              <option value="append">Adicionar</option>
              <option value="replace">Substituir</option>
            </select>
            <div class="flex gap-1.5">
              <button onclick="LeiSecaModule.copyApoioTemplate()" class="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-bold">📋 Modelo</button>
              <button onclick="LeiSecaModule.downloadApoioTemplate()" class="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-bold">⬇️ .json</button>
            </div>
          </div>
          <input type="file" accept=".json,application/json" onchange="LeiSecaModule.handleJsonFile(event,'lsApoioModalJson')" class="w-full text-xs" />
          <textarea id="lsApoioModalJson" rows="9" placeholder='Cole o JSON com "glossarioPrevio" e/ou "cartoesContraste"...' class="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs"></textarea>
          <button onclick="LeiSecaModule.submitTrailApoio('${t.id}')" class="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-extrabold">✅ Salvar nesta Trilha e Sincronizar</button>
        </div>
      `);
    },

    submitTrailApoio(trailId) {
      const raw = document.getElementById("lsApoioModalJson")?.value.trim();
      const mode = document.getElementById("lsApoioModalMode")?.value || "append";
      if (!raw) return UI.toast("Cole o JSON.", "warn");
      const res = importApoioPayloads([{ name: "Trilha", text: raw }], "", trailId, mode);
      UI.closeModal();
      const total = res.glossaryAdded + res.contrastAdded + res.tablesAdded + res.dinamicasAdded;
      UI.toast(`${total} item(ns) de apoio salvo(s)!`, total ? "success" : "warn");
      App.render();
    },

    deleteGlossaryItem(trailId, itemId) {
      const t = ls().trails.find(x => x.id === trailId);
      if (!t || !confirm("Remover este termo do glossário?")) return;
      t.glossarioPrevio = (t.glossarioPrevio || []).filter(g => g.id !== itemId);
      persistState(true, true);
      App.render();
    },

    deleteContrastCard(trailId, cardId) {
      const t = ls().trails.find(x => x.id === trailId);
      if (!t || !confirm("Remover este cartão de contraste?")) return;
      t.cartoesContraste = (t.cartoesContraste || []).filter(c => c.id !== cardId);
      persistState(true, true);
      App.render();
    },

    deleteTableItem(trailId, tabId) {
      const t = ls().trails.find(x => x.id === trailId);
      if (!t || !confirm("Remover esta tabela?")) return;
      t.tabelasResumo = (t.tabelasResumo || []).filter(tb => tb.id !== tabId);
      persistState(true, true);
      App.render();
    },

    deleteDinamicaItem(trailId, dinId) {
      const t = ls().trails.find(x => x.id === trailId);
      if (!t || !confirm("Remover esta dinâmica?")) return;
      t.dinamicasAbsorcao = (t.dinamicasAbsorcao || []).filter(dn => dn.id !== dinId);
      persistState(true, true);
      App.render();
    },

    openTrailJsonModal(trailId) {
      const t = ls().trails.find(x => x.id === trailId);
      if (!t) return;
      UI.openModal(`📥 JSON — ${t.title}`, `
        <div class="space-y-3">
          <div class="text-xs text-slate-500">Artigos: ${(t.articles || []).map(a => a.num).join(", ")} • Atuais: ${(t.questions || []).length}/${MAX_Q_PER_TRAIL}</div>
          <div class="flex flex-wrap justify-between gap-2">
            <select id="lsModalMode" class="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold">
              <option value="append">Adicionar (até ${MAX_Q_PER_TRAIL})</option>
              <option value="replace">Substituir questões</option>
            </select>
            <div class="flex gap-1.5">
              <button onclick="LeiSecaModule.copyTemplate()" class="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-bold">📋 Modelo</button>
              <button onclick="LeiSecaModule.downloadTemplate()" class="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-bold">⬇️ .json</button>
            </div>
          </div>
          <input type="file" accept=".json" onchange="LeiSecaModule.handleJsonFile(event,'lsModalJson')" class="w-full text-xs" />
          <textarea id="lsModalJson" rows="9" placeholder="Cole o JSON das questões..." class="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs"></textarea>
          <button onclick="LeiSecaModule.submitTrailJson('${t.id}')" class="w-full py-2.5 rounded-xl bg-brand-600 text-white text-xs font-extrabold">✅ Importar nesta Trilha</button>
        </div>
      `);
    },

    submitTrailJson(trailId) {
      const raw = document.getElementById("lsModalJson")?.value.trim();
      const mode = document.getElementById("lsModalMode")?.value || "append";
      if (!raw) return UI.toast("Cole o JSON.", "warn");
      const res = importJsonPayloads([{ name: "Trilha", text: raw }], "", trailId, mode);
      UI.closeModal();
      UI.toast(`${res.totalAdded} questão(ões) importada(s)!`, res.totalAdded ? "success" : "warn");
      App.render();
    },

    openNewDiscModal() {
      UI.openModal("➕ Nova Legislação (Lei Seca)", `
        <div class="space-y-3">
          <input id="lsNewName" placeholder="Nome completo da lei" class="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm" />
          <input id="lsNewShort" placeholder="Sigla curta" class="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm" />
          <select id="lsNewColor" class="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm">
            <option value="blue">Azul</option><option value="emerald">Verde</option><option value="indigo">Índigo</option><option value="rose">Rosa</option><option value="amber">Âmbar</option><option value="purple">Roxo</option>
          </select>
          <button onclick="LeiSecaModule.saveNewDisc()" class="w-full py-2.5 rounded-xl bg-brand-600 text-white text-xs font-extrabold">Salvar</button>
        </div>
      `);
    },

    saveNewDisc() {
      const name = document.getElementById("lsNewName")?.value.trim();
      const short = document.getElementById("lsNewShort")?.value.trim();
      const color = document.getElementById("lsNewColor")?.value || "blue";
      if (!name || !short) return UI.toast("Preencha nome e sigla.", "warn");
      ls().disciplines.push({ id: "lei_" + Date.now().toString(36), name, short, color });
      persistState(true, true);
      UI.closeModal();
      App.render();
    },

    deleteTrail(id) {
      if (!confirm("Excluir esta trilha, seu glossário, contrastes e questões?")) return;
      ls().trails = ls().trails.filter(t => t.id !== id);
      delete ls().progress.completedTrails[id];
      if (window.CloudSync?.deleteCloudDoc) CloudSync.deleteCloudDoc("trilhas", id);
      persistState(true, true);
      App.render();
    },

    clearError(qId) { delete ls().progress.errors[qId]; persistState(true); App.render(); },

    startReading(trailId) {
      const t = ls().trails.find(x => x.id === trailId); if (!t) return;
      stopTimers();
      player = { mode: "reading", trailId };
      secondsLeft = (t.readingMin || 5) * 60;
      App.render();
      timerId = setInterval(() => {
        if (secondsLeft > 0) {
          secondsLeft--;
          const el = document.getElementById("lsReadTimer");
          if (el) el.textContent = `${String(Math.floor(secondsLeft/60)).padStart(2,"0")}:${String(secondsLeft%60).padStart(2,"0")}`;
        } else stopTimers();
      }, 1000);
    },

    toggleMarks() { state.settings.showMarks = !state.settings.showMarks; persistState(false); App.render(); },

    highlightArticle(trailId, artIdx, color) {
      const el = document.getElementById(`lsArt_${artIdx}`);
      const newHtml = HighlightEngine.applyManualHighlight(el, color);
      if (!newHtml) return;
      const t = ls().trails.find(x => x.id === trailId);
      if (t && t.articles[artIdx]) {
        t.articles[artIdx].customHtml = newHtml;
        persistState(true);
        UI.toast("Trecho grifado no artigo!", "success");
      }
    },

    onArtClick(evt, trailId, artIdx) {
      const el = document.getElementById(`lsArt_${artIdx}`);
      HighlightEngine.handleHighlightClick(evt, el, (newHtml) => {
        const t = ls().trails.find(x => x.id === trailId);
        if (t && t.articles[artIdx]) { t.articles[artIdx].customHtml = newHtml; persistState(true); }
      });
    },

    clearArticleHighlights(trailId, artIdx) {
      const t = ls().trails.find(x => x.id === trailId);
      if (!t || !t.articles[artIdx] || !t.articles[artIdx].customHtml) return;
      if (!confirm("Remover os grifos manuais deste artigo?")) return;
      delete t.articles[artIdx].customHtml;
      persistState(true);
      UI.toast("Grifos do artigo removidos.", "info");
      App.render();
    },

    completeReadOnly(trailId) {
      stopTimers();
      ls().progress.completedTrails[trailId] = { completedAt: UI.nowMs(), score: 100 };
      UI.touchStreak(15);
      persistState(true, true);
      player = null;
      UI.toast("Leitura concluída e sincronizada!", "success");
      App.render();
    },

    startQuiz(kind, trailId = null) {
      stopTimers();
      let questions = [], title = "Treino Lei Seca";
      if (kind === "trail") {
        const t = ls().trails.find(x => x.id === trailId);
        if (!t || !(t.questions || []).length) return UI.toast("Importe questões JSON nesta trilha primeiro.", "warn");
        questions = t.questions.map(q => ({ ...q, trailId: t.id, disciplineId: t.disciplineId }));
        title = t.title;
      } else if (kind === "srs" || kind === "srs_hot") {
        questions = getDueQuestions(kind === "srs_hot");
        title = kind === "srs_hot" ? "🔥 Revisão Alta Incidência" : "🧠 Revisão SRS Lei Seca";
      } else if (kind === "errors") {
        questions = getErrorQuestions();
        title = "📕 Caderno de Erros — Lei Seca";
      }
      if (!questions.length) return UI.toast("Nenhuma questão disponível.", "info");
      player = { mode: "quiz", kind, trailId, title, questions, idx: 0, correct: 0, answered: false, selectedIdx: null };
      App.render();
    },

    answer(i) {
      if (!player || player.answered) return;
      const q = player.questions[player.idx];
      player.answered = true;
      player.selectedIdx = i;
      const ok = i === q.respostaCorreta;
      if (ok) player.correct++;
      registerAnswer(q, ok);
      App.render();
    },

    nextQ() {
      if (!player) return;
      if (player.idx + 1 < player.questions.length) {
        player.idx++; player.answered = false; player.selectedIdx = null;
      } else {
        if (player.kind === "trail" && player.correct === player.questions.length && player.trailId) {
          ls().progress.completedTrails[player.trailId] = { completedAt: UI.nowMs(), score: 100 };
          const t = ls().trails.find(x => x.id === player.trailId);
          (t?.questions || []).forEach(q => {
            if (!ls().progress.srs[q.id]) ls().progress.srs[q.id] = { reps: 1, intervalDays: 1, nextReview: UI.nowMs() + 86400000 };
          });
          UI.touchStreak(25);
          persistState(true, true);
        }
        player.mode = "summary";
      }
      App.render();
    },

    exitPlayer() { stopTimers(); player = null; App.render(); }
  };
})();