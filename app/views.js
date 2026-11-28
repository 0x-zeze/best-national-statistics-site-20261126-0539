import { INDICATORS, ISLANDS_POP, SOURCES } from './data.js';
import { PROVINCES } from './provinces.js';
import { barChart, lineChart, horizontalBarChart } from './charts.js';

const NATIONAL_POP_2024 = INDICATORS.population.series[INDICATORS.population.series.length - 1].value;
const ISLAND_ORDER = ISLANDS_POP.map((item) => item.island);
const SORTED_ISLANDS = [...ISLANDS_POP].sort((a, b) => b.pop - a.pop);
const ISLANDS_SOURCE = 'BPS, Statistik Indonesia 2025 — proyeksi penduduk pertengahan tahun 2024 per pulau (perkiraan, bps.go.id)';
const PROVINCES_SOURCE = 'BPS, Proyeksi Penduduk & Luas Wilayah 38 Provinsi 2024 (angka dibulatkan, bps.go.id)';

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function formatId(value, decimals) {
  const num = Number(value);
  if (!Number.isFinite(num)) return '0';
  const clean = Math.abs(num) < 1e-12 ? 0 : num;
  const fixed = decimals != null ? clean.toFixed(decimals) : String(clean);
  const [intPart, decPart] = fixed.split('.');
  const neg = intPart.startsWith('-');
  const digits = neg ? intPart.slice(1) : intPart;
  const grouped = digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return decPart !== undefined ? `${neg ? '-' : ''}${grouped},${decPart}` : `${neg ? '-' : ''}${grouped}`;
}

function signedId(value, decimals) {
  const clean = Math.abs(value) < 1e-12 ? 0 : value;
  const prefix = clean > 0 ? '+' : '';
  return `${prefix}${formatId(clean, decimals)}`;
}

function valueByYear(series, year) {
  const row = series.find((item) => item.year === year);
  return row ? row.value : 0;
}

function kpiCard({ label, valueText, unit = '', year = '', deltaText = '', deltaClass = '', source = '', gold = false }) {
  return `
    <article class="kpi-card${gold ? ' kpi-card--gold' : ''}">
      <div class="kpi-label">${escapeHtml(label)}</div>
      <div class="kpi-value">${escapeHtml(valueText)}${unit ? ` <span class="kpi-unit">${escapeHtml(unit)}</span>` : ''}</div>
      ${year ? `<div class="kpi-meta">Periode: ${escapeHtml(year)}</div>` : ''}
      ${deltaText ? `<div class="kpi-delta${deltaClass ? ` ${deltaClass}` : ''}">${escapeHtml(deltaText)}</div>` : ''}
      ${source ? `<div class="kpi-source">Sumber: ${escapeHtml(source)}</div>` : ''}
    </article>`;
}

