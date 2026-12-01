/* Minimal ISO-18004 Byte-Mode QR Code Encoder (Versions 1..10, ECC Level L).
 * Zero external dependencies; works offline on GitHub Pages.
 */

const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
})();

function gfMul(a, b) {
  return a === 0 || b === 0 ? 0 : GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsGenerator(degree) {
  let poly = [1];
  for (let i = 0; i < degree; i++) {
    const next = new Array(poly.length + 1).fill(0);
    const factor = GF_EXP[i];
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], factor);
    }
    poly = next;
  }
  return poly;
}

function rsRemainder(data, ecLen) {
  const gen = rsGenerator(ecLen);
  const msg = [...data, ...new Array(ecLen).fill(0)];
  for (let i = 0; i < data.length; i++) {
    const coef = msg[i];
    if (coef !== 0) {
      for (let j = 0; j < gen.length; j++) msg[i + j] ^= gfMul(gen[j], coef);
    }
  }
  return msg.slice(data.length);
}

// Version 1..10 ECC-L tables: [totalDataBytes, ecPerBlock, blocksG1, dataG1, blocksG2, dataG2, alignPos]
const VER_L = [
  null,
  [19, 7, 1, 19, 0, 0, []],
  [34, 10, 1, 34, 0, 0, [6, 18]],
  [55, 15, 1, 55, 0, 0, [6, 22]],
  [80, 20, 1, 80, 0, 0, [6, 26]],
  [108, 26, 1, 108, 0, 0, [6, 30]],
  [136, 18, 2, 68, 0, 0, [6, 34]],
  [156, 20, 2, 78, 0, 0, [6, 22, 38]],
  [194, 24, 2, 97, 0, 0, [6, 24, 42]],
  [232, 30, 2, 116, 0, 0, [6, 26, 46]],
  [274, 18, 2, 68, 2, 69, [6, 28, 50]],
];

const FORMAT_L = [0x77c4, 0x72f3, 0x7daa, 0x789d, 0x662f, 0x6318, 0x6c41, 0x6976];

