// Indonesian professional engineering localization for all projects & case studies.
// Imported only by lazy-loaded ProjectSection / ProjectModal / ProjectCaseStudy so
// the eager initial-js entry chunk stays lean.

export const PROJECT_CATEGORY_ID = {
  'AI / Machine Learning': 'AI / Machine Learning',
  'AI Infrastructure': 'Infrastruktur AI',
  Finance: 'Keuangan',
  Payroll: 'Payroll & HR',
  Travel: 'Perjalanan',
  'Data Engineering': 'Rekayasa Data',
  'Web Platform': 'Platform Web',
};

const PROJECTS_ID = {
  'facial-expression-recognition': {
    title: 'Sistem Pengenalan Ekspresi Wajah dengan VGG16 & Atensi SE-Block',
    category: 'AI / Machine Learning',
    role: 'Peneliti & Pengembang',
    impact: [
      'Arsitektur atensi VGG16 + SE-Block untuk kalibrasi ulang fitur wajah adaptif',
      'Evaluasi skripsi melaporkan akurasi validasi 66,9% pada FER-2013 (+15,2% vs baseline)',
      'Demo inferensi interaktif Gradio dideploy di Hugging Face Spaces',
      'Penanganan ketidakseimbangan kelas & label derau dengan Class Weights, Label Smoothing, dan TTA',
    ],
    longDescription:
      `Proyek ini merupakan riset tugas akhir yang berfokus membangun sistem klasifikasi ekspresi wajah tangguh pada dataset FER-2013 'in-the-wild' dengan variasi pencahayaan dan pose ekstrem. Sistem dibangun di atas arsitektur Convolutional Neural Network (CNN) berbasis backbone VGG16 melalui pendekatan Transfer Learning.\n\nInovasi utamanya adalah integrasi mekanisme atensi Squeeze-and-Excitation (SE-Block) tepat setelah backbone VGG16. Mekanisme ini memungkinkan model mengkalibrasi ulang bobot fitur secara adaptif — memprioritaskan area wajah krusial (mata dan mulut) sambil menekan derau latar belakang.\n\nUntuk performa optimal, strategi Aggressive Fine-Tuning diterapkan dengan membuka lapisan konvolusi tingkat tinggi (blok 4 & 5), dilengkapi regularisasi Label Smoothing serta Class Weights untuk menangani ketidakseimbangan kelas. Sebagaimana dilaporkan dalam evaluasi skripsi, skenario teroptimasi mencapai akurasi validasi 66,9% (+15,2% dibanding skenario baseline) dan demo inferensinya dideploy menggunakan Gradio di Hugging Face Spaces.`,
    challenges:
      `1. Ketidakseimbangan Kelas: Dataset FER-2013 memiliki distribusi kelas yang sangat timpang (mis. 'Happy' jauh lebih dominan dibanding 'Disgust').\n   Solusi: Menerapkan Class Weights pada Loss Function untuk memberi penalti lebih besar pada kesalahan prediksi kelas minoritas.\n2. Kemiripan Antar-Kelas: Ekspresi seperti 'Fear' dan 'Surprise' memiliki fitur visual sangat dekat.\n   Solusi: Integrasi SE-Block membantu model membedakan mikro-fitur pada area mata dan bibir.\n3. Label Derau (Noisy Labels): Sebagian label dataset tidak 100% akurat.\n   Solusi: Menerapkan Label Smoothing (0,1) untuk mencegah model terlalu percaya diri pada prediksi.\n4. Variasi Pose In-the-Wild: Citra uji sering kali tidak frontal.\n   Solusi: Menerapkan Test Time Augmentation (TTA) pada fase inferensi untuk merata-ratakan prediksi dari beberapa variasi citra.`,
  },

  'agent-status': {
    title: 'Agent Status — Platform Observabilitas Agen AI',
    category: 'Infrastruktur AI / Pemantauan',
    role: 'Pengembang & Arsitek Sistem',
    impact: [
      'Pemantauan local-first untuk agen pemrograman AI dengan pembaruan WebSocket real-time',
      'Dasbor kesehatan penyedia (latensi/uptime), analitik token, dan inteligensi error',
      'Visualisasi Recharts interaktif dengan gauge animatif dan tata letak responsif',
      'Dukungan MCP (Model Context Protocol) untuk penemuan model otomatis lintas penyedia',
    ],
    features: [
      'Pemantauan kesehatan penyedia real-time (latensi & uptime)',
      'Analitik konsumsi token dan pelacakan biaya',
      'Inteligensi error dengan deteksi pola otomatis',
      'Gauge interaktif dan grafik langsung',
      'Dukungan MCP untuk penemuan model lintas penyedia',
      'Arsitektur local-first dengan penyimpanan SQLite',
      'Dasbor responsif mode gelap',
      'Pembaruan langsung berbasis WebSocket',
    ],
    longDescription:
      'Agent Status adalah platform observabilitas dan pemantauan local-first yang dirancang khusus untuk agen pemrograman AI. Platform ini menyajikan visibilitas real-time terhadap kesehatan penyedia, konsumsi token, dan pola error.\n\nDibangun dengan TypeScript dan Node.js, platform ini menghadirkan dasbor berbasis WebSocket dengan visualisasi Recharts interaktif serta mendukung Model Context Protocol (MCP) untuk penemuan otomatis lintas penyedia di atas penyimpanan lokal SQLite.',
    challenges:
      '1. Arsitektur Data Real-Time: Arsitektur WebSocket berbasis event dengan pembaruan terkelompok dan interval polling penyedia yang dapat dikonfigurasi.\n2. Integrasi MCP: Lapisan abstraksi penyedia yang fleksibel untuk menormalkan respons MCP ke dalam satu model data terpadu.\n3. Performa Dasbor: Recharts dengan transisi terakselerasi hardware serta virtual scrolling untuk log error.',
  },

  cashflow: {
    title: 'Project CashFlow — Manajemen Keuangan Berbasis AI',
    category: 'Manajemen Keuangan Pribadi',
    role: 'Full-Stack Developer',
    impact: [
      'Pemindaian struk Vertex AI menghilangkan pencatatan pengeluaran manual',
      'Integrasi Gmail API mendeteksi otomatis transaksi bank & e-wallet',
      'Insight anggaran real-time dengan laporan pengeluaran bulanan',
    ],
    features: [
      'Pemindai struk AI menggunakan Vertex AI Vision',
      'Parsing email otomatis untuk transaksi bank & e-wallet',
      'Pelacakan anggaran dan insight real-time',
      'Laporan pengeluaran bulanan berdasarkan kategori',
      'Kategori pengeluaran dan batas anggaran kustom',
      'Dukungan multi-akun keuangan',
      'Integrasi OAuth2 Gmail yang aman',
      'Dasbor keuangan responsif',
    ],
    longDescription:
      'CashFlow adalah aplikasi keuangan pribadi yang mengeliminasi pencatatan pengeluaran manual menggunakan Vertex AI untuk pemindaian struk dan Gmail API untuk ekstraksi transaksi otomatis.\n\nTerhubung dengan Gmail melalui OAuth2 untuk mem-parsing notifikasi bank dan e-wallet Indonesia (BCA, Mandiri, GoPay, OVO), menyajikan pelacakan anggaran real-time serta laporan pengeluaran bulanan.',
    challenges:
      '1. Parsing Email: Parser regex berbasis template dengan fallback ML untuk variasi format notifikasi bank/e-wallet.\n2. Integrasi Vertex AI: Prompt terstruktur dengan ambang batas kepercayaan untuk OCR struk.\n3. Keamanan OAuth2: Enkripsi token saat penyimpanan dan pembaruan token otomatis.',
  },

  payrollpro: {
    title: 'PayrollPro — Sistem Manajemen HR, Absensi & Penggajian',
    subtitle: 'Platform HR & Penggajian Modern untuk Perusahaan Indonesia',
    category: 'Sistem Manajemen Penggajian & Absensi Karyawan',
    role: 'Full-Stack Developer & Arsitek Sistem',
    status: 'Siap Produksi',
    description:
      'Platform open-source HR, absensi & penggajian untuk perusahaan Indonesia — Laravel 12 + Vue 3 + Inertia.js, absensi QR & mobile, mesin pajak BPJS/PPh 21, slip gaji PDF, portal karyawan mandiri, dan halaman status publik.',
    impact: [
      '259+ pengujian PHPUnit mencakup service, policy, autentikasi, absensi, payroll, portal, laporan & pengaturan',
      'Absensi QR + mobile dengan GPS geofence dan sinkronisasi offline melalui API terlindungi Sanctum',
      'Mesin pajak Indonesia — BPJS Kesehatan, BPJS Ketenagakerjaan, PPh 21, PTKP, prorata, slip gaji PDF',
      'Portal karyawan mandiri + halaman status publik + pemantauan Laravel Pulse',
    ],
    features: [
      'Kontrol akses berbasis peran — ruang kerja Admin, HR & Karyawan via Spatie Permission + Policies',
      'Absensi QR dengan signed URL — clock-in/out melalui endpoint /scan',
      'API absensi mobile — terlindungi Sanctum dengan sinkronisasi offline & GPS geofence',
      'Proses penggajian — komponen gaji, BPJS, PPh 21, PTKP, dan perhitungan prorata',
      'Pembuatan slip gaji PDF otomatis dengan DomPDF',
      'Impor/ekspor Excel untuk data karyawan & laporan via Laravel Excel',
      'Portal karyawan mandiri — riwayat absensi, slip gaji, info pajak, dan pengajuan cuti',
      'Alur persetujuan cuti & lembur dilengkapi notifikasi',
      'Halaman status publik — status layanan, health API, insiden & jadwal pemeliharaan',
      'Analitik dasbor — ringkasan penggajian, absensi & karyawan dengan ApexCharts',
      'Penguatan keamanan — enkripsi PII, header CSP, rate limiting, dan jejak audit',
      'Pemantauan — dasbor Laravel Pulse + perintah pemeliharaan terjadwal',
      'Mode terang & gelap dengan antarmuka responsif modern',
    ],
    metricsLabels: [
      'Tes PHPUnit',
      'Modul',
      'Peran Pengguna',
      'Endpoint Mobile',
      'Pustaka Ekspor',
      'Catatan Absensi',
      'Karyawan Demo',
      'GitHub Actions',
    ],
    architectureSummary:
      'PayrollPro dirancang sebagai aplikasi Laravel 12 berlapis — controller berperan sebagai adapter HTTP tipis, aturan bisnis berada di Services, alur kerja multi-langkah diorkestrasi oleh Actions, akses data melalui Repositories, dan konstanta domain menggunakan Enum type-safe. Klien web (Vue 3 + Inertia.js) dan mobile (Sanctum API) berbagi satu HTTP kernel.',
    lessons: [
      {
        title: 'Kompleksitas domain lokal adalah inti produk',
        detail:
          'BPJS Kesehatan, BPJS Ketenagakerjaan, PPh 21, PTKP, dan prorata bukan fitur tambahan — melainkan mesin utama. Memodelkannya pada lapisan Services khusus dengan Enum type-safe menjadikan sistem andal dan teruji.',
      },
      {
        title: 'Arsitektur berlapis terbukti bernilai jangka panjang',
        detail:
          'Menjaga controller tetap tipis dan memindahkan logika bisnis ke Actions/Services/Repositories memungkinkan 259+ pengujian otomatis berjalan cepat dan bersih.',
      },
      {
        title: 'Satu model absensi, beragam adapter',
        detail:
          'Input manual, QR signed URL, dan API mobile seluruhnya mengalir ke pipeline absensi yang sama sehingga status data tidak pernah menyimpang.',
      },
      {
        title: 'Keamanan adalah standar wajib data HR',
        detail:
          'Enkripsi field sensitif, header CSP, rate limiting, dan audit trail dirancang sejak awal — bukan sekadar tambalan pasca-audit.',
      },
      {
        title: 'CI menangkap regresi lebih dini',
        detail:
          'Pipeline GitHub Actions yang menjalankan lint, test, build, dan audit keamanan menjaga seluruh 259+ pengujian tetap hijau seiring pertumbuhan ke 11 modul.',
      },
    ],
    roadmap: [
      {
        phase: 'Fase 1',
        title: 'Perluasan Cakupan Pengujian',
        status: 'Berjalan',
        detail:
          'Meningkatkan cakupan uji di atas ≥20% sambil menjaga 259+ pengujian PHPUnit tetap hijau — memprioritaskan kasus tepi prorata gaji dan pajak.',
      },
      {
        phase: 'Fase 2',
        title: 'Jalur Deployment Produksi',
        status: 'Direncanakan',
        detail:
          'Konfigurasi Docker/Nginx sudah tersedia — menyempurnakan stack Redis queue + scheduler serta skenario multi-database (MySQL/PostgreSQL/SQLite).',
      },
      {
        phase: 'Fase 3',
        title: 'Penguatan Supabase / PostgreSQL',
        status: 'Direncanakan',
        detail:
          'Validasi Row-Level Security (RLS) untuk data HR multi-tenant dan penyelesaian jalur produksi PostgreSQL.',
      },
      {
        phase: 'Fase 4',
        title: 'Analitik & Ekspor Lanjutan',
        status: 'Direncanakan',
        detail:
          'Laporan PPh 21 tahunan, dasbor ApexCharts lebih mendalam, dan ekspor Excel tambahan untuk siklus pajak tahunan.',
      },
    ],
    longDescription:
      'PayrollPro adalah platform open-source HR, absensi, dan penggajian untuk perusahaan Indonesia yang mematuhi regulasi BPJS Kesehatan, BPJS Ketenagakerjaan, PPh 21, dan PTKP.\n\nDibangun dengan Laravel 12, Vue 3, Inertia.js 2, dan Tailwind CSS 3. Menghadirkan tiga adapter pencatatan absensi (manual, signed QR URL, dan mobile API Sanctum dengan GPS geofencing) yang didukung 259+ pengujian PHPUnit, slip gaji DomPDF, dan pemantauan Laravel Pulse.',
    challenges:
      '1. Kepatuhan Penggajian: Lapisan Services terdedikasi (payroll, pajak, BPJS) dengan Enum type-safe, orkestrasi Action, dan generasi DomPDF.\n2. Absensi Multi-Perangkat: Satu model absensi terpadu mendukung formulir manual, kode QR bertanda tangan, dan API mobile Sanctum dengan GPS geofencing.\n3. Manajemen Multi-Peran: RBAC Spatie Permission dengan portal karyawan mandiri yang terisolasi.\n4. Data Sensitif PII: Enkripsi tingkat field saat penyimpanan, header CSP, rate limiting, serta audit keamanan di CI.',
  },

  'explore-bali': {
    title: 'Explore Bali — Platform Pemesanan Wisata & Tur',
    subtitle: 'Portal Wisata Bali PHP-Native untuk Destinasi, Tiket & Transportasi',
    category: 'Website Pemesanan Wisata & Pariwisata',
    role: 'Full-Stack Developer & Arsitek Sistem',
    status: 'Siap Produksi',
    description:
      'Platform pemesanan wisata Bali berbasis PHP native — galeri destinasi detail, alur pencarian penerbangan / hotel / bus / mobil, deep-link tiket.com, dan panduan e-Visa. Murni PHP + MySQL tanpa framework, siap shared hosting.',
    impact: [
      'Arsitektur PHP + MySQL tanpa framework — 16+ halaman siap deploy di shared hosting',
      '6 destinasi unggulan dengan galeri detail dan skema MySQL 14 tabel',
      'Alur pencarian pesawat (Lion Air · Garuda Indonesia), hotel, bus & sewa mobil dengan deep-link pemesanan',
      'Navbar bersama + CSS per halaman yang responsif penuh tanpa tahap build',
    ],
    features: [
      'Etalase destinasi — 6 destinasi kurasi Bali dengan halaman detail',
      'Halaman detail destinasi lengkap dengan galeri multi-foto',
      'Pencarian penerbangan (Surabaya ↔ Denpasar) dengan maskapai nyata (Lion Air, Garuda Indonesia)',
      'Alur pemesanan hotel dengan check-in/out, pilihan kamar & deep-link tiket.com',
      'Alur sewa mobil dengan kota penjemputan, tanggal & tautan pemesanan tiket.com',
      'Pencarian tiket bus dengan rute operator',
      'Hub menu transportasi — pesawat, mobil & bus dalam satu tempat',
      'Hub menu tiket — opsi bus, hotel & sewa mobil',
      'Halaman informasi visa lengkap dengan panduan pengajuan e-Visa',
      'Halaman tentang & kontak',
      'Arsitektur navbar bersama + CSS per halaman',
      'Responsif penuh — tanpa build step, tanpa framework',
    ],
    metricsLabels: [
      'Halaman PHP',
      'Tabel MySQL',
      'Destinasi',
      'Hotel',
      'Maskapai',
      'Mobil Sewa',
      'Operator Bus',
      'Build Step',
    ],
    architectureSummary:
      'Explore Bali adalah portal wisata PHP + MySQL tanpa framework. Setiap modul berupa berkas .php yang berbagi satu adapter mysqli (connection.php) dan navbar bersama — tanpa router, tanpa ORM, tanpa build step. Pencarian menggunakan prepared statement pada data operator nyata dan meneruskan checkout ke deep-link tiket.com.',
    lessons: [
      {
        title: 'Batasan mempertajam keputusan arsitektur',
        detail:
          'Tanpa framework dan tanpa build step, struktur dibangun lewat konvensi konsisten — satu halaman per modul, navbar bersama, dan satu adapter database menjaga 16+ halaman tetap mudah dirawat.',
      },
      {
        title: 'Deep-link lebih pragmatis daripada membangun ulang sistem pembayaran',
        detail:
          'Alur pencarian memproses operator nyata dan meneruskan checkout ke URL tiket.com di skema database — menghadirkan kapabilitas pemesanan nyata tanpa kompleksitas payment gateway.',
      },
      {
        title: 'Dump skema adalah artefak deployment',
        detail:
          'bali.sql menyertakan seluruh 14 tabel beserta seed destinasi, hotel, penerbangan, mobil, dan bus sehingga demo mudah direproduksi di stack LAMP mana pun.',
      },
      {
        title: 'Batas skalabilitas CSS per halaman',
        detail:
          '16 stylesheet manual berhasil dijalankan, sekaligus memperlihatkan batas duplikasi yang menjadi alasan kuat penggunaan preprocessor CSS dan arsitektur komponen modern.',
      },
      {
        title: 'Prepared statement tetap krusial di PHP murni',
        detail:
          'Join multi-tabel across bookings_hotel, bookings_pesawat, dan routes_bus menggunakan kueri terparameterisasi sehingga tetap aman dari SQL injection tanpa ORM.',
      },
    ],
    roadmap: [
      {
        phase: 'Fase 1',
        title: 'Konfirmasi Pemesanan & Faktur',
        status: 'Direncanakan',
        detail:
          'Menyimpan riwayat pemesanan lokal dan menghasilkan halaman faktur siap cetak selain penerusan deep-link tiket.com.',
      },
      {
        phase: 'Fase 2',
        title: 'Autentikasi & Dasbor Pengguna',
        status: 'Direncanakan',
        detail:
          'Login/registrasi berbasis sesi serta dasbor Pesanan Saya agar pengunjung dapat meninjau reservasi sebelumnya.',
      },
      {
        phase: 'Fase 3',
        title: 'Modernisasi Framework',
        status: 'Direncanakan',
        detail:
          'Migrasi ke Laravel dengan Blade, Eloquent, dan migrasi skema untuk menggantikan CSS per halaman dan SQL manual.',
      },
      {
        phase: 'Fase 4',
        title: 'Integrasi Payment Gateway Nyata',
        status: 'Direncanakan',
        detail:
          'Integrasi Midtrans / Xendit untuk menyelesaikan transaksi langsung di dalam aplikasi.',
      },
    ],
    longDescription:
      'Explore Bali adalah platform pemesanan wisata berbasis PHP native yang memandu pengunjung menjelajahi destinasi, transportasi, dan tiket di Bali tanpa ketergantungan framework. Enam destinasi kurasi — Pantai Kuta, Tanah Lot, Nusa Penida, Gunung Batur, Pantai Pandawa, dan GWK — disajikan dengan galeri detail di atas backend PHP + MySQL murni.\n\nAlur pencarian penerbangan, hotel, bus, dan sewa mobil mengeksekusi kueri prepared statement terhadap skema 14 tabel (bali.sql) dan meneruskan checkout akhir ke deep-link tiket.com, lengkap dengan panduan e-Visa Indonesia.',
    challenges:
      '1. Batasan Tanpa Framework: Membangun portal multi-halaman tanpa Laravel atau build step menuntut konvensi struktur yang disiplin.\n   Solusi: Satu halaman per modul dengan navbar bersama dan satu adapter mysqli menjaga 16+ halaman tetap rapi.\n\n2. Data Pemesanan Nyata Tanpa Payment Stack: Kueri prepared statement menampilkan operator nyata dan meneruskan checkout ke deep-link tiket.com.\n\n3. Join Pencarian Multi-Tabel: Kueri SQL terparameterisasi menggabungkan tabel pesawat, hotel, dan bus dengan filter tanggal dan kamar opsional.\n\n4. Reproduksibilitas Demo: bali.sql mengemas seluruh 14 tabel beserta data seed realistis untuk impor satu langkah di LAMP stack.',
  },

  'superfood-ofd-scraper': {
    title: 'SuperFood OFD Scraper — Platform Akuisisi Data Enterprise',
    subtitle: 'Platform Data OFD Enterprise untuk GoFood · GrabFood · ShopeeFood',
    category: 'Rekayasa Data / Web Scraping',
    role: 'Data Engineer & Arsitek Platform',
    status: 'Siap Produksi',
    description:
      'Platform akuisisi data kelas enterprise untuk layanan pesan-antar makanan Indonesia — strategi 4-tier, integrasi portal merchant, antrean tugas terdistribusi, REST API, dan dasbor analitik modern.',
    impact: [
      'Strategi akuisisi 4-tier — jalur portal merchant mencapai keandalan 95%+ dengan posisi legal yang bersih',
      '150 unit test di 13 modul mencakup parser, vault, circuit breaker, API merchant, dan lapisan arsip',
      'Konektor merchant siap produksi untuk GoBiz, GrabMerchant, dan Shopee Seller Center',
      'Validasi data nyata: 128 merchant, 192 item menu, dan 124 promo dari GrabFood Jakarta',
    ],
    features: [
      'Strategi akuisisi 4-tier — publik → mobile → portal merchant → partner API',
      'Playwright StealthBrowser dengan 7 lapisan anti-bot (proxy, UA, fingerprint, jitter, backoff, circuit breaker)',
      'Integrasi portal merchant — konektor GoBiz, GrabMerchant, dan Shopee Seller Center',
      'Vault kredensial terenkripsi Fernet dengan manajemen seed TOTP (2FA)',
      'Antrean tugas terdistribusi Redis + Celery dengan pemantauan Flower (atau DAG Airflow)',
      'REST API FastAPI dengan autentikasi API-key + rate limiting slowapi',
      'Dasbor analitik Svelte dengan grafik Chart.js dan matriks status platform',
      'Snapshot menu time-series di PostgreSQL 16 dengan baris immutable',
      'Ekspor streaming JSON/CSV + arsip payload mentah S3 untuk replay parsing',
      'Metrik Prometheus /metrics + dasbor Grafana siap pakai dengan alerting',
      'Stack Docker Compose — API, 4 worker, beat, dan Flower',
      'Gerbang CI GitHub Actions — lint ruff + seluruh suite unit test',
    ],
    metricsLabels: [
      'Tier Akuisisi',
      'Platform Didukung',
      'Konektor Merchant',
      'Unit Test',
      'Modul Test',
      'Endpoint REST',
      'Kota Dipantau',
      'Lapisan Anti-Bot',
    ],
    architectureSummary:
      'SuperFood dirancang sebagai pipeline bertahap yang terpisah — setiap tahap memiliki tanggung jawab tunggal dan kontrak DTO berversi. Penemuan berbasis browser berjalan terpisah dari ekstraksi detail berbasis HTTP sehingga bagian ringan dapat diskalakan secara horizontal.',
    lessons: [
      {
        title: 'Jalur bersih sekaligus jalur paling andal',
        detail:
          'Portal merchant Tier 3 menghasilkan keandalan 95%+ dengan ~50 field per restoran dibanding 60–80% dan ~8 field dari scraping publik — kepatuhan legal dan kualitas data berjalan searah.',
      },
      {
        title: 'WAF mengubah arsitektur, bukan sekadar konfigurasi',
        detail:
          'Tencent EdgeOne + Akamai di GoFood dan penonaktifan web ShopeeFood membuktikan tuning stealth saja tidak cukup — strategi 4-tier adalah solusi arsitektural yang tepat.',
      },
      {
        title: 'Simpan payload nyata untuk uji regresi parser',
        detail:
          'Fixture tangkapan nyata GrabFood (316 KB pencarian + 2,4 MB merchant) menjaga pengujian parser agar perubahan skema terdeteksi sebelum merusak pipeline.',
      },
      {
        title: 'Rencanakan jalur jangka panjang sambil mengeksekusi jalur cepat',
        detail:
          'Partner API Tier 4 membutuhkan waktu BD 4–16 minggu; memulai negosiasi sembari menskalakan Tier 3 membangun daya tawar sejak dini.',
      },
      {
        title: 'Jangan bergantung pada permukaan web yang dinonaktifkan',
        detail:
          'shopeefood.co.id kini berstatus NXDOMAIN. Resep mobile menjadi cadangan, sementara konektor merchant menjadi fondasi jangka panjang.',
      },
    ],
    roadmap: [
      {
        phase: 'Fase 1',
        title: 'Skalabilitas Portal Merchant Tier 3',
        status: 'Berjalan',
        detail:
          'Memperluas cakupan Tier 3 melampaui 100 restoran opt-in dengan alur onboarding mandiri sebagai modal negosiasi Tier 4.',
      },
      {
        phase: 'Fase 2',
        title: 'Reverse-Engineering Mobile Tier 2',
        status: 'Resep → Implementasi',
        detail:
          'Dokumentasi resep di docs/strategy.md menggunakan VM region Indonesia dan perangkat fisik dengan spesifikasi API tersimpan sebagai artefak.',
      },
      {
        phase: 'Fase 3',
        title: 'Partner / Open Platform API Tier 4',
        status: 'Peta Jalan BD',
        detail:
          'Integrasi resmi Grab Partner Insights, Gojek/GoBiz Open, dan Shopee Open Platform secara paralel dengan pertumbuhan Tier 3.',
      },
      {
        phase: 'Fase 4',
        title: 'Penguatan Anti-Bot Tier 1',
        status: 'Berkelanjutan',
        detail:
          'Patchright, spoofing fingerprint TLS (curl-impersonate), fallback CAPTCHA, dan peningkatan proxy residensial exit Indonesia.',
      },
    ],
    longDescription:
      'SuperFood OFD Scraper adalah platform akuisisi data kelas enterprise untuk layanan pesan-antar makanan Indonesia — GoFood, GrabFood, dan ShopeeFood. Bukan sekadar scraper, melainkan platform data lengkap: strategi akuisisi 4-tier, antrean tugas terdistribusi, penyimpanan time-series, REST API berversi, dan dasbor analitik modern.\n\nJalur produksi utama (Tier 3) mengintegrasikan portal merchant resmi (GoBiz, GrabMerchant, Shopee Seller Center) untuk keandalan 95%+ dengan kepatuhan legal yang bersih, didukung Redis + Celery/Airflow, DTO Pydantic v2, PostgreSQL 16, arsip S3, FastAPI, dasbor Svelte, serta observabilitas Prometheus + Grafana. Tervalidasi pada data nyata GrabFood Jakarta (128 merchant, 192 menu, 124 promo) dan 150 unit test.',
    challenges:
      '1. Penguatan WAF GoFood: Dilindungi Tencent EdgeOne + Akamai.\n   Solusi: Memindahkan jalur produksi ke integrasi portal merchant Tier 3 (GoBiz) dengan posisi ToS yang bersih.\n\n2. Penonaktifan Web ShopeeFood: shopeefood.co.id berstatus NXDOMAIN.\n   Solusi: Mendokumentasikan resep reverse-engineering mobile Tier 2 sekaligus mengalirkan data melalui konektor Shopee Seller Center.\n\n3. Rate-Limiting IP & TLS Fingerprinting: Menggunakan proxy residensial exit Indonesia, playwright-stealth, jeda jitter, dan exponential backoff.\n\n4. Pergeseran Skema Parser: Menyimpan fixture payload nyata, kontrak DTO Pydantic, serta peringatan otomatis saat gagal validasi > 1%.\n\n5. Legal & Etika: Prinsip opt-in merchant, tanpa menyimpan PII pengulas, pembatasan geografis Indonesia, serta dokumentasi kajian UU ITE & UU PDP.',
  },

  'sumenep-buku-kerja': {
    title: 'SumenepBukuKerja — Direktori Jasa Lokal & Platform Komunitas',
    subtitle: 'Direktori Jasa Berkeamanan Tinggi React 19 + TypeScript + Convex untuk Warga Sumenep',
    category: 'Platform Web Komunitas',
    role: 'Full-Stack Developer & Arsitek Keamanan',
    status: 'Aktif di Produksi',
    description:
      'Direktori jasa lokal dan papan permintaan warga untuk Sumenep, Jawa Timur — dibangun dengan React 19, TypeScript, Tailwind v4, dan backend realtime Convex dilengkapi enkripsi nomor telepon AES-GCM-256, handoff WhatsApp berbasis contactRef opaque, serta audit otorisasi otomatis.',
    impact: [
      '113 fungsi publik Convex dikunci uji regresi otorisasi (106 berpelindung guard + 7 publik disengaja)',
      'Enkripsi AES-GCM-256 + HKDF untuk nomor telepon warga dengan indeks pencarian HMAC-128',
      'Handoff WhatsApp opaque contactRef 128-bit menjaga nomor usaha tidak pernah bocor ke API publik',
      'Pengurangan muatan katalog publik −45,1% (447,9 KB → 245,8 KB pada 500 listing) melalui proyeksi DTO eksplisit',
    ],
    features: [
      'Katalog penyedia jasa lokal dengan koordinat peta (MapLibre GL) dan filter kategori',
      'Papan permintaan jasa warga dengan DTO tersaring (isMine, canManage, canOffer)',
      'Handoff WhatsApp contactRef 128-bit opaque — nol nomor telepon mentah pada respons publik',
      'Brankas nomor warga AES-GCM-256 + HKDF (phoneVault.ts) dengan kunci pencarian HMAC-128',
      'Gerbang otorisasi terpusat di 113 fungsi Convex yang dijaga public-surface-audit.test.ts',
      'Panel Security Desk dengan pencatatan insiden, 9 aturan deteksi, dan pembatasan laju IP',
      'Cadangan JSON privat mingguan otomatis via cron Convex & pembersihan blob yatim harian',
      'Deduplikasi unggahan SHA-256 di peramban dan allowlist MIME raster ketat (memblokir SVG XSS)',
    ],
    metricsLabels: [
      'Fungsi Convex',
      'API Ber-otorisasi',
      'Hemat Muatan',
      'Brankas Telepon',
    ],
    architectureSummary:
      'SumenepBukuKerja memisahkan permukaan publik dari mutasi istimewa menggunakan proyeksi DTO sisi server eksplisit (toPublicCatalogVendor) serta guard otorisasi Convex terpusat. Nomor telepon warga dienkripsi melalui phoneVault.ts (AES-GCM-256 turunan HKDF + HMAC-128), sementara kontak usaha diselesaikan di server lewat handoff contactRef opaque dengan rate-limiting.',
    longDescription:
      'SumenepBukuKerja adalah direktori jasa lokal dan marketplace komunitas produksi bagi warga dan UMKM di Sumenep, Jawa Timur. Dibangun dengan React 19, TypeScript, Vite 7, Tailwind CSS v4, dan Convex, platform ini menghubungkan warga dengan penyedia jasa lokal melalui katalog kurasi, papan permintaan jasa, ulasan terverifikasi, serta ruang kerja admin dan keamanan.\n\nKeamanan dan minimasi data menjadi prinsip rekayasa utama: kueri katalog publik menerapkan proyeksi eksplisit sisi server (memangkas muatan 500 listing sebesar 45,1% dari 447,9 KB ke 245,8 KB), nomor telepon usaha disalurkan melalui token contactRef opaque 128-bit, nomor warga dienkripsi saat penyimpanan memakai AES-GCM-256 + HMAC-128, dan seluruh 113 endpoint publik Convex dikunci uji audit otomatis.',
    challenges:
      '1. Minimasi Data Publik: Mencegah kebocoran ID internal, metrik analitik, dan nomor mentah di kueri publik.\n   Solusi: Menerapkan daftar putih DTO eksplisit sisi server (toPublicCatalogVendor, request-dto.ts) dan handoff contactRef opaque 128-bit yang terkunci uji regresi.\n\n2. Enkripsi Nomor Warga Tanpa Memutus Pencarian: Nomor telepon harus terenkripsi penuh namun tetap dapat dicari.\n   Solusi: Membangun phoneVault.ts dengan ciphertext AES-GCM-256 turunan HKDF dipasangkan kunci pencarian HMAC-128 terpisah beserta migrasi idempoten.\n\n3. Mencegah Drift Otorisasi di 113 Fungsi Publik: Backend serverless besar rentan memiliki mutasi tanpa guard.\n   Solusi: Membangun public-surface-audit.test.ts yang memindai src/convex/*.ts di setiap test run dan menolak fungsi publik tanpa gerbang otorisasi.',
  },
};

