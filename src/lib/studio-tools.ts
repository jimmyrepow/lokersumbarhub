export type StudioToolCategorySlug = "gambar" | "audio" | "developer" | "utilitas" | "ai";

export const STUDIO_TOOL_CATEGORIES = [
  {
    "slug": "gambar",
    "title": "Gambar & Desain",
    "mobileDescription": "Edit, konversi, dan percantik gambar di browser.",
    "description": "Editor foto, konverter, efek visual, dan utilitas gambar yang berjalan langsung di browser."
  },
  {
    "slug": "audio",
    "title": "Audio",
    "mobileDescription": "Rapikan audio dan potong bagian hening.",
    "description": "Bersihkan rekaman dan hilangkan bagian hening dari audio langsung di browser."
  },
  {
    "slug": "developer",
    "title": "Developer",
    "mobileDescription": "Utilitas kode, data, dan format cepat.",
    "description": "Utilitas coding, data, teks, format, dan desain web untuk kebutuhan sehari-hari."
  },
  {
    "slug": "utilitas",
    "title": "Utilitas",
    "mobileDescription": "Generator dan kalkulator praktis.",
    "description": "Generator dan kalkulator praktis untuk berbagai pekerjaan."
  },
  {
    "slug": "ai",
    "title": "AI",
    "mobileDescription": "Butuh konfigurasi layanan AI server.",
    "description": "Tool AI studio memerlukan layanan model dan kredensial server yang belum terkonfigurasi di aplikasi utama."
  }
] as const;

export type StudioTool = { title: string; description: string; slug: string; category: Exclude<StudioToolCategorySlug, "ai">; href: string };