export function renderHome(root) {
  const pop24 = valueByYear(INDICATORS.population.series, 2024);
  const pop23 = valueByYear(INDICATORS.population.series, 2023);
  const popPct = ((pop24 - pop23) / pop23) * 100;

  const gdp24 = valueByYear(INDICATORS.gdpGrowth.series, 2024);
  const gdp23 = valueByYear(INDICATORS.gdpGrowth.series, 2023);

  const inf24 = valueByYear(INDICATORS.inflation.series, 2024);
  const inf23 = valueByYear(INDICATORS.inflation.series, 2023);

  const pov24 = valueByYear(INDICATORS.poverty.series, 2024);
  const pov23 = valueByYear(INDICATORS.poverty.series, 2023);

  const tpt24 = valueByYear(INDICATORS.unemployment.series, 2024);
  const tpt23 = valueByYear(INDICATORS.unemployment.series, 2023);

  const hdi24 = valueByYear(INDICATORS.hdi.series, 2024);
  const hdi23 = valueByYear(INDICATORS.hdi.series, 2023);

  const gdpSvg = lineChart({
    labels: INDICATORS.gdpGrowth.series.map((d) => String(d.year)),
    values: INDICATORS.gdpGrowth.series.map((d) => d.value),
    title: 'Pertumbuhan PDB Indonesia 2019-2024 (% yoy)',
    unit: INDICATORS.gdpGrowth.unit,
  });

  const islandSvg = barChart({
    labels: SORTED_ISLANDS.map((d) => d.island),
    values: SORTED_ISLANDS.map((d) => d.pop),
    title: 'Perkiraan Jumlah Penduduk Indonesia Menurut Pulau 2024 (juta jiwa)',
    unit: 'juta jiwa',
  });

  const topDense = [...PROVINCES].sort((a, b) => b.density - a.density).slice(0, 5);
  const maxDensity = topDense[0].density;

  const sectionLinks = [
    { href: '#/penduduk', title: 'Penduduk', badge: '2019–2024', desc: 'Tren penduduk nasional, rincian per tahun, sebaran pulau, serta fakta pulau, bahasa, dan luas daratan.' },
    { href: '#/ekonomi', title: 'Ekonomi', badge: 'Makro & Sosial', desc: 'Pertumbuhan PDB (grafik batang/garis), inflasi, kemiskinan, TPT, serta PDB nominal dan per kapita 2024.' },
    { href: '#/provinsi', title: '38 Provinsi', badge: 'Tabel & Kalkulator', desc: 'Pencarian nama, saring pulau, urut kolom, rincian pangsa penduduk nasional, dan kalkulator kepadatan.' },
    { href: '#/pendidikan-kesehatan', title: 'Pendidikan & Kesehatan', badge: 'IPM 2024', desc: 'Indeks Pembangunan Manusia 2019–2024, UHH, RLS, HLS, penjelasan dimensi IPM, dan tabel TPT.' },
    { href: '#/metodologi', title: 'Metodologi & Sumber', badge: 'Rujukan BPS', desc: 'Daftar publikasi resmi BPS, catatan pembulatan, catatan kemiskinan Sep 2024, cara kutip, dan privasi.' },
  ];

  root.innerHTML = `
    <section class="hero">
      <span class="page-eyebrow">Ringkasan Nasional 2024 · BPS</span>
      <h1>Potret Statistik Indonesia 2019–2024</h1>
      <p>
        Pada 2024, jumlah penduduk Indonesia mencapai <strong>${formatId(pop24, 1)} juta jiwa</strong> yang tersebar di
        <strong>38 provinsi</strong>. Ekonomi tumbuh stabil <strong>${formatId(gdp24, 2)}%</strong> dengan inflasi
        akhir tahun terkendali di <strong>${formatId(inf24, 2)}%</strong>, tingkat kemiskinan menurun menjadi
        <strong>${formatId(pov24, 2)}%</strong> (Sep 2024), TPT turun ke <strong>${formatId(tpt24, 2)}%</strong> (Agt 2024),
        dan Indeks Pembangunan Manusia meningkat ke <strong>${formatId(hdi24, 2)}</strong>. Seluruh angka bersumber
        dari publikasi resmi Badan Pusat Statistik (bps.go.id).
      </p>
      <div class="fact-strip">
        <span class="fact-pill"><strong>38</strong> provinsi</span>
        <span class="fact-pill"><strong>${formatId(INDICATORS.islands, 0)}</strong> pulau</span>
        <span class="fact-pill"><strong>${formatId(INDICATORS.languages, 0)}</strong> bahasa daerah</span>
        <span class="fact-pill"><strong>${escapeHtml(INDICATORS.gdpNominal2024)}</strong> PDB 2024</span>
      </div>
    </section>

    <section class="section" aria-labelledby="home-kpi-heading">
      <div class="section-header">
        <h2 id="home-kpi-heading">Enam Indikator Utama 2024</h2>
        <span class="section-subtitle">Perbandingan terhadap capaian 2023</span>
      </div>
      <div class="grid-3">
        ${kpiCard({
          label: 'Penduduk 2024',
          valueText: `${formatId(pop24, 1)} jt`,
          unit: 'jiwa',
          year: '2024 (pertengahan tahun)',
          deltaText: `${signedId(popPct, 2)}% vs 2023`,
          source: INDICATORS.population.source,
        })}
        ${kpiCard({
          label: 'Pertumbuhan Ekonomi (PDB)',
          valueText: `${formatId(gdp24, 2)}%`,
          unit: 'yoy',
          year: '2024',
          deltaText: `${signedId(gdp24 - gdp23, 2)} pp vs 2023`,
          deltaClass: 'is-neutral',
          source: INDICATORS.gdpGrowth.source,
          gold: true,
        })}
        ${kpiCard({
          label: 'Inflasi Tahunan',
          valueText: `${formatId(inf24, 2)}%`,
          unit: 'yoy',
          year: 'Des 2024',
          deltaText: `${signedId(inf24 - inf23, 2)} pp vs 2023`,
          source: INDICATORS.inflation.source,
        })}
        ${kpiCard({
          label: 'Tingkat Kemiskinan',
          valueText: `${formatId(pov24, 2)}%`,
          year: 'Sep 2024',
          deltaText: `${signedId(pov24 - pov23, 2)} pp vs 2023`,
          source: INDICATORS.poverty.source,
        })}
        ${kpiCard({
          label: 'Pengangguran Terbuka (TPT)',
          valueText: `${formatId(tpt24, 2)}%`,
          year: 'Agt 2024',
          deltaText: `${signedId(tpt24 - tpt23, 2)} pp vs 2023`,
          source: INDICATORS.unemployment.source,
        })}
        ${kpiCard({
          label: 'Indeks Pembangunan Manusia (IPM)',
          valueText: formatId(hdi24, 2),
          unit: 'poin',
          year: '2024',
          deltaText: `${signedId(hdi24 - hdi23, 2)} poin vs 2023`,
          source: INDICATORS.hdi.source,
          gold: true,
        })}
      </div>
    </section>

    <section class="section chart-grid" aria-label="Grafik ringkasan">
      <article class="chart-card">
        <div class="chart-header">
          <div>
            <h2 class="chart-title">Pertumbuhan Ekonomi 2019–2024</h2>
            <p class="chart-subtitle">Kontraksi pandemi 2020 (-2,07%) diikuti pemulihan stabil di kisaran 5%.</p>
          </div>
          <span class="badge badge--gold">% yoy</span>
        </div>
        <div class="chart-wrap">${gdpSvg}</div>
        <p class="source-note">Sumber: ${escapeHtml(INDICATORS.gdpGrowth.source)}.</p>
      </article>

      <article class="chart-card">
        <div class="chart-header">
          <div>
            <h2 class="chart-title">Penduduk Menurut Pulau (2024)</h2>
            <p class="chart-subtitle">Lebih dari separuh penduduk Indonesia tinggal di Pulau Jawa.</p>
          </div>
          <span class="badge">juta jiwa</span>
        </div>
        <div class="chart-wrap">${islandSvg}</div>
        <p class="source-note">Sumber: ${escapeHtml(ISLANDS_SOURCE)}.</p>
      </article>
    </section>

    <section class="section" aria-labelledby="home-dense-heading">
      <div class="card">
        <div class="card-header">
          <div>
            <h2 id="home-dense-heading" class="card-title">5 Provinsi Terpadat di Indonesia (2024)</h2>
            <p class="card-subtitle">Seluruh lima besar provinsi dengan kepadatan tertinggi berada di Pulau Jawa.</p>
          </div>
          <a class="btn btn-sm" href="#/provinsi">Lihat 38 provinsi →</a>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Peringkat</th>
                <th>Provinsi</th>
                <th>Pulau</th>
                <th class="num">Penduduk 2024 (jt)</th>
                <th class="num">Luas (km²)</th>
                <th class="num">Kepadatan (jiwa/km²)</th>
                <th>Skala</th>
              </tr>
            </thead>
            <tbody>
              ${topDense.map((p, idx) => `
                <tr>
                  <td class="num"><strong>#${idx + 1}</strong></td>
                  <td><strong>${escapeHtml(p.name)}</strong></td>
                  <td><span class="badge badge--muted">${escapeHtml(p.island)}</span></td>
                  <td class="num">${formatId(p.pop2024, 2)}</td>
                  <td class="num">${formatId(p.areaKm2, 0)}</td>
                  <td class="num"><strong>${formatId(p.density, 0)}</strong></td>
                  <td>
                    <div class="inline-bar" aria-hidden="true">
                      <div class="inline-bar-fill${idx === 0 ? ' inline-bar-fill--gold' : ''}" style="width:${Math.max(6, Math.round((p.density / maxDensity) * 100))}%"></div>
                    </div>
                  </td>
                </tr>`).join('')}
            </tbody>
          </table>
        </div>
        <p class="source-note">Sumber: ${escapeHtml(PROVINCES_SOURCE)}.</p>
      </div>
    </section>

    <section class="section" aria-labelledby="home-sections-heading">
      <div class="section-header">
        <h2 id="home-sections-heading">Jelajahi Bagian AngkaNusa</h2>
        <span class="section-subtitle">Seluruh data 2019–2024 dan 38 provinsi tersedia luring</span>
      </div>
      <div class="grid-3">
        ${sectionLinks.map((item) => `
          <article class="card stack">
            <div class="card-header">
              <h3 class="card-title">${escapeHtml(item.title)}</h3>
              <span class="badge">${escapeHtml(item.badge)}</span>
            </div>
            <p class="card-subtitle">${escapeHtml(item.desc)}</p>
            <div>
              <a class="btn btn-primary btn-sm" href="${item.href}">Buka ${escapeHtml(item.title)} →</a>
            </div>
          </article>`).join('')}
      </div>
    </section>`;
}

