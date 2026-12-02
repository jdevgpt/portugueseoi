/* Verbos conjugados (portugués europeo) + temas de tablas para A1 y A2.
   Las formas regulares se generan; las irregulares se indican a mano. */
(function () {
  "use strict";
  const PESSOAS = ["eu", "tu", "ele / você", "nós", "eles / vocês"];

  // [infinitivo, español, nivel, irregularidades]
  const LISTA = [
    // ── Irregulares ──
    ["ser", "ser", "A1", { pres: "sou és é somos são", pps: "fui foste foi fomos foram", imp: "era eras era éramos eram", impv: "sê seja sejam", part: "sido" }],
    ["estar", "estar", "A1", { pres: "estou estás está estamos estão", pps: "estive estiveste esteve estivemos estiveram", impv: "está esteja estejam" }],
    ["ter", "tener", "A1", { pres: "tenho tens tem temos têm", pps: "tive tiveste teve tivemos tiveram", imp: "tinha tinhas tinha tínhamos tinham" }],
    ["ir", "ir", "A1", { pres: "vou vais vai vamos vão", pps: "fui foste foi fomos foram", impv: "vai vá vão" }],
    ["vir", "venir", "A1", { pres: "venho vens vem vimos vêm", pps: "vim vieste veio viemos vieram", imp: "vinha vinhas vinha vínhamos vinham", part: "vindo" }],
    ["fazer", "hacer", "A1", { pres: "faço fazes faz fazemos fazem", pps: "fiz fizeste fez fizemos fizeram", fut: "far", part: "feito" }],
    ["dizer", "decir", "A1", { pres: "digo dizes diz dizemos dizem", pps: "disse disseste disse dissemos disseram", fut: "dir", part: "dito" }],
    ["trazer", "traer", "A1", { pres: "trago trazes traz trazemos trazem", pps: "trouxe trouxeste trouxe trouxemos trouxeram", fut: "trar" }],
    ["poder", "poder", "A1", { pres: "posso podes pode podemos podem", pps: "pude pudeste pôde pudemos puderam" }],
    ["querer", "querer", "A1", { pres: "quero queres quer queremos querem", pps: "quis quiseste quis quisemos quiseram", impv: "quer queira queiram" }],
    ["saber", "saber", "A1", { pres: "sei sabes sabe sabemos sabem", pps: "soube soubeste soube soubemos souberam", impv: "sabe saiba saibam" }],
    ["dar", "dar", "A1", { pres: "dou dás dá damos dão", pps: "dei deste deu demos deram", impv: "dá dê deem" }],
    ["ver", "ver", "A1", { pres: "vejo vês vê vemos veem", pps: "vi viste viu vimos viram", part: "visto" }],
    ["ler", "leer", "A1", { pres: "leio lês lê lemos leem" }],
    ["pôr", "poner", "A1", { pres: "ponho pões põe pomos põem", pps: "pus puseste pôs pusemos puseram", imp: "punha punhas punha púnhamos punham", fut: "por", part: "posto", tema: "er" }],
    ["sair", "salir", "A1", { pres: "saio sais sai saímos saem", pps: "saí saíste saiu saímos saíram", imp: "saía saías saía saíamos saíam", part: "saído" }],
    ["ouvir", "oír", "A1", { pres: "ouço ouves ouve ouvimos ouvem" }],
    ["pedir", "pedir", "A1", { pres: "peço pedes pede pedimos pedem" }],
    ["dormir", "dormir", "A1", { pres: "durmo dormes dorme dormimos dormem" }],
    ["preferir", "preferir", "A1", { pres: "prefiro preferes prefere preferimos preferem" }],
    ["perder", "perder", "A1", { pres: "perco perdes perde perdemos perdem" }],
    ["conhecer", "conocer", "A1", { pres: "conheço conheces conhece conhecemos conhecem" }],
    ["vestir", "vestir", "A1", { pres: "visto vestes veste vestimos vestem" }],
    ["sentir", "sentir", "A2", { pres: "sinto sentes sente sentimos sentem" }],
    ["subir", "subir", "A2", { pres: "subo sobes sobe subimos sobem" }],
    ["seguir", "seguir", "A2", { pres: "sigo segues segue seguimos seguem" }],
    ["servir", "servir", "A2", { pres: "sirvo serves serve servimos servem" }],
    ["valer", "valer", "A2", { pres: "valho vales vale valemos valem" }],
    ["crer", "creer", "A2", { pres: "creio crês crê cremos creem" }],
    ["cair", "caer", "A2", { pres: "caio cais cai caímos caem", pps: "caí caíste caiu caímos caíram", imp: "caía caías caía caíamos caíam", part: "caído" }],
    ["rir", "reír", "A2", { pres: "rio ris ri rimos riem" }],
    // ── Regulares ──
    ["falar", "hablar", "A1"], ["morar", "vivir (residir)", "A1"], ["trabalhar", "trabajar", "A1"],
    ["estudar", "estudiar", "A1"], ["gostar (de)", "gustar", "A1"], ["chamar-se", "llamarse", "A1"],
    ["jantar", "cenar", "A1"], ["almoçar", "comer (al mediodía)", "A1"], ["acordar", "despertarse", "A1"],
    ["levantar-se", "levantarse", "A1"], ["chegar", "llegar", "A1"], ["ficar", "quedarse; estar situado", "A1"],
    ["comprar", "comprar", "A1"], ["pagar", "pagar", "A1", { part: "pago" }], ["apanhar", "coger (transporte)", "A1"],
    ["tomar", "tomar", "A1"], ["começar", "empezar", "A1"], ["viajar", "viajar", "A1"],
    ["comer", "comer", "A1"], ["beber", "beber", "A1"], ["viver", "vivir", "A1"],
    ["escrever", "escribir", "A1", { part: "escrito" }], ["aprender", "aprender", "A1"], ["correr", "correr", "A1"],
    ["vender", "vender", "A1"], ["responder", "responder", "A1"],
    ["partir", "partir; romper", "A1"], ["abrir", "abrir", "A1", { part: "aberto" }], ["decidir", "decidir", "A1"],
    ["assistir (a)", "asistir; ver (tv, partido)", "A1"], ["discutir", "discutir", "A1"], ["dividir", "dividir; compartir", "A1"],
    ["esperar", "esperar", "A2"], ["precisar (de)", "necesitar", "A2"], ["pensar (em)", "pensar", "A2"],
    ["lembrar-se (de)", "acordarse", "A2"], ["esquecer-se (de)", "olvidarse", "A2"], ["encontrar", "encontrar", "A2"],
    ["deixar", "dejar", "A2"], ["passar", "pasar", "A2"], ["mudar", "cambiar; mudarse", "A2"],
    ["ganhar", "ganar", "A2", { part: "ganho" }], ["gastar", "gastar", "A2", { part: "gasto" }], ["ligar", "llamar (tel.); encender", "A2"],
    ["desligar", "colgar; apagar", "A2"], ["mandar", "enviar; mandar", "A2"], ["marcar", "reservar; pedir cita", "A2"],
    ["procurar", "buscar", "A2"], ["perguntar", "preguntar", "A2"], ["andar", "andar", "A2"],
    ["acabar", "acabar", "A2"], ["voltar", "volver", "A2"], ["visitar", "visitar", "A2"],
    ["receber", "recibir", "A2"], ["conseguir", "conseguir", "A2", { pres: "consigo consegues consegue conseguimos conseguem" }], ["sofrer", "sufrir", "A2"],
    ["devolver", "devolver", "A2"], ["permitir", "permitir", "A2"], ["resolver", "resolver", "A2"],
    // ── Ampliación ──
    ["ajudar", "ayudar", "A1"], ["cantar", "cantar", "A1"], ["dançar", "bailar", "A1"], ["nadar", "nadar", "A1"],
    ["limpar", "limpiar", "A1"], ["lavar", "lavar", "A1"], ["cozinhar", "cocinar", "A1"], ["entrar", "entrar", "A1"],
    ["fechar", "cerrar", "A1"], ["mostrar", "mostrar", "A1"], ["olhar", "mirar", "A1"], ["preparar", "preparar", "A1"],
    ["telefonar", "telefonear", "A1"], ["tocar", "tocar", "A1"], ["usar", "usar", "A1"], ["descansar", "descansar", "A1"],
    ["ensinar", "enseñar", "A1"], ["explicar", "explicar", "A1"], ["jogar", "jugar", "A1"], ["levar", "llevar", "A1"],
    ["pintar", "pintar", "A1"], ["praticar", "practicar", "A1"], ["chamar", "llamar", "A1"], ["arrumar", "ordenar", "A1"],
    ["aceitar", "aceptar", "A2", { part: "aceite" }], ["acreditar (em)", "creer en", "A2"], ["alugar", "alquilar", "A2"],
    ["atravessar", "cruzar", "A2"], ["avisar", "avisar", "A2"], ["cancelar", "cancelar", "A2"], ["combinar", "quedar; combinar", "A2"],
    ["conversar", "conversar", "A2"], ["desejar", "desear", "A2"], ["emprestar", "prestar", "A2"], ["enviar", "enviar", "A2"],
    ["estacionar", "aparcar", "A2"], ["evitar", "evitar", "A2"], ["faltar", "faltar", "A2"], ["guardar", "guardar", "A2"],
    ["melhorar", "mejorar", "A2"], ["organizar", "organizar", "A2"], ["parar", "parar", "A2"], ["partilhar", "compartir", "A2"],
    ["poupar", "ahorrar", "A2"], ["preocupar-se (com)", "preocuparse", "A2"], ["reclamar", "reclamar", "A2"], ["reservar", "reservar", "A2"],
    ["tentar", "intentar", "A2"], ["terminar", "terminar", "A2"], ["tirar", "quitar; sacar", "A2"], ["trocar", "cambiar", "A2"],
    ["escolher", "elegir", "A2"], ["nascer", "nacer", "A2"], ["crescer", "crecer", "A2"], ["parecer", "parecer", "A2"],
    ["oferecer", "regalar; ofrecer", "A2"], ["agradecer", "agradecer", "A2"], ["aparecer", "aparecer", "A2"], ["morrer", "morir", "A2", { part: "morto" }],
    ["mexer", "mover; remover", "A2"], ["cumprir", "cumplir", "A2"], ["desistir", "desistir", "A2"], ["insistir", "insistir", "A2"],
    ["existir", "existir", "A2"], ["admitir", "admitir", "A2"], ["proteger", "proteger", "B1"], ["merecer", "merecer", "B1"],
    ["conduzir", "conducir", "A2", { pres: "conduzo conduzes conduz conduzimos conduzem" }],
    ["traduzir", "traducir", "A2", { pres: "traduzo traduzes traduz traduzimos traduzem" }],
    ["produzir", "producir", "B1", { pres: "produzo produzes produz produzimos produzem" }],
    ["medir", "medir", "A2", { pres: "meço medes mede medimos medem" }],
    ["sorrir", "sonreír", "A2", { pres: "sorrio sorris sorri sorrimos sorriem" }],
    ["mentir", "mentir", "A2", { pres: "minto mentes mente mentimos mentem" }],
    ["repetir", "repetir", "A2", { pres: "repito repetes repete repetimos repetem" }],
    ["divertir-se", "divertirse", "A2", { pres: "divirto divertes diverte divertimos divertem" }],
    ["despir", "desvestir", "A2", { pres: "dispo despes despe despimos despem" }],
    ["tossir", "toser", "A2", { pres: "tusso tosses tosse tossimos tossem" }],
    ["descobrir", "descubrir", "A2", { pres: "descubro descobres descobre descobrimos descobrem", part: "descoberto" }],
    ["cobrir", "cubrir", "B1", { pres: "cubro cobres cobre cobrimos cobrem", part: "coberto" }],
    ["construir", "construir", "B1", { pres: "construo constróis constrói construímos constroem", pps: "construí construíste construiu construímos construíram", imp: "construía construías construía construíamos construíam" }],
    ["caber", "caber", "B1", { pres: "caibo cabes cabe cabemos cabem", pps: "coube coubeste coube coubemos couberam" }],
    ["passear", "pasear", "A2", { pres: "passeio passeias passeia passeamos passeiam", cpres: "passeie passeies passeie passeemos passeiem" }],
    ["odiar", "odiar", "B1", { pres: "odeio odeias odeia odiamos odeiam", cpres: "odeie odeies odeie odiemos odeiem" }]
  ];

  const sp = (s) => s.split(" ");
  function raiz(inf) { return inf.replace(/ \(.*\)$/, "").replace(/-se$/, ""); }
  function tipoDe(r, irr) { return (irr && irr.tema) || (r.endsWith("ar") ? "ar" : r.endsWith("er") ? "er" : "ir"); }
  // ajuste ortográfico ante e: c→qu, g→gu, ç→c
  function suaveE(st) {
    if (PURO) return st;
    if (st.endsWith("c")) return st.slice(0, -1) + "qu";
    if (st.endsWith("g")) return st.slice(0, -1) + "gu";
    if (st.endsWith("ç")) return st.slice(0, -1) + "c";
    return st;
  }

  let PURO = false; // si es true, se conjuga sin ningún ajuste ortográfico (modelo teórico)
  function conjugar(entry, opts) {
    PURO = !!(opts && opts.puro);
    const BASE = !!(opts && opts.base); // sin formas especiales de ir/dar
    const [infTxt, es, nivel, irr = {}] = entry;
    const inf = raiz(infTxt);
    const t = tipoDe(inf, irr);
    const st = inf.slice(0, -2);
    const v = {};
    const R = {
      ar: { pres: ["o", "as", "a", "amos", "am"], pps: ["ei", "aste", "ou", "ámos", "aram"], imp: ["ava", "avas", "ava", "ávamos", "avam"], part: "ado" },
      er: { pres: ["o", "es", "e", "emos", "em"], pps: ["i", "este", "eu", "emos", "eram"], imp: ["ia", "ias", "ia", "íamos", "iam"], part: "ido" },
      ir: { pres: ["o", "es", "e", "imos", "em"], pps: ["i", "iste", "iu", "imos", "iram"], imp: ["ia", "ias", "ia", "íamos", "iam"], part: "ido" }
    }[t];
    v.pres = irr.pres ? sp(irr.pres) : R.pres.map((e) => st + e);
    if (!PURO && !irr.pres && t === "er" && st.endsWith("c")) v.pres[0] = st.slice(0, -1) + "ço";   // conhecer → conheço
    if (!PURO && !irr.pres && t !== "ar" && st.endsWith("g")) v.pres[0] = st.slice(0, -1) + "jo";   // proteger → protejo
    v.pps = irr.pps ? sp(irr.pps) : R.pps.map((e, i) => (i === 0 && t === "ar" ? suaveE(st) : st) + e);
    v.imp = irr.imp ? sp(irr.imp) : R.imp.map((e) => st + e);
    const fs = irr.fut || inf;
    v.fut = ["ei", "ás", "á", "emos", "ão"].map((e) => fs + e);
    v.cond = ["ia", "ias", "ia", "íamos", "iam"].map((e) => fs + e);
    v.part = irr.part || st + R.part;
    if (irr.impv) v.impv = sp(irr.impv);
    else {
      const eu = v.pres[0].slice(0, -1); // raíz de «eu»
      const base = t === "ar" ? suaveE(eu) + "e" : eu + "a";
      v.impv = [v.pres[2], base, base + "m"];
    }
    // ── Tiempos de B1 ──
    // presente do conjuntivo (a partir de la forma de «você» del imperativo)
    if (irr.cpres) v.cpres = sp(irr.cpres);
    else if (inf === "ir" && !BASE) v.cpres = sp("vá vás vá vamos vão");
    else if (inf === "dar" && !BASE) v.cpres = sp("dê dês dê demos deem");
    else {
      const pc = v.impv[1], vo = pc.slice(-1), stc = pc.slice(0, -1);
      v.cpres = [stc + vo, stc + vo + "s", stc + vo, stc + vo + "mos", stc + vo + "m"];
    }
    // imperfeito e futuro do conjuntivo (a partir de «eles» del perfeito)
    const b = v.pps[4].replace(/ram$/, "");
    const ult = b.slice(-1);
    const ACC = irr.pps ? { a: "á", e: "é", i: "í", o: "ô" } : { a: "á", e: "ê", i: "í", o: "ô" };
    const bN = ACC[ult] ? b.slice(0, -1) + ACC[ult] : b;
    v.cimp = [b + "sse", b + "sses", b + "sse", bN + "ssemos", b + "ssem"];
    const sinAc = (f) => f.replace(/ír$/, "ir").replace(/írmos$/, "irmos");
    v.cfut = [sinAc(b + "r"), b + "res", sinAc(b + "r"), sinAc(b + "rmos"), b + "rem"];
    // infinitivo pessoal
    const ip = inf === "pôr" ? "por" : inf;
    v.infp = [inf, ip + "es", inf, ip + "mos", ip + "em"];
    // gerúndio y mais-que-perfeito simples
    v.ger = (inf === "pôr" ? "por" : inf).replace(/r$/, "ndo");
    v.mqps = [b + "ra", b + "ras", b + "ra", bN + "ramos", b + "ram"];
    // mais-que-perfeito composto
    v.mqp = ["tinha", "tinhas", "tinha", "tínhamos", "tinham"].map((a) => a + " " + v.part);
    return { inf: infTxt, es, nivel, irregular: !!(irr.pres || irr.pps), v };
  }

  const VERBOS = LISTA.map(conjugar);
  // Clasificación por tiempo: regular · caso especial (ortografía / tilde / doble participio) · irregular
  const sinTilde = (a) => JSON.stringify(a).normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const DOBLE_PART = { pagar: "pago / pagado", ganhar: "ganho / ganhado", gastar: "gasto / gastado", aceitar: "aceite / aceitado", morrer: "morto / morrido" };
  function motivoOrto(inf) {
    if (/car$/.test(inf)) return "c → qu ante e";
    if (/gar$/.test(inf)) return "g → gu ante e";
    if (/çar$/.test(inf)) return "ç → c ante e";
    if (/cer$/.test(inf)) return "c → ç ante o, a";
    if (/g(er|ir)$/.test(inf)) return "g → j ante o, a";
    return "tilde";
  }
  VERBOS.forEach((x, i) => {
    const e = LISTA[i], irr = e[3] || {};
    const sinIrr = [e[0], e[1], e[2], irr.tema ? { tema: irr.tema } : {}];
    const orto = conjugar(sinIrr, { base: true }).v;
    const puro = conjugar(sinIrr, { puro: true, base: true }).v;
    const inf = raiz(e[0]);
    x.cat = {}; x.motivo = {}; x.irrT = {};
    Object.keys(x.v).forEach((t) => {
      const real = JSON.stringify(x.v[t]);
      let c;
      if (real === JSON.stringify(puro[t])) c = "reg";
      else if (real === JSON.stringify(orto[t]) || sinTilde(x.v[t]) === sinTilde(puro[t])) c = "esp";
      else c = "irr";
      if (t === "part" && DOBLE_PART[inf]) { c = "esp"; x.motivo[t] = "doble participio: " + DOBLE_PART[inf]; }
      else if (c === "esp") x.motivo[t] = real === JSON.stringify(orto[t]) && real !== sinTilde(x.v[t]) ? motivoOrto(inf) : motivoOrto(inf) === "tilde" ? "tilde" : motivoOrto(inf);
      x.cat[t] = c;
      x.irrT[t] = c === "irr";
    });
  });
  conjugar(LISTA[0]); // deja el modo normal activo
  window.VERBOS = { lista: VERBOS, pessoas: PESSOAS, tiempos: {
    pres: "presente", pps: "pretérito perfeito simples", imp: "pretérito imperfeito",
    fut: "futuro", cond: "condicional", impv: "imperativo", part: "particípio",
    cpres: "presente do conjuntivo", cimp: "imperfeito do conjuntivo", cfut: "futuro do conjuntivo",
    infp: "infinitivo pessoal", mqp: "mais-que-perfeito composto"
  } };

  /* ── Generación de tablas HTML ── */
  const tablaPersonas = (verbos, tiempo) =>
    `<table class="compacta verbos"><tr><th>Verbo</th>${PESSOAS.map((p) => `<th>${p}</th>`).join("")}</tr>` +
    verbos.map((x) => `<tr><td><b>${x.inf}</b><br><span class="peq">${x.es}</span></td>${x.v[tiempo].map((f) => `<td>${f}</td>`).join("")}</tr>`).join("") +
    `</table>`;

  const tablaImperativo = (verbos) =>
    `<table class="compacta verbos"><tr><th>Verbo</th><th>tu</th><th>você / o senhor</th><th>vocês</th><th>não (tu)</th></tr>` +
    verbos.map((x) => {
      const neg = x.v.impv[1].replace(/m$/, "") + "s";
      return `<tr><td><b>${x.inf}</b></td><td>${x.v.impv[0]}</td><td>${x.v.impv[1]}</td><td>${x.v.impv[2]}</td><td>não ${neg}</td></tr>`;
    }).join("") + `</table>`;

  const ficha = (x) =>
    `<h4>${x.inf} <span class="peq">(${x.es})</span></h4><table class="compacta verbos"><tr><th></th><th>Presente</th><th>Perf. simples</th><th>Imperfeito</th><th>Futuro</th><th>Condicional</th></tr>` +
    PESSOAS.map((p, i) => `<tr><td>${p}</td><td>${x.v.pres[i]}</td><td>${x.v.pps[i]}</td><td>${x.v.imp[i]}</td><td>${x.v.fut[i]}</td><td>${x.v.cond[i]}</td></tr>`).join("") +
    `<tr><td colspan="6" class="peq">Particípio: <b>${x.v.part}</b> · Imperativo: <b>${x.v.impv.join(" / ")}</b></td></tr></table>`;

  const A1 = VERBOS.filter((x) => x.nivel === "A1");
  const A1reg = A1.filter((x) => !x.irregular);
  const A1irr = A1.filter((x) => x.irregular);
  const todos = VERBOS;
  const irregulares = VERBOS.filter((x) => x.irregular);

  const vocabPrep = `
<h4>Vocabulário: verbos com preposição</h4>
<table class="compacta"><tr><th>Português</th><th>Español</th><th>Exemplo</th></tr>
<tr><td>gostar <b>de</b></td><td>gustar</td><td>Gosto <b>de</b> música.</td></tr>
<tr><td>precisar <b>de</b></td><td>necesitar</td><td>Preciso <b>de</b> ajuda.</td></tr>
<tr><td>lembrar-se <b>de</b></td><td>acordarse de</td><td>Lembras-te <b>da</b> Ana?</td></tr>
<tr><td>esquecer-se <b>de</b></td><td>olvidarse de</td><td>Esqueci-me <b>das</b> chaves.</td></tr>
<tr><td>pensar <b>em</b></td><td>pensar en</td><td>Penso muito <b>em</b> ti.</td></tr>
<tr><td>acreditar <b>em</b></td><td>creer en</td><td>Não acredito <b>nisso</b>.</td></tr>
<tr><td>assistir <b>a</b></td><td>ver, asistir a</td><td>Assisti <b>ao</b> jogo.</td></tr>
<tr><td>chegar <b>a</b></td><td>llegar a</td><td>Cheguei <b>a</b> casa tarde.</td></tr>
<tr><td>casar <b>com</b></td><td>casarse con</td><td>Casou <b>com</b> um italiano.</td></tr>
<tr><td>sonhar <b>com</b></td><td>soñar con</td><td>Sonhei <b>contigo</b>.</td></tr>
<tr><td>gozar <b>com</b></td><td>burlarse de</td><td>Estás a gozar <b>comigo</b>?</td></tr>
<tr><td>preocupar-se <b>com</b></td><td>preocuparse por</td><td>Não te preocupes <b>com</b> isso.</td></tr>
<tr><td>apaixonar-se <b>por</b></td><td>enamorarse de</td><td>Apaixonou-se <b>por</b> ela.</td></tr>
<tr><td>ir <b>ter com</b></td><td>ir a ver a (quedar con)</td><td>Vou ter <b>com</b> o Rui ao café.</td></tr>
</table>`;

  const temasA1 = [
    { id: "a1-verbos-reg", titulo: "Presente: verbos regulares más comunes",
      html: `<p>Los ${A1reg.length} verbos regulares más frecuentes del nivel A1, conjugados en <b>presente de indicativo</b>. Fíjate en que todos siguen el modelo <i>falar / comer / partir</i>.</p>` + tablaPersonas(A1reg, "pres") },
    { id: "a1-verbos-irr", titulo: "Presente: verbos irregulares más comunes",
      html: `<p>Los verbos irregulares imprescindibles de A1 en <b>presente de indicativo</b>. Muchos solo cambian en la persona <i>eu</i>.</p>` + tablaPersonas(A1irr, "pres") +
      `<div class="ojo"><b>Haver</b> solo se usa en 3.ª persona como «hay»: <i>há</i> (presente), <i>houve</i> (perfeito), <i>havia</i> (imperfeito).</div>` },
    { id: "a1-verbos-vocab", titulo: "Vocabulario: verbos con preposición (A1)", html: vocabPrep }
  ];

  const temasA2 = [
    { id: "a2-verbos-pps", titulo: "Pretérito perfeito simples: tabla de verbos",
      html: `<p>${todos.length} verbos frecuentes en <b>pretérito perfeito simples</b>.</p>` + tablaPersonas(todos, "pps") },
    { id: "a2-verbos-imp", titulo: "Pretérito imperfeito: tabla de verbos",
      html: `<p>En imperfeito solo hay 4 irregulares (<i>ser, ter, vir, pôr</i>); el resto es regular.</p>` + tablaPersonas(todos.filter((x) => x.irregular || x.nivel === "A1"), "imp") },
    { id: "a2-verbos-futcond", titulo: "Futuro y condicional: tablas de verbos",
      html: `<p>Se forman sobre el infinitivo. Solo <i>fazer, dizer, trazer</i> (y <i>pôr</i>) cambian la raíz.</p><h4>Futuro</h4>` +
        tablaPersonas(todos.filter((x) => x.nivel === "A1").slice(0, 26), "fut") + `<h4>Condicional</h4>` + tablaPersonas(todos.filter((x) => x.nivel === "A1").slice(0, 26), "cond") },
    { id: "a2-verbos-impv", titulo: "Imperativo: tabla de verbos",
      html: `<p>Formas afirmativas de <i>tu, você, vocês</i> y negativa de <i>tu</i>.</p>` + tablaImperativo(todos) },
    { id: "a2-verbos-part", titulo: "Participios",
      html: `<p>Regulares en <b>-ado / -ido</b>; irregulares marcados en negrita.</p><table class="compacta verbos"><tr><th>Infinitivo</th><th>Particípio</th><th>Infinitivo</th><th>Particípio</th><th>Infinitivo</th><th>Particípio</th></tr>` +
        (() => { let f = ""; for (let i = 0; i < todos.length; i += 3) { f += "<tr>" + [0, 1, 2].map((k) => { const x = todos[i + k]; if (!x) return "<td></td><td></td>"; const irr = !/(ado|ido)$/.test(x.v.part); return `<td>${x.inf}</td><td>${irr ? "<b>" + x.v.part + "</b>" : x.v.part}</td>`; }).join("") + "</tr>"; } return f; })() + `</table>` },
    { id: "a2-verbos-fichas", titulo: "Fichas completas de verbos irregulares",
      html: `<p>Todos los tiempos de A2 para cada verbo irregular.</p>` + irregulares.map(ficha).join("") },
    { id: "a2-verbos-vocab", titulo: "Vocabulario: verbos nuevos de A2",
      html: `<p>Repasa también la tabla de verbos con preposición de A1.</p><h4>Verbos frecuentes de A2</h4><p>${VERBOS.filter((x) => x.nivel === "A2").map((x) => `<b>${x.inf}</b> (${x.es})`).join(" · ")}</p>` }
  ];

  const fichaB1 = (x) =>
    `<h4>${x.inf} <span class="peq">(${x.es})</span></h4><table class="compacta verbos"><tr><th></th><th>Pres. conjuntivo</th><th>Imperf. conjuntivo</th><th>Fut. conjuntivo</th><th>Infinitivo pessoal</th></tr>` +
    PESSOAS.map((p, i) => `<tr><td>${p}</td><td>${x.v.cpres[i]}</td><td>${x.v.cimp[i]}</td><td>${x.v.cfut[i]}</td><td>${x.v.infp[i]}</td></tr>`).join("") + `</table>`;
  const comunes = VERBOS.filter((x) => x.nivel === "A1");
  const temasB1 = [
    { id: "b1-verbos-cpres", titulo: "Presente do conjuntivo: tabla de verbos",
      html: `<p>Formas precedidas de <i>que</i>: <i>que eu fale, que tu fales…</i></p>` + tablaPersonas(todos, "cpres") },
    { id: "b1-verbos-cimp", titulo: "Imperfeito do conjuntivo: tabla de verbos",
      html: `<p>Se forma desde la 3.ª plural del perfeito simples (<i>fizeram → fizesse</i>).</p>` + tablaPersonas(comunes, "cimp") },
    { id: "b1-verbos-cfut", titulo: "Futuro do conjuntivo: tabla de verbos",
      html: `<p>Tras <i>se, quando, enquanto, assim que, quem, onde, como…</i> con valor de futuro.</p>` + tablaPersonas(comunes, "cfut") },
    { id: "b1-verbos-infp", titulo: "Infinitivo pessoal y mais-que-perfeito",
      html: `<p>El infinitivo pessoal es regular en todos los verbos.</p><h4>Infinitivo pessoal</h4>` + tablaPersonas(comunes.slice(0, 20), "infp") +
        `<h4>Mais-que-perfeito composto (ter en imperfeito + particípio)</h4>` + tablaPersonas(comunes.slice(0, 20), "mqp") },
    { id: "b1-verbos-fichas", titulo: "Fichas de verbos irregulares (tiempos de B1)",
      html: `<p>Los tiempos de conjuntivo y el infinitivo pessoal de los verbos irregulares más importantes.</p>` + irregulares.slice(0, 22).map(fichaB1).join("") }
  ];

  const A = window.APUNTES || {};
  if (A.A1) A.A1.bloques.push({ id: "verbos", titulo: "Verbos conjugados", temas: temasA1 });
  if (A.A2) A.A2.bloques.push({ id: "verbos", titulo: "Verbos conjugados", temas: temasA2 });
  if (A.B1) A.B1.bloques.push({ id: "verbos", titulo: "Verbos conjugados", temas: temasB1 });

  /* ══════════════ Conjugador libre: cualquier verbo ══════════════ */
  const quitarTilde = (t) => t.normalize("NFD").replace(/[̀-ͯ]/g, "");
  const PORINF = {}; VERBOS.forEach((x, i) => { PORINF[raiz(x.inf)] = i; });
  // Verbos irregulares que forman familias con prefijos
  const FAMILIAS = {
    fazer: "desfazer refazer satisfazer perfazer contrafazer",
    dizer: "contradizer desdizer predizer bendizer maldizer",
    ter: "manter conter obter deter reter entreter suster abster ater",
    vir: "convir intervir provir sobrevir advir",
    "pôr": "compor propor supor dispor expor impor opor repor depor transpor pospor antepor sobrepor decompor recompor indispor predispor",
    ver: "prever rever antever entrever",
    querer: "bem-querer malquerer",
    valer: "equivaler",
    seguir: "perseguir prosseguir",
    sentir: "consentir pressentir ressentir",
    vestir: "revestir investir",
    pedir: "despedir expedir impedir",
    cobrir: "encobrir recobrir",
    ler: "reler", crer: "descrer",
    conhecer: "reconhecer desconhecer"
  };
  const DERIV = {};
  Object.keys(FAMILIAS).forEach((b) => FAMILIAS[b].split(" ").forEach((d) => { DERIV[d] = b; }));
  function derivado(inf) {
    const base = DERIV[inf];
    if (!base || PORINF[base] === undefined) return null;
    {
      const bTxt = base === "pôr" ? "por" : base;
      {
        const pref = inf.slice(0, -bTxt.length);
        const orig = VERBOS[PORINF[base]].v, v = {};
        Object.keys(orig).forEach((t) => {
          const pon = (f) => {
            const partes = f.split(" ");
            let w = partes[partes.length - 1];
            if (base === "pôr" && (w === "pôr")) w = "por";
            let r = pref + w;
            if (base === "ter" || base === "vir") r = r.replace(/tem$/, "tém").replace(/tens$/, "téns").replace(/vem$/, "vém").replace(/vens$/, "véns");
            partes[partes.length - 1] = r;
            return partes.join(" ");
          };
          v[t] = Array.isArray(orig[t]) ? orig[t].map(pon) : pon(orig[t]);
        });
        if (base === "pôr") { v.infp = [inf, inf + "es", inf, inf + "mos", inf + "em"]; v.ger = pref + "pondo"; }
        return { inf, v, nota: `Se conjuga como <b>${base}</b>.`, irregular: true };
      }
    }
  }
  // Patrones regulares con particularidades
  function patron(inf) {
    let m;
    if ((m = inf.match(/^(.*)ear$/))) {            // passear, pentear, recear…
      const r = m[1];
      return { irr: { pres: `${r}eio ${r}eias ${r}eia ${r}eamos ${r}eiam`, cpres: `${r}eie ${r}eies ${r}eie ${r}eemos ${r}eiem` }, nota: "Verbo en <b>-ear</b>: añade una <i>i</i> en las formas acentuadas en la raíz (<i>passeio</i>)." };
    }
    if ((m = inf.match(/^(.*)uir$/)) && !/(g|q)uir$/.test(inf)) {   // incluir, possuir, distribuir…
      const r = m[1] + "u";
      return { irr: { pres: `${r}o ${r}is ${r}i ${r}ímos ${r}em`, pps: `${r}í ${r}íste ${r}iu ${r}ímos ${r}íram`, imp: `${r}ía ${r}ías ${r}ía ${r}íamos ${r}íam`, part: `${r}ído` }, nota: "Verbo en <b>-uir</b>: terminaciones <i>-uis, -ui</i> y tilde en <i>-uí</i>." };
    }
    if ((m = inf.match(/^(.*)air$/))) {            // atrair, distrair…
      const r = m[1] + "a";
      return { irr: { pres: `${r}io ${r}is ${r}i ${r}ímos ${r}em`, pps: `${r}í ${r}íste ${r}iu ${r}ímos ${r}íram`, imp: `${r}ía ${r}ías ${r}ía ${r}íamos ${r}íam`, part: `${r}ído` }, nota: "Se conjuga como <b>sair</b>." };
    }
    if ((m = inf.match(/^(.*)uzir$/))) {           // introduzir, reduzir…
      const r = m[1] + "uz";
      return { irr: { pres: `${r}o ${r}es ${m[1]}uz ${r}imos ${r}em` }, nota: "Verbo en <b>-uzir</b>: 3.ª persona sin <i>-e</i> (<i>conduz</i>)." };
    }
    if ((m = inf.match(/^(.*)guir$/))) {           // distinguir, extinguir
      return { irr: { pres: `${m[1]}go ${m[1]}gues ${m[1]}gue ${m[1]}guimos ${m[1]}guem` }, nota: "Verbo en <b>-guir</b>: <i>gu → g</i> ante o, a." };
    }
    if ((m = inf.match(/^(.*)e([^aeiou]+)ir$/)) && !/[aeiou]/.test(m[2])) {   // sugerir → sugiro, competir → compito
      const eu = m[1] + "i" + m[2] + "o", st2 = inf.slice(0, -2);
      return { irr: { pres: `${eu} ${st2}es ${st2}e ${st2}imos ${st2}em` }, nota: "Verbo en <b>-ir</b> con <i>e</i> en la raíz: cambia a <i>i</i> en la persona «eu» y en el conjuntivo (como <i>preferir → prefiro</i>)." };
    }
    if ((m = inf.match(/^(.*)o([^aeiou]+)ir$/)) && !/[aeiou]/.test(m[2])) {   // engolir → engulo
      const eu = m[1] + "u" + m[2] + "o", st2 = inf.slice(0, -2);
      return { irr: { pres: `${eu} ${st2}es ${st2}e ${st2}imos ${st2}em` }, nota: "Verbo en <b>-ir</b> con <i>o</i> en la raíz: cambia a <i>u</i> en la persona «eu» (como <i>dormir → durmo</i>)." };
    }
    return null;
  }

  // Busca un infinitivo a partir de una forma conjugada (p. ej. «fiz» → fazer)
  let INDICE = null;
  function indiceFormas() {
    if (INDICE) return INDICE;
    INDICE = {};
    VERBOS.forEach((x) => Object.keys(x.v).forEach((t) => {
      const fs = Array.isArray(x.v[t]) ? x.v[t] : [x.v[t]];
      fs.forEach((f) => { const k = quitarTilde(f.toLowerCase()); (INDICE[k] = INDICE[k] || new Set()).add(raiz(x.inf)); });
    }));
    return INDICE;
  }

  // Índice español → portugués (significados de la lista + verbos del glosario)
  let IDX_ES = null;
  const limpiaEs = (t) => quitarTilde(t.toLowerCase().replace(/\([^)]*\)/g, "").replace(/-?se$/, "").replace(/se$/, (m, o, str) => /(ar|er|ir)se$/.test(str) ? "" : m).trim());
  function indiceEs() {
    if (IDX_ES) return IDX_ES;
    IDX_ES = {};
    const add = (es, pt) => {
      es.split(/[;,/]/).forEach((e) => {
        let k = limpiaEs(e).replace(/^(el|la) /, "");
        k = k.replace(/(ar|er|ir)se$/, "$1");
        if (!/^[a-zñ]+(ar|er|ir)$/.test(k)) return;
        (IDX_ES[k] = IDX_ES[k] || new Set()).add(pt);
      });
    };
    VERBOS.forEach((x) => add(x.es, raiz(x.inf)));
    (window.GLOSARIO || []).forEach((g) => {
      const pt = g.pt.split(/\s*\/\s*/)[0].replace(/-se$/, "");
      if (/^[a-zçãõáéíóúâêô]+(ar|er|ir|ôr)$/.test(pt)) add(g.es, pt);
    });
    return IDX_ES;
  }
  function buscarEs(q) { const k = limpiaEs(q).replace(/(ar|er|ir)se$/, "$1"); const r = indiceEs()[k]; return r ? [...r] : []; }
  // Sugerencias mientras se escribe: portugués y español
  function sugerir(texto, max) {
    const q = quitarTilde((texto || "").toLowerCase().trim());
    if (q.length < 2) return [];
    const out = [], vistos = new Set();
    VERBOS.forEach((x) => { const pt = raiz(x.inf); if (quitarTilde(pt).startsWith(q) && !vistos.has("pt" + pt)) { vistos.add("pt" + pt); out.push({ pt, es: x.es, por: "pt" }); } });
    Object.keys(indiceEs()).forEach((es) => { if (es.startsWith(q)) indiceEs()[es].forEach((pt) => { if (!vistos.has("es" + es + pt)) { vistos.add("es" + es + pt); out.push({ pt, es, por: "es" }); } }); });
    Object.keys(DERIV).forEach((d) => { if (d.startsWith(q) && !vistos.has("pt" + d)) { vistos.add("pt" + d); out.push({ pt: d, es: "como " + DERIV[d], por: "pt" }); } });
    return out.sort((a, b) => (a.por === b.por ? 0 : a.por === "pt" ? -1 : 1) || a.pt.length - b.pt.length).slice(0, max || 8);
  }
  window.VERBOS_SUGERIR = sugerir;

  function conjugarLibre(texto) {
    let q = (texto || "").toLowerCase().trim().replace(/\s+/g, " ");
    if (!q) return null;
    const pronominal = /-se$/.test(q) || / se$/.test(q);
    q = q.replace(/-se$| se$/, "");
    if (q === "por") q = "pôr";
    // 1) verbo de la lista
    if (PORINF[q] !== undefined) {
      const x = VERBOS[PORINF[q]];
      return { inf: q, es: x.es, v: x.v, cat: x.cat, pronominal, nota: "", conocido: true };
    }
    // 1b) verbo escrito en español
    const enEs = buscarEs(q);
    if (enEs.length && PORINF[q] === undefined && !DERIV[q]) {
      if (enEs.length === 1) { const r = conjugarLibre(enEs[0]); if (r && r.v) { r.desdeEs = q; return r; } }
      return { sugerencias: enEs, desdeEs: q };
    }
    // 2) forma conjugada → infinitivo
    const k = quitarTilde(q);
    const idx = indiceFormas();
    if (!/(ar|er|ir|or|ôr)$/.test(q) && idx[k]) return { sugerencias: [...idx[k]], forma: q };
    if (!/(ar|er|ir|ôr|or)$/.test(q)) return { error: "Escribe el verbo en infinitivo (terminado en -ar, -er, -ir o pôr)." };
    // 3) derivado de un irregular
    const d = derivado(q);
    if (d) return { inf: q, es: "", v: d.v, pronominal, nota: d.nota, conocido: false, irregular: true };
    // 4) patrón especial o regular
    const p = patron(q);
    const x = conjugar([q, "", "", p ? p.irr : {}]);
    conjugar(LISTA[0]);
    return { inf: q, es: "", v: x.v, pronominal, nota: p ? p.nota : "Conjugación regular según el modelo.", conocido: false, regularPorRegla: !p };
  }
  // Formas regulares teóricas, para resaltar lo irregular
  function regularTeorico(inf) {
    const x = conjugar([inf, "", "", {}], { puro: true, base: true });
    conjugar(LISTA[0]);
    return x.v;
  }
  window.VERBOS.conjugarLibre = conjugarLibre;
  window.VERBOS.regularTeorico = regularTeorico;
  window.VERBOS.infinitivos = VERBOS.map((x) => raiz(x.inf));
  window.VERBOS.sugerir = sugerir;
})();
