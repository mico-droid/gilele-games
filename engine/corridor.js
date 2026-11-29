// CORREDOR — peça genérica do motor (qualquer jogo de percurso: trilha escolar, treinamento,
// obby guiado). Fecha o mundo aberto num caminho com clareiras, cercado por uma cerca viva
// (moitas + mourões de madeira) com colisão alta o bastante para ninguém pular por cima.
// A criança continua VENDO o que vem pela frente (a cerca é baixa para a câmera), mas só
// chega lá passando pelos portões. Nasce desligado: só existe se o jogo chamar.
//
//   const corr = createCorridor(world, phys, { caminho: CURVA, largura: 9,
//                                             pontos: [[x, z, r], …], heightAt: sc.heightAt });
//   corr.portao(x, z, ry, larguraDoPortao);   // fecha a linha do portão de parede a parede
//   corr.construir();                          // monta cerca e colisão (uma vez)
//   corr.dentro(x, z)                          // true se o ponto é andável
//
// Como funciona: uma grade de 1 m marca o que é andável — a faixa do caminho, um círculo em
// volta de cada ponto pedido e uma ligação de cada ponto até o caminho (nenhuma clareira fica
// ilhada). Toda célula NÃO andável vizinha de uma andável vira parede.
import * as THREE from "./three.js";
import { getMat, GEO } from "./core.js";

const FOLHA = ["#4f7a34", "#5c8a3a", "#3f6b2c", "#6b9440"];

