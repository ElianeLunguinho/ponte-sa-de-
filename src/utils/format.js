export function todayISO() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

export function escapeCsv(value) {
  return `"${String(value ?? "").replaceAll('"', '""')}"`;
}

export function createQrMatrix(text) {
  const size = 37;
  const bytes = Array.from(new TextEncoder().encode(text));
  if (bytes.length > 100) throw new Error("O endereço é longo demais para este QR Code.");
  const data = [0x40 | (bytes.length >> 4), ((bytes.length & 15) << 4) | ((bytes[0] || 0) >> 4)];
  let buffer = (bytes[0] || 0) & 15;
  for (let i = 1; i < bytes.length; i += 1) {
    data.push((buffer << 4) | (bytes[i] >> 4));
    buffer = bytes[i] & 15;
  }
  data.push(buffer << 4);
  let pad = 0xec;
  while (data.length < 108) {
    data.push(pad);
    pad = pad === 0xec ? 0x11 : 0xec;
  }
  const codewords = [...data, ...reedSolomon(data, 26)];
  const matrix = Array.from({ length: size }, () => Array(size).fill(null));
  const finder = (x, y) => {
    for (let dy = -1; dy <= 7; dy += 1) for (let dx = -1; dx <= 7; dx += 1) {
      const xx = x + dx, yy = y + dy;
      if (xx < 0 || yy < 0 || xx >= size || yy >= size) continue;
      matrix[yy][xx] = dx >= 0 && dx <= 6 && dy >= 0 && dy <= 6 &&
        (dx === 0 || dx === 6 || dy === 0 || dy === 6 || (dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4));
    }
  };
  finder(0, 0); finder(size - 7, 0); finder(0, size - 7);
  for (let i = 8; i < size - 8; i += 1) {
    matrix[6][i] = i % 2 === 0;
    matrix[i][6] = i % 2 === 0;
  }
  for (const [centerX, centerY] of [[30, 6], [6, 30], [30, 30]]) {
    for (let dy = -2; dy <= 2; dy += 1) for (let dx = -2; dx <= 2; dx += 1) {
      matrix[centerY + dy][centerX + dx] = Math.max(Math.abs(dx), Math.abs(dy)) !== 1;
    }
  }
  const firstFormat = [];
  for (let i = 0; i <= 5; i += 1) firstFormat.push([8, i]);
  firstFormat.push([8, 7], [8, 8], [7, 8]);
  for (let i = 9; i < 15; i += 1) firstFormat.push([14 - i, 8]);
  const secondFormat = [];
  for (let i = 0; i < 8; i += 1) secondFormat.push([size - 1 - i, 8]);
  for (let i = 8; i < 15; i += 1) secondFormat.push([8, size - 15 + i]);
  for (const [x, y] of [...firstFormat, ...secondFormat]) matrix[y][x] = false;
  matrix[size - 8][8] = true;
  const bits = codewords.flatMap((word) => Array.from({ length: 8 }, (_, index) => (word >> (7 - index)) & 1));
  let bitIndex = 0, upward = true;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right -= 1;
    for (let step = 0; step < size; step += 1) {
      const y = upward ? size - 1 - step : step;
      for (let offset = 0; offset < 2; offset += 1) {
        const x = right - offset;
        if (matrix[y][x] !== null) continue;
        const bit = bitIndex < bits.length ? bits[bitIndex++] : 0;
        matrix[y][x] = Boolean(bit ^ (((x + y) % 2) === 0));
      }
    }
    upward = !upward;
  }
  let format = 1 << 3;
  let remainder = format << 10;
  for (let bit = 14; bit >= 10; bit -= 1) if ((remainder >> bit) & 1) remainder ^= 0x537 << (bit - 10);
  format = ((format << 10) | remainder) ^ 0x5412;
  const formatBits = Array.from({ length: 15 }, (_, i) => (format >> i) & 1);
  firstFormat.forEach(([x, y], i) => { matrix[y][x] = Boolean(formatBits[i]); });
  secondFormat.forEach(([x, y], i) => { matrix[y][x] = Boolean(formatBits[i]); });
  return matrix;
}

function reedSolomon(data, degree) {
  let generator = [1], root = 1;
  for (let i = 0; i < degree; i += 1) {
    const next = Array(generator.length + 1).fill(0);
    generator.forEach((value, index) => { next[index] ^= value; next[index + 1] ^= multiply(value, root); });
    generator = next;
    root = multiply(root, 2);
  }
  const result = Array(degree).fill(0);
  for (const value of data) {
    const factor = value ^ result.shift();
    result.push(0);
    for (let i = 0; i < degree; i += 1) result[i] ^= multiply(generator[i + 1], factor);
  }
  return result;
}

function multiply(a, b) {
  let result = 0;
  while (b) {
    if (b & 1) result ^= a;
    a <<= 1;
    if (a & 0x100) a ^= 0x11d;
    b >>>= 1;
  }
  return result;
}