export function localizeProject(project, lang) {
  if (!project || lang !== 'id') return project;
  const tr = PROJECTS_ID[project.slug];
  if (!tr) return project;

  const localized = {
    ...project,
    title: tr.title ?? project.title,
    subtitle: tr.subtitle ?? project.subtitle,
    category: tr.category ?? project.category,
    role: tr.role ?? project.role,
    status: tr.status ?? project.status,
    description: tr.description ?? project.description,
    impact: tr.impact ?? project.impact,
    features: tr.features ?? project.features,
    longDescription: tr.longDescription ?? project.longDescription,
    challenges: tr.challenges ?? project.challenges,
    lessons: tr.lessons ?? project.lessons,
  };

  if (tr.metricsLabels && Array.isArray(project.metrics)) {
    localized.metrics = project.metrics.map((m, i) => ({
      ...m,
      label: tr.metricsLabels[i] ?? m.label,
    }));
  }

  if (tr.architectureSummary && project.architecture) {
    localized.architecture = {
      ...project.architecture,
      summary: tr.architectureSummary,
    };
  }

  if (tr.roadmap && Array.isArray(project.roadmap)) {
    localized.roadmap = project.roadmap.map((r, i) => ({
      ...r,
      ...(tr.roadmap[i] || {}),
    }));
  }

  return localized;
}
