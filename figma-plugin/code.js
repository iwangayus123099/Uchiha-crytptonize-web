/* Cryptonize Mockup Generator — Figma plugin
 * Membuat 16 layar (AUTH, USR, DASH, EDU, GAME, MARKET, SIM, ADM)
 * langsung di file Figma yang sedang dibuka.
 */

const C = {
  bg: '#05070b',
  ink900: '#0a0e15',
  ink850: '#0f141d',
  ink800: '#141a25',
  ink700: '#1d2533',
  ink600: '#2a3445',
  muted: '#6b7890',
  muted2: '#98a3b8',
  text: '#e6ebf3',
  volt: '#c6f432',
  bull: '#1fd39a',
  bear: '#ff4d6a',
  white: '#ffffff',
}

const FONT = {
  regular: { family: 'Inter', style: 'Regular' },
  medium: { family: 'Inter', style: 'Medium' },
  semibold: { family: 'Inter', style: 'Semi Bold' },
  bold: { family: 'Inter', style: 'Bold' },
}

function rgb(hex) {
  const h = hex.replace('#', '')
  return {
    r: parseInt(h.slice(0, 2), 16) / 255,
    g: parseInt(h.slice(2, 4), 16) / 255,
    b: parseInt(h.slice(4, 6), 16) / 255,
  }
}

function solid(hex) {
  return [{ type: 'SOLID', color: rgb(hex) }]
}

function rect(parent, x, y, w, h, color, radius, stroke) {
  const n = figma.createRectangle()
  parent.appendChild(n)
  n.x = x
  n.y = y
  n.resize(w, h)
  n.fills = solid(color)
  n.cornerRadius = radius || 0
  if (stroke) {
    n.strokes = solid(stroke)
    n.strokeWeight = 1
    n.strokeAlign = 'INSIDE'
  }
  return n
}

function circle(parent, x, y, d, color) {
  const n = figma.createEllipse()
  parent.appendChild(n)
  n.x = x
  n.y = y
  n.resize(d, d)
  n.fills = solid(color)
  return n
}

function text(parent, value, x, y, size, color, style, width) {
  const t = figma.createText()
  parent.appendChild(t)
  t.fontName = FONT[style || 'regular']
  t.characters = String(value)
  t.fontSize = size
  t.fills = solid(color || C.text)
  if (width) {
    t.textAutoResize = 'HEIGHT'
    t.resize(width, 10)
  } else {
    t.textAutoResize = 'WIDTH_AND_HEIGHT'
  }
  t.x = x
  t.y = y
  return t
}

function textBox(parent, value, x, y, w, h, size, color, style, align) {
  const t = text(parent, value, x, y, size, color, style)
  t.textAutoResize = 'NONE'
  t.resize(w, h)
  t.textAlignHorizontal = align || 'CENTER'
  t.textAlignVertical = 'CENTER'
  return t
}

function panel(parent, x, y, w, h, radius) {
  return rect(parent, x, y, w, h, C.ink900, radius === undefined ? 14 : radius, C.ink700)
}

function divider(parent, x, y, w, color) {
  return rect(parent, x, y, w, 1, color || C.ink700)
}

function button(parent, label, x, y, w, h, bg, fg, style) {
  rect(parent, x, y, w, h, bg, 8)
  textBox(parent, label, x, y, w, h, 13, fg || C.bg, style || 'semibold')
}

function pill(parent, label, x, y, w, fg, bg) {
  rect(parent, x, y, w, 24, bg, 12)
  textBox(parent, label, x, y, w, 24, 11, fg, 'medium')
}

function input(parent, label, value, x, y, w, h) {
  const height = h || 44
  text(parent, label, x, y, 11, C.muted2, 'medium')
  rect(parent, x, y + 18, w, height, C.ink850, 8, C.ink700)
  text(parent, value || '', x + 14, y + 18 + (height - 16) / 2, 13, value ? C.text : C.muted, 'regular', w - 28)
}

function nav(parent, active) {
  rect(parent, 0, 0, 1440, 64, C.ink900)
  divider(parent, 0, 63, 1440)
  text(parent, 'CRYPTONIZE', 28, 19, 19, C.volt, 'bold')
  text(parent, 'EDU · TRADE', 30, 42, 8, C.muted, 'medium')

  const items = ['Dashboard', 'Pasar', 'Trade', 'Dompet', 'Belajar', 'Kuis', 'Peringkat']
  let x = 226
  for (let i = 0; i < items.length; i++) {
    const item = items[i]
    const w = item.length * 8 + 26
    text(parent, item, x, 23, 12, active === item ? C.text : C.muted2, active === item ? 'semibold' : 'regular')
    if (active === item) rect(parent, x, 54, w - 12, 2, C.volt, 1)
    x += w
  }

  rect(parent, 1132, 14, 166, 36, C.ink800, 8, C.ink700)
  circle(parent, 1143, 23, 18, C.volt)
  textBox(parent, 'J', 1143, 23, 18, 18, 10, C.bg, 'bold')
  text(parent, 'USDT 12.480', 1168, 23, 11, C.text, 'medium')
  circle(parent, 1314, 14, 36, C.volt)
  textBox(parent, 'J', 1314, 14, 36, 36, 14, C.bg, 'bold')
  text(parent, 'Joshua', 1358, 23, 11, C.muted2, 'regular')
}

function pageTitle(parent, title, sub) {
  text(parent, title, 32, 90, 30, C.text, 'bold')
  if (sub) text(parent, sub, 32, 130, 13, C.muted2, 'regular', 900)
}

function statCard(parent, label, value, x, y, w, h, accent) {
  panel(parent, x, y, w, h || 88)
  text(parent, label, x + 16, y + 14, 11, C.muted2, 'regular')
  text(parent, value, x + 16, y + 38, 20, accent || C.text, 'semibold')
}

function progress(parent, x, y, w, pct, color) {
  rect(parent, x, y, w, 8, C.ink700, 4)
  const fillW = Math.max(0, Math.min(1, pct)) * w
  if (fillW > 0) rect(parent, x, y, fillW, 8, color || C.bull, 4)
}

function chip(parent, label, x, y, active) {
  const w = label.length * 7 + 28
  rect(parent, x, y, w, 30, active ? C.volt : C.ink900, 15, active ? null : C.ink700)
  textBox(parent, label, x, y, w, 30, 11, active ? C.bg : C.muted2, active ? 'semibold' : 'regular')
  return w
}

