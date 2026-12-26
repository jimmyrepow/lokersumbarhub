import { ARTICLE_CATEGORIES, CATEGORIES, LOCATIONS } from "./constants";
import type { Article, Company, Database, Job, JobSeekerProfile, User, WebsiteSettings } from "./types";
import { ADMIN_USER_ID, ADMIN_USERNAME, ensureSingleAdminUser, resolveBootstrapAdminPassword } from "./admin-credentials";
import { hashPassword } from "./auth-crypto";
import { defaultWebManifest } from "./manifest";
import { slugify } from "./utils";

const now = () => new Date().toISOString();
const daysFromNow = (days: number) => new Date(Date.now() + days * 86400000).toISOString();

export function createSeedDatabase(): Database {
  const created = now();

  const users: User[] = [
    {
      id: ADMIN_USER_ID,
      email: ADMIN_USERNAME,
      passwordHash: hashPassword(resolveBootstrapAdminPassword()),
      role: "admin",
      status: "active",
      emailVerified: true,
      createdAt: created,
      updatedAt: created,
    },
  ];

  const profiles: JobSeekerProfile[] = [
    {
      userId: ADMIN_USER_ID,
      fullName: "Aisyah Putri (Akun Demo)",
      phone: "0812-0000-0001",
      address: "Jl. Contoh No. 10, Padang",
      city: "Kota Padang",
      headline: "Fresh Graduate Administrasi & Layanan Pelanggan",
      summary: "Contoh profil untuk menjelajahi fitur pencari kerja LokerSumbarHub.",
      education: [
        {
          institution: "Universitas Contoh (Demo)",
          degree: "S1",
          major: "Manajemen",
          startYear: "2020",
          endYear: "2024",
        },
      ],
      experience: [],
      skills: ["Administrasi", "Microsoft Excel", "Komunikasi"],
      certifications: [],
      preferredCategories: ["Administrasi", "Customer Service"],
      preferredLocations: ["Kota Padang"],
      updatedAt: created,
    },
  ];

  const companies: Company[] = [];

  const jobSeeds: Array<{
    title: string;
    companyId: string;
    categoryId: string;
    location: string;
    employmentType: Job["employmentType"];
    workArrangement: Job["workArrangement"];
    salaryMin: number | null;
    salaryMax: number | null;
    education: Job["education"];
    experienceMin: number;
    skills: string[];
    deadlineDays: number;
    featured?: boolean;
    description: string;
    responsibilities: string[];
    requirements: string[];
    benefits: string[];
  }> = [];

  const jobs: Job[] = jobSeeds.map((seed, index) => {
    const publishDaysAgo = (index % 9) + 1;
    return {
      id: `job-${index + 1}`,
      slug: `${slugify(seed.title)}-${slugify(seed.location)}-${index + 1}`,
      title: seed.title,
      companyId: seed.companyId,
      categoryId: seed.categoryId,
      location: seed.location,
      employmentType: seed.employmentType,
      workArrangement: seed.workArrangement,
      salaryMin: seed.salaryMin,
      salaryMax: seed.salaryMax,
      education: seed.education,
      experienceMin: seed.experienceMin,
      experienceLabel: seed.experienceMin === 0 ? "Fresh Graduate" : `${seed.experienceMin} tahun pengalaman`,
      description: seed.description,
      responsibilities: seed.responsibilities,
      requirements: seed.requirements,
      skills: seed.skills,
      benefits: seed.benefits,
      workingSchedule: seed.workArrangement === "remote" ? "Fleksibel / sesuai kesepakatan" : "Senin–Jumat, 08.00–17.00 WIB",
      applicationMethod: "platform",
      deadline: daysFromNow(seed.deadlineDays),
      status: "approved",
      featured: Boolean(seed.featured),
      isDemo: false,
      views: 24 + index * 7,
      publishedAt: daysFromNow(-publishDaysAgo),
      createdAt: daysFromNow(-publishDaysAgo),
      updatedAt: created,
    };
  });

  const articles: Article[] = [
    {
      id: "art-1",
      slug: "tips-membuat-cv-yang-menarik-untuk-lulusan-sumbar",
      title: "Tips Membuat CV yang Menarik untuk Pencari Kerja di Sumatera Barat",
      excerpt: "Susun CV yang rapi, jelas, dan relevan dengan posisi yang dilamar meski Anda masih fresh graduate.",
      content: `<h2>Mulai dari Informasi yang Jelas</h2><p>CV yang baik memudahkan HRD menemukan informasi penting dalam hitungan detik. Cantumkan nama lengkap, nomor telepon aktif, email profesional, dan domisili di Sumatera Barat atau kesediaan untuk penempatan.</p><h2>Sesuaikan dengan Lowongan</h2><p>Baca deskripsi pekerjaan dengan teliti, lalu soroti pengalaman, keterampilan, dan pendidikan yang paling relevan. Gunakan kata kunci yang muncul pada lowongan secara alami, bukan sekadar menumpuk kata.</p><h2>Tonjolkan Pengalaman Meski Belum Bekerja Formal</h2><p>Mahasiswa dan lulusan baru dapat mencantumkan magang, proyek kuliah, kegiatan organisasi, atau pekerjaan freelance yang pernah dikerjakan. Jelaskan peran dan hasil yang tercapai dengan kalimat singkat.</p><h2>Format Rapi dan Mudah Dibaca</h2><p>Gunakan satu atau dua halaman, font yang terbaca, serta struktur yang konsisten. Simpan dalam format PDF dengan nama file yang profesional, misalnya <strong>Nama_Lengkap_CV.pdf</strong>.</p><h2>Lindungi Data Pribadi</h2><p>Hindari mencantumkan Nomor Induk Kependudukan, nomor rekening, atau foto yang tidak diperlukan. Pastikan Anda mengirim CV hanya melalui kanal resmi perusahaan.</p>`,
      categoryId: "ac-02",
      coverColor: "#1255A0",
      author: "Tim Redaksi LokerSumbarHub",
      status: "published",
      publishedAt: daysFromNow(-14),
      readMinutes: 5,
      createdAt: daysFromNow(-14),
      updatedAt: created,
    },
    {
      id: "art-2",
      slug: "persiapan-wawancara-kerja-bagus-untuk-pemula",
      title: "Persiapan Wawancara Kerja bagi Pemula: Dari Riset hingga Pertanyaan Balik",
      excerpt: "Langkah praktis menghadapi wawancara dengan percaya diri dan menunjukkan kesiapan Anda bekerja.",
      content: `<h2>Riset Perusahaan Terlebih Dahulu</h2><p>Cari tahu bidang usaha, lokasi kantor, nilai perusahaan, serta produk atau layanan yang ditawarkan. Pengetahuan ini menunjukkan ketertarikan Anda dan membantu menjawab pertanyaan dengan lebih tepat.</p><h2>Pahami Posisi yang Dilamar</h2><p>Petakan tugas utama, kualifikasi, dan keterampilan yang dibutuhkan. Siapkan contoh pengalaman atau proyek yang membuktikan Anda mampu menjalankan tugas tersebut.</p><h2>Latih Jawaban Singkat dan Jujur</h2><p>Gunakan kerangka STAR (Situasi, Tugas, Aksi, Hasil) untuk menjawab pertanyaan pengalaman. Bila belum punya pengalaman formal, ceritakan proyek kuliah, magang, atau kegiatan komunitas.</p><h2>Siapkan Pertanyaan untuk Pejuang Wawancara</h2><p>Ajukan pertanyaan tentang proses seleksi, jadwal kerja, pelatihan awal, atau target tiga bulan pertama. Pertanyaan yang bermakna menunjukkan Anda serius membangun karier.</p><h2>Jaga Penampilan dan Ketepatan Waktu</h2><p>Datang lebih awal beberapa menit, berpakaian rapi sesuai budaya kantor, dan pastikan perangkat serta koneksi siap bila wawancara daring.</p>`,
      categoryId: "ac-03",
      coverColor: "#F69A0B",
      author: "Tim Redaksi LokerSumbarHub",
      status: "published",
      publishedAt: daysFromNow(-10),
      readMinutes: 4,
      createdAt: daysFromNow(-10),
      updatedAt: created,
    },
    {
      id: "art-3",
      slug: "cara-mencari-kerja-aman-menghindari-penipuan-lowongan",
      title: "Cara Mencari Kerja yang Aman dan Menghindari Penipuan Lowongan",
      excerpt: "Kenali ciri lowongan mencurigakan, pelajari langkah verifikasi, dan lindungi diri dari biaya rekrutmen ilegal.",
      content: `<h2>Waspadai Permintaan Uang di Awal</h2><p>Perusahaan yang sah tidak meminta biaya pendaftaran, biaya tes, uang jaminan, atau pembelian perlengkapan sebelum proses kerja dimulai. Jangan pernah membayar biaya pendaftaran atau rekrutmen kepada pihak yang tidak dapat diverifikasi.</p><h2>Periksa Identitas Perusahaan</h2><p>Pastikan nama perusahaan, alamat kantor, nomor telepon, dan situs resmi dapat ditelusuri. Bandingkan informasi lowongan dengan kanal resmi perusahaan.</p><h2>Waspadai Gaji Tidak Masuk Akal</h2><p>Tawaran gaji yang jauh di atas rata-rata untuk posisi entry level tanpa penjelasan yang jelas patut dicurigai. Baca persyaratan dan deskripsi tugas secara menyeluruh.</p><h2>Jangan Bagikan Data Sensitif Terlalu Dini</h2><p>Berikan KTP, kartu keluarga, atau data rekening hanya pada tahap yang wajar dan setelah identitas perusahaan jelas. Beri tanda air pada salinan dokumen bila perlu.</p><h2>Gunakan Fitur Lapor</h2><p>Jika menemukan lowongan yang mencurigakan di LokerSumbarHub, gunakan tombol <strong>Lapor Lowongan</strong> agar tim moderasi dapat meninjau dan menindaklanjutinya.</p>`,
      categoryId: "ac-04",
      coverColor: "#102D5C",
      author: "Tim Redaksi LokerSumbarHub",
      status: "published",
      publishedAt: daysFromNow(-7),
      readMinutes: 5,
      createdAt: daysFromNow(-7),
      updatedAt: created,
    },
    {
      id: "art-4",
      slug: "skill-yang-dibutuhkan-fresh-graduate-tahun-ini",
      title: "Keterampilan yang Dibutuhkan Fresh Graduate di Dunia Kerja Saat Ini",
      excerpt: "Kombinasi keterampilan teknis dan lunak yang sering dicari HRD untuk lulusan baru.",
      content: `<h2>Komunikasi yang Jelas</h2><p>Kemampuan menyampaikan ide, menulis pesan profesional, dan mendengarkan dengan baik menjadi dasar kolaborasi di hampir semua bidang pekerjaan.</p><h2>Literasi Digital Dasar</h2><p>Menguasai pengolah kata, spreadsheet, dan alat kolaborasi daring sangat membantu, termasuk untuk posisi administrasi dan layanan pelanggan.</p><h2>Kemampuan Belajar Cepat</h2><p>HRD kerap menilai kesiapan belajar lebih tinggi dibanding pengalaman yang belum dimiliki. Tunjukkan inisiatif belajar lewat kursus, proyek mandiri, atau magang.</p><h2>Manajemen Waktu</h2><p>Disiplin mengerjakan tugas tepat waktu dan mengutamakan prioritas adalah nilai yang mudah dibuktikan sejak masa kuliah.</p><h2>Kerja Sama Tim</h2><p>Berlatihlah berkontribusi dalam tim lintas peran, menghargai masukan, dan menyelesaikan perbedaan pendapat secara profesional.</p>`,
      categoryId: "ac-05",
      coverColor: "#16A36A",
      author: "Tim Redaksi LokerSumbarHub",
      status: "published",
      publishedAt: daysFromNow(-4),
      readMinutes: 4,
      createdAt: daysFromNow(-4),
      updatedAt: created,
    },
    {
      id: "art-5",
      slug: "memulai-karier-di-sumatera-barat-panduan-lulusan-sma-smk",
      title: "Memulai Karier di Sumatera Barat: Panduan untuk Lulusan SMA/SMK",
      excerpt: "Jalur karier, sektor yang banyak menyerap tenaga kerja, dan cara mempersiapkan diri sejak dini.",
      content: `<h2>Kenali Peluang di Daerah Anda</h2><p>Sumatera Barat memiliki beragam sektor lapangan kerja, mulai dari perhotelan dan pariwisata, administrasi, perdagangan, logistik, kesehatan, pendidikan, hingga teknologi dan manufaktur. Peluang tersebar di kota maupun kabupaten.</p><h2>Siapkan Dokumen Dasar</h2><p>Siapkan ijazah, transkrip nilai, KTP, dan CV yang diperbarui. Untuk bidang tertentu, sertifikat keterampilan atau pelatihan dapat menjadi nilai tambah.</p><h2>Pertimbangkan Magang atau Pelatihan Vokasi</h2><p>Magang dan pelatihan keterampilan membantu membangun pengalaman praktis sekaligus memperluas jaringan profesional di daerah.</p><h2>Gunakan Pencarian Berbasis Lokasi</h2><p>Manfaatkan filter kabupaten/kota di LokerSumbarHub agar lowongan yang Anda lihat sesuai dengan domisili atau kesediaan penempatan.</p><h2>Tetap Konsisten dan Evaluasi</h2><p>Pencarian kerja membutuhkan proses. Catat lamaran yang dikirim, evaluasi respons, dan terus perbaiki CV serta kemampuan wawancara.</p>`,
      categoryId: "ac-06",
      coverColor: "#1255A0",
      author: "Tim Redaksi LokerSumbarHub",
      status: "published",
      publishedAt: daysFromNow(-2),
      readMinutes: 5,
      createdAt: daysFromNow(-2),
      updatedAt: created,
    },
    {
      id: "art-6",
      slug: "mengatur-ekspektasi-gaji-sebelum-melamar",
      title: "Mengatur Ekspektasi Gaji Sebelum Melamar: Panduan Praktis untuk Pencari Kerja",
      excerpt: "Cara membaca rentang gaji, menyiapkan angka yang realistis, dan berdiskusi dengan profesional saat wawancara.",
      content: `<h2>Lihat Rentang Gaji sebagai Referensi</h2><p>Rentang gaji pada lowongan membantu Anda menyelaraskan ekspektasi dengan kualifikasi dan tanggung jawab posisi. Perhatikan pula tunjangan, jadwal kerja, dan lokasi penempatan.</p><h2>Hitung Kebutuhan dan Biaya Hidup</h2><p>Susun perkiraan pengeluaran bulanan, termasuk transportasi dan tempat tinggal bila harus pindah kota atau kabupaten. Bandingkan dengan take-home pay setelah potongan yang berlaku.</p><h2>Siapkan Jawaban Mengenai Harapan Gaji</h2><p>Berikan rentang yang realistis dan dapat dipertanggungjawabkan berdasarkan riset posisi serupa, bukan angka yang tidak memiliki dasar.</p><h2>Diskusikan di Tahap yang Tepat</h2><p>Bila gaji belum tercantum, tanyakan dengan sopan pada tahap wawancara atau saat penawaran kerja, dan mintalah rincian tunjangan secara tertulis.</p>`,
      categoryId: "ac-01",
      coverColor: "#F69A0B",
      author: "Tim Redaksi LokerSumbarHub",
      status: "published",
      publishedAt: daysFromNow(-1),
      readMinutes: 4,
      createdAt: daysFromNow(-1),
      updatedAt: created,
    },
  ];

  const settings: WebsiteSettings = {
    siteName: "LokerSumbarHub",
    tagline: "Temukan Peluang, Bangun Karier.",
    contactEmail: "halo@lokersumbarhub.id",
    contactPhone: "+62 751-000-0000",
    address: "Padang, Sumatera Barat, Indonesia",
    heroHeadline: "Temukan Pekerjaan Impianmu di Sumatera Barat",
    heroSubtext:
      "Jelajahi berbagai peluang kerja dari perusahaan terpercaya di seluruh Sumatera Barat. Mulai perjalanan kariermu bersama LokerSumbarHub.",
    employerCtaTitle: "Temukan Talenta Terbaik untuk Perusahaan Anda",
    maintenanceMode: false,
    demoBanner: false,
    updatedAt: created,
  };

  const db: Database = {
    users,
    profiles,
    companies,
    verifications: [],
    categories: CATEGORIES.map((c) => ({ ...c })),
    locations: LOCATIONS.map((l) => ({ ...l })),
    jobs,
    resumes: [],
    applications: [],
    savedJobs: [],
    notifications: [
      {
        id: "ntf-demo-1",
        userId: ADMIN_USER_ID,
        title: "Selamat datang, Admin",
        message: "Akun admin aktif. Kelola lowongan, verifikasi perusahaan, dan konten di panel admin.",
        type: "system",
        link: "/admin",
        read: false,
        createdAt: created,
      },
    ],
    articleCategories: ARTICLE_CATEGORIES.map((c) => ({ ...c })),
    articles,
    reports: [],
    adminLogs: [],
    settings,
    webManifest: defaultWebManifest(),
    searchHistory: {},
  };
  ensureSingleAdminUser(db);
  return db;
}