export function renderPenduduk(root) {
  const series = INDICATORS.population.series;
  const popSvg = lineChart({
    labels: series.map((d) => String(d.year)),
    values: series.map((d) => d.value),
    title: 'Jumlah Penduduk Indonesia 2019-2024 (juta jiwa)',
    unit: INDICATORS.population.unit,
  });

  const islandHorizSvg = horizontalBarChart({
    labels: SORTED_ISLANDS.map((d) => d.island),
    values: SORTED_ISLANDS.map((d) => d.pop),
    title: 'Perkiraan Penduduk Indonesia per Pulau 2024 (juta jiwa)',
    unit: 'juta jiwa',
  });

  root.innerHTML = `
    <section class="page-header">
      <span class="page-eyebrow">Demografi · 2019–2024</span>
      <h1>Penduduk &amp; Geografi Indonesia</h1>
      <p class="page-lead">
        Proyeksi penduduk pertengahan tahun Indonesia bertambah <strong>${formatId(series[series.length - 1].value - series[0].value, 1)} juta jiwa</strong>
        dalam lima tahun terakhir, dari ${formatId(series[0].value, 1)} juta pada 2019 menjadi
        <strong>${formatId(series[series.length - 1].value, 1)} juta jiwa</strong> pada 2024.
      </p>
    </section>

    <section class="section" aria-labelledby="penduduk-facts-heading">
      <div class="section-header">
        <h2 id="penduduk-facts-heading">Fakta Wilayah &amp; Keragaman Indonesia</h2>
        <span class="section-subtitle">Statistik Indonesia 2025, BPS</span>
      </div>
      <div class="grid-3">
        ${kpiCard({
          label: 'Jumlah Pulau',
          valueText: formatId(INDICATORS.islands, 0),
          unit: 'pulau',
          year: 'Statistik Indonesia 2025',
          source: 'BPS, Statistik Indonesia 2025 (bps.go.id)',
          gold: true,
        })}
        ${kpiCard({
          label: 'Bahasa Daerah',
          valueText: formatId(INDICATORS.languages, 0),
          unit: 'bahasa',
          year: 'Statistik Indonesia 2025',
          source: 'BPS, Statistik Indonesia 2025 (bps.go.id)',
        })}
        ${kpiCard({
          label: 'Luas Daratan',
          valueText: formatId(INDICATORS.landAreaKm2, 2),
          unit: 'km²',
          year: 'Statistik Indonesia 2025',
          source: 'BPS, Statistik Indonesia 2025 (bps.go.id)',
        })}
      </div>
    </section>

    <section class="section">
      <article class="chart-card">
        <div class="chart-header">
          <div>
            <h2 class="chart-title">Tren Jumlah Penduduk Indonesia 2019–2024</h2>
            <p class="chart-subtitle">Proyeksi penduduk pertengahan tahun (juta jiwa).</p>
          </div>
          <span class="badge">juta jiwa</span>
        </div>
        <div class="chart-wrap">${popSvg}</div>
        <p class="source-note">Sumber: ${escapeHtml(INDICATORS.population.source)}.</p>
      </article>
    </section>

    <section class="section" aria-labelledby="penduduk-year-heading">
      <article class="card">
        <div class="card-header">
          <div>
            <h2 id="penduduk-year-heading" class="card-title">Rincian Penduduk per Tahun (2019–2024)</h2>
            <p class="card-subtitle">Pilih tahun untuk melihat jumlah penduduk dan laju pertumbuhan terhadap tahun sebelumnya.</p>
          </div>
          <div class="tabs" role="tablist" aria-label="Pilih tahun penduduk">
            ${series.map((d) => `
              <button type="button" class="tab-btn" role="tab" data-year="${d.year}" aria-selected="${d.year === 2024 ? 'true' : 'false'}">${d.year}</button>`).join('')}
          </div>
        </div>
        <div id="penduduk-year-panel" class="callout callout--gold" role="tabpanel" aria-live="polite"></div>
        <p class="source-note">Sumber: ${escapeHtml(INDICATORS.population.source)}.</p>
      </article>
    </section>

    <section class="section">
      <article class="chart-card">
        <div class="chart-header">
          <div>
            <h2 class="chart-title">Sebaran Penduduk Menurut Pulau (2024)</h2>
            <p class="chart-subtitle">Perkiraan jumlah penduduk per gugus pulau besar (juta jiwa), diurutkan dari terbesar.</p>
          </div>
          <span class="badge badge--gold">Perkiraan 2024</span>
        </div>
        <div class="chart-wrap">${islandHorizSvg}</div>
        <p class="source-note">Sumber: ${escapeHtml(ISLANDS_SOURCE)}.</p>
      </article>
    </section>`;

  const panel = root.querySelector('#penduduk-year-panel');
  const tabBtns = Array.from(root.querySelectorAll('[data-year]'));

  function showYear(year) {
    const idx = series.findIndex((d) => d.year === year);
    const curr = series[idx >= 0 ? idx : series.length - 1];
    const prev = idx > 0 ? series[idx - 1] : null;
    const base = series[0];

    tabBtns.forEach((btn) => {
      const selected = Number(btn.dataset.year) === curr.year;
      btn.setAttribute('aria-selected', selected ? 'true' : 'false');
      btn.classList.toggle('active', selected);
    });

    let growthHtml;
    if (prev) {
      const diff = curr.value - prev.value;
      const rate = (diff / prev.value) * 100;
      const vsBase = curr.value - base.value;
      growthHtml = `
        <p><strong>Laju vs ${prev.year}:</strong> ${signedId(rate, 2)}% (${signedId(diff, 1)} juta jiwa dari ${formatId(prev.value, 1)} juta pada ${prev.year}).</p>
        <p><strong>Pertambahan sejak 2019:</strong> ${signedId(vsBase, 1)} juta jiwa (${signedId((vsBase / base.value) * 100, 2)}%).</p>`;
    } else {
      growthHtml = `<p><strong>Laju vs tahun sebelumnya:</strong> Tahun dasar seri 2019–2024 (pembanding tahun sebelumnya tidak termasuk dalam seri ini).</p>`;
    }

    panel.innerHTML = `
      <div class="stack">
        <h3>Tahun ${curr.year} — ${formatId(curr.value, 1)} juta jiwa</h3>
        ${growthHtml}
      </div>`;
  }

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => showYear(Number(btn.dataset.year)));
  });

  showYear(2024);
}

