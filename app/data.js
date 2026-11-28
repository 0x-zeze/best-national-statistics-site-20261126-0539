// Data statistik nasional Indonesia 2019-2024, sumber: BPS (bps.go.id).

export const INDICATORS = {
  years: [2019, 2020, 2021, 2022, 2023, 2024],
  population: {
    label: 'Jumlah Penduduk',
    unit: 'juta jiwa',
    source: 'BPS, Statistik Indonesia 2025 / proyeksi penduduk pertengahan tahun (bps.go.id)',
    series: [
      { year: 2019, value: 268.1 },
      { year: 2020, value: 270.2 },
      { year: 2021, value: 272.7 },
      { year: 2022, value: 275.8 },
      { year: 2023, value: 278.7 },
      { year: 2024, value: 281.6 },
    ],
  },
  gdpGrowth: {
    label: 'Pertumbuhan PDB',
    unit: '% yoy',
    note: 'PDB nominal 2024 ADHB: Rp22.139 triliun; PDB per kapita 2024: Rp78,6 juta',
    source: 'BPS, Berita Resmi Statistik 5 Feb 2025 (bps.go.id)',
    series: [
      { year: 2019, value: 5.02 },
      { year: 2020, value: -2.07 },
      { year: 2021, value: 3.70 },
      { year: 2022, value: 5.31 },
      { year: 2023, value: 5.05 },
      { year: 2024, value: 5.03 },
    ],
  },
  gdpNominal2024: 'Rp22.139 triliun',
  gdpPerCapita2024: 'Rp78,6 juta',
  inflation: {
    label: 'Inflasi Tahunan',
    unit: '% yoy akhir tahun',
    source: 'BPS, rilis inflasi 2 Jan 2025 (bps.go.id)',
    series: [
      { year: 2019, value: 2.72 },
      { year: 2020, value: 1.68 },
      { year: 2021, value: 1.87 },
      { year: 2022, value: 5.51 },
      { year: 2023, value: 2.61 },
      { year: 2024, value: 1.57 },
    ],
  },
  poverty: {
    label: 'Tingkat Kemiskinan',
    unit: '%',
    note: 'Sep 2024: 24,06 juta orang; garis kemiskinan Rp595.242/kapita/bulan',
    source: 'BPS, BRS Profil Kemiskinan Sep 2024 No. 07/01/Th. XXVIII, 15 Jan 2025 (bps.go.id)',
    series: [
      { year: 2019, value: 9.22 },
      { year: 2020, value: 9.78 },
      { year: 2021, value: 9.71 },
      { year: 2022, value: 9.57 },
      { year: 2023, value: 9.36 },
      { year: 2024, value: 8.57 },
    ],
  },
  unemployment: {
    label: 'Tingkat Pengangguran Terbuka (TPT)',
    unit: '% Agustus',
    source: 'BPS, Sakernas Agustus 2024 (bps.go.id)',
    series: [
      { year: 2019, value: 5.28 },
      { year: 2020, value: 7.07 },
      { year: 2021, value: 6.49 },
      { year: 2022, value: 5.86 },
      { year: 2023, value: 5.32 },
      { year: 2024, value: 4.91 },
    ],
  },
  hdi: {
    label: 'Indeks Pembangunan Manusia (IPM)',
    unit: 'poin',
    source: 'BPS, IPM 2024 (bps.go.id)',
    series: [
      { year: 2019, value: 71.92 },
      { year: 2020, value: 71.94 },
      { year: 2021, value: 72.29 },
      { year: 2022, value: 72.91 },
      { year: 2023, value: 74.39 },
      { year: 2024, value: 75.02 },
    ],
  },
  lifeExpectancy: {
    label: 'Umur Harapan Hidup (UHH)',
    year: 2024,
    value: 74.15,
    unit: 'tahun',
    source: 'BPS, IPM 2024 (bps.go.id)',
  },
  meanYearsSchooling: {
    label: 'Rata-rata Lama Sekolah (RLS)',
    year: 2024,
    value: 9.05,
    unit: 'tahun',
    source: 'BPS, IPM 2024 (bps.go.id)',
  },
  expectedYearsSchooling: {
    label: 'Harapan Lama Sekolah (HLS)',
    year: 2024,
    value: 13.21,
    unit: 'tahun',
    source: 'BPS, IPM 2024 (bps.go.id)',
  },
  islands: 17380,
  languages: 718,
  landAreaKm2: 1904179.78,
};

export const ISLANDS_POP = [
  { island: 'Jawa', pop: 154.9, note: 'Perkiraan (approx) 2024, juta jiwa' },
  { island: 'Sumatera', pop: 60.8, note: 'Perkiraan (approx) 2024, juta jiwa' },
  { island: 'Sulawesi', pop: 20.6, note: 'Perkiraan (approx) 2024, juta jiwa' },
  { island: 'Kalimantan', pop: 17.5, note: 'Perkiraan (approx) 2024, juta jiwa' },
  { island: 'Papua', pop: 5.6, note: 'Perkiraan (approx) 2024, juta jiwa' },
  { island: 'Bali dan Nusa Tenggara', pop: 15.7, note: 'Perkiraan (approx) 2024, juta jiwa' },
  { island: 'Maluku', pop: 3.4, note: 'Perkiraan (approx) 2024, juta jiwa' },
];

export const SOURCES = [
  {
    name: 'BPS — Statistik Indonesia 2025',
    detail: 'Proyeksi penduduk pertengahan tahun 2019–2024, jumlah pulau (17.380), bahasa daerah (718), dan luas daratan (1.904.179,78 km²). bps.go.id',
  },
  {
    name: 'BPS — Berita Resmi Statistik Pertumbuhan Ekonomi (5 Feb 2025)',
    detail: 'Pertumbuhan PDB 2019–2024 (% yoy), PDB nominal ADHB 2024 (Rp22.139 triliun), dan PDB per kapita 2024 (Rp78,6 juta). bps.go.id',
  },
  {
    name: 'BPS — Rilis Inflasi (2 Jan 2025)',
    detail: 'Inflasi tahunan akhir tahun (% yoy) 2019–2024. bps.go.id',
  },
  {
    name: 'BPS — BRS Profil Kemiskinan Sep 2024 No. 07/01/Th. XXVIII (15 Jan 2025)',
    detail: 'Tingkat kemiskinan 2019–2024; Sep 2024 sebesar 8,57% (24,06 juta orang) dengan garis kemiskinan Rp595.242/kapita/bulan. bps.go.id',
  },
  {
    name: 'BPS — Sakernas Agustus 2024',
    detail: 'Tingkat Pengangguran Terbuka (TPT) Agustus 2019–2024 (%). bps.go.id',
  },
  {
    name: 'BPS — Indeks Pembangunan Manusia (IPM) 2024',
    detail: 'IPM 2019–2024 serta komponen 2024: UHH 74,15 tahun, RLS 9,05 tahun, dan HLS 13,21 tahun. bps.go.id',
  },
];