export function createCorridor(world, phys, o = {}) {
  const {
    caminho = [], largura = 9, pontos = [], grupos = [], ligacao = 4.5, altura = 5, bloquear = true,
    heightAt = () => 0, folhas = FOLHA, mourao = "#7a5230", leve = THREE.GFX && THREE.GFX.level === 0,
  } = o;
  // caminho suavizado igual ao sc.path (CatmullRom), amostrado a cada ~1 m
  const curva = caminho.length >= 2 ? new THREE.CatmullRomCurve3(caminho.map(([x, z]) => new THREE.Vector3(x, 0, z))) : null;
  const linha = [];
  if (curva) { const n = Math.ceil(curva.getLength()); for (let i = 0; i <= n; i++) { const p = curva.getPoint(i / n); linha.push([p.x, p.z]); } }

  // limites da grade
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  const cresce = (x, z, r) => { x0 = Math.min(x0, x - r); x1 = Math.max(x1, x + r); z0 = Math.min(z0, z - r); z1 = Math.max(z1, z + r); };
  linha.forEach(([x, z]) => cresce(x, z, largura));
  pontos.forEach(([x, z, r = 3]) => cresce(x, z, r + 2));
  grupos.forEach((gr) => gr.forEach(([x, z, r = 3]) => cresce(x, z, r + 2)));
  x0 = Math.floor(x0) - 3; z0 = Math.floor(z0) - 3; x1 = Math.ceil(x1) + 3; z1 = Math.ceil(z1) + 3;
  const W = x1 - x0, D = z1 - z0;
  const anda = new Uint8Array(W * D);       // 1 = andável
  const fecha = new Uint8Array(W * D);      // 1 = parede extra (linha dos portões)
  const porta = new Uint8Array(W * D);      // 1 = vão do portão (fechado até abrir; só para o teste)
  const id = (i, k) => k * W + i;
  const cx = (i) => x0 + i + 0.5, cz = (k) => z0 + k + 0.5;
  const ci = (x) => Math.floor(x - x0), ck = (z) => Math.floor(z - z0);

  /** Pinta um círculo andável. */
  function disco(x, z, r) {
    for (let k = Math.max(0, ck(z - r)); k <= Math.min(D - 1, ck(z + r)); k++)
      for (let i = Math.max(0, ci(x - r)); i <= Math.min(W - 1, ci(x + r)); i++)
        if ((cx(i) - x) ** 2 + (cz(k) - z) ** 2 <= r * r) anda[id(i, k)] = 1;
  }
  /** Pinta uma faixa andável entre dois pontos. */
  function faixa(ax, az, bx, bz, r) {
    const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 0.5));
    for (let s = 0; s <= n; s++) disco(ax + (bx - ax) * s / n, az + (bz - az) * s / n, r);
  }
  /**
   * Clareira de um GRUPO (uma parada inteira): o fecho convexo dos pontos + o pedaço do
   * caminho mais perto de cada um, engordado pelo raio. Convexo de propósito: a seta aponta
   * em linha reta, e clareira com "dedos" deixava cerca entre a criança e o alvo.
   */
  function convexo(pts, r) {
    if (!pts.length) return;
    const ps = pts.map((p) => [p[0], p[1]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo = [], hi = [];
    for (const p of ps) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
    for (const p of ps.slice().reverse()) { while (hi.length >= 2 && cr(hi[hi.length - 2], hi[hi.length - 1], p) <= 0) hi.pop(); hi.push(p); }
    const h = lo.slice(0, -1).concat(hi.slice(0, -1));
    let bx0 = Infinity, bx1 = -Infinity, bz0 = Infinity, bz1 = -Infinity;
    h.forEach(([x, z]) => { bx0 = Math.min(bx0, x); bx1 = Math.max(bx1, x); bz0 = Math.min(bz0, z); bz1 = Math.max(bz1, z); });
    for (let k = Math.max(0, ck(bz0 - r)); k <= Math.min(D - 1, ck(bz1 + r)); k++)
      for (let i = Math.max(0, ci(bx0 - r)); i <= Math.min(W - 1, ci(bx1 + r)); i++) {
        const px = cx(i), pz = cz(k);
        let inside = h.length >= 3, md = Infinity;
        for (let a = 0; a < h.length; a++) {
          const A = h[a], B = h[(a + 1) % h.length];
          if (h.length >= 3 && cr(A, B, [px, pz]) < 0) inside = false;
          const dx = B[0] - A[0], dz = B[1] - A[1], L2 = dx * dx + dz * dz || 1;
          const t = Math.max(0, Math.min(1, ((px - A[0]) * dx + (pz - A[1]) * dz) / L2));
          md = Math.min(md, Math.hypot(px - A[0] - t * dx, pz - A[1] - t * dz));
        }
        if (inside || md <= r) anda[id(i, k)] = 1;
      }
  }
  const pertoDoCaminho = (x, z) => { let m = null, md = Infinity; for (const p of linha) { const d = (p[0] - x) ** 2 + (p[1] - z) ** 2; if (d < md) { md = d; m = p; } } return m; };
  for (const gr of grupos) {
    const pts = [];
    gr.forEach(([x, z]) => { pts.push([x, z]); const m = pertoDoCaminho(x, z); if (m) pts.push(m); });
    convexo(pts, Math.max(2.5, ...gr.map((p) => p[2] ?? 3)) * 0.6 + 1.2);
    gr.forEach(([x, z, r = 3]) => disco(x, z, r));
  }
  for (let s = 0; s < linha.length - 1; s++) faixa(linha[s][0], linha[s][1], linha[s + 1][0], linha[s + 1][1], largura / 2);
  for (const [x, z, r = 3] of pontos) {
    disco(x, z, r);
    // liga ao ponto mais perto do caminho: clareira nunca fica ilhada atrás da cerca
    let m = null, md = Infinity;
    for (const p of linha) { const d = (p[0] - x) ** 2 + (p[1] - z) ** 2; if (d < md) { md = d; m = p; } }
    if (m) faixa(x, z, m[0], m[1], ligacao / 2);
  }

  const dentro = (x, z) => { const i = ci(x), k = ck(z); return i >= 0 && k >= 0 && i < W && k < D && !!anda[id(i, k)] && !fecha[id(i, k)]; };
  let feito = false;
  const api = {
    dentro,
    /**
     * Fecha a linha de um portão: a partir das pontas do portão, segue pelo eixo dele dos dois
     * lados até achar a cerca, e marca tudo como parede. Assim o portão sempre vai de parede a
     * parede, mesmo onde o corredor alarga numa clareira.
     */
    portao(x, z, ry = 0, larg = 5) {
      const ax = Math.cos(ry), az = -Math.sin(ry);   // eixo do portão (largura)
      for (let d = -larg / 2; d <= larg / 2; d += 0.5) { const i = ci(x + ax * d), k = ck(z + az * d); if (i >= 0 && k >= 0 && i < W && k < D) porta[id(i, k)] = 1; }
      for (const lado of [-1, 1]) {
        for (let d = larg / 2 + 0.6; d < 60; d += 0.5) {
          const px = x + ax * d * lado, pz = z + az * d * lado;
          const i = ci(px), k = ck(pz);
          if (i < 0 || k < 0 || i >= W || k >= D || !anda[id(i, k)]) break;
          fecha[id(i, k)] = 1;
          // portão na diagonal: engrossa 1 célula para a escada de células não deixar fresta
          if (Math.abs(ax) > 0.05 && Math.abs(az) > 0.05) {
            const ni = ci(px - az), nk = ck(pz + ax);
            if (ni >= 0 && nk >= 0 && ni < W && nk < D && anda[id(ni, nk)]) fecha[id(ni, nk)] = 1;
          }
        }
      }
      return api;
    },
    /** Monta a cerca viva e a colisão. Chamar uma vez, depois dos portões. */
    construir() {
      if (feito) return api; feito = true;
      const parede = new Uint8Array(W * D);
      for (let k = 0; k < D; k++) for (let i = 0; i < W; i++) {
        const j = id(i, k);
        if (fecha[j]) { parede[j] = 1; continue; }
        if (anda[j]) continue;
        // vizinho andável (8 direções: fecha as quinas)
        let viz = false;
        for (let dk = -1; dk <= 1 && !viz; dk++) for (let di = -1; di <= 1; di++) {
          const a = i + di, b = k + dk;
          if (a >= 0 && b >= 0 && a < W && b < D && anda[id(a, b)] && !fecha[id(a, b)]) { viz = true; break; }
        }
        if (viz) parede[j] = 1;
      }
      // colisão: junta células seguidas da mesma linha numa caixa só (menos caixas na física).
      // bloquear: false → a cerca é só INDICATIVA (a criança pode sair e explorar o cenário).
      let caixas = 0;
      for (let k = 0; bloquear && k < D; k++) {
        let i = 0;
        while (i < W) {
          if (!parede[id(i, k)]) { i++; continue; }
          let f = i; while (f < W && parede[id(f, k)]) f++;
          phys.addBox({ x: x0 + (i + f) / 2, y: altura / 2, z: cz(k), w: f - i, h: altura, d: 1, mesh: false, corredor: true });
          caixas++; i = f;
        }
      }
      // visual: moitas (InstancedMesh, 1 desenho só) + mourões de madeira de vez em quando
      const lista = [];
      for (let k = 0; k < D; k++) for (let i = 0; i < W; i++) if (parede[id(i, k)]) lista.push([cx(i), cz(k)]);
      const passo = leve ? 2 : 1;
      const usar = lista.filter((_, n) => n % passo === 0);
      const geo = new THREE.IcosahedronGeometry(1, 0);
      const grupos = folhas.map((c) => new THREE.InstancedMesh(geo, getMat(c), Math.ceil(usar.length / folhas.length) + 2));
      const cont = grupos.map(() => 0);
      const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(), p = new THREE.Vector3();
      usar.forEach(([x, z], n) => {
        const h = (Math.sin(x * 12.9898 + z * 78.233) * 43758.5453) % 1, r = Math.abs(h);
        const g = n % grupos.length;
        const sx = 0.85 + r * 0.5, sy = 0.75 + ((r * 7) % 1) * 0.6;
        e.set(0, r * 6.28, 0); q.setFromEuler(e); s.set(sx * (leve ? 1.5 : 1), sy, sx * (leve ? 1.5 : 1));
        p.set(x + (r - 0.5) * 0.4, heightAt(x, z) + sy * 0.55, z + (((r * 3) % 1) - 0.5) * 0.4);
        m.compose(p, q, s); grupos[g].setMatrixAt(cont[g]++, m);
      });
      grupos.forEach((gm, g) => { gm.count = cont[g]; gm.castShadow = true; gm.receiveShadow = true; gm.instanceMatrix.needsUpdate = true; world.scene.add(gm); });
      // mourões: marcam a cerca de longe (cada ~5 células da borda)
      const nm = Math.ceil(lista.length / 5) + 1;
      const pos = new THREE.InstancedMesh(GEO.cyl, getMat(mourao), nm);
      let c = 0;
      lista.forEach(([x, z], n) => { if (n % 5) return; p.set(x, heightAt(x, z) + 0.9, z); s.set(0.16, 1.8, 0.16); q.identity(); m.compose(p, q, s); pos.setMatrixAt(c++, m); });
      pos.count = c; pos.castShadow = true; pos.instanceMatrix.needsUpdate = true; world.scene.add(pos);
      api.info = { celulas: lista.length, caixas, moitas: usar.length, mouroes: c, grade: [W, D] };
      return api;
    },
    /** Grade para teste: dá para andar de (ax,az) até (bx,bz) sem atravessar parede nem portão? */
    alcanca(ax, az, bx, bz, portoesAbertos = false) {
      const ok = (j) => anda[j] && !fecha[j] && (portoesAbertos || !porta[j]);
      const a = id(ci(ax), ck(az)), b = id(ci(bx), ck(bz));
      if (!ok(a) || !ok(b)) return false;
      const vis = new Uint8Array(W * D), fila = [a]; vis[a] = 1;
      while (fila.length) {
        const j = fila.pop(); if (j === b) return true;
        const i = j % W, k = (j - i) / W;
        for (const [di, dk] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const a2 = i + di, b2 = k + dk; if (a2 < 0 || b2 < 0 || a2 >= W || b2 >= D) continue;
          const n = id(a2, b2); if (!vis[n] && ok(n)) { vis[n] = 1; fila.push(n); }
        }
      }
      return false;
    },
    info: null,
  };
  return api;
}