export function renderEkonomi(root) {
  const gdpSeries = INDICATORS.gdpGrowth.series;
  const infSeries = INDICATORS.inflation.series;
  const povSeries = INDICATORS.poverty.series;
  const tptSeries = INDICATORS.unemployment.series;

  const infSvg = lineChart({
    labels: infSeries.map((d) => String(d.year)),
    values: infSeries.map((d) => d.value),
    title: 'Inflasi Tahunan Indonesia 2019-2024 (% yoy akhir tahun)',
    unit: INDICATORS.inflation.unit,
  });

  const povSvg = barChart({
    labels: povSeries.map((d) => String(d.year)),
    values: povSeries.map((d) => d.value),
    title: 'Tingkat Kemiskinan Indonesia 2019-2024 (%)',
    unit: INDICATORS.poverty.unit,
  });

  root.innerHTML = `
    <section class="page-header">
      <span class="page-eyebrow">Ekonomi Makro · 2019–2024</span>
      <h1>Pertumbuhan PDB, Inflasi, Kemiskinan &amp; Ketenagakerjaan</h1>
      <p class="page-lead">
        Perekonomian Indonesia 2024 mencapai PDB nominal <strong>${escapeHtml(INDICATORS.gdpNominal2024)}</strong>
        dengan PDB per kapita <strong>${escapeHtml(INDICATORS.gdpPerCapita2024)}</strong>. Pertumbuhan terjaga
        di <strong>${formatId(valueByYear(gdpSeries, 2024), 2)}%</strong> saat inflasi melandai ke
        <strong>${formatId(valueByYear(infSeries, 2024), 2)}%</strong> dan kemiskinan turun ke titik terendah
        periode ini (<strong>${formatId(valueByYear(povSeries, 2024), 2)}%</strong>).
      </p>
    </section>

    <section class="section">
      <div class="kpi-grid">
        ${kpiCard({
          label: 'PDB Nominal (ADHB)',
          valueText: INDICATORS.gdpNominal2024,
          year: '2024',
          source: INDICATORS.gdpGrowth.source,
          gold: true,
        })}
        ${kpiCard({
          label: 'PDB per Kapita',
          valueText: INDICATORS.gdpPerCapita2024,
          year: '2024',
          source: INDICATORS.gdpGrowth.source,
          gold: true,
        })}
        ${kpiCard({
          label: 'Pertumbuhan PDB',
          valueText: `${formatId(valueByYear(gdpSeries, 2024), 2)}%`,
          unit: 'yoy',
          year: '2024',
          source: INDICATORS.gdpGrowth.source,
        })}
        ${kpiCard({
          label: 'Inflasi Akhir Tahun',
          valueText: `${formatId(valueByYear(infSeries, 2024), 2)}%`,
          unit: 'yoy',
          year: '2024',
          source: INDICATORS.inflation.source,
        })}
      </div>
    </section>

    <section class="section">
      <article class="chart-card">
        <div class="chart-header">
          <div>
            <h2 class="chart-title">Pertumbuhan Ekonomi (PDB) 2019–2024</h2>
            <p class="chart-subtitle">Ganti tampilan batang atau garis; garis nol menandai kontraksi 2020 (-2,07%).</p>
          </div>
          <div class="tabs" role="group" aria-label="Mode grafik pertumbuhan ekonomi">
            <button type="button" class="tab-btn active" data-gdp-mode="bar" aria-pressed="true">Batang</button>
            <button type="button" class="tab-btn" data-gdp-mode="line" aria-pressed="false">Garis</button>
          </div>
        </div>
        <div id="gdp-chart-slot" class="chart-wrap"></div>
        <p class="source-note">Sumber: ${escapeHtml(INDICATORS.gdpGrowth.source)}. ${escapeHtml(INDICATORS.gdpGrowth.note)}.</p>
      </article>
    </section>

    <section class="section chart-grid">
      <article class="chart-card">
        <div class="chart-header">
          <div>
            <h2 class="chart-title">Inflasi Tahunan 2019–2024</h2>
            <p class="chart-subtitle">Puncak inflasi 2022 (5,51%) mereda hingga 1,57% pada akhir 2024.</p>
          </div>
          <span class="badge">% yoy</span>
        </div>
        <div class="chart-wrap">${infSvg}</div>
        <p class="source-note">Sumber: ${escapeHtml(INDICATORS.inflation.source)}.</p>
      </article>

      <article class="chart-card">
        <div class="chart-header">
          <div>
            <h2 class="chart-title">Tingkat Kemiskinan 2019–2024</h2>
            <p class="chart-subtitle">Turun konsisten sejak 2020 menjadi 8,57% pada September 2024.</p>
          </div>
          <span class="badge badge--gold">% penduduk</span>
        </div>
        <div class="chart-wrap">${povSvg}</div>
        <p class="source-note">Sumber: ${escapeHtml(INDICATORS.poverty.source)}. ${escapeHtml(INDICATORS.poverty.note)}.</p>
      </article>
    </section>

    <section class="section" aria-labelledby="ekonomi-table-heading">
      <article class="card">
        <div class="card-header">
          <div>
            <h2 id="ekonomi-table-heading" class="card-title">Ringkasan Indikator Makroekonomi &amp; Sosial 2019–2024</h2>
            <p class="card-subtitle">Pertumbuhan PDB, inflasi tahunan, tingkat kemiskinan, dan TPT per tahun.</p>
          </div>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Tahun</th>
                <th class="num">Pertumbuhan PDB (% yoy)</th>
                <th class="num">Inflasi (% yoy)</th>
                <th class="num">Kemiskinan (%)</th>
                <th class="num">TPT (% Agt)</th>
              </tr>
            </thead>
            <tbody>
              ${INDICATORS.years.map((year) => {
                const gdp = valueByYear(gdpSeries, year);
                const inf = valueByYear(infSeries, year);
                const pov = valueByYear(povSeries, year);
                const tpt = valueByYear(tptSeries, year);
                return `
                  <tr>
                    <td><strong>${year}</strong></td>
                    <td class="num">${formatId(gdp, 2)}%</td>
                    <td class="num">${formatId(inf, 2)}%</td>
                    <td class="num">${formatId(pov, 2)}%</td>
                    <td class="num">${formatId(tpt, 2)}%</td>
                  </tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>
        <p class="source-note">
          Sumber: ${escapeHtml(INDICATORS.gdpGrowth.source)}; ${escapeHtml(INDICATORS.inflation.source)};
          ${escapeHtml(INDICATORS.poverty.source)}; ${escapeHtml(INDICATORS.unemployment.source)}.
        </p>
      </article>
    </section>`;

  const chartSlot = root.querySelector('#gdp-chart-slot');
  const toggleBtns = Array.from(root.querySelectorAll('[data-gdp-mode]'));

  function renderGdpChart(mode) {
    const opts = {
      labels: gdpSeries.map((d) => String(d.year)),
      values: gdpSeries.map((d) => d.value),
      title: 'Pertumbuhan PDB Indonesia 2019-2024 (% yoy)',
      unit: INDICATORS.gdpGrowth.unit,
    };
    chartSlot.innerHTML = mode === 'line' ? lineChart(opts) : barChart(opts);
    toggleBtns.forEach((btn) => {
      const active = btn.dataset.gdpMode === mode;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  toggleBtns.forEach((btn) => {
    btn.addEventListener('click', () => renderGdpChart(btn.dataset.gdpMode));
  });

  renderGdpChart('bar');
}

export function renderProvinsi(root) {
  const islands = ['Semua', ...ISLAND_ORDER];
  const state = {
    query: '',
    island: 'Semua',
    sortKey: 'pop2024',
    sortDir: 'desc',
    selectedName: null,
  };

  root.innerHTML = `
    <section class="page-header">
      <span class="page-eyebrow">Data Daerah · 38 Provinsi</span>
      <h1>Profil 38 Provinsi Indonesia (2024)</h1>
      <p class="page-lead">
        Cari nama provinsi, saring berdasarkan pulau, klik judul kolom untuk mengurutkan naik atau turun,
        dan klik baris provinsi untuk melihat rincian serta pangsa penduduk nasional terhadap
        ${formatId(NATIONAL_POP_2024, 1)} juta jiwa.
      </p>
    </section>

    <section class="section">
      <div class="card">
        <div class="filter-bar">
          <label class="field" for="prov-search">
            <span class="field-label">Cari provinsi</span>
            <input id="prov-search" class="input" type="search" placeholder="Contoh: Jawa, Papua, Bali…">
          </label>
          <label class="field" for="prov-island">
            <span class="field-label">Pulau</span>
            <select id="prov-island" class="select">
              ${islands.map((isl) => `<option value="${escapeHtml(isl)}">${escapeHtml(isl)}</option>`).join('')}
            </select>
          </label>
          <span id="prov-count" class="badge" aria-live="polite"></span>
        </div>

        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th data-col="name"><button type="button" class="sort-btn" data-sort="name">Provinsi <span class="sort-ind" aria-hidden="true"></span></button></th>
                <th data-col="island"><button type="button" class="sort-btn" data-sort="island">Pulau <span class="sort-ind" aria-hidden="true"></span></button></th>
                <th class="num" data-col="pop2024"><button type="button" class="sort-btn" data-sort="pop2024">Penduduk 2024 (jt) <span class="sort-ind" aria-hidden="true"></span></button></th>
                <th class="num" data-col="areaKm2"><button type="button" class="sort-btn" data-sort="areaKm2">Luas (km²) <span class="sort-ind" aria-hidden="true"></span></button></th>
                <th class="num" data-col="density"><button type="button" class="sort-btn" data-sort="density">Kepadatan (jiwa/km²) <span class="sort-ind" aria-hidden="true"></span></button></th>
              </tr>
            </thead>
            <tbody id="prov-tbody"></tbody>
          </table>
        </div>
        <p class="source-note">Sumber: ${escapeHtml(PROVINCES_SOURCE)}.</p>
      </div>
    </section>

    <section class="section" aria-labelledby="prov-detail-heading">
      <article id="prov-detail" class="callout callout--gold" aria-live="polite">
        <h2 id="prov-detail-heading" class="card-title">Rincian Provinsi Terpilih</h2>
        <p class="card-subtitle">Klik salah satu baris provinsi pada tabel di atas untuk melihat rincian angka dan pangsa penduduk nasional.</p>
      </article>
    </section>

    <section class="section" aria-labelledby="calc-heading">
      <article class="card">
        <div class="card-header">
          <div>
            <h2 id="calc-heading" class="card-title">Kalkulator Kepadatan Penduduk</h2>
            <p class="card-subtitle">Hitung kepadatan wilayah secara lokal di peramban (penduduk ÷ luas wilayah).</p>
          </div>
          <span class="badge badge--muted">Lokal di peramban</span>
        </div>
        <form id="density-form" class="controls" novalidate>
          <label class="field" for="calc-pop">
            <span class="field-label">Jumlah penduduk (jiwa)</span>
            <input id="calc-pop" class="input" type="number" min="0" step="any" placeholder="Mis. 10560000" required>
          </label>
          <label class="field" for="calc-area">
            <span class="field-label">Luas wilayah (km²)</span>
            <input id="calc-area" class="input" type="number" min="0" step="any" placeholder="Mis. 664" required>
          </label>
          <button type="submit" class="btn btn-primary">Hitung kepadatan</button>
        </form>
        <div id="calc-result" class="callout" aria-live="polite">
          Masukkan jumlah penduduk (jiwa) dan luas wilayah (km²), lalu tekan <strong>Hitung kepadatan</strong>.
        </div>
      </article>
    </section>`;

  const searchInput = root.querySelector('#prov-search');
  const islandSelect = root.querySelector('#prov-island');
  const countEl = root.querySelector('#prov-count');
  const tbody = root.querySelector('#prov-tbody');
  const detailEl = root.querySelector('#prov-detail');
  const sortButtons = Array.from(root.querySelectorAll('.sort-btn[data-sort]'));
  const headers = Array.from(root.querySelectorAll('thead th[data-col]'));
  const densityForm = root.querySelector('#density-form');
  const calcPopInput = root.querySelector('#calc-pop');
  const calcAreaInput = root.querySelector('#calc-area');
  const calcResult = root.querySelector('#calc-result');

  function getFilteredSorted() {
    const q = state.query.trim().toLowerCase();
    const list = PROVINCES.filter((p) => {
      if (state.island !== 'Semua' && p.island !== state.island) return false;
      if (q && !p.name.toLowerCase().includes(q)) return false;
      return true;
    });

    const dir = state.sortDir === 'asc' ? 1 : -1;
    list.sort((a, b) => {
      const av = a[state.sortKey];
      const bv = b[state.sortKey];
      if (typeof av === 'string') return av.localeCompare(bv, 'id') * dir;
      return (av - bv) * dir;
    });
    return list;
  }

  function renderDetail() {
    if (!state.selectedName) return;
    const p = PROVINCES.find((item) => item.name === state.selectedName);
    if (!p) return;
    const share = (p.pop2024 / NATIONAL_POP_2024) * 100;
    detailEl.innerHTML = `
      <div class="stack">
        <div class="card-header">
          <div>
            <h2 id="prov-detail-heading" class="card-title">${escapeHtml(p.name)}</h2>
            <p class="card-subtitle">Gugus pulau: ${escapeHtml(p.island)}</p>
          </div>
          <span class="badge badge--gold">Pangsa nasional ${formatId(share, 1)}%</span>
        </div>
        <div class="kpi-grid">
          <div class="kpi-card">
            <div class="kpi-label">Penduduk 2024</div>
            <div class="kpi-value">${formatId(p.pop2024, 2)} <span class="kpi-unit">juta jiwa</span></div>
          </div>
          <div class="kpi-card kpi-card--gold">
            <div class="kpi-label">Pangsa Penduduk Nasional</div>
            <div class="kpi-value">${formatId(share, 1)}%</div>
            <div class="kpi-meta">dari ${formatId(NATIONAL_POP_2024, 1)} juta jiwa</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">Luas Wilayah</div>
            <div class="kpi-value">${formatId(p.areaKm2, 0)} <span class="kpi-unit">km²</span></div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">Kepadatan Penduduk</div>
            <div class="kpi-value">${formatId(p.density, 0)} <span class="kpi-unit">jiwa/km²</span></div>
          </div>
        </div>
        <p class="source-note">Sumber: ${escapeHtml(PROVINCES_SOURCE)}; pangsa dihitung terhadap proyeksi penduduk nasional 2024 (${formatId(NATIONAL_POP_2024, 1)} juta jiwa, BPS).</p>
      </div>`;
  }

  function renderTable() {
    const rows = getFilteredSorted();
    countEl.textContent = `Menampilkan ${rows.length} dari ${PROVINCES.length} provinsi`;

    headers.forEach((th) => {
      const col = th.dataset.col;
      const ind = th.querySelector('.sort-ind');
      if (col === state.sortKey) {
        th.setAttribute('aria-sort', state.sortDir === 'asc' ? 'ascending' : 'descending');
        if (ind) ind.textContent = state.sortDir === 'asc' ? '▲' : '▼';
      } else {
        th.setAttribute('aria-sort', 'none');
        if (ind) ind.textContent = '';
      }
    });

    if (!rows.length) {
      tbody.innerHTML = `<tr><td colspan="5" class="empty-state">Tidak ada provinsi yang cocok dengan pencarian "${escapeHtml(state.query)}".</td></tr>`;
      return;
    }

    tbody.innerHTML = rows.map((p) => {
      const selected = p.name === state.selectedName;
      return `
        <tr data-province="${escapeHtml(p.name)}" tabindex="0" aria-selected="${selected ? 'true' : 'false'}">
          <td>
            <strong>${escapeHtml(p.name)}</strong>
            ${selected ? ' <span class="badge badge--gold">Dipilih</span>' : ''}
          </td>
          <td>${escapeHtml(p.island)}</td>
          <td class="num">${formatId(p.pop2024, 2)}</td>
          <td class="num">${formatId(p.areaKm2, 0)}</td>
          <td class="num">${formatId(p.density, 0)}</td>
        </tr>`;
    }).join('');
  }

  function selectProvince(name) {
    if (!name) return;
    state.selectedName = name;
    renderTable();
    renderDetail();
  }

  searchInput.addEventListener('input', () => {
    state.query = searchInput.value;
    renderTable();
  });

  islandSelect.addEventListener('change', () => {
    state.island = islandSelect.value;
    renderTable();
  });

  sortButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.sort;
      if (state.sortKey === key) {
        state.sortDir = state.sortDir === 'asc' ? 'desc' : 'asc';
      } else {
        state.sortKey = key;
        state.sortDir = key === 'name' || key === 'island' ? 'asc' : 'desc';
      }
      renderTable();
    });
  });

  tbody.addEventListener('click', (event) => {
    const tr = event.target.closest('tr[data-province]');
    if (tr) selectProvince(tr.dataset.province);
  });

  tbody.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const tr = event.target.closest('tr[data-province]');
    if (!tr) return;
    event.preventDefault();
    selectProvince(tr.dataset.province);
  });

  densityForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const pop = Number(calcPopInput.value);
    const area = Number(calcAreaInput.value);
    if (!Number.isFinite(pop) || !Number.isFinite(area) || calcPopInput.value.trim() === '' || calcAreaInput.value.trim() === '' || pop < 0 || area <= 0) {
      calcResult.innerHTML = 'Masukkan jumlah penduduk minimal <strong>0 jiwa</strong> dan luas wilayah lebih dari <strong>0 km²</strong>.';
      return;
    }
    const density = pop / area;
    const nationalAvg = (NATIONAL_POP_2024 * 1e6) / INDICATORS.landAreaKm2;
    const dec = density < 1 ? 2 : density < 100 ? 1 : 0;
    calcResult.innerHTML = `
      <strong>Hasil kepadatan: ${formatId(density, dec)} jiwa/km²</strong>
      (${formatId(pop, 0)} jiwa ÷ ${formatId(area, area % 1 === 0 ? 0 : 2)} km²;
      rata-rata nasional 2024 sekitar ${formatId(nationalAvg, 0)} jiwa/km²).`;
  });

  renderTable();
}

export function renderPendidikanKesehatan(root) {
  const hdiSeries = INDICATORS.hdi.series;
  const hdi24 = valueByYear(hdiSeries, 2024);
  const hdi23 = valueByYear(hdiSeries, 2023);
  const tptSeries = INDICATORS.unemployment.series;

  const hdiSvg = lineChart({
    labels: hdiSeries.map((d) => String(d.year)),
    values: hdiSeries.map((d) => d.value),
    title: 'Indeks Pembangunan Manusia (IPM) Indonesia 2019-2024',
    unit: INDICATORS.hdi.unit,
  });

  root.innerHTML = `
    <section class="page-header">
      <span class="page-eyebrow">Pembangunan Manusia · 2019–2024</span>
      <h1>Pendidikan, Kesehatan &amp; Pembangunan Manusia</h1>
      <p class="page-lead">
        Indeks Pembangunan Manusia (IPM) Indonesia meningkat berkelanjutan dari
        ${formatId(hdiSeries[0].value, 2)} pada 2019 menjadi <strong>${formatId(hdi24, 2)}</strong> pada 2024,
        berada dalam kategori pembangunan manusia <strong>Tinggi</strong> menurut klasifikasi BPS.
      </p>
    </section>

    <section class="section">
      <div class="kpi-grid">
        ${kpiCard({
          label: 'Indeks Pembangunan Manusia (IPM)',
          valueText: formatId(hdi24, 2),
          unit: 'poin',
          year: '2024',
          deltaText: `${signedId(hdi24 - hdi23, 2)} poin vs 2023`,
          source: INDICATORS.hdi.source,
          gold: true,
        })}
        ${kpiCard({
          label: INDICATORS.lifeExpectancy.label,
          valueText: formatId(INDICATORS.lifeExpectancy.value, 2),
          unit: 'thn',
          year: String(INDICATORS.lifeExpectancy.year),
          source: INDICATORS.lifeExpectancy.source,
        })}
        ${kpiCard({
          label: INDICATORS.meanYearsSchooling.label,
          valueText: formatId(INDICATORS.meanYearsSchooling.value, 2),
          unit: 'thn',
          year: String(INDICATORS.meanYearsSchooling.year),
          source: INDICATORS.meanYearsSchooling.source,
        })}
        ${kpiCard({
          label: INDICATORS.expectedYearsSchooling.label,
          valueText: formatId(INDICATORS.expectedYearsSchooling.value, 2),
          unit: 'thn',
          year: String(INDICATORS.expectedYearsSchooling.year),
          source: INDICATORS.expectedYearsSchooling.source,
        })}
      </div>
    </section>

    <section class="section">
      <article class="chart-card">
        <div class="chart-header">
          <div>
            <h2 class="chart-title">Tren Indeks Pembangunan Manusia (IPM) 2019–2024</h2>
            <p class="chart-subtitle">Skala indeks 0–100; peningkatan terbesar terjadi pada 2023–2024.</p>
          </div>
          <span class="badge badge--gold">Kategori Tinggi</span>
        </div>
        <div class="chart-wrap">${hdiSvg}</div>
        <p class="source-note">Sumber: ${escapeHtml(INDICATORS.hdi.source)}.</p>
      </article>
    </section>

    <section class="section grid-2">
      <article class="card stack">
        <h2 class="card-title">Apa yang Diukur oleh IPM?</h2>
        <p>
          Indeks Pembangunan Manusia (IPM) disusun BPS untuk mengukur capaian pembangunan manusia melalui
          tiga dimensi dasar yang dihitung secara komposit: <strong>umur panjang dan hidup sehat</strong>,
          <strong>pengetahuan</strong>, serta <strong>standar hidup layak</strong>.
        </p>
        <p>
          Dimensi kesehatan dicerminkan oleh <strong>Umur Harapan Hidup saat lahir (UHH)</strong> sebesar
          ${formatId(INDICATORS.lifeExpectancy.value, 2)} tahun pada 2024. Dimensi pengetahuan diukur lewat dua
          indikator: <strong>Harapan Lama Sekolah (HLS)</strong> (${formatId(INDICATORS.expectedYearsSchooling.value, 2)} tahun)
          bagi anak usia 7 tahun dan <strong>Rata-rata Lama Sekolah (RLS)</strong> (${formatId(INDICATORS.meanYearsSchooling.value, 2)} tahun)
          bagi penduduk usia 25 tahun ke atas. Dimensi standar hidup layak diukur melalui pengeluaran riil per kapita yang disesuaikan.
        </p>
        <p>
          Dalam klasifikasi BPS, IPM di bawah 60 berstatus rendah, 60–&lt;70 sedang, 70–&lt;80 tinggi, dan ≥80 sangat tinggi.
          Capaian <strong>${formatId(hdi24, 2)}</strong> pada 2024 menunjukkan Indonesia konsisten berada di kategori tinggi.
        </p>
        <p class="source-note">Sumber: ${escapeHtml(INDICATORS.hdi.source)}.</p>
      </article>

      <article class="card stack">
        <div class="card-header">
          <div>
            <h2 class="card-title">Ringkasan TPT (Agustus 2019–2024)</h2>
            <p class="card-subtitle">Tingkat Pengangguran Terbuka sebagai indikator penyerapan tenaga kerja.</p>
          </div>
          <span class="badge">Sakernas</span>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Tahun</th>
                <th class="num">TPT (% Agt)</th>
                <th class="num">Perubahan YoY (pp)</th>
              </tr>
            </thead>
            <tbody>
              ${tptSeries.map((row, idx) => {
                const diff = idx > 0 ? row.value - tptSeries[idx - 1].value : null;
                return `
                  <tr>
                    <td><strong>${row.year}</strong></td>
                    <td class="num">${formatId(row.value, 2)}%</td>
                    <td class="num">${diff === null ? '—' : `${signedId(diff, 2)} pp`}</td>
                  </tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>
        <p class="source-note">Sumber: ${escapeHtml(INDICATORS.unemployment.source)}.</p>
      </article>
    </section>`;
}

export function renderMetodologi(root) {
  root.innerHTML = `
    <section class="page-header">
      <span class="page-eyebrow">Transparansi Data</span>
      <h1>Metodologi, Sumber Resmi &amp; Cara Mengutip</h1>
      <p class="page-lead">
        Seluruh angka statistik nasional maupun 38 provinsi pada AngkaNusa bersumber langsung dari publikasi resmi
        <strong>Badan Pusat Statistik (BPS)</strong> melalui <strong>bps.go.id</strong>.
      </p>
    </section>

    <section class="section">
      <div class="callout callout--gold">
        <strong>Keaslian data:</strong> Setiap grafik, kartu indikator, dan tabel di AngkaNusa merujuk pada publikasi
        resmi BPS (Statistik Indonesia 2025, Berita Resmi Statistik, dan Sakernas) untuk periode 2019–2024.
      </div>
    </section>

    <section class="section" aria-labelledby="metodologi-sources-heading">
      <div class="section-header">
        <h2 id="metodologi-sources-heading">Daftar Publikasi Sumber BPS</h2>
        <span class="section-subtitle">${SOURCES.length} rujukan resmi</span>
      </div>
      <ul class="source-list">
        ${SOURCES.map((src) => `
          <li class="source-item">
            <div class="source-item-title">${escapeHtml(src.name)}</div>
            <p class="source-item-detail">${escapeHtml(src.detail)}</p>
          </li>`).join('')}
      </ul>
    </section>

    <section class="section grid-2">
      <article class="card stack">
        <h2 class="card-title">Pembulatan &amp; Penyajian Angka</h2>
        <p>
          Angka disajikan mengikuti konvensi penulisan Indonesia: tanda titik (<code>.</code>) sebagai pemisah ribuan
          dan tanda koma (<code>,</code>) sebagai pemisah desimal. Data provinsi dibulatkan ke dua angka desimal untuk
          penduduk (juta jiwa) serta bilangan bulat untuk luas wilayah (km²) dan kepadatan (jiwa/km²).
        </p>
        <p>
          Sebaran penduduk per pulau merupakan perkiraan agregasi 2024 dalam juta jiwa, sehingga penjumlahan parsial
          dapat memiliki selisih kecil terhadap proyeksi nasional (${formatId(NATIONAL_POP_2024, 1)} juta jiwa) akibat pembulatan.
        </p>
      </article>

      <article class="card stack">
        <h2 class="card-title">Catatan Kemiskinan September 2024</h2>
        <p>
          Angka tingkat kemiskinan 2024 sebesar <strong>${formatId(valueByYear(INDICATORS.poverty.series, 2024), 2)}%</strong>
          merujuk pada rilis resmi BPS <strong>September 2024</strong> (BRS No. 07/01/Th. XXVIII, 15 Januari 2025).
        </p>
        <p>
          ${escapeHtml(INDICATORS.poverty.note)}. Penggunaan periode September 2024 memberikan gambaran terbaru kondisi
          kemiskinan nasional pada paruh kedua 2024.
        </p>
      </article>

      <article class="card stack">
        <h2 class="card-title">Cara Mengutip</h2>
        <p>Untuk keperluan riset, laporan, atau penulisan, kutip langsung publikasi primer BPS terkait:</p>
        <div class="callout">
          Badan Pusat Statistik (BPS). (2025). <em>Statistik Indonesia 2025</em> / <em>Berita Resmi Statistik</em>
          (Pertumbuhan Ekonomi, Inflasi, Profil Kemiskinan Sep 2024, Sakernas Agt 2024, IPM 2024). Jakarta: BPS (bps.go.id).
          Diringkas pada AngkaNusa.
        </div>
      </article>

      <article class="card stack">
        <h2 class="card-title">Situs Statis &amp; Privasi</h2>
        <p>
          AngkaNusa adalah situs statis murni. Seluruh himpunan data disimpan langsung bersama halaman ini dan seluruh
          interaksi — termasuk pencarian provinsi, penyaringan, pengurutan tabel, dan kalkulator kepadatan — diproses
          sepenuhnya di dalam peramban Anda.
        </p>
        <p>
          Tidak ada permintaan jaringan ke server pihak ketiga, tidak ada kuki pelacakan, dan tidak ada data masukan
          pengguna yang meninggalkan peramban.
        </p>
      </article>
    </section>`;
}

const ROUTES = {
  '/': { render: renderHome, title: 'AngkaNusa — Statistik Indonesia: 38 provinsi, 12 indikator, 2019-2024' },
  '/penduduk': { render: renderPenduduk, title: 'Penduduk — AngkaNusa Statistik Indonesia' },
  '/ekonomi': { render: renderEkonomi, title: 'Ekonomi — AngkaNusa Statistik Indonesia' },
  '/provinsi': { render: renderProvinsi, title: '38 Provinsi — AngkaNusa Statistik Indonesia' },
  '/pendidikan-kesehatan': { render: renderPendidikanKesehatan, title: 'Pendidikan & Kesehatan — AngkaNusa Statistik Indonesia' },
  '/metodologi': { render: renderMetodologi, title: 'Metodologi & Sumber — AngkaNusa Statistik Indonesia' },
};

function normalizeRoute(hash) {
  const cleaned = String(hash || '').replace(/^#/, '').replace(/\/+$/, '');
  if (!cleaned || cleaned === '/') return '/';
  return ROUTES[cleaned] ? cleaned : '/';
}

function setActiveNav(route) {
  document.querySelectorAll('.nav-link[data-route]').forEach((link) => {
    const active = link.dataset.route === route;
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
}

function renderRoute() {
  const root = document.getElementById('app');
  if (!root) return;
  const route = normalizeRoute(window.location.hash);
  const entry = ROUTES[route] || ROUTES['/'];
  setActiveNav(route);
  document.title = entry.title;
  entry.render(root);
  if (typeof window.scrollTo === 'function') window.scrollTo(0, 0);
}

// ponytail: hash-only router without history.pushState; upgrade when deployed behind server-side fallback routing.
if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  window.addEventListener('hashchange', renderRoute);
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renderRoute);
  } else {
    renderRoute();
  }
}
