"""Membangun PDF Laporan Progres PBL Pertemuan 10 untuk proyek Cryptonize."""
import os
from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_JUSTIFY, TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import cm
from reportlab.platypus import (Image, KeepTogether, PageBreak, Paragraph,
                                SimpleDocTemplate, Spacer, Table, TableStyle)

BASE = os.path.dirname(os.path.abspath(__file__))
SHOT = os.path.join(BASE, 'screenshots')
OUT = os.path.join(BASE, 'P10_3312501104_Joshua Togar Sibuea.pdf')

INK = colors.HexColor('#0f172a')
ACCENT = colors.HexColor('#1f6feb')
MUTED = colors.HexColor('#64748b')
LIGHT = colors.HexColor('#eef2f7')
BORDER = colors.HexColor('#cbd5e1')

ss = getSampleStyleSheet()
styles = {
    'title': ParagraphStyle('title', parent=ss['Title'], fontName='Helvetica-Bold',
                            fontSize=17, leading=22, textColor=INK, alignment=TA_CENTER,
                            spaceAfter=6),
    'subtitle': ParagraphStyle('subtitle', parent=ss['Normal'], fontName='Helvetica-Bold',
                               fontSize=11.5, leading=16, textColor=ACCENT, alignment=TA_CENTER,
                               spaceAfter=2),
    'meta': ParagraphStyle('meta', parent=ss['Normal'], fontName='Helvetica',
                           fontSize=9.5, leading=13, textColor=MUTED, alignment=TA_CENTER),
    'h1': ParagraphStyle('h1', parent=ss['Heading1'], fontName='Helvetica-Bold',
                         fontSize=13, leading=17, textColor=INK, spaceBefore=14, spaceAfter=6),
    'h2': ParagraphStyle('h2', parent=ss['Heading2'], fontName='Helvetica-Bold',
                         fontSize=11, leading=15, textColor=INK, spaceBefore=10, spaceAfter=4),
    'body': ParagraphStyle('body', parent=ss['BodyText'], fontName='Helvetica',
                           fontSize=10, leading=15, textColor=INK, alignment=TA_JUSTIFY,
                           spaceAfter=6),
    'small': ParagraphStyle('small', parent=ss['BodyText'], fontName='Helvetica',
                            fontSize=8.5, leading=12, textColor=MUTED, alignment=TA_LEFT),
    'cell': ParagraphStyle('cell', parent=ss['BodyText'], fontName='Helvetica',
                           fontSize=8.8, leading=12, textColor=INK),
    'cellb': ParagraphStyle('cellb', parent=ss['BodyText'], fontName='Helvetica-Bold',
                            fontSize=8.8, leading=12, textColor=INK),
    'cap': ParagraphStyle('cap', parent=ss['Normal'], fontName='Helvetica-Oblique',
                          fontSize=8.5, leading=11, textColor=MUTED, alignment=TA_CENTER,
                          spaceBefore=3),
}


def P(text, style='body'):
    return Paragraph(text, styles[style])