export const STUDIO_TOOLS: StudioTool[] = [
  {
    "title": "ASCII Art Pro",
    "description": "Ubah gambar menjadi susunan karakter teks unik.",
    "slug": "ascii-art",
    "category": "gambar",
    "href": "/tools/gambar/ascii-art"
  },
  {
    "title": "Avatar Bulat",
    "description": "Potong foto menjadi profil lingkaran sempurna untuk UI.",
    "slug": "avatar-circle",
    "category": "gambar",
    "href": "/tools/gambar/avatar-circle"
  },
  {
    "title": "Base64 Decoder",
    "description": "Ubah string Base64 kembali menjadi file media asli.",
    "slug": "base64-decode",
    "category": "gambar",
    "href": "/tools/gambar/base64-decode"
  },
  {
    "title": "Base64 Tool",
    "description": "Ubah gambar menjadi string data URI untuk pengembangan web.",
    "slug": "base64-tool",
    "category": "gambar",
    "href": "/tools/gambar/base64-tool"
  },
  {
    "title": "Bloom FX",
    "description": "Efek pendaran cahaya (glow) mewah untuk visual premium.",
    "slug": "bloom",
    "category": "gambar",
    "href": "/tools/gambar/bloom"
  },
  {
    "title": "Blur",
    "description": "Gunakan blur langsung di browser tanpa perlu aplikasi terpisah.",
    "slug": "blur",
    "category": "gambar",
    "href": "/tools/gambar/blur"
  },
  {
    "title": "Bulge Warp",
    "description": "Distorsi lensa cembung atau cekung pada gambar.",
    "slug": "bulge",
    "category": "gambar",
    "href": "/tools/gambar/bulge"
  },
  {
    "title": "Canvas Text",
    "description": "Tambah teks caption dan judul pada kanvas gambar.",
    "slug": "canvas-text",
    "category": "gambar",
    "href": "/tools/gambar/canvas-text"
  },
  {
    "title": "CMYK Splitter",
    "description": "Pisahkan kanal warna untuk kebutuhan separasi cetak.",
    "slug": "cmyk-split",
    "category": "gambar",
    "href": "/tools/gambar/cmyk-split"
  },
  {
    "title": "Color Balance",
    "description": "Keseimbangan warna RGB tingkat lanjut untuk grading.",
    "slug": "color-balance",
    "category": "gambar",
    "href": "/tools/gambar/color-balance"
  },
  {
    "title": "Color Mixer",
    "description": "Eksperimen pencampuran saluran warna RGB.",
    "slug": "color-mixer",
    "category": "gambar",
    "href": "/tools/gambar/color-mixer"
  },
  {
    "title": "Corner Rounder",
    "description": "Bulatkan sudut gambar dengan radius piksel yang presisi.",
    "slug": "corners",
    "category": "gambar",
    "href": "/tools/gambar/corners"
  },
  {
    "title": "Atur DPI",
    "description": "Ubah resolusi cetak metadata gambar untuk kebutuhan percetakan.",
    "slug": "dpi-adjuster",
    "category": "gambar",
    "href": "/tools/gambar/dpi-adjuster"
  },
  {
    "title": "Duotone Filter",
    "description": "Efek gradasi dua warna artistik untuk estetika modern.",
    "slug": "duotone",
    "category": "gambar",
    "href": "/tools/gambar/duotone"
  },
  {
    "title": "Edge Detection",
    "description": "Analisis kontur garis tepi menggunakan kernel Laplacian.",
    "slug": "edge-detection",
    "category": "gambar",
    "href": "/tools/gambar/edge-detection"
  },
  {
    "title": "Emboss Pro",
    "description": "Efek tekstur relief 3D pada elemen gambar.",
    "slug": "emboss",
    "category": "gambar",
    "href": "/tools/gambar/emboss"
  },
  {
    "title": "EXIF Inspector",
    "description": "Inspeksi data teknis dan properti tersembunyi pada biner gambar.",
    "slug": "exif-view",
    "category": "gambar",
    "href": "/tools/gambar/exif-view"
  },
  {
    "title": "Film Grain",
    "description": "Tekstur grain vintage sinematik untuk hasil foto analog.",
    "slug": "film-grain",
    "category": "gambar",
    "href": "/tools/gambar/film-grain"
  },
  {
    "title": "Filter Studio",
    "description": "Editor foto untuk kecerahan, kontras, dan suasana visual.",
    "slug": "filters",
    "category": "gambar",
    "href": "/tools/gambar/filters"
  },
  {
    "title": "Gamma Tuner",
    "description": "Koreksi pencahayaan mid-tone tanpa merusak hitam/putih.",
    "slug": "gamma",
    "category": "gambar",
    "href": "/tools/gambar/gamma"
  },
  {
    "title": "Glitch Maker",
    "description": "Efek distorsi digital bergaya cyberpunk yang estetik.",
    "slug": "glitch",
    "category": "gambar",
    "href": "/tools/gambar/glitch"
  },
  {
    "title": "Grayscale Pro",
    "description": "Konversi monokrom dengan kontrol kontras tinggi.",
    "slug": "grayscale-pro",
    "category": "gambar",
    "href": "/tools/gambar/grayscale-pro"
  },
  {
    "title": "Grid Splitter",
    "description": "Potong gambar secara presisi untuk grid profil Instagram.",
    "slug": "grid-splitter",
    "category": "gambar",
    "href": "/tools/gambar/grid-splitter"
  },
  {
    "title": "Halftone Filter",
    "description": "Filter titik-titik koran retro untuk desain cetak.",
    "slug": "halftone",
    "category": "gambar",
    "href": "/tools/gambar/halftone"
  },
  {
    "title": "Heatmap",
    "description": "Gunakan heatmap langsung di browser tanpa perlu aplikasi terpisah.",
    "slug": "heatmap",
    "category": "gambar",
    "href": "/tools/gambar/heatmap"
  },
  {
    "title": "Histogram",
    "description": "Analisis distribusi tonal dan grafik warna citra.",
    "slug": "histogram",
    "category": "gambar",
    "href": "/tools/gambar/histogram"
  },
  {
    "title": "Image Border",
    "description": "Tambahkan bingkai atau border warna pada foto Anda.",
    "slug": "image-border",
    "category": "gambar",
    "href": "/tools/gambar/image-border"
  },
  {
    "title": "Konverter Gambar",
    "description": "Konversi massal ke WebP, JPG, PNG secara lokal dengan optimasi ukuran.",
    "slug": "image-converter",
    "category": "gambar",
    "href": "/tools/gambar/image-converter"
  },
  {
    "title": "Image Flipper",
    "description": "Putar balik gambar secara horisontal atau vertikal.",
    "slug": "image-flipper",
    "category": "gambar",
    "href": "/tools/gambar/image-flipper"
  },
  {
    "title": "Invert",
    "description": "Gunakan invert langsung di browser tanpa perlu aplikasi terpisah.",
    "slug": "invert",
    "category": "gambar",
    "href": "/tools/gambar/invert"
  },
  {
    "title": "Kaleidoscope",
    "description": "Ciptakan geometri fraktal melingkar dari gambar apa pun.",
    "slug": "kaleido",
    "category": "gambar",
    "href": "/tools/gambar/kaleido"
  },
  {
    "title": "Loji Mixer",
    "description": "Pencampuran warna logaritma untuk tone unik.",
    "slug": "loji-mix",
    "category": "gambar",
    "href": "/tools/gambar/loji-mix"
  },
  {
    "title": "Lomo",
    "description": "Gunakan lomo langsung di browser tanpa perlu aplikasi terpisah.",
    "slug": "lomo",
    "category": "gambar",
    "href": "/tools/gambar/lomo"
  },
  {
    "title": "Luma Keyer",
    "description": "Ekstraksi matte transparansi berdasarkan kecerahan.",
    "slug": "luma-key",
    "category": "gambar",
    "href": "/tools/gambar/luma-key"
  },
  {
    "title": "Luminance Tool",
    "description": "Kontrol pencahayaan tingkat lanjut pada saluran luminansi.",
    "slug": "luminance",
    "category": "gambar",
    "href": "/tools/gambar/luminance"
  },
  {
    "title": "Median Filter",
    "description": "Penghilang noise bintik (despeckle) tingkat lanjut.",
    "slug": "median",
    "category": "gambar",
    "href": "/tools/gambar/median"
  },
  {
    "title": "Hapus Metadata",
    "description": "Bersihkan data privasi EXIF dan GPS secara permanen dari foto.",
    "slug": "metadata-cleaner",
    "category": "gambar",
    "href": "/tools/gambar/metadata-cleaner"
  },
  {
    "title": "Mirror",
    "description": "Gunakan mirror langsung di browser tanpa perlu aplikasi terpisah.",
    "slug": "mirror",
    "category": "gambar",
    "href": "/tools/gambar/mirror"
  },
  {
    "title": "Generator Mockup",
    "description": "Presentasi produk dengan frame browser dan latar artistik.",
    "slug": "mockup",
    "category": "gambar",
    "href": "/tools/gambar/mockup"
  },
  {
    "title": "Noise Studio",
    "description": "Generator tekstur grain analog fungsional.",
    "slug": "noise",
    "category": "gambar",
    "href": "/tools/gambar/noise"
  },
  {
    "title": "Oil Paint Art",
    "description": "Simulasi lukisan cat minyak tekstural secara digital.",
    "slug": "oil-paint",
    "category": "gambar",
    "href": "/tools/gambar/oil-paint"
  },
  {
    "title": "Opacity Pro",
    "description": "Kontrol saluran alfa untuk transparansi gambar.",
    "slug": "opacity",
    "category": "gambar",
    "href": "/tools/gambar/opacity"
  },
  {
    "title": "Overlay",
    "description": "Gunakan overlay langsung di browser tanpa perlu aplikasi terpisah.",
    "slug": "overlay",
    "category": "gambar",
    "href": "/tools/gambar/overlay"
  },
  {
    "title": "Ekstrak Palet",
    "description": "Identifikasi warna dominan dan ambil kode HEX dari gambar.",
    "slug": "palette-extractor",
    "category": "gambar",
    "href": "/tools/gambar/palette-extractor"
  },
  {
    "title": "Pattern",
    "description": "Gunakan pattern langsung di browser tanpa perlu aplikasi terpisah.",
    "slug": "pattern",
    "category": "gambar",
    "href": "/tools/gambar/pattern"
  },
  {
    "title": "Perspective",
    "description": "Gunakan perspective langsung di browser tanpa perlu aplikasi terpisah.",
    "slug": "perspective",
    "category": "gambar",
    "href": "/tools/gambar/perspective"
  },
  {
    "title": "Pixelate Art",
    "description": "Ubah citra menjadi gaya retro 8-bit yang klasik.",
    "slug": "pixelate",
    "category": "gambar",
    "href": "/tools/gambar/pixelate"
  },
  {
    "title": "Optimasi PNG",
    "description": "Kompresi aset PNG tanpa mengurangi kualitas (Lossless compression).",
    "slug": "png-opt",
    "category": "gambar",
    "href": "/tools/gambar/png-opt"
  },
  {
    "title": "Polaroid",
    "description": "Gunakan polaroid langsung di browser tanpa perlu aplikasi terpisah.",
    "slug": "polaroid",
    "category": "gambar",
    "href": "/tools/gambar/polaroid"
  },
  {
    "title": "Posterize Art",
    "description": "Pengurangan level warna untuk gaya Pop Art yang unik.",
    "slug": "posterize",
    "category": "gambar",
    "href": "/tools/gambar/posterize"
  },
  {
    "title": "Resizer Pro",
    "description": "Ubah ukuran gambar untuk preset Instagram, YouTube, dan Twitter.",
    "slug": "resizer",
    "category": "gambar",
    "href": "/tools/gambar/resizer"
  },
  {
    "title": "RGB Splitter",
    "description": "Pisahkan saluran warna primer Merah, Hijau, Biru.",
    "slug": "rgb-split",
    "category": "gambar",
    "href": "/tools/gambar/rgb-split"
  },
  {
    "title": "Scan Line",
    "description": "Efek garis scan monitor CRT retro untuk video/foto.",
    "slug": "scan-line",
    "category": "gambar",
    "href": "/tools/gambar/scan-line"
  },
  {
    "title": "Selective Gray",
    "description": "Isolasi warna tertentu dengan latar belakang abu-abu.",
    "slug": "selective-gray",
    "category": "gambar",
    "href": "/tools/gambar/selective-gray"
  },
  {
    "title": "Sepia",
    "description": "Gunakan sepia langsung di browser tanpa perlu aplikasi terpisah.",
    "slug": "sepia",
    "category": "gambar",
    "href": "/tools/gambar/sepia"
  },
  {
    "title": "Shadow Studio",
    "description": "Tambah kedalaman dengan drop shadow yang halus.",
    "slug": "shadow-studio",
    "category": "gambar",
    "href": "/tools/gambar/shadow-studio"
  },
  {
    "title": "Sharpen Pro",
    "description": "Tingkatkan ketajaman garis tepi gambar secara lokal.",
    "slug": "sharpen",
    "category": "gambar",
    "href": "/tools/gambar/sharpen"
  },
  {
    "title": "Pencil Sketch",
    "description": "Konversi foto menjadi sketsa arsir pensil yang artistik.",
    "slug": "sketch",
    "category": "gambar",
    "href": "/tools/gambar/sketch"
  },
  {
    "title": "Solarize Filter",
    "description": "Efek artistik pembalikan warna berbasis ambang batas.",
    "slug": "solarize",
    "category": "gambar",
    "href": "/tools/gambar/solarize"
  },
  {
    "title": "Image Stitcher",
    "description": "Gabungkan banyak gambar secara vertikal menjadi satu file.",
    "slug": "stitcher",
    "category": "gambar",
    "href": "/tools/gambar/stitcher"
  },
  {
    "title": "Threshold B&W",
    "description": "Konversi biner hitam putih murni berdasarkan level.",
    "slug": "threshold",
    "category": "gambar",
    "href": "/tools/gambar/threshold"
  },
  {
    "title": "Tilt Shift",
    "description": "Gunakan tilt shift langsung di browser tanpa perlu aplikasi terpisah.",
    "slug": "tilt-shift",
    "category": "gambar",
    "href": "/tools/gambar/tilt-shift"
  },
  {
    "title": "Potong Cerdas",
    "description": "Hapus margin kosong atau transparan secara otomatis.",
    "slug": "trim",
    "category": "gambar",
    "href": "/tools/gambar/trim"
  },
  {
    "title": "Vignette Studio",
    "description": "Efek gelap dramatis pada tepian gambar untuk fokus subjek.",
    "slug": "vignette",
    "category": "gambar",
    "href": "/tools/gambar/vignette"
  },
  {
    "title": "Watermark Pro",
    "description": "Tambah logo atau teks hak cipta untuk melindungi karya visual.",
    "slug": "watermark",
    "category": "gambar",
    "href": "/tools/gambar/watermark"
  },
  {
    "title": "Wave Distortion",
    "description": "Efek riak gelombang air dinamis pada gambar.",
    "slug": "wave",
    "category": "gambar",
    "href": "/tools/gambar/wave"
  },
  {
    "title": "Audio FX Studio",
    "description": "Edit suara dengan 20+ profil studio musik profesional.",
    "slug": "audio-cleaner",
    "category": "audio",
    "href": "/tools/audio/audio-cleaner"
  },
  {
    "title": "Dead Air Remover",
    "description": "Hapus jeda sunyi pada podcast atau rekaman vokal.",
    "slug": "dead-air-remover",
    "category": "audio",
    "href": "/tools/audio/dead-air-remover"
  },
  {
    "title": "Case Converter",
    "description": "Ubah teks ke UPPERCASE, lowercase, camelCase, snake_case.",
    "slug": "case-converter",
    "category": "developer",
    "href": "/tools/developer/case-converter"
  },
  {
    "title": "Color Contrast",
    "description": "Cek aksesibilitas kontras warna standar WCAG.",
    "slug": "color-contrast",
    "category": "developer",
    "href": "/tools/developer/color-contrast"
  },
  {
    "title": "CSV to JSON",
    "description": "Konversi data tabel CSV ke format objek JSON.",
    "slug": "csv-json",
    "category": "developer",
    "href": "/tools/developer/csv-json"
  },
  {
    "title": "Flexbox Studio",
    "description": "Alat bantu visual desain tata letak CSS Flexbox.",
    "slug": "flexbox-studio",
    "category": "developer",
    "href": "/tools/developer/flexbox-studio"
  },
  {
    "title": "Glassmorphism",
    "description": "Generator efek UI kaca transparan (frosted glass).",
    "slug": "glassmorphism",
    "category": "developer",
    "href": "/tools/developer/glassmorphism"
  },
  {
    "title": "Gradient Studio",
    "description": "Ciptakan gradasi warna linear CSS yang modern.",
    "slug": "gradient-gen",
    "category": "developer",
    "href": "/tools/developer/gradient-gen"
  },
  {
    "title": "Hash Master",
    "description": "Generate hash SHA-256 secara biner dan lokal.",
    "slug": "hash-master",
    "category": "developer",
    "href": "/tools/developer/hash-master"
  },
  {
    "title": "HTML Entities",
    "description": "Enkode dan dekode karakter khusus entitas HTML.",
    "slug": "html-entities",
    "category": "developer",
    "href": "/tools/developer/html-entities"
  },
  {
    "title": "JSON Beautifier",
    "description": "Rapikan atau kompres kode JSON yang berantakan.",
    "slug": "json-beautifier",
    "category": "developer",
    "href": "/tools/developer/json-beautifier"
  },
  {
    "title": "JSON to YAML",
    "description": "Konversi format data JSON ke YAML secara instan.",
    "slug": "json-yaml",
    "category": "developer",
    "href": "/tools/developer/json-yaml"
  },
  {
    "title": "JWT Inspector",
    "description": "Dekode dan periksa token JWT secara lokal dan aman.",
    "slug": "jwt-inspector",
    "category": "developer",
    "href": "/tools/developer/jwt-inspector"
  },
  {
    "title": "List Cleaner",
    "description": "Hapus duplikat dan sortir daftar teks secara massal.",
    "slug": "list-cleaner",
    "category": "developer",
    "href": "/tools/developer/list-cleaner"
  },
  {
    "title": "Markdown Studio",
    "description": "Editor markdown real-time dengan pratinjau instan.",
    "slug": "markdown-studio",
    "category": "developer",
    "href": "/tools/developer/markdown-studio"
  },
  {
    "title": "PX to REM",
    "description": "Kalkulator konversi unit piksel ke REM untuk UI.",
    "slug": "px-rem",
    "category": "developer",
    "href": "/tools/developer/px-rem"
  },
  {
    "title": "RegEx Lab",
    "description": "Uji ekspresi reguler (RegEx) secara interaktif.",
    "slug": "regex-lab",
    "category": "developer",
    "href": "/tools/developer/regex-lab"
  },
  {
    "title": "SQL Formatter",
    "description": "Rapikan dan beautify kode query database SQL.",
    "slug": "sql-formatter",
    "category": "developer",
    "href": "/tools/developer/sql-formatter"
  },
  {
    "title": "SVG Viewer",
    "description": "Inspeksi dan pratinjau kode sumber vektor SVG.",
    "slug": "svg-view",
    "category": "developer",
    "href": "/tools/developer/svg-view"
  },
  {
    "title": "URL Tool",
    "description": "Encode dan decode string URL dengan aman.",
    "slug": "url-tool",
    "category": "developer",
    "href": "/tools/developer/url-tool"
  },
  {
    "title": "Aspect Ratio",
    "description": "Kalkulator proporsi dimensi gambar fungsional.",
    "slug": "aspect-calculator",
    "category": "utilitas",
    "href": "/tools/utilitas/aspect-calculator"
  },
  {
    "title": "Barcode Maker",
    "description": "Buat barcode Code128 standar untuk label produk.",
    "slug": "barcode-gen",
    "category": "utilitas",
    "href": "/tools/utilitas/barcode-gen"
  },
  {
    "title": "Favicon Gen",
    "description": "Buat ikon browser (ICO) standar dari gambar.",
    "slug": "favicon-generator",
    "category": "utilitas",
    "href": "/tools/utilitas/favicon-generator"
  },
  {
    "title": "Lorem Ipsum",
    "description": "Generator teks dummy placeholder untuk desain.",
    "slug": "lorem-ipsum",
    "category": "utilitas",
    "href": "/tools/utilitas/lorem-ipsum"
  },
  {
    "title": "Password Pro",
    "description": "Generator kata sandi kuat berbasis entropi lokal.",
    "slug": "password-gen",
    "category": "utilitas",
    "href": "/tools/utilitas/password-gen"
  },
  {
    "title": "QR Generator",
    "description": "Hasilkan kode QR statis untuk link atau kontak.",
    "slug": "qr-gen",
    "category": "utilitas",
    "href": "/tools/utilitas/qr-gen"
  }
];