function table(parent, cols, rows, x, y, w, rowH) {
  const height = rowH || 46
  rect(parent, x, y, w, 40, C.ink850, 8)
  const colW = w / cols.length
  for (let i = 0; i < cols.length; i++) {
    const align = i === 0 ? 'LEFT' : 'RIGHT'
    textBox(parent, cols[i], x + i * colW + 12, y + 8, colW - 24, 24, 10, C.muted2, 'medium', align)
  }
  for (let r = 0; r < rows.length; r++) {
    const ry = y + 40 + r * height
    if (r % 2 === 1) rect(parent, x, ry, w, height, C.ink850, 0)
    divider(parent, x, ry + height - 1, w, C.ink700)
    for (let c = 0; c < cols.length; c++) {
      const val = rows[r][c] === undefined ? '' : rows[r][c]
      const color = String(val).charAt(0) === '+' ? C.bull : String(val).charAt(0) === '-' ? C.bear : c === 0 ? C.text : C.muted2
      textBox(parent, val, x + c * colW + 12, ry + (height - 24) / 2, colW - 24, 24, 11, color, c === 0 ? 'medium' : 'regular', c === 0 ? 'LEFT' : 'RIGHT')
    }
  }
}

function candles(parent, x, y, w, h, seed) {
  let s = seed || 7
  const rnd = function () {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
  for (let i = 1; i < 5; i++) rect(parent, x, y + (h / 5) * i, w, 1, C.ink800)
  let price = 0.45
  const count = Math.floor(w / 12)
  for (let i = 0; i < count; i++) {
    const open = price
    price = Math.max(0.08, Math.min(0.92, price + (rnd() - 0.48) * 0.09))
    const close = price
    const high = Math.max(open, close) + rnd() * 0.04
    const low = Math.min(open, close) - rnd() * 0.04
    const cx = x + i * 12 + 4
    const up = close >= open
    const color = up ? C.bull : C.bear
    rect(parent, cx + 3, y + (1 - high) * h, 2, Math.max(3, (high - low) * h), color)
    const top = y + (1 - Math.max(open, close)) * h
    rect(parent, cx, top, 8, Math.max(4, Math.abs(close - open) * h), color, 1)
  }
  const lastY = y + (1 - price) * h
  rect(parent, x, lastY, w, 1, C.volt)
}

function orderBookRows(parent, x, y, w, rows, side) {
  for (let i = 0; i < rows; i++) {
    const ry = y + i * 24
    const price = side === 'ask' ? 98432 + i * 12 : 98396 - i * 12
    const amount = (0.08 + i * 0.013).toFixed(4)
    const total = (12000 + i * 940).toFixed(0)
    rect(parent, x + w * 0.45, ry, w * 0.55, 18, side === 'ask' ? '#2a1117' : '#0d2a22', 2)
    text(parent, price.toLocaleString('en-US'), x, ry + 3, 10, side === 'ask' ? C.bear : C.bull, 'regular')
    text(parent, amount, x + w * 0.56, ry + 3, 10, C.muted2, 'regular')
    text(parent, total, x + w * 0.76, ry + 3, 10, C.muted, 'regular')
  }
}

function marketRows(parent, x, y, w, count) {
  const data = [
    ['BTC', '98,432.50', '+2.84%'],
    ['ETH', '3,812.42', '+1.36%'],
    ['SOL', '214.86', '+5.92%'],
    ['BNB', '684.30', '-0.74%'],
    ['XRP', '2.418', '-2.15%'],
    ['ADA', '0.9821', '+3.48%'],
    ['AVAX', '42.17', '-1.22%'],
    ['ARB', '1.184', '+7.41%'],
  ]
  for (let i = 0; i < Math.min(count, data.length); i++) {
    const ry = y + i * 34
    const d = data[i]
    if (i % 2 === 1) rect(parent, x, ry, w, 34, C.ink850, 0)
    text(parent, d[0], x + 12, ry + 10, 11, C.text, 'semibold')
    text(parent, '/USDT', x + 42, ry + 11, 8, C.muted, 'regular')
    text(parent, d[1], x + w - 92, ry + 10, 10, C.text, 'regular')
    text(parent, d[2], x + w - 48, ry + 10, 10, d[2].charAt(0) === '+' ? C.bull : C.bear, 'regular')
  }
}

function authCard(parent, title, sub, fields, buttonLabel, footer, height) {
  const w = 480
  const x = (1440 - w) / 2
  const y = 120
  panel(parent, x, y, w, height || 560)
  text(parent, title, x + 36, y + 34, 24, C.text, 'bold')
  text(parent, sub, x + 36, y + 70, 12, C.muted2, 'regular', w - 72)
  let fy = y + 116
  for (let i = 0; i < fields.length; i++) {
    input(parent, fields[i][0], fields[i][1], x + 36, fy, w - 72, 44)
    fy += 74
  }
  button(parent, buttonLabel, x + 36, fy + 4, w - 72, 46, C.volt, C.bg)
  textBox(parent, footer, x + 36, fy + 62, w - 72, 24, 11, C.muted2, 'regular')
}

/* ------------------------------------------------------------------ */
/* Screens                                                             */
/* ------------------------------------------------------------------ */

function buildLanding(f) {
  nav(f, '')
  rect(f, 0, 64, 1440, 500, C.ink900)
  pill(f, 'Pasar buka 24/7 · 17 aset kripto', 32, 108, 210, C.volt, '#1c2608')

  text(f, 'Trading kripto', 32, 156, 54, C.text, 'bold')
  text(f, 'secepat keputusan', 32, 218, 54, C.volt, 'bold')
  text(f, 'Anda.', 32, 280, 54, C.text, 'bold')
  text(f, 'Platform web trading untuk Bitcoin, Ethereum, dan ratusan aset digital — chart real-time, order book transparan, dan deposit Rupiah instan.', 32, 356, 14, C.muted2, 'regular', 600)

  button(f, 'Mulai Trading  →', 32, 434, 176, 46, C.volt, C.bg)
  button(f, 'Lihat Pasar', 220, 434, 132, 46, C.ink900, C.text, 'medium')

  const stats = [['$2,4 M', 'Volume harian'], ['1,2 jt+', 'Pengguna terdaftar'], ['0,1%', 'Biaya trading']]
  for (let i = 0; i < stats.length; i++) {
    text(f, stats[i][0], 32 + i * 180, 512, 20, C.text, 'semibold')
    text(f, stats[i][1], 32 + i * 180, 538, 10, C.muted2, 'regular')
  }

  panel(f, 760, 108, 648, 392)
  text(f, 'BTC / USDT', 784, 126, 15, C.text, 'semibold')
  text(f, 'Bitcoin · 1 Jam', 784, 148, 10, C.muted2, 'regular')
  text(f, '98,432.50', 1218, 122, 18, C.text, 'semibold')
  text(f, '+2.84%', 1250, 148, 11, C.bull, 'medium')
  candles(f, 784, 180, 600, 240, 42)
  divider(f, 760, 440, 648)
  button(f, 'Beli BTC', 760, 442, 324, 58, C.ink900, C.bull)
  button(f, 'Jual BTC', 1084, 442, 324, 58, C.ink900, C.bear)

  rect(f, 0, 564, 1440, 48, C.ink850)
  const ticker = ['BTC 98,432 +2.84%', 'ETH 3,812 +1.36%', 'SOL 214.86 +5.92%', 'BNB 684.30 -0.74%', 'XRP 2.418 -2.15%', 'ADA 0.9821 +3.48%', 'DOGE 0.3872 -4.61%']
  let tx = 28
  for (let i = 0; i < ticker.length; i++) {
    text(f, ticker[i], tx, 580, 11, i % 2 === 0 ? C.muted2 : C.muted, 'regular')
    tx += 196
  }

  text(f, 'Pergerakan terbesar hari ini', 32, 640, 12, C.volt, 'medium')
  text(f, 'Pasar sedang bergerak.', 32, 664, 28, C.text, 'bold')
  const movers = [['BTC', '98,432.50', '+2.84%'], ['SOL', '214.86', '+5.92%'], ['ARB', '1.184', '+7.41%'], ['FET', '1.692', '+9.84%'], ['PEPE', '0.00002184', '+12.60%']]
  for (let i = 0; i < movers.length; i++) {
    const x = 32 + i * 272
    panel(f, x, 704, 256, 168)
    text(f, movers[i][0], x + 16, 720, 14, C.text, 'semibold')
    text(f, movers[i][0] + ' · aset kripto', x + 16, 740, 9, C.muted2, 'regular')
    text(f, movers[i][1], x + 16, 770, 17, C.text, 'semibold')
    text(f, movers[i][2], x + 16, 794, 11, C.bull, 'medium')
    candles(f, x + 16, 820, 224, 34, 12 + i)
  }
}

function buildRegister(f) {
  nav(f, '')
  authCard(
    f,
    'Buat akun baru',
    'Gratis, tanpa biaya. Langsung dapat saldo demo untuk latihan trading.',
    [['Nama', 'Joshua Togar Sibuea'], ['Email', 'joshua@cryptonize.id'], ['Username', 'joshua'], ['Kata sandi', '••••••••'], ['Konfirmasi kata sandi', '••••••••']],
    'Daftar',
    'Sudah punya akun?  Masuk',
    604,
  )
}

function buildLogin(f) {
  nav(f, '')
  authCard(
    f,
    'Masuk ke Cryptonize',
    'Masuk untuk mengakses belajar, kuis, dan simulasi trading.',
    [['Username atau email', 'joshua'], ['Kata sandi', '••••••••']],
    'Masuk',
    'Belum punya akun?  Daftar',
    392,
  )
}

function buildProfile(f) {
  nav(f, '')
  pageTitle(f, 'Profil', 'Peran: Pengguna · 240 poin')

  panel(f, 32, 168, 1376, 120)
  circle(f, 56, 190, 76, C.volt)
  textBox(f, 'J', 56, 190, 76, 76, 30, C.bg, 'bold')
  text(f, 'Joshua Togar Sibuea', 152, 194, 20, C.text, 'bold')
  text(f, '@joshua · joshua@cryptonize.id', 152, 222, 12, C.muted2, 'regular')
  pill(f, 'Akun aktif', 152, 246, 96, C.bull, '#0d2a22')

  const stats = [['Poin', '240'], ['Materi selesai', '5/8'], ['Kuis dikerjakan', '6/8'], ['Rata-rata skor', '82%']]
  for (let i = 0; i < 4; i++) statCard(f, stats[i][0], stats[i][1], 32 + i * 346, 304, 334, 84, C.volt)

  panel(f, 32, 404, 820, 424)
  text(f, 'Ubah data akun', 56, 426, 15, C.text, 'semibold')
  input(f, 'Nama', 'Joshua Togar Sibuea', 56, 460, 360)
  input(f, 'Email', 'joshua@cryptonize.id', 452, 460, 376)
  input(f, 'Username', 'joshua', 56, 534, 360)
  input(f, 'Kata sandi baru', 'Kosongkan jika tidak diubah', 452, 534, 376)
  button(f, 'Simpan perubahan', 56, 614, 160, 42, C.volt, C.bg)
  text(f, 'Data akun dipakai untuk masuk dan tampil di papan peringkat.', 56, 680, 10, C.muted2, 'regular', 700)

  panel(f, 872, 404, 536, 424)
  text(f, 'Aksi akun', 896, 426, 15, C.text, 'semibold')
  button(f, 'Reset progres belajar', 896, 468, 220, 40, C.ink800, C.text, 'medium')
  button(f, 'Reset akun demo', 896, 520, 180, 40, C.ink800, C.text, 'medium')
  button(f, 'Keluar', 896, 572, 100, 40, C.ink800, C.bear, 'medium')
  text(f, 'Reset progres hanya menghapus riwayat materi dan skor kuis. Reset akun demo mengembalikan saldo, order, dan transaksi simulasi ke kondisi awal.', 896, 632, 10, C.muted2, 'regular', 480)
}

function buildDashboard(f) {
  nav(f, 'Dashboard')
  pageTitle(f, 'Halo, Joshua', 'Ringkasan belajar dan simulasi trading kamu.')

  const stats = [['Poin', '240'], ['Saldo USDT', '$12,480.35'], ['Nilai portofolio', '$18,942.10'], ['Aset dimiliki', '7'], ['Materi selesai', '5/8']]
  for (let i = 0; i < 5; i++) statCard(f, stats[i][0], stats[i][1], 32 + i * 274, 164, 262, 84)

  const quick = [['Lanjut belajar', '5/16 bagian'], ['Kerjakan kuis', '6/8 selesai'], ['Terminal trading', 'Beli, jual, limit'], ['Dompet', 'Deposit & tarik']]
  for (let i = 0; i < 4; i++) {
    const x = 32 + i * 346
    panel(f, x, 264, 334, 76)
    circle(f, x + 16, 286, 32, '#1c2608')
    text(f, quick[i][0], x + 60, 284, 12, C.text, 'semibold')
    text(f, quick[i][1], x + 60, 304, 10, C.muted2, 'regular')
  }

  panel(f, 32, 364, 680, 500)
  text(f, 'Progres belajar', 56, 386, 15, C.text, 'semibold')
  text(f, 'Semua materi  →', 570, 390, 10, C.volt, 'medium')
  panel(f, 56, 420, 632, 74, 10)
  text(f, 'Total bagian selesai', 72, 434, 11, C.muted2, 'regular')
  text(f, '9/16', 620, 434, 11, C.text, 'medium')
  progress(f, 72, 464, 600, 9 / 16, C.bull)
  const materi = [['Apa itu Blockchain', '2/2'], ['Mengenal Bitcoin', '2/2'], ['Mengenal Altcoin', '1/2'], ['Dompet Kripto', '2/2'], ['Risiko Aset Kripto', '2/2']]
  for (let i = 0; i < materi.length; i++) {
    const y = 520 + i * 58
    text(f, materi[i][0], 56, y, 11, C.text, 'regular')
    text(f, materi[i][1], 620, y, 10, C.muted2, 'regular')
    progress(f, 56, y + 20, 632, i < 3 ? 0.7 : 1, C.bull)
  }

  panel(f, 728, 364, 680, 500)
  text(f, 'Kuis', 752, 386, 15, C.text, 'semibold')
  text(f, 'Daftar kuis  →', 1268, 390, 10, C.volt, 'medium')
  const kuis = [['Kuis Apa itu Blockchain', '2/2'], ['Kuis Mengenal Bitcoin', '2/2'], ['Kuis Mengenal Altcoin', '1/2'], ['Kuis Dompet Kripto', '2/2'], ['Kuis Risiko Kripto', '2/2']]
  for (let i = 0; i < kuis.length; i++) {
    const y = 428 + i * 54
    divider(f, 752, y, 632)
    text(f, kuis[i][0], 752, y + 14, 11, C.text, 'regular')
    text(f, 'skor ' + kuis[i][1], 1290, y + 14, 10, C.muted2, 'regular')
  }
  button(f, 'Mulai kuis', 752, 716, 100, 38, C.ink800, C.volt, 'medium')
  button(f, 'Peringkat', 864, 716, 96, 38, C.ink800, C.text, 'medium')
}

function buildMateri(f) {
  nav(f, 'Belajar')
  pageTitle(f, 'Materi Edukasi Aset Kripto', 'Pelajari konsep dasarnya, selesaikan modul, lalu uji dengan kuis.')
  button(f, 'Daftar kuis', 1250, 96, 130, 38, C.ink800, C.volt, 'medium')

  statCard(f, 'Materi selesai', '5/8', 32, 164, 440, 82)
  statCard(f, 'Kuis dikerjakan', '6/8', 488, 164, 440, 82)
  statCard(f, 'Rata-rata skor kuis', '82%', 944, 164, 464, 82, C.volt)

  text(f, 'DASAR', 32, 278, 10, C.muted2, 'semibold')
  const cards = [
    ['Apa itu Blockchain', '2/2 bagian selesai', 1],
    ['Mengenal Bitcoin', '2/2 bagian selesai', 1],
    ['Mengenal Altcoin', '1/2 bagian selesai', 0.5],
  ]
  for (let i = 0; i < cards.length; i++) {
    const x = 32 + i * 464
    panel(f, x, 306, 448, 168)
    text(f, cards[i][0], x + 20, 326, 15, C.text, 'semibold')
    if (cards[i][2] === 1) pill(f, 'Selesai', x + 352, 322, 74, C.bull, '#0d2a22')
    text(f, cards[i][1], x + 20, 360, 10, C.muted2, 'regular')
    progress(f, x + 20, 382, 408, cards[i][2], C.bull)
    text(f, 'Skor kuis 2/2', x + 20, 404, 10, C.muted2, 'regular')
    text(f, 'Buka materi  →', x + 20, 438, 10, C.volt, 'medium')
  }

  text(f, 'ASET', 32, 512, 10, C.muted2, 'semibold')
  const cards2 = [
    ['Dompet Kripto (Wallet)', '2/2 bagian selesai', 1],
    ['Risiko Aset Kripto', '2/2 bagian selesai', 1],
    ['Stablecoin & USDT', '0/2 bagian selesai', 0],
  ]
  for (let i = 0; i < cards2.length; i++) {
    const x = 32 + i * 464
    panel(f, x, 540, 448, 168)
    text(f, cards2[i][0], x + 20, 560, 15, C.text, 'semibold')
    if (cards2[i][2] === 1) pill(f, 'Selesai', x + 352, 556, 74, C.bull, '#0d2a22')
    text(f, cards2[i][1], x + 20, 594, 10, C.muted2, 'regular')
    progress(f, x + 20, 616, 408, cards2[i][2], C.bull)
    text(f, 'Skor kuis 2/2', x + 20, 638, 10, C.muted2, 'regular')
    text(f, 'Buka materi  →', x + 20, 672, 10, C.volt, 'medium')
  }
}

function buildMateriDetail(f) {
  nav(f, 'Belajar')
  text(f, '← Kembali ke materi', 32, 92, 11, C.muted2, 'regular')
  text(f, 'Apa itu Blockchain', 32, 118, 28, C.text, 'bold')
  text(f, 'Topik: Dasar', 32, 156, 11, C.muted2, 'regular')
  pill(f, '2/2 bagian selesai', 1230, 120, 176, C.bull, '#0d2a22')
  progress(f, 32, 188, 1376, 1, C.bull)

  const sections = [
    ['1. Pengertian', 'Blockchain adalah buku besar digital yang dicatat dan disalin di banyak komputer sekaligus sehingga sulit diubah.'],
    ['2. Cara kerja', 'Data dikelompokkan dalam blok, lalu tiap blok diikat ke blok sebelumnya dengan kode hash. Perubahan kecil pada satu blok akan terlihat oleh seluruh jaringan.'],
    ['3. Manfaat', 'Meningkatkan transparansi, mengurangi ketergantungan pada satu pihak, dan memungkinkan pencatatan yang tahan manipulasi.'],
  ]
  for (let i = 0; i < sections.length; i++) {
    const y = 216 + i * 116
    panel(f, 32, y, 1376, 102)
    text(f, sections[i][0], 56, y + 18, 14, C.text, 'semibold')
    text(f, sections[i][1], 56, y + 46, 12, C.muted2, 'regular', 1280)
    pill(f, '✓ Selesai', 1276, y + 16, 100, C.bull, '#0d2a22')
  }

  panel(f, 32, 576, 1376, 100)
  circle(f, 56, 600, 40, '#1c2608')
  text(f, 'Uji pemahamanmu dengan kuis', 112, 596, 14, C.text, 'semibold')
  text(f, '2 soal · Skor terbaik 2/2', 112, 620, 10, C.muted2, 'regular')
  button(f, 'Kerjakan kuis  →', 1218, 602, 166, 46, C.volt, C.bg)

  button(f, 'Daftar kuis', 32, 700, 130, 38, C.ink800, C.text, 'medium')
  button(f, 'Materi berikutnya: Mengenal Bitcoin  →', 1082, 700, 326, 38, C.ink800, C.volt, 'medium')
}

function buildKuis(f) {
  nav(f, 'Kuis')
  pageTitle(f, 'Kuis Interaktif', 'Uji pemahamanmu setelah membaca materi. Setiap jawaban benar menambah poin peringkat.')
  button(f, 'Papan peringkat', 1250, 96, 158, 38, C.ink800, C.volt, 'medium')

  const stats = [['Total kuis', '8'], ['Sudah dikerjakan', '6/8'], ['Skor sempurna', '4 kuis'], ['Poin kamu', '240 poin']]
  for (let i = 0; i < 4; i++) statCard(f, stats[i][0], stats[i][1], 32 + i * 346, 164, 334, 82)

  panel(f, 32, 262, 1376, 66)
  text(f, 'Progres belajar 5/8 materi', 56, 278, 12, C.text, 'medium')
  text(f, 'Rata-rata jawaban benar 82% dari 16 soal.', 56, 298, 10, C.muted2, 'regular')
  progress(f, 420, 290, 760, 5 / 8, C.bull)
  text(f, 'Buka materi →', 1250, 286, 10, C.volt, 'medium')

  let cx = 32
  const chips = ['Semua', 'Dasar', 'Aset', 'Keamanan', 'Risiko']
  for (let i = 0; i < chips.length; i++) cx += chip(f, chips[i], cx, 348, i === 0) + 8

  const kuis = [
    ['Dasar', 'Kuis Apa itu Blockchain', '2 soal', '2/2', 'Sempurna'],
    ['Aset', 'Kuis Mengenal Bitcoin', '2 soal', '2/2', 'Sempurna'],
    ['Aset', 'Kuis Mengenal Altcoin', '2 soal', '1/2', 'Sudah dikerjakan'],
    ['Keamanan', 'Kuis Dompet Kripto', '2 soal', '2/2', 'Sempurna'],
    ['Risiko', 'Kuis Risiko Kripto', '2 soal', '2/2', 'Sempurna'],
    ['Dasar', 'Kuis Stablecoin', '2 soal', '0/2', 'Belum dikerjakan'],
  ]
  for (let i = 0; i < kuis.length; i++) {
    const col = i % 3
    const row = Math.floor(i / 3)
    const x = 32 + col * 464
    const y = 396 + row * 244
    panel(f, x, y, 448, 224)
    pill(f, kuis[i][0], x + 20, y + 18, 70, C.muted2, C.ink800)
    const status = kuis[i][4]
    pill(f, status, x + 318, y + 18, 110, status === 'Sempurna' ? C.bull : status === 'Belum dikerjakan' ? C.muted2 : C.volt, status === 'Sempurna' ? '#0d2a22' : status === 'Belum dikerjakan' ? C.ink800 : '#1c2608')
    text(f, kuis[i][1], x + 20, y + 58, 15, C.text, 'semibold', 400)
    text(f, 'Materi: ' + kuis[i][1].replace('Kuis ', ''), x + 20, y + 86, 10, C.muted2, 'regular')
    text(f, kuis[i][2], x + 20, y + 108, 10, C.muted2, 'regular')
    text(f, 'Skor terbaik', x + 20, y + 136, 10, C.muted2, 'regular')
    text(f, kuis[i][3], x + 380, y + 136, 10, C.text, 'medium')
    progress(f, x + 20, y + 158, 408, parseInt(kuis[i][3], 10) / 2, C.bull)
    button(f, kuis[i][4] === 'Belum dikerjakan' ? 'Mulai kuis  →' : 'Ulangi kuis  →', x + 20, y + 176, 408, 34, C.ink800, C.volt, 'medium')
  }
}

function buildKuisSoal(f) {
  nav(f, 'Kuis')
  text(f, '← Kembali ke daftar kuis', 32, 92, 11, C.muted2, 'regular')
  text(f, 'Kuis Apa itu Blockchain', 32, 118, 28, C.text, 'bold')
  text(f, '2 soal · Skor terbaik 2/2 · Poin kamu 240', 32, 156, 11, C.muted2, 'regular')
  text(f, 'Papan peringkat', 1270, 120, 11, C.volt, 'medium')

  panel(f, 32, 188, 1376, 62)
  text(f, 'Progres menjawab', 56, 204, 11, C.muted2, 'regular')
  text(f, '1/2', 1350, 204, 11, C.text, 'medium')
  progress(f, 56, 226, 1304, 0.5, C.bull)

  const q = [
    ['1. Apa fungsi hash pada blockchain?', ['Mempercepat internet', 'Menghubungkan blok secara aman', 'Menyimpan kata sandi', 'Mencetak koin'], 1],
    ['2. Di mana salinan buku besar blockchain disimpan?', ['Hanya di satu server pusat', 'Di banyak komputer (node)', 'Di bank', 'Di kertas'], 1],
  ]
  for (let i = 0; i < q.length; i++) {
    const y = 274 + i * 208
    panel(f, 32, y, 1376, 190)
    text(f, q[i][0], 56, y + 18, 14, C.text, 'semibold')
    for (let j = 0; j < q[i][1].length; j++) {
      const oy = y + 52 + j * 32
      rect(f, 56, oy, 1304, 26, j === q[i][2] ? '#1c2608' : C.ink850, 6, j === q[i][2] ? C.volt : C.ink700)
      circle(f, 66, oy + 8, 10, j === q[i][2] ? C.volt : C.ink700)
      text(f, String.fromCharCode(65 + j) + '.  ' + q[i][1][j], 86, oy + 6, 11, j === q[i][2] ? C.text : C.muted2, 'regular')
    }
  }

  button(f, 'Kirim jawaban  →', 32, 704, 170, 44, C.volt, C.bg)
  button(f, 'Batal', 214, 704, 90, 44, C.ink800, C.text, 'medium')
}

function buildLeaderboard(f) {
  nav(f, 'Peringkat')
  pageTitle(f, 'Papan Peringkat', 'Diurutkan berdasarkan poin dari materi dan kuis. Kumpulkan poin sebanyak mungkin!')

  statCard(f, 'Total peserta', '24', 32, 164, 440, 82)
  statCard(f, 'Poin tertinggi', '480', 488, 164, 440, 82, C.volt)
  statCard(f, 'Posisi kamu', '#4', 944, 164, 464, 82)

  const podium = [['2', 'Nadia Safitri', '420'], ['1', 'Rizky Pratama', '480'], ['3', 'Bagas Saputra', '360']]
  for (let i = 0; i < 3; i++) {
    const x = 300 + i * 300
    const y = i === 1 ? 278 : 310
    panel(f, x, y, 260, i === 1 ? 180 : 148)
    circle(f, x + 110, y + 18, 40, i === 1 ? C.volt : C.ink800)
    textBox(f, podium[i][0], x + 110, y + 18, 40, 40, 18, i === 1 ? C.bg : C.text, 'bold')
    text(f, podium[i][1], x + 20, y + 72, 13, C.text, 'semibold')
    text(f, '@' + podium[i][1].split(' ')[0].toLowerCase(), x + 20, y + 92, 10, C.muted2, 'regular')
    text(f, podium[i][2], x + 20, y + 118, 22, C.volt, 'semibold')
    text(f, 'poin', x + 92, y + 126, 10, C.muted2, 'regular')
  }

  panel(f, 32, 480, 1376, 380)
  table(f, ['#', 'NAMA', 'USERNAME', 'KUIS', 'POIN'], [
    ['1', 'Rizky Pratama', 'rizky', '8', '480'],
    ['2', 'Nadia Safitri', 'nadia', '7', '420'],
    ['3', 'Bagas Saputra', 'bagas', '6', '360'],
    ['4', 'Joshua Togar Sibuea (Kamu)', 'joshua', '6', '240'],
    ['5', 'Intan Permata', 'intan', '4', '200'],
  ], 56, 504, 1328, 54)
}

function buildMarkets(f) {
  nav(f, 'Pasar')
  pageTitle(f, 'Pasar', 'Kapitalisasi pasar $2.91 T · Volume 24j $72.4 B')
  button(f, 'Cari nama atau simbol', 1150, 96, 258, 40, C.ink900, C.muted, 'regular')

  const high = [['Kenaikan teratas', 'PEPE', '+12.60%'], ['Penurunan teratas', 'DOGE', '-4.61%'], ['Volume tertinggi', 'BTC', '$32.8 B']]
  for (let i = 0; i < 3; i++) {
    const x = 32 + i * 464
    panel(f, x, 164, 448, 104)
    text(f, high[i][0], x + 16, 180, 11, C.muted2, 'medium')
    text(f, high[i][1], x + 16, 204, 18, C.text, 'semibold')
    text(f, high[i][2], x + 16, 232, 11, high[i][2].charAt(0) === '+' ? C.bull : C.bear, 'medium')
  }

  let cx = 32
  const chips = ['Semua', 'Layer 1', 'Layer 2', 'DeFi', 'AI', 'Meme', 'Stablecoin']
  for (let i = 0; i < chips.length; i++) cx += chip(f, chips[i], cx, 292, i === 0) + 8

  panel(f, 32, 340, 1376, 520)
  table(f, ['#', 'ASET', 'HARGA', '24J', 'VOLUME 24J', 'KAP. PASAR'], [
    ['1', 'Bitcoin (BTC)', '$98,432.50', '+2.84%', '$32.8 B', '$1.94 T'],
    ['2', 'Ethereum (ETH)', '$3,812.42', '+1.36%', '$17.2 B', '$458.6 B'],
    ['3', 'Solana (SOL)', '$214.86', '+5.92%', '$4.9 B', '$101.3 B'],
    ['4', 'BNB (BNB)', '$684.30', '-0.74%', '$1.8 B', '$99.8 B'],
    ['5', 'XRP (XRP)', '$2.418', '-2.15%', '$3.6 B', '$138.9 B'],
    ['6', 'Cardano (ADA)', '$0.9821', '+3.48%', '$912 M', '$34.7 B'],
    ['7', 'Avalanche (AVAX)', '$42.17', '-1.22%', '$688 M', '$17.2 B'],
  ], 56, 364, 1328, 64)
}

function tradeScreen(f, mode) {
  nav(f, 'Trade')
  panel(f, 24, 78, 1392, 68)
  circle(f, 40, 92, 40, '#f7931a')
  text(f, 'B', 40, 92, 18, C.white, 'bold')
  text(f, 'BTC / USDT', 92, 88, 18, C.text, 'semibold')
  text(f, 'Bitcoin', 92, 112, 10, C.muted2, 'regular')
  text(f, '98,432.50', 260, 88, 22, C.text, 'semibold')
  text(f, '≈ $98,432.50', 260, 116, 9, C.muted2, 'regular')
  const stats = [['Perubahan 24j', '+2.84%', C.bull], ['Tertinggi 24j', '99,310.00', C.text], ['Terendah 24j', '95,480.00', C.text], ['Volume 24j', '$32.8 B', C.text], ['Kap. Pasar', '$1.94 T', C.text]]
  for (let i = 0; i < stats.length; i++) {
    text(f, stats[i][0], 470 + i * 176, 92, 9, C.muted2, 'regular')
    text(f, stats[i][1], 470 + i * 176, 110, 12, stats[i][2], 'medium')
  }

  panel(f, 24, 158, 230, 700)
  rect(f, 36, 170, 206, 32, C.ink800, 6)
  text(f, 'Cari aset', 48, 180, 10, C.muted, 'regular')
  text(f, 'USDT    Favorit', 40, 214, 9, C.muted2, 'medium')
  marketRows(f, 24, 238, 230, 8)

  panel(f, 266, 158, 620, 440)
  text(f, 'Waktu', 282, 172, 9, C.muted2, 'regular')
  const tfs = ['15m', '1J', '4J', '1H']
  for (let i = 0; i < tfs.length; i++) {
    rect(f, 326 + i * 42, 166, 36, 22, i === 1 ? C.ink700 : C.ink900, 4)
    textBox(f, tfs[i], 326 + i * 42, 166, 36, 22, 9, i === 1 ? C.volt : C.muted2, 'regular')
  }
  text(f, 'Candlestick · MA20', 780, 172, 9, C.muted2, 'regular')
  candles(f, 286, 204, 580, 370, 19)

  panel(f, 898, 158, 240, 440)
  text(f, 'Order Book', 914, 172, 11, C.text, 'semibold')
  text(f, 'Transaksi Terkini', 1000, 172, 10, C.muted2, 'regular')
  divider(f, 898, 194, 240)
  text(f, 'Harga (USDT)', 914, 204, 8, C.muted, 'regular')
  text(f, 'Jumlah', 1050, 204, 8, C.muted, 'regular')
  text(f, 'Total', 1104, 204, 8, C.muted, 'regular')
  orderBookRows(f, 914, 224, 208, 7, 'ask')
  rect(f, 898, 400, 240, 30, C.ink850, 0)
  text(f, '98,432.50', 914, 408, 12, C.bull, 'semibold')
  text(f, 'Spread 12.00', 1040, 410, 8, C.muted2, 'regular')
  orderBookRows(f, 914, 440, 208, 7, 'bid')

  panel(f, 1150, 158, 266, 440)
  rect(f, 1162, 170, 242, 34, C.ink800, 6)
  const isBuy = mode !== 'sell'
  rect(f, 1164, 172, 119, 30, isBuy ? C.bull : C.ink800, 5)
  textBox(f, 'Beli', 1164, 172, 119, 30, 11, isBuy ? C.bg : C.muted2, 'semibold')
  rect(f, 1285, 172, 119, 30, !isBuy ? C.bear : C.ink800, 5)
  textBox(f, 'Jual', 1285, 172, 119, 30, 11, !isBuy ? C.bg : C.muted2, 'semibold')

  text(f, 'Limit', 1164, 218, 10, mode === 'limit' ? C.volt : C.muted2, 'medium')
  text(f, 'Market', 1212, 218, 10, mode !== 'limit' ? C.volt : C.muted2, 'medium')
  text(f, 'Tersedia', 1164, 246, 9, C.muted2, 'regular')
  text(f, isBuy ? '12,480.35 USDT' : '0.1842 BTC', 1300, 246, 9, C.text, 'regular')

  text(f, 'Harga', 1164, 272, 9, C.muted2, 'regular')
  rect(f, 1164, 288, 238, 36, C.ink850, 6, C.ink700)
  text(f, mode === 'limit' ? '96,200.00' : 'Harga pasar terbaik', 1176, 299, 10, mode === 'limit' ? C.text : C.muted, 'regular')
  text(f, 'USDT', 1366, 299, 8, C.muted, 'regular')

  text(f, 'Jumlah', 1164, 336, 9, C.muted2, 'regular')
  rect(f, 1164, 352, 238, 36, C.ink850, 6, C.ink700)
  text(f, '0.025', 1176, 363, 10, C.text, 'regular')
  text(f, 'BTC', 1368, 363, 8, C.muted, 'regular')

  const pct = ['25%', '50%', '75%', '100%']
  for (let i = 0; i < 4; i++) {
    rect(f, 1164 + i * 61, 398, 54, 24, C.ink900, 4, C.ink700)
    textBox(f, pct[i], 1164 + i * 61, 398, 54, 24, 8, C.muted2, 'regular')
  }
  divider(f, 1164, 434, 238)
  text(f, 'Total', 1164, 446, 9, C.muted2, 'regular')
  text(f, '2,405.00 USDT', 1300, 446, 9, C.text, 'regular')
  text(f, 'Biaya (0,1%)', 1164, 466, 9, C.muted2, 'regular')
  text(f, '2.4050 USDT', 1300, 466, 9, C.text, 'regular')
  button(f, (isBuy ? 'Beli ' : 'Jual ') + 'BTC', 1164, 496, 238, 40, isBuy ? C.bull : C.bear, C.bg)
  text(f, 'Saldo akun', 1164, 550, 9, C.muted2, 'regular')
  text(f, 'USDT  12,480.35', 1164, 568, 9, C.text, 'regular')
  text(f, 'BTC  0.1842', 1300, 568, 9, C.text, 'regular')

  panel(f, 266, 610, 1150, 248)
  text(f, 'Order Terbuka (2)', 286, 626, 11, C.volt, 'semibold')
  text(f, 'Riwayat Order', 414, 626, 11, C.muted2, 'regular')
  table(f, ['WAKTU', 'PASANGAN', 'TIPE', 'SISI', 'HARGA', 'JUMLAH', 'TERISI', 'STATUS'], [
    ['21 Okt 09:00', 'BTC/USDT', 'Limit', 'Beli', '96,200.00', '0.025', '0%', 'Terbuka'],
    ['21 Okt 04:00', 'ETH/USDT', 'Limit', 'Jual', '3,980.00', '0.8', '19%', 'Terbuka'],
    ['20 Okt 21:00', 'SOL/USDT', 'Market', 'Beli', '201.40', '12', '100%', 'Terisi'],
    ['20 Okt 14:00', 'ARB/USDT', 'Limit', 'Beli', '1.020', '1,250', '100%', 'Terisi'],
  ], 286, 654, 1110, 46)
}

function buildAdminMateri(f) {
  nav(f, 'Admin')
  pageTitle(f, 'Panel Admin', 'Kelola materi edukasi, soal kuis, dan pengguna.')

  const stats = [['Materi', '8'], ['Kuis', '8'], ['Soal', '16'], ['Pengguna', '24']]
  for (let i = 0; i < 4; i++) statCard(f, stats[i][0], stats[i][1], 32 + i * 346, 164, 334, 82)

  panel(f, 32, 264, 1060, 256)
  text(f, 'Kelola materi', 56, 284, 15, C.text, 'semibold')
  input(f, 'Judul', 'Apa itu Blockchain', 56, 318, 480)
  input(f, 'Topik', 'Dasar', 560, 318, 508)
  input(f, 'Bagian (satu per baris, format Judul|Isi)', 'Pengertian|Blockchain adalah buku besar digital...', 56, 392, 1012, 56)
  button(f, 'Tambah materi', 56, 474, 140, 38, C.volt, C.bg)

  panel(f, 32, 540, 1060, 330)
  table(f, ['TOPIK', 'JUDUL', 'BAGIAN', 'AKSI'], [
    ['Dasar', 'Apa itu Blockchain', '2', 'Ubah   Hapus'],
    ['Aset', 'Mengenal Bitcoin', '2', 'Ubah   Hapus'],
    ['Aset', 'Mengenal Altcoin', '2', 'Ubah   Hapus'],
    ['Keamanan', 'Dompet Kripto', '2', 'Ubah   Hapus'],
    ['Risiko', 'Risiko Aset Kripto', '2', 'Ubah   Hapus'],
  ], 56, 564, 1012, 54)
}

function buildAdminKuis(f) {
  nav(f, 'Admin')
  pageTitle(f, 'Panel Admin', 'Kelola materi edukasi, soal kuis, dan pengguna.')

  panel(f, 32, 164, 1060, 66)
  text(f, 'Kelola soal kuis', 56, 184, 15, C.text, 'semibold')
  rect(f, 790, 180, 278, 36, C.ink850, 6, C.ink700)
  text(f, 'Kuis Apa itu Blockchain', 804, 191, 10, C.text, 'regular')

  panel(f, 32, 246, 1060, 260)
  input(f, 'Pertanyaan', 'Apa fungsi hash pada blockchain?', 56, 270, 1012)
  input(f, 'Pilihan jawaban (satu per baris)', 'Mempercepat internet\nMenghubungkan blok secara aman\nMenyimpan kata sandi\nMencetak koin', 56, 344, 720, 72)
  input(f, 'Nomor jawaban benar', '2', 796, 344, 272)
  button(f, 'Tambah soal', 56, 456, 130, 38, C.volt, C.bg)

  panel(f, 32, 522, 1060, 350)
  table(f, ['NO', 'PERTANYAAN', 'JAWABAN BENAR', 'AKSI'], [
    ['1', 'Apa fungsi hash pada blockchain?', 'Menghubungkan blok secara aman', 'Ubah   Hapus'],
    ['2', 'Di mana salinan buku besar disimpan?', 'Di banyak komputer (node)', 'Ubah   Hapus'],
    ['3', 'Siapa pencipta Bitcoin?', 'Satoshi Nakamoto', 'Ubah   Hapus'],
  ], 56, 546, 1012, 58)
}

/* ------------------------------------------------------------------ */
/* Build all screens                                                   */
/* ------------------------------------------------------------------ */

const SCREENS = [
  { id: 'AUTH-01', title: 'Landing', build: buildLanding },
  { id: 'AUTH-02', title: 'Registrasi', build: buildRegister },
  { id: 'AUTH-03', title: 'Login', build: buildLogin },
  { id: 'USR-01', title: 'Profil', build: buildProfile },
  { id: 'DASH-01', title: 'Dashboard', build: buildDashboard },
  { id: 'EDU-01', title: 'Materi', build: buildMateri },
  { id: 'EDU-02', title: 'Detail Materi', build: buildMateriDetail },
  { id: 'GAME-01', title: 'Daftar Kuis', build: buildKuis },
  { id: 'GAME-02', title: 'Soal Kuis', build: buildKuisSoal },
  { id: 'GAME-03', title: 'Leaderboard', build: buildLeaderboard },
  { id: 'MARKET-01', title: 'Markets', build: buildMarkets },
  { id: 'SIM-01', title: 'Trade Beli', build: function (f) { tradeScreen(f, 'buy') } },
  { id: 'SIM-02', title: 'Trade Jual', build: function (f) { tradeScreen(f, 'sell') } },
  { id: 'SIM-03', title: 'Trade Limit', build: function (f) { tradeScreen(f, 'limit') } },
  { id: 'ADM-01', title: 'Admin Materi', build: buildAdminMateri },
  { id: 'ADM-02', title: 'Admin Kuis', build: buildAdminKuis },
]

async function main() {
  await figma.loadFontAsync(FONT.regular)
  await figma.loadFontAsync(FONT.medium)
  await figma.loadFontAsync(FONT.semibold)
  await figma.loadFontAsync(FONT.bold)

  const page = figma.currentPage
  page.name = 'Cryptonize — 16 Layar'

  let startX = 0
  for (let i = 0; i < page.children.length; i++) {
    const n = page.children[i]
    if (typeof n.x === 'number' && typeof n.width === 'number') {
      startX = Math.max(startX, n.x + n.width + 200)
    }
  }

  const W = 1440
  const H = 900
  const gapX = 100
  const gapY = 140
  const cols = 4
  const frames = []

  for (let i = 0; i < SCREENS.length; i++) {
    const screen = SCREENS[i]
    const col = i % cols
    const row = Math.floor(i / cols)
    const x = startX + col * (W + gapX)
    const y = 40 + row * (H + gapY)

    text(page, screen.id + ' · ' + screen.title, x, y - 28, 16, C.muted2, 'semibold')

    const frame = figma.createFrame()
    page.appendChild(frame)
    frame.name = screen.id + ' — ' + screen.title
    frame.x = x
    frame.y = y
    frame.resize(W, H)
    frame.fills = solid(C.bg)
    frame.clipsContent = true
    screen.build(frame)
    frames.push(frame)
  }

  figma.currentPage.selection = frames
  figma.viewport.scrollAndZoomIntoView(frames)
  figma.notify('✅ 16 layar Cryptonize berhasil dibuat di halaman ini.')
  figma.closePlugin()
}

main().catch(function (err) {
  figma.notify('Gagal membuat mockup: ' + String(err), { error: true, timeout: 10000 })
  figma.closePlugin()
})