def data_table(rows, widths, header=True, align_center_cols=()):
    t = Table(rows, colWidths=widths, repeatRows=1 if header else 0)
    style = [
        ('GRID', (0, 0), (-1, -1), 0.5, BORDER),
        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
        ('LEFTPADDING', (0, 0), (-1, -1), 5),
        ('RIGHTPADDING', (0, 0), (-1, -1), 5),
        ('TOPPADDING', (0, 0), (-1, -1), 4),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
    ]
    if header:
        style += [('BACKGROUND', (0, 0), (-1, 0), LIGHT),
                  ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold')]
    for c in align_center_cols:
        style.append(('ALIGN', (c, 0), (c, -1), 'CENTER'))
    t.setStyle(TableStyle(style))
    return t


def screenshot(name, width=16.0 * cm):
    path = os.path.join(SHOT, name)
    if not os.path.exists(path):
        return None
    from PIL import Image as PILImage
    with PILImage.open(path) as im:
        w, h = im.size
    height = width * h / w
    max_h = 10.7 * cm
    if height > max_h:
        height = max_h
        width = height * w / h
    img = Image(path, width=width, height=height)
    img.hAlign = 'CENTER'
    return img


def shot_block(no, title, file, caption):
    img = screenshot(file)
    story = [P(f'{no}. {title}', 'cellb')]
    if img is not None:
        story.append(img)
    else:
        story.append(P('[Tangkapan layar belum tersedia]', 'small'))
    story.append(P(caption, 'cap'))
    return KeepTogether(story)


def footer(canvas, doc):
    canvas.saveState()
    canvas.setStrokeColor(BORDER)
    canvas.setLineWidth(0.5)
    canvas.line(2 * cm, 1.45 * cm, A4[0] - 2 * cm, 1.45 * cm)
    canvas.setFont('Helvetica', 8)
    canvas.setFillColor(MUTED)
    canvas.drawString(2 * cm, 1.05 * cm,
                      'Laporan Progres PBL Pertemuan 10 — Cryptonize Web (PBLIF3-PA04)')
    canvas.drawRightString(A4[0] - 2 * cm, 1.05 * cm, f'Halaman {doc.page}')
    canvas.restoreState()


def build():
    doc = SimpleDocTemplate(OUT, pagesize=A4, leftMargin=2 * cm, rightMargin=2 * cm,
                            topMargin=1.7 * cm, bottomMargin=1.9 * cm,
                            title='Laporan Progres PBL 10 - Cryptonize',
                            author='Joshua Togar Sibuea; Iwan Gayus Pasaribu')
    s = []

    # ---------------------------- judul ----------------------------
    s += [Spacer(1, 0.2 * cm), P('LAPORAN PROGRES PENGEMBANGAN PROYEK PBL', 'title'),
          P('PERTEMUAN 10 — MATA KULIAH INTERAKSI MANUSIA DAN KOMPUTER (IMK)', 'subtitle'),
          Spacer(1, 0.15 * cm),
          P('Program Studi Teknik Informatika · Jurusan Teknik Informatika · Politeknik Negeri Batam · 2026', 'meta'),
          Spacer(1, 0.5 * cm)]

    # ---------------------------- A ----------------------------
    s += [P('A. Identitas Kelompok dan Struktur Tim', 'h1')]
    ident = [
        [P('Keterangan', 'cellb'), P('Detail', 'cellb')],
        [P('Nama Kelompok', 'cell'), P('PBLIF3-PA04', 'cell')],
        [P('Judul Proyek PBL', 'cell'),
         P('Cryptonize — Platform Web Edukasi Literasi Aset Kripto dengan Gamifikasi dan Simulasi Trading Real-Time', 'cell')],
        [P('Leader / Ketua Tim', 'cell'), P('Joshua Togar Sibuea (3312501104)', 'cell')],
        [P('Repositori GitHub', 'cell'),
         P('https://github.com/iwangayus123099/Uchiha-crytptonize-web', 'cell')],
    ]
    s.append(data_table(ident, [4.2 * cm, 12.3 * cm]))
    s.append(Spacer(1, 0.35 * cm))
    s.append(P('Daftar Anggota Tim &amp; Pembagian Fokus Kerja', 'h2'))
    anggota = [
        [P('No', 'cellb'), P('Nama Anggota', 'cellb'), P('NIM', 'cellb'),
         P('Peran', 'cellb'), P('Fokus Modul / Tanggung Jawab', 'cellb')],
        [P('1', 'cell'), P('Joshua Togar Sibuea', 'cell'), P('3312501104', 'cell'),
         P('Ketua', 'cell'),
         P('Front-end dan integrasi: landing page, dashboard, pasar (markets), terminal trading, dompet &amp; konversi aset, profil, progres belajar, kuis, leaderboard, serta panel admin. Mengatur arsitektur state, routing, dan pengujian alur aplikasi.', 'cell')],
        [P('2', 'cell'), P('Iwan Gayus Pasaribu', 'cell'), P('3312501107', 'cell'),
         P('Anggota', 'cell'),
         P('Autentikasi (registrasi, login, logout), materi edukasi dan modul pembelajaran, kelola materi &amp; soal kuis oleh admin, dokumentasi, serta dukungan pengujian blackbox.', 'cell')],
    ]
    s.append(data_table(anggota, [1.0 * cm, 3.2 * cm, 2.1 * cm, 1.7 * cm, 8.5 * cm],
                        align_center_cols=(0, 2, 3)))
    s.append(PageBreak())

    # ---------------------------- B ----------------------------
    s += [P('B. Ringkasan Status dan Persentase Progres Proyek', 'h1')]
    s.append(P('<b>Status Progres Keseluruhan Proyek: 90% Selesai</b>', 'body'))
    s.append(P('Seluruh lapisan antarmuka pengguna (front-end) dan alur bisnis sisi klien telah selesai '
               'dibangun serta berfungsi penuh dengan data tersimpan di browser (localStorage). Proyek telah '
               'mencakup 16 layar utama: autentikasi, profil, dashboard, edukasi, kuis, leaderboard, pasar, '
               'trading, dompet, dan panel admin. Sisa 10% merupakan penyambungan ke backend API dan basis data '
               'serta penyempurnaan pengujian.', 'body'))
    komp = [
        [P('Komponen', 'cellb'), P('Persentase', 'cellb'), P('Penjelasan Rinci Capaian', 'cellb')],
        [P('1. Front-End UI/UX (Tampilan dan Navigasi)', 'cell'), P('95% – 100%', 'cell'),
         P('16 halaman selesai dan interaktif: AUTH-01 Landing, AUTH-02 Registrasi, AUTH-03 Login, USR-01 Profil, '
           'DASH-01 Dashboard, EDU-01/02 Materi, GAME-01/02/03 Kuis &amp; Leaderboard, MARKET-01 Pasar, '
           'SIM-01/02/03 Trade &amp; Dompet, serta ADM-01/02 Admin. Navigasi, filter, modal, grafik, dan formulir berjalan.', 'cell')],
        [P('2. State, Data, dan Logika Simulasi', 'cell'), P('90%', 'cell'),
         P('Autentikasi demo, progres materi, skor kuis, poin, favorit, order, saldo, dan riwayat transaksi '
           'tersimpan di localStorage; harga bergerak secara simulasi. Siap dipindahkan ke API.', 'cell')],
        [P('3. Back-End API &amp; Basis Data', 'cell'), P('15%', 'cell'),
         P('Struktur data dan kontrak fungsi sudah disiapkan, tetapi API serta basis data server belum dibuat. '
           'Saat ini seluruh data masih berada di sisi klien.', 'cell')],
    ]
    s.append(data_table(komp, [4.6 * cm, 2.2 * cm, 9.7 * cm], align_center_cols=(1,)))
    s.append(Spacer(1, 0.3 * cm))
    s.append(P('Rincian capaian per modul utama:', 'h2'))
    tabel_progres = [
        [P('Modul', 'cellb'), P('Status', 'cellb'), P('Capaian', 'cellb')],
        [P('Autentikasi &amp; Profil', 'cell'), P('Selesai', 'cell'),
         P('Registrasi dengan validasi email/username dan indikator kekuatan kata sandi; login/logout; ubah profil, bio, level, dan preferensi.', 'cell')],
        [P('Edukasi (Materi)', 'cell'), P('Selesai', 'cell'),
         P('Materi per topik, daftar isi, estimasi waktu baca, tandai selesai/belum selesai per bagian, navigasi materi sebelumnya/berikutnya.', 'cell')],
        [P('Kuis &amp; Gamifikasi', 'cell'), P('Selesai', 'cell'),
         P('Kuis pilihan ganda dengan navigator soal, tinjau jawaban sebelum kirim, skor terbaik, durasi pengerjaan, poin, dan badge level.', 'cell')],
        [P('Leaderboard', 'cell'), P('Selesai', 'cell'),
         P('Peringkat berdasarkan poin, rincian poin materi vs kuis, badge, pencarian peserta, dan penanda akun sendiri.', 'cell')],
        [P('Pasar &amp; Trading', 'cell'), P('Selesai', 'cell'),
         P('Daftar aset dengan pencarian/kategori/urutan, dominasi kapitalisasi, favorit tersimpan, chart candlestick, order book, order limit/market, dan biaya transaksi.', 'cell')],
        [P('Dompet', 'cell'), P('Selesai', 'cell'),
         P('Saldo multi-aset, grafik portofolio, deposit/tarik simulasi, konversi aset (biaya 0,1%), filter riwayat, dan opsi sembunyikan saldo.', 'cell')],
        [P('Panel Admin', 'cell'), P('Selesai', 'cell'),
         P('CRUD materi, duplikasi materi, kelola soal kuis, ganti judul kuis, pencarian pengguna, reset progres, dan pengaturan peran.', 'cell')],
    ]
    s.append(data_table(tabel_progres, [3.8 * cm, 1.8 * cm, 10.9 * cm], align_center_cols=(1,)))

    # ---------------------------- C ----------------------------
    s.append(PageBreak())
    s += [P('C. Output Pertemuan 10', 'h1')]
    s.append(P('1. Progres Implementasi Halaman Utama Aplikasi Front-End', 'h2'))
    s.append(P('Pengerjaan front-end aplikasi telah mencapai 95–100%. Seluruh halaman utama mulai dari landing page, '
               'registrasi, login, dashboard, materi, kuis, leaderboard, pasar, terminal trading, dompet, profil, '
               'hingga panel admin sudah selesai dibuat dan siap digunakan. Setiap halaman memiliki tampilan responsif, '
               'state yang konsisten, serta validasi masukan. Aplikasi dibangun dengan TanStack Start (React 19), '
               'Tailwind CSS v4, TanStack Store, dan Chart.js.', 'body'))

    s.append(P('2. Bukti Komponen dan Navigasi Antarmuka Sudah Berfungsi', 'h2'))
    s.append(P('Seluruh komponen dan navigasi antarmuka sudah berfungsi dengan baik. Header menyesuaikan menu berdasarkan '
               'peran pengguna (pengguna umum atau admin), notifikasi menampilkan order terbuka dan transaksi yang diproses, '
               'serta perpindahan antarhalaman berjalan tanpa muat ulang. Tombol, modal, filter, formulir, grafik, '
               'salin alamat deposit, konversi aset, dan unduhan data telah diuji dan berjalan. Aplikasi dapat dijalankan '
               'secara lokal dengan perintah <font face="Courier">npm install</font> lalu '
               '<font face="Courier">npm run dev</font>.', 'body'))
    s.append(P('Link Video Demo Progress: (lampirkan tautan video demo tim, misalnya Google Drive/YouTube)', 'small'))
    s.append(Spacer(1, 0.25 * cm))

    s.append(P('3. Screenshot Hasil Implementasi Aplikasi', 'h2'))
    s.append(P('Berikut tangkapan layar hasil implementasi antarmuka aplikasi pada peran pengguna dan admin:', 'body'))

    shots = [
        ('Halaman Landing (AUTH-01)', '01-landing.png',
         'Landing page dengan hero, ringkasan fitur, dan ajakan mendaftar.'),
        ('Halaman Registrasi (AUTH-02)', '02-register.png',
         'Formulir pendaftaran akun dengan validasi dan indikator kekuatan kata sandi.'),
        ('Halaman Login (AUTH-03)', '03-login.png',
         'Halaman masuk dengan akun demo dan penanganan kesalahan.'),
        ('Dashboard Pengguna (DASH-01)', '04-dashboard.png',
         'Ringkasan poin, saldo, portofolio, PnL, order terbuka, progres belajar, dan pasar pilihan.'),
        ('Halaman Pasar (MARKET-01)', '05-markets.png',
         'Daftar aset, pencarian, kategori, favorit, dominasi kapitalisasi, dan perubahan harga.'),
        ('Terminal Trading (SIM-01/02)', '06-trade.png',
         'Chart candlestick, order book, formulir beli/jual, estimasi biaya, dan sisa saldo.'),
        ('Dompet &amp; Konversi Aset (SIM-03)', '07-wallet.png',
         'Saldo multi-aset, grafik portofolio, deposit/tarik, konversi aset, dan riwayat transaksi.'),
    ]
    for i, (title, file, cap) in enumerate(shots, start=1):
        s.append(Spacer(1, 0.2 * cm))
        s.append(shot_block(i, title, file, cap))

    s.append(PageBreak())
    shots2 = [
        ('Materi Edukasi (EDU-01/02)', '08-materi.png',
         'Materi per topik dengan daftar isi, estimasi waktu baca, dan penandaan bagian selesai.'),
        ('Kuis Interaktif (GAME-01/02)', '09-kuis.png',
         'Soal pilihan ganda dengan navigator, progres menjawab, dan tinjauan sebelum mengirim.'),
        ('Papan Peringkat (GAME-03)', '10-leaderboard.png',
         'Klasemen poin, badge level, rincian poin materi/kuis, dan pencarian peserta.'),
        ('Profil Pengguna (USR-01)', '11-profile.png',
         'Identitas, level, bio, rincian poin, preferensi, dan pengaturan akun.'),
        ('Panel Admin (ADM-01/02)', '12-admin.png',
         'Pengelolaan materi, soal kuis, pengguna, reset progres, dan pengaturan peran.'),
    ]
    for i, (title, file, cap) in enumerate(shots2, start=8):
        s.append(Spacer(1, 0.2 * cm))
        s.append(shot_block(i, title, file, cap))

    s.append(PageBreak())
    s.append(P('4. Source Code', 'h2'))
    s.append(P('Seluruh source code proyek Cryptonize telah dikelola menggunakan Git dan disimpan pada repositori '
               'GitHub tim:', 'body'))
    s.append(P('• URL Repositori GitHub: https://github.com/iwangayus123099/Uchiha-crytptonize-web', 'body'))
    s.append(P('• Struktur utama: <font face="Courier">src/routes</font> (halaman), '
               '<font face="Courier">src/lib</font> (state &amp; logika), '
               '<font face="Courier">src/components</font> (komponen UI), '
               '<font face="Courier">src/data</font> (data simulasi), '
               '<font face="Courier">figma-plugin</font> (plugin mockup 16 layar).', 'body'))

    s.append(P('5. Catatan Progres dan Kendala Pengembangan PBL', 'h2'))
    s.append(P('<b>Catatan Progres Pengembangan:</b>', 'body'))
    s.append(P('• Struktur proyek dirapikan berdasarkan lapisan: halaman (routes), komponen UI, state global, dan data simulasi.', 'body'))
    s.append(P('• Seluruh 16 layar mockup telah diimplementasikan dan saling terhubung melalui navigasi.', 'body'))
    s.append(P('• Fitur baru ditambahkan: favorit pasar, konversi aset, preferensi akun, tinjau jawaban kuis, '
               'badge level, duplikasi materi, dan reset progres pengguna.', 'body'))
    s.append(P('• Tampilan harga, chart, dan order book menggunakan data simulasi yang bergerak secara berkala.', 'body'))
    s.append(P('<b>Kendala yang Dihadapi Selama Pengembangan:</b>', 'body'))
    s.append(P('• Front-end dan back-end belum terhubung sepenuhnya. Data akun, progres, dan transaksi masih '
               'menggunakan localStorage, sehingga belum tersinkron antarperangkat.', 'body'))
    s.append(P('• Harga aset masih simulasi; integrasi API harga nyata (mis. CoinGecko) memerlukan penyesuaian '
               'kuota dan penanganan kegagalan jaringan.', 'body'))
    s.append(P('• Pengujian masih terbatas pada browser desktop; pengujian perangkat seluler dan pengguna nyata '
               'belum dilakukan secara menyeluruh.', 'body'))
    s.append(P('<b>Rencana Tindak Lanjut:</b>', 'body'))
    s.append(P('• Membuat API autentikasi, materi, kuis, progres, order, dan dompet beserta basis data server.', 'body'))
    s.append(P('• Menghubungkan seluruh halaman front-end ke API dan mengganti data localStorage.', 'body'))
    s.append(P('• Menambahkan enkripsi kata sandi, pembatasan akses, dan validasi di sisi server.', 'body'))
    s.append(P('• Melakukan pengujian blackbox menyeluruh, uji perangkat seluler, dan evaluasi usability bersama pengguna pemula.', 'body'))

    doc.build(s, onFirstPage=footer, onLaterPages=footer)
    print('PDF dibuat:', OUT)


if __name__ == '__main__':
    build()