export function encodeQrMatrix(text) {
  const bytes = Array.from(new TextEncoder().encode(String(text)));
  let ver = 1;
  while (ver <= 10) {
    const hdrBytes = ver < 10 ? 2 : 3;
    if (bytes.length + hdrBytes <= VER_L[ver][0]) break;
    ver++;
  }
  if (ver > 10) throw new Error("QR payload too long (>271 bytes)");

  const [dataCap, ecPerBlock, b1, d1, b2, d2, align] = VER_L[ver];
  const bits = [];
  const pushBits = (val, len) => { for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1); };

  pushBits(0b0100, 4); // Byte mode
  pushBits(bytes.length, ver < 10 ? 8 : 16);
  for (const b of bytes) pushBits(b, 8);
  const maxBits = dataCap * 8;
  for (let i = 0; i < 4 && bits.length < maxBits; i++) bits.push(0);
  while (bits.length % 8 !== 0) bits.push(0);

  const data = [];
  for (let i = 0; i < bits.length; i += 8) {
    let v = 0;
    for (let j = 0; j < 8; j++) v = (v << 1) | bits[i + j];
    data.push(v);
  }
  for (let p = 0; data.length < dataCap; p++) data.push(p % 2 === 0 ? 0xec : 0x11);

  const blocks = [];
  const ecs = [];
  let off = 0;
  for (let i = 0; i < b1; i++) {
    const blk = data.slice(off, off + d1);
    off += d1;
    blocks.push(blk);
    ecs.push(rsRemainder(blk, ecPerBlock));
  }
  for (let i = 0; i < b2; i++) {
    const blk = data.slice(off, off + d2);
    off += d2;
    blocks.push(blk);
    ecs.push(rsRemainder(blk, ecPerBlock));
  }

  const interleaved = [];
  const maxD = Math.max(d1, d2);
  for (let i = 0; i < maxD; i++) for (const b of blocks) if (i < b.length) interleaved.push(b[i]);
  for (let i = 0; i < ecPerBlock; i++) for (const e of ecs) interleaved.push(e[i]);

  const size = ver * 4 + 17;
  const mat = Array.from({ length: size }, () => new Int8Array(size).fill(-1));
  const fn = Array.from({ length: size }, () => new Uint8Array(size));

  const setFn = (r, c, v) => {
    if (r >= 0 && r < size && c >= 0 && c < size) { mat[r][c] = v ? 1 : 0; fn[r][c] = 1; }
  };

  const drawFinder = (r0, c0) => {
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const dark = r >= 0 && r <= 6 && c >= 0 && c <= 6 &&
          (r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4));
        setFn(r0 + r, c0 + c, dark);
      }
    }
  };
  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  for (let i = 8; i < size - 8; i++) {
    setFn(6, i, i % 2 === 0);
    setFn(i, 6, i % 2 === 0);
  }

  for (const r0 of align) {
    for (const c0 of align) {
      if (fn[r0][c0]) continue;
      for (let r = -2; r <= 2; r++) {
        for (let c = -2; c <= 2; c++) {
          setFn(r0 + r, c0 + c, Math.max(Math.abs(r), Math.abs(c)) !== 1);
        }
      }
    }
  }
  setFn(4 * ver + 9, 8, 1); // Dark module

  // Reserve format info cells
  for (let i = 0; i < 9; i++) {
    if (i !== 6) { fn[8][i] = 1; fn[i][8] = 1; }
    if (i < 8) { fn[8][size - 1 - i] = 1; fn[size - 1 - i][8] = 1; }
  }
  if (ver >= 7) {
    for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) {
      const rem = (i * 3 + j);
      // Reserve version info (ver 7..10)
      let vInfo = ver;
      let d = vInfo << 12;
      for (let k = 17; k >= 12; k--) if ((d >> k) & 1) d ^= 0x1f25 << (k - 12);
      const bits18 = (vInfo << 12) | d;
      const bit = (bits18 >> rem) & 1;
      setFn(i, size - 11 + j, bit);
      setFn(size - 11 + j, i, bit);
    }
  }

  // Place data bits zig-zag
  const bitStream = [];
  for (const b of interleaved) pushBitsTo(bitStream, b);
  let bi = 0;
  for (let col = size - 1; col > 0; col -= 2) {
    if (col === 6) col--;
    for (let i = 0; i < size; i++) {
      const row = ((size - 1 - col) >> 1) % 2 === 0 ? size - 1 - i : i;
      for (const c of [col, col - 1]) {
        if (!fn[row][c]) {
          mat[row][c] = bi < bitStream.length ? bitStream[bi++] : 0;
        }
      }
    }
  }

  // Choose mask 0..7 with lowest penalty (simple reliable check)
  let bestMask = 0, bestScore = Infinity, bestMat = null;
  for (let m = 0; m < 8; m++) {
    const cand = mat.map((row, r) => row.map((v, c) => {
      if (fn[r][c]) return v;
      const inv =
        m === 0 ? (r + c) % 2 === 0 :
        m === 1 ? r % 2 === 0 :
        m === 2 ? c % 3 === 0 :
        m === 3 ? (r + c) % 3 === 0 :
        m === 4 ? (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0 :
        m === 5 ? ((r * c) % 2 + (r * c) % 3) === 0 :
        m === 6 ? (((r * c) % 2 + (r * c) % 3) % 2) === 0 :
        (((r + c) % 2 + (r * c) % 3) % 2) === 0;
      return inv ? v ^ 1 : v;
    }));
    applyFormat(cand, size, m);
    const sc = penalty(cand, size);
    if (sc < bestScore) { bestScore = sc; bestMask = m; bestMat = cand; }
  }
  return bestMat;
}

function pushBitsTo(arr, b) {
  for (let i = 7; i >= 0; i--) arr.push((b >> i) & 1);
}

function applyFormat(mat, size, mask) {
  const fmt = FORMAT_L[mask];
  for (let i = 0; i < 6; i++) mat[8][i] = (fmt >> (14 - i)) & 1;
  mat[8][7] = (fmt >> 8) & 1;
  mat[8][8] = (fmt >> 7) & 1;
  mat[7][8] = (fmt >> 6) & 1;
  for (let i = 0; i < 6; i++) mat[5 - i][8] = (fmt >> (5 - i)) & 1;
  for (let i = 0; i < 7; i++) mat[size - 1 - i][8] = (fmt >> (14 - i)) & 1;
  for (let i = 0; i < 8; i++) mat[8][size - 8 + i] = (fmt >> (7 - i)) & 1;
}

function penalty(mat, size) {
  let score = 0;
  for (let r = 0; r < size; r++) {
    let run = 1;
    for (let c = 1; c < size; c++) {
      if (mat[r][c] === mat[r][c - 1]) run++;
      else { if (run >= 5) score += run - 2; run = 1; }
    }
    if (run >= 5) score += run - 2;
  }
  for (let c = 0; c < size; c++) {
    let run = 1;
    for (let r = 1; r < size; r++) {
      if (mat[r][c] === mat[r - 1][c]) run++;
      else { if (run >= 5) score += run - 2; run = 1; }
    }
    if (run >= 5) score += run - 2;
  }
  return score;
}
