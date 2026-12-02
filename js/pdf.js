/* Generador de PDF propio (sin ventana de impresión) — usa pdf-lib (MIT).
   Maqueta títulos, párrafos con negrita/cursiva, listas, tablas con cabecera repetida,
   cajas de ejemplo/aviso, rejillas, portada con azulejos y cabecera/pie con número de página. */
(function () {
  "use strict";
  if (!window.PDFLib) return;
  const { PDFDocument, StandardFonts, rgb } = window.PDFLib;

  const A4 = [595.28, 841.89];
  const M = { l: 50, r: 50, t: 64, b: 56 };
  const W = A4[0] - M.l - M.r;
  const hex = (h) => rgb(parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255);
  const C = {
    azul: hex("#1d4f91"), azulOsc: hex("#143a6e"), azulClaro: hex("#e8eef8"), azulMedio: hex("#b9c9e4"),
    tinta: hex("#22262b"), gris7: hex("#4a5058"), gris5: hex("#7d858f"), gris3: hex("#d5d9de"), gris1: hex("#f4f5f7"),
    blanco: hex("#ffffff"), crema: hex("#fbfaf5"), verdePT: hex("#046a38"), rojoPT: hex("#da291c"), amarilloPT: hex("#f2c200"),
    rojo: hex("#c62828"), verde: hex("#1f7a45"), verdeClaro: hex("#e3f2ea"), ojoFondo: hex("#fdf4de"), ojoBarra: hex("#c79a1e"),
    ambarOsc: hex("#8a6100"), morado: hex("#7b1fa2"), verdeA1: hex("#2e7d32")
  };
  const NIVEL_COLOR = { A1: C.verdeA1, A2: C.azul, B1: C.morado };

  // Símbolos que no existen en Helvetica: se dibujan con Symbol / ZapfDingbats o se sustituyen
  const SUST = { "⇄": "↔", "⟷": "↔", "−": "-", "‐": "-", "‑": "-", " ": " ", "​": "", "️": "", "✅": "√", "✔": "√", "✓": "√", "❌": "×", "✘": "×", "✗": "×", "✕": "×", "⚠": "!", "ℹ": "i", "📖": "", "✏": "", "🔁": "", "🎓": "", "📥": "", "📄": "", "🌐": "", "🇪🇸": "", "🎧": "", "🔗": "", "⭐": "★", "🏠": "", "🟩": "", "🟥": "", "🟨": "" };

  async function crear(meta) {
    const pdf = await PDFDocument.create();
    pdf.setTitle(meta.titulo || "Apuntes de Portugués");
    pdf.setAuthor("Apuntes de Portugués · EOI");
    pdf.setCreator("Apuntes de Portugués · EOI");
    pdf.setLanguage("pt-PT");
    const F = {
      r: await pdf.embedFont(StandardFonts.Helvetica), b: await pdf.embedFont(StandardFonts.HelveticaBold),
      i: await pdf.embedFont(StandardFonts.HelveticaOblique), bi: await pdf.embedFont(StandardFonts.HelveticaBoldOblique),
      tb: await pdf.embedFont(StandardFonts.TimesRomanBold), tbi: await pdf.embedFont(StandardFonts.TimesRomanBoldItalic),
      sym: await pdf.embedFont(StandardFonts.Symbol), zapf: await pdf.embedFont(StandardFonts.ZapfDingbats)
    };
    return new Doc(pdf, F, meta);
  }

  class Doc {
    constructor(pdf, F, meta) {
      this.pdf = pdf; this.F = F; this.meta = meta || {};
      this.page = null; this.y = 0; this.box = null; this.sinCabecera = new Set();
      this.cache = new Map();
    }
    /* ── páginas ── */
    nuevaPagina(sinCab) {
      this.page = this.pdf.addPage(A4);
      this.y = A4[1] - M.t;
      if (sinCab) this.sinCabecera.add(this.pdf.getPageCount() - 1);
      if (this.box) this.box.cont = true;
      return this.page;
    }
    espacio(h) { if (!this.page || this.y - h < M.b) this.nuevaPagina(); }
    restante() { return this.y - M.b; }

    /* ── fuentes y caracteres ── */
    puede(font, ch) {
      const k = font.name + ch;
      if (this.cache.has(k)) return this.cache.get(k);
      let ok = true;
      try { font.encodeText(ch); font.widthOfTextAtSize(ch, 10); } catch (e) { ok = false; }
      this.cache.set(k, ok);
      return ok;
    }
    fuente(st) {
      if (st.serif) return st.i ? this.F.tbi : this.F.tb;
      return st.b ? (st.i ? this.F.bi : this.F.b) : (st.i ? this.F.i : this.F.r);
    }
    // Divide un texto en segmentos con la fuente adecuada para cada carácter
    segmentos(texto, st) {
      const base = this.fuente(st), out = [];
      let t = "";
      for (const ch0 of [...texto]) {
        let ch = SUST[ch0] !== undefined ? SUST[ch0] : ch0;
        if (!ch) continue;
        for (const c of [...ch]) {
          let f = base;
          if (!this.puede(base, c)) {
            if (this.puede(this.F.sym, c)) f = this.F.sym;
            else if (this.puede(this.F.zapf, c)) f = this.F.zapf;
            else continue;
          }
          const last = out[out.length - 1];
          if (last && last.font === f) last.text += c; else out.push({ text: c, font: f });
        }
      }
      return out;
    }

    /* ── maquetación de texto ── */
    // runs: [{t, b, i, serif, size, color, strike, under, bg}]
    tokens(runs, sizeBase) {
      const toks = [];
      let pegar = false;
      runs.forEach((r) => {
        const size = r.size || sizeBase;
        const partes = String(r.t).split(/(\n|[ \t]+)/);
        partes.forEach((p) => {
          if (!p) return;
          if (p === "\n") { toks.push({ nl: true }); pegar = false; return; }
          const esp = /^[ \t]+$/.test(p);
          const segs = this.segmentos(esp ? " " : p, r).map((sg) => ({ ...sg, size, color: r.color || C.tinta, strike: r.strike, under: r.under, bg: r.bg, w: sg.font.widthOfTextAtSize(sg.text, size) }));
          if (!segs.length) return;
          const w = segs.reduce((a, s) => a + s.w, 0);
          if (!esp && pegar && toks.length && !toks[toks.length - 1].esp && !toks[toks.length - 1].nl) {
            const prev = toks[toks.length - 1]; prev.segs.push(...segs); prev.w += w; prev.size = Math.max(prev.size, size);
          } else toks.push({ segs, w, esp, size });
          pegar = !esp;
        });
      });
      return toks;
    }
    lineas(runs, ancho, sizeBase, interlinea) {
      const toks = this.tokens(runs, sizeBase || 10);
      const lineas = [];
      let cur = [], w = 0;
      const cerrar = () => {
        while (cur.length && cur[cur.length - 1].esp) { w -= cur[cur.length - 1].w; cur.pop(); }
        const size = cur.reduce((a, t) => Math.max(a, t.size), sizeBase || 10);
        lineas.push({ toks: cur, w, h: size * (interlinea || 1.38) });
        cur = []; w = 0;
      };
      toks.forEach((t) => {
        if (t.nl) { cerrar(); return; }
        if (t.esp && !cur.length) return;
        if (w + t.w > ancho && cur.length) cerrar();
        if (t.esp && !cur.length) return;
        if (t.w > ancho) { // palabra larguísima: se parte por caracteres
          t.segs.forEach((sg) => {
            for (const c of [...sg.text]) {
              const cw = sg.font.widthOfTextAtSize(c, sg.size);
              if (w + cw > ancho && cur.length) cerrar();
              cur.push({ segs: [{ ...sg, text: c, w: cw }], w: cw, size: sg.size }); w += cw;
            }
          });
          return;
        }
        cur.push(t); w += t.w;
      });
      if (cur.length || !lineas.length) cerrar();
      return lineas;
    }
    anchoNatural(runs, size) { return this.tokens(runs, size).reduce((a, t) => a + (t.nl ? 0 : t.w), 0); }
    anchoMinimo(runs, size) { return this.tokens(runs, size).reduce((a, t) => Math.max(a, t.esp ? 0 : t.w || 0), 0); }
    pintarLinea(l, x, yBase, page, align, ancho) {
      page = page || this.page;
      let cx = x;
      if (align === "center") cx = x + (ancho - l.w) / 2;
      if (align === "right") cx = x + ancho - l.w;
      l.toks.forEach((t) => t.segs.forEach((sg) => {
        if (sg.bg) page.drawRectangle({ x: cx - 1, y: yBase - sg.size * 0.28, width: sg.w + 2, height: sg.size * 1.18, color: sg.bg });
        page.drawText(sg.text, { x: cx, y: yBase, size: sg.size, font: sg.font, color: sg.color });
        if (sg.strike) page.drawLine({ start: { x: cx, y: yBase + sg.size * 0.3 }, end: { x: cx + sg.w, y: yBase + sg.size * 0.3 }, thickness: 0.7, color: sg.color });
        if (sg.under) page.drawLine({ start: { x: cx, y: yBase - 1.5 }, end: { x: cx + sg.w, y: yBase - 1.5 }, thickness: 0.6, color: sg.color });
        cx += sg.w;
      }));
    }

    /* ── bloques ── */
    // Fondo de caja (ejemplo / aviso) dibujado línea a línea para que se pueda partir entre páginas
    fondoCaja(h) {
      if (!this.box) return;
      const b = this.box;
      this.page.drawRectangle({ x: M.l, y: this.y - h, width: W, height: h, color: b.fondo });
      this.page.drawRectangle({ x: M.l, y: this.y - h, width: 3, height: h, color: b.barra });
    }
    cajaInicio(estilo) {
      const E = { ej: { fondo: C.gris1, barra: C.azul }, ojo: { fondo: C.ojoFondo, barra: C.ojoBarra }, nota: { fondo: C.azulClaro, barra: C.azul }, sol: { fondo: C.verdeClaro, barra: C.verde } }[estilo] || { fondo: C.gris1, barra: C.azul };
      this.espacio(34);
      this.y -= 4;
      this.box = { ...E, estilo };
      this.fondoCaja(6); this.y -= 6;
    }
    cajaFin() {
      if (!this.box) return;
      this.espacio(6);
      this.fondoCaja(6); this.y -= 6;
      this.box = null;
      this.y -= 6;
    }
    parrafo(runs, o = {}) {
      const size = o.size || 10;
      const ind = (o.indent || 0) + (this.box ? 12 : 0);
      const ancho = (o.ancho || W) - ind - (this.box ? 10 : 0);
      const ls = this.lineas(runs, ancho, size, o.interlinea);
      if (o.mantener) this.espacio(Math.min(ls.reduce((a, l) => a + l.h, 0), 120) + (o.mantener || 0));
      ls.forEach((l, k) => {
        this.espacio(l.h);
        this.fondoCaja(l.h);
        const yb = this.y - l.h * 0.76;
        if (k === 0 && o.vineta) {
          const vs = this.lineas([{ t: o.vineta, b: !!o.vinetaB, color: o.vinetaColor || C.azul }], 30, size)[0];
          this.pintarLinea(vs, M.l + ind - (o.vinetaAncho || 12), yb);
        }
        this.pintarLinea(l, M.l + ind, yb, null, o.align, ancho);
        this.y -= l.h;
      });
      this.y -= o.despues !== undefined ? o.despues : 4;
    }
    titulo(texto, nivel, o = {}) {
      const S = { 1: 18, 2: 14, 3: 11.5 }[nivel] || 12;
      const runs = Array.isArray(texto) ? texto.map((r) => ({ ...r, serif: true, size: S, color: o.color || C.azul })) : [{ t: texto, serif: true, size: S, color: o.color || C.azul }];
      const ls = this.lineas(runs, W - (o.derecha ? 90 : 0), S, 1.2);
      const h = ls.reduce((a, l) => a + l.h, 0);
      this.espacio(h + (nivel === 1 ? 70 : 46));
      this.y -= nivel === 1 ? 4 : nivel === 2 ? 8 : 6;
      const yIni = this.y;
      ls.forEach((l) => { this.pintarLinea(l, M.l, this.y - l.h * 0.8); this.y -= l.h; });
      if (o.derecha) {
        const d = this.lineas([{ t: o.derecha, size: 8, color: C.gris5 }], 120, 8)[0];
        this.pintarLinea(d, M.l, yIni - 12, null, "right", W);
      }
      if (nivel === 1) {
        this.y -= 3;
        this.page.drawRectangle({ x: M.l, y: this.y - 2.2, width: W, height: 2.2, color: C.azul });
        this.page.drawRectangle({ x: M.l, y: this.y - 3.6, width: W * 0.4, height: 1.4, color: C.verdePT });
        this.page.drawRectangle({ x: M.l + W * 0.4, y: this.y - 3.6, width: W * 0.6, height: 1.4, color: C.rojoPT });
        this.y -= 12;
      } else if (nivel === 2) {
        this.y -= 2;
        this.page.drawRectangle({ x: M.l, y: this.y - 1, width: W, height: 1, color: C.azulMedio });
        this.y -= 7;
      } else this.y -= 2;
    }
    lista(items, ordenada, inicio) {
      items.forEach((runs, k) => this.parrafo(runs, { indent: ordenada ? 20 : 14, vineta: ordenada ? (inicio || 1) + k + "." : "•", vinetaAncho: ordenada ? 19 : 11, vinetaB: ordenada, despues: 2 }));
      this.y -= 3;
    }
    // filas: [{celdas:[{runs, colspan, th}], cab:bool, clase}] ; o: {size, colorCab, cebra, anchos}
    tabla(filas, o = {}) {
      if (!filas.length) return;
      const size = o.size || 9, pad = 4, ancho = o.ancho || W, x0 = M.l + (o.x || 0);
      const ncol = filas.reduce((a, f) => Math.max(a, f.celdas.reduce((s, c) => s + (c.colspan || 1), 0)), 0);
      // anchos de columna
      let anchos = o.anchos ? o.anchos.map((p) => p * ancho) : null;
      if (!anchos) {
        const nat = new Array(ncol).fill(0), min = new Array(ncol).fill(0);
        filas.forEach((f) => { let c = 0; f.celdas.forEach((cel) => {
          const sp = cel.colspan || 1;
          if (sp === 1) {
            const st = cel.th ? cel.runs.map((r) => ({ ...r, b: true })) : cel.runs;
            nat[c] = Math.max(nat[c], Math.min(this.anchoNatural(st, size) + 2 * pad + 1, ancho * 0.7));
            min[c] = Math.max(min[c], Math.min(this.anchoMinimo(st, size) + 2 * pad + 1, ancho * 0.4));
          }
          c += sp;
        }); });
        const sumN = nat.reduce((a, b) => a + b, 0) || 1, sumM = min.reduce((a, b) => a + b, 0);
        if (sumN <= ancho) anchos = nat.map((n) => n + (ancho - sumN) * (n / sumN));
        else if (sumM >= ancho) anchos = min.map((m) => (m / sumM) * ancho);
        else { const extra = ancho - sumM, dif = nat.map((n, i) => n - min[i]), sumD = dif.reduce((a, b) => a + b, 0) || 1; anchos = min.map((m, i) => m + extra * (dif[i] / sumD)); }
      }
      const posX = [x0]; anchos.forEach((a, i) => posX.push(posX[i] + a));
      const prep = (f) => {
        let c = 0;
        const cel = f.celdas.map((cel) => {
          const sp = cel.colspan || 1, w = posX[c + sp] - posX[c];
          const runs = cel.th ? cel.runs.map((r) => ({ ...r, b: true, color: o.colorTxtCab || C.blanco })) : cel.runs;
          const ls = this.lineas(runs, w - 2 * pad, size, 1.3);
          const r = { x: posX[c], w, ls, h: ls.reduce((a, l) => a + l.h, 0) + 2 * pad - 1, th: cel.th, fondo: cel.fondo };
          c += sp; return r;
        });
        return { f, cel, h: Math.max(...cel.map((x) => x.h), size + 2 * pad) };
      };
      const filasP = filas.map(prep);
      const cabs = filasP.filter((p) => p.f.cab);
      const hCab = cabs.reduce((a, p) => a + p.h, 0);
      const pintarFila = (p, idx) => {
        const yTop = this.y;
        const esCab = p.f.cab;
        p.cel.forEach((c) => {
          let fondo = c.fondo || (esCab || c.th ? (o.colorCab || C.azul) : (o.cebra !== false && idx % 2 === 1 ? C.gris1 : null));
          if (p.f.fondo) fondo = p.f.fondo;
          if (fondo) this.page.drawRectangle({ x: c.x, y: yTop - p.h, width: c.w, height: p.h, color: fondo });
          this.page.drawRectangle({ x: c.x, y: yTop - p.h, width: c.w, height: p.h, borderColor: esCab ? (o.colorCab || C.azul) : C.gris3, borderWidth: 0.5 });
          let yy = yTop - pad + 1;
          c.ls.forEach((l) => { this.pintarLinea(l, c.x + pad, yy - l.h * 0.78); yy -= l.h; });
        });
        this.y -= p.h;
      };
      this.y -= 3;
      this.espacio(hCab + (filasP.find((p) => !p.f.cab) || { h: 0 }).h + 2);
      let idx = 0;
      filasP.forEach((p) => {
        if (p.f.cab) { pintarFila(p, 0); return; }
        if (this.y - p.h < M.b) { this.nuevaPagina(); cabs.forEach((c) => pintarFila(c, 0)); }
        pintarFila(p, idx++);
      });
      this.y -= o.despues !== undefined ? o.despues : 9;
    }
    // Rejilla de minitablas (conjugador): items [{titulo, etiqueta, colorEtiqueta, filas:[[a, b, rojo]]}]
    rejilla(items, cols) {
      const gap = 8, cw = (W - gap * (cols - 1)) / cols, pad = 4, size = 8.6;
      for (let k = 0; k < items.length; k += cols) {
        const fila = items.slice(k, k + cols).map((it) => {
          const tit = this.lineas([{ t: it.titulo, serif: true, size: 9.5, color: C.azul }], cw - 2 * pad - 26, 9.5, 1.2);
          const filas = it.filas.map(([a, b, rojo]) => {
            const la = this.lineas([{ t: a, size: 7.8, color: C.gris5 }], cw * 0.34 - pad, 7.8, 1.25);
            const lb = this.lineas([{ t: b, size, b: !!rojo, color: rojo ? C.rojo : C.tinta }], cw * 0.66 - 2 * pad, size, 1.25);
            return { la, lb, h: Math.max(la.reduce((s, l) => s + l.h, 0), lb.reduce((s, l) => s + l.h, 0)) + 4 };
          });
          const hTit = tit.reduce((s, l) => s + l.h, 0) + 2 * pad;
          return { it, tit, filas, hTit, h: hTit + filas.reduce((s, f) => s + f.h, 0) + 2 };
        });
        const h = Math.max(...fila.map((f) => f.h));
        this.espacio(h + 4);
        fila.forEach((f, j) => {
          const x = M.l + j * (cw + gap);
          let y = this.y;
          this.page.drawRectangle({ x, y: y - f.hTit, width: cw, height: f.hTit, color: C.azulClaro });
          let yy = y - pad;
          f.tit.forEach((l) => { this.pintarLinea(l, x + pad, yy - l.h * 0.8); yy -= l.h; });
          if (f.it.etiqueta) {
            const col = f.it.colorEtiqueta || C.azul, tw = this.F.b.widthOfTextAtSize(f.it.etiqueta, 7) + 6;
            this.page.drawRectangle({ x: x + cw - tw - 4, y: y - pad - 10, width: tw, height: 10, color: col });
            this.page.drawText(f.it.etiqueta, { x: x + cw - tw - 1, y: y - pad - 7.6, size: 7, font: this.F.b, color: C.blanco });
          }
          y -= f.hTit;
          f.filas.forEach((r, ri) => {
            if (ri % 2 === 1) this.page.drawRectangle({ x, y: y - r.h, width: cw, height: r.h, color: C.gris1 });
            let ya = y - 2; r.la.forEach((l) => { this.pintarLinea(l, x + pad, ya - l.h * 0.8); ya -= l.h; });
            let yb = y - 2; r.lb.forEach((l) => { this.pintarLinea(l, x + cw * 0.34, yb - l.h * 0.8); yb -= l.h; });
            y -= r.h;
          });
          this.page.drawRectangle({ x, y: this.y - f.h, width: cw, height: f.h, borderColor: C.gris3, borderWidth: 0.6 });
        });
        this.y -= h + gap;
      }
    }
    separador(h) { this.y -= h || 8; }

    /* ── decoración ── */
    azulejo(page, x, yTop, s, color) {
      const sc = s / 60, o = { x, y: yTop, scale: sc };
      page.drawRectangle({ x, y: yTop - s, width: s, height: s, color: C.crema });
      page.drawSvgPath("M41 30 A11 11 0 1 0 19 30 A11 11 0 1 0 41 30 M30 0 V8 M30 52 V60 M0 30 H8 M52 30 H60 M0 0 Q15 15 0 30 M60 0 Q45 15 60 30 M0 60 Q15 45 0 30 M60 60 Q45 45 60 30", { ...o, borderColor: color, borderWidth: 2 * sc * 1.6 });
      page.drawSvgPath("M30 19 Q34 26 30 30 Q26 26 30 19 Z M30 41 Q34 34 30 30 Q26 34 30 41 Z M19 30 Q26 34 30 30 Q26 26 19 30 Z M41 30 Q34 34 30 30 Q34 26 41 30 Z", { ...o, color });
      ["M0 0 L4 0 A4 4 0 0 1 0 4 Z", "M60 0 L60 4 A4 4 0 0 1 56 0 Z", "M0 60 L0 56 A4 4 0 0 1 4 60 Z", "M60 60 L56 60 A4 4 0 0 1 60 56 Z"].forEach((d) => page.drawSvgPath(d, { ...o, color }));
    }
    franjaAzulejos(page, yTop, filas, s) {
      const n = Math.ceil(A4[0] / s);
      for (let f = 0; f < filas; f++) for (let k = 0; k < n; k++) this.azulejo(page, k * s, yTop - f * s, s, C.azul);
    }
    portada(o) {
      const p = this.nuevaPagina(true);
      p.drawRectangle({ x: 0, y: 0, width: A4[0], height: A4[1], color: C.crema });
      this.franjaAzulejos(p, A4[1], 3, 44);
      p.drawRectangle({ x: 0, y: A4[1] - 132 - 6, width: A4[0], height: 6, color: C.azul });
      p.drawRectangle({ x: 0, y: A4[1] - 132 - 12, width: A4[0] * 0.4, height: 6, color: C.verdePT });
      p.drawRectangle({ x: A4[0] * 0.4, y: A4[1] - 132 - 12, width: A4[0] * 0.6, height: 6, color: C.rojoPT });
      let y = A4[1] * 0.6;
      const centro = (txt, font, size, color, dy) => {
        const t = this.lineas([{ t: txt, size, serif: font === "serif", b: font === "b", color }], W, size, 1.25);
        t.forEach((l) => { this.pintarLinea(l, M.l, y - l.h * 0.8, p, "center", W); y -= l.h; });
        y -= dy || 0;
      };
      if (o.antetitulo) centro(o.antetitulo.toUpperCase(), "b", 10, C.gris5, 8);
      centro(o.titulo, "serif", 34, C.azul, 6);
      if (o.subtitulo) centro(o.subtitulo, "r", 15, C.gris7, 18);
      p.drawRectangle({ x: A4[0] / 2 - 70, y: y, width: 56, height: 4, color: C.verdePT });
      p.drawRectangle({ x: A4[0] / 2 - 14, y: y, width: 70, height: 4, color: C.rojoPT });
      y -= 26;
      (o.lineas || []).forEach((t) => centro(t, "r", 11, C.gris7, 2));
      this.franjaAzulejos(p, 44 * 2, 2, 44);
      this.y = M.b; // fuerza página nueva en el siguiente bloque
    }
    async guardar(nombre) {
      const pages = this.pdf.getPages(), n = pages.length;
      pages.forEach((p, i) => {
        if (this.sinCabecera.has(i)) return;
        p.drawRectangle({ x: 0, y: A4[1] - 5, width: A4[0] * 0.4, height: 5, color: C.verdePT });
        p.drawRectangle({ x: A4[0] * 0.4, y: A4[1] - 5, width: A4[0] * 0.6, height: 5, color: C.rojoPT });
        const izq = this.meta.cabecera || "Apuntes de Portugués · EOI";
        p.drawText(izq, { x: M.l, y: A4[1] - 30, size: 8, font: this.F.b, color: C.azul });
        if (this.meta.cabeceraDer) {
          const t = this.segmentos(this.meta.cabeceraDer, {}).map((s) => s.text).join("");
          p.drawText(t, { x: A4[0] - M.r - this.F.r.widthOfTextAtSize(t, 8), y: A4[1] - 30, size: 8, font: this.F.r, color: C.gris5 });
        }
        p.drawLine({ start: { x: M.l, y: A4[1] - 36 }, end: { x: A4[0] - M.r, y: A4[1] - 36 }, thickness: 0.5, color: C.gris3 });
        p.drawLine({ start: { x: M.l, y: 38 }, end: { x: A4[0] - M.r, y: 38 }, thickness: 0.5, color: C.gris3 });
        const pag = `${i + 1} / ${n}`;
        p.drawText(pag, { x: A4[0] - M.r - this.F.b.widthOfTextAtSize(pag, 8), y: 26, size: 8, font: this.F.b, color: C.azul });
        p.drawText("Português europeu", { x: M.l, y: 26, size: 8, font: this.F.i, color: C.gris5 });
      });
      const bytes = await this.pdf.save();
      const blob = new Blob([bytes], { type: "application/pdf" });
      descargarBlob(blob, nombre);
      return blob;
    }
  }

  function descargarBlob(blob, nombre) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = nombre.replace(/[\\/:*?"<>|]/g, "-") + ".pdf";
    document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 4000);
    window.__ultimoPdf = blob; // para pruebas
  }

  /* ═════════════ HTML → bloques ═════════════ */
  function inlineRuns(node, st, out) {
    out = out || [];
    st = st || {};
    node.childNodes.forEach((n) => {
      if (n.nodeType === 3) { const t = n.nodeValue.replace(/\s+/g, " "); if (t) out.push({ ...st, t }); return; }
      if (n.nodeType !== 1) return;
      const tag = n.tagName, cl = n.classList;
      if (tag === "BR") { out.push({ ...st, t: "\n" }); return; }
      if (tag === "BUTTON" || tag === "INPUT" && !cl.contains("resp")) return;
      if (tag === "INPUT" || cl.contains("hueco")) { out.push({ ...st, t: " ______________ ", color: C.gris5 }); return; }
      const s2 = { ...st };
      if (tag === "B" || tag === "STRONG") s2.b = true;
      if (tag === "I" || tag === "EM") s2.i = true;
      if (tag === "S" || tag === "DEL") { s2.strike = true; s2.color = C.rojo; }
      if (tag === "U") s2.under = true;
      if (tag === "SMALL" || cl.contains("peq")) s2.size = (st.size || 10) * 0.88;
      if (cl.contains("f-irr")) { s2.b = true; s2.color = C.rojo; }
      if (cl.contains("sol")) { s2.b = true; s2.color = C.verde; }
      if (cl.contains("gris")) s2.color = C.gris5;
      inlineRuns(n, s2, out);
    });
    return out;
  }
  const limpiarRuns = (runs) => {
    // quita espacios iniciales y finales
    while (runs.length && /^\s*$/.test(runs[0].t) && runs[0].t !== "\n") runs.shift();
    while (runs.length && /^\s*$/.test(runs[runs.length - 1].t) && runs[runs.length - 1].t !== "\n") runs.pop();
    if (runs.length) { runs[0] = { ...runs[0], t: runs[0].t.replace(/^\s+/, "") }; const k = runs.length - 1; runs[k] = { ...runs[k], t: runs[k].t.replace(/\s+$/, "") }; }
    return runs;
  };
  const BLOQUE = new Set(["P", "H1", "H2", "H3", "H4", "UL", "OL", "TABLE", "DIV", "SECTION", "ARTICLE"]);
  function tablaDesdeHTML(tb) {
    const filas = [];
    tb.querySelectorAll("tr").forEach((tr) => {
      const celdas = [...tr.children].filter((c) => c.tagName === "TD" || c.tagName === "TH").map((c) => ({ runs: limpiarRuns(inlineRuns(c)), colspan: +c.getAttribute("colspan") || 1, th: c.tagName === "TH" }));
      if (!celdas.length) return;
      filas.push({ celdas, cab: celdas.every((c) => c.th) });
    });
    return filas;
  }
  function htmlABloques(raiz) {
    const bloques = [];
    let buf = [];
    const vaciar = () => { const r = limpiarRuns(buf); if (r.length) bloques.push({ tipo: "p", runs: r }); buf = []; };
    raiz.childNodes.forEach((n) => {
      if (n.nodeType === 3) { if (n.nodeValue.trim()) buf.push({ t: n.nodeValue.replace(/\s+/g, " ") }); return; }
      if (n.nodeType !== 1) return;
      const tag = n.tagName, cl = n.classList;
      if (tag === "BUTTON" || cl.contains("conj-acciones") || cl.contains("conj-aviso") || cl.contains("leyenda") || cl.contains("no-pdf")) return;
      if (!BLOQUE.has(tag)) { inlineRuns({ childNodes: [n] }, {}, buf); return; }
      vaciar();
      if (/^H[1-4]$/.test(tag)) bloques.push({ tipo: "h", nivel: tag === "H1" || (tag === "H2" && n.closest(".conj-cab")) ? 1 : tag === "H4" ? 3 : 2, runs: limpiarRuns(inlineRuns(n)) });
      else if (tag === "P") { const r = limpiarRuns(inlineRuns(n, cl.contains("peq") ? { size: 8.8, color: C.gris7 } : {})); if (r.length) bloques.push({ tipo: "p", runs: r }); }
      else if (tag === "UL" || tag === "OL") bloques.push({ tipo: "lista", ord: tag === "OL", inicio: +n.getAttribute("start") || 1, items: [...n.children].filter((li) => li.tagName === "LI").map((li) => limpiarRuns(inlineRuns(li))) });
      else if (tag === "TABLE") bloques.push({ tipo: "tabla", filas: tablaDesdeHTML(n), compacta: cl.contains("compacta") || cl.contains("verbos") });
      else if (cl.contains("ej") || cl.contains("ojo")) bloques.push({ tipo: "caja", estilo: cl.contains("ojo") ? "ojo" : "ej", bloques: htmlABloques(n) });
      else if (cl.contains("conj-grid")) {
        bloques.push({ tipo: "rejilla", items: [...n.querySelectorAll(".conj-tiempo")].map((d) => {
          const h = d.querySelector("h4"), tag2 = h.querySelector(".niv");
          const tit = [...h.childNodes].filter((x) => x.nodeType === 3).map((x) => x.nodeValue).join("").trim();
          return { titulo: tit, etiqueta: tag2 ? tag2.textContent : "", colorEtiqueta: tag2 ? NIVEL_COLOR[tag2.textContent] : null,
            filas: [...d.querySelectorAll("tr")].map((tr) => { const td = tr.querySelectorAll("td"); return [td[0].textContent, td[1].textContent, !!td[1].querySelector(".f-irr")]; }) };
        }) });
      }
      else if (cl.contains("conj-formas")) bloques.push({ tipo: "p", runs: [...n.children].flatMap((sp, k) => [{ t: (k ? "     " : "") + (sp.querySelector("b") || {}).textContent + " ", b: true, size: 8, color: C.azul }, { t: [...sp.childNodes].filter((x) => x.nodeType === 3).map((x) => x.nodeValue).join("").trim(), size: 10.5 }]) });
      else bloques.push(...htmlABloques(n));
    });
    vaciar();
    return bloques;
  }
  function pintarBloques(doc, bloques) {
    bloques.forEach((b) => {
      if (b.tipo === "h") doc.titulo(b.runs, b.nivel);
      else if (b.tipo === "p") doc.parrafo(b.runs, { mantener: 0 });
      else if (b.tipo === "lista") doc.lista(b.items, b.ord, b.inicio);
      else if (b.tipo === "tabla") doc.tabla(b.filas, { size: b.compacta ? 8.4 : 9 });
      else if (b.tipo === "caja") {
        // si la caja solo tiene texto, va entera con fondo; si tiene tablas, se dibuja sin fondo
        if (b.bloques.some((x) => x.tipo === "tabla")) pintarBloques(doc, b.bloques);
        else {
          doc.cajaInicio(b.estilo);
          b.bloques.forEach((x, k) => {
            const runs = x.runs ? x.runs.map((r) => (b.estilo === "ej" && !r.color ? { ...r, i: r.i !== undefined ? r.i : true } : r)) : null;
            if (x.tipo === "p") doc.parrafo(runs, { despues: k === b.bloques.length - 1 ? 0 : 3 });
            else if (x.tipo === "lista") doc.lista(x.items, x.ord, x.inicio);
          });
          doc.cajaFin();
        }
      } else if (b.tipo === "rejilla") doc.rejilla(b.items, 3);
    });
  }
  const htmlEl = (html) => { const d = document.createElement("div"); d.innerHTML = html; return d; };

  /* ═════════════ Documentos ═════════════ */
  // temas: [{nivel, bloque, titulo, html}]
  async function apuntes(o) {
    const doc = await crear({ titulo: "Apuntes de Portugués", cabeceraDer: "Nível " + o.niveles.join(" · ") });
    const fecha = new Date().toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" });
    if (o.portada) doc.portada({ antetitulo: "Escola Oficial de Idiomas", titulo: "Apuntes de Portugués", subtitulo: "Nível " + o.niveles.join(" · ") + " · Português europeu", lineas: [o.temas.length + " temas", fecha] });
    if (o.indice) {
      doc.nuevaPagina();
      doc.titulo("Índice", 1);
      let num = 0, grupo = "";
      o.temas.forEach((t) => {
        const g = t.nivel + " · " + t.bloque;
        if (g !== grupo) { grupo = g; doc.titulo(g, 3); }
        num++;
        doc.parrafo([{ t: num + ".  ", b: true, color: C.azul }, { t: t.titulo }], { indent: 6, despues: 1.5 });
      });
    }
    let num = 0;
    for (const t of o.temas) {
      num++;
      if (!doc.page || o.salto || num === 1 || doc.restante() < 160) doc.nuevaPagina();
      else doc.separador(14);
      doc.titulo((o.indice ? num + ". " : "") + t.titulo, 1, { derecha: t.nivel + " · " + t.bloque });
      pintarBloques(doc, htmlABloques(htmlEl(t.html)));
    }
    return doc.guardar(o.nombre || "Apuntes de Portugues " + o.niveles.join("-"));
  }

  // lote: {secciones:[{titulo, nivel, inst, items:[{p, s}]}], niveles}
  async function ejercicios(lote) {
    const doc = await crear({ titulo: "Exercícios de revisão", cabecera: "Exercícios de revisão", cabeceraDer: "Nível " + lote.niveles.join(" · ") });
    const total = lote.secciones.reduce((a, s) => a + s.items.length, 0);
    doc.nuevaPagina();
    doc.titulo("Exercícios de revisão", 1);
    doc.parrafo([{ t: `Português europeu · Nível ${lote.niveles.join(" · ")} · ${total} perguntas`, color: C.gris7 }, { t: "            Data: ____________________", color: C.gris7 }], { despues: 10 });
    let num = 0;
    lote.secciones.forEach((sec, si) => {
      doc.titulo([{ t: si + 1 + ". " }, { t: sec.titulo }], 2);
      doc.parrafo([{ t: sec.inst, i: true, color: C.gris7 }, { t: "   (" + sec.nivel + ")", size: 8, color: C.gris5 }], { despues: 6 });
      sec.items.forEach((it) => {
        num++;
        const html = it.p.includes("___") ? it.p.replace(/___/g, '<span class="hueco"></span>') : it.p + ' <span class="hueco"></span>';
        doc.parrafo(limpiarRuns(inlineRuns(htmlEl(html))), { indent: 22, vineta: num + ".", vinetaB: true, vinetaAncho: 21, interlinea: 1.9, despues: 2.5 });
      });
      doc.separador(6);
    });
    // Hoja de soluciones aparte
    doc.nuevaPagina();
    doc.titulo("Soluções", 1);
    num = 0;
    lote.secciones.forEach((sec, si) => {
      doc.titulo([{ t: si + 1 + ". " }, { t: sec.titulo }], 3);
      const runs = [];
      sec.items.forEach((it, k) => { num++; runs.push({ t: num + ". ", b: true, color: C.azul }, { t: it.s, color: C.verde }, { t: k < sec.items.length - 1 ? "     " : "" }); });
      doc.parrafo(runs, { size: 9.5, interlinea: 1.5 });
    });
    return doc.guardar("Exercicios Portugues " + lote.niveles.join("-"));
  }

  // grupos: [{titulo, desc, color, cab:[], filas:[[...]], motivo:bool}]
  async function verbos(o) {
    const doc = await crear({ titulo: o.titulo, cabecera: "Tabelas de verbos · " + o.titulo, cabeceraDer: "Nível " + o.nivel });
    doc.nuevaPagina();
    doc.titulo(o.titulo, 1);
    doc.parrafo([{ t: o.subtitulo, color: C.gris7 }], { despues: 6 });
    o.grupos.forEach((g, k) => {
      if (k > 0) doc.nuevaPagina();
      const col = { reg: C.azul, irr: C.rojo, esp: C.ambarOsc }[g.clase] || C.azul;
      doc.titulo([{ t: g.titulo + "  " }, { t: "(" + g.filas.length + ")", size: 11 }], 2, { color: col });
      doc.parrafo([{ t: g.desc, i: true, color: C.gris7, size: 9 }], { despues: 4 });
      const filas = [{ cab: true, celdas: g.cab.map((c) => ({ runs: [{ t: c }], th: true })) }].concat(g.filas.map((f) => ({ celdas: f.map((c, i) => ({ runs: [i === 0 ? { t: c, b: true } : i === 1 && g.conEs ? { t: c, i: true, color: C.gris7, size: 7.8 } : (g.motivo && i === f.length - 1) ? { t: c, size: 7.6, color: C.ambarOsc } : { t: c }] })) })));
      doc.tabla(filas, { size: 8.2, colorCab: col });
    });
    return doc.guardar(o.nombre);
  }

  // Conjugación: se pasa el HTML ya generado por el conjugador
  async function conjugacion(o) {
    const doc = await crear({ titulo: "Conjugação: " + o.inf, cabecera: "Conjugador · Apuntes de Portugués", cabeceraDer: o.inf });
    doc.nuevaPagina();
    pintarBloques(doc, htmlABloques(htmlEl(o.html)));
    return doc.guardar("Conjugacao " + o.inf);
  }

  window.PDFGen = { apuntes, ejercicios, verbos, conjugacion, disponible: true };
})();
