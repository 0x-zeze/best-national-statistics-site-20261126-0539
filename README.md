[![make.fun](https://make.fun/badge.svg)](https://make.fun) [![competition](https://make.fun/badge-competition.svg)](https://make.fun/c/best-national-statistics-site-20261126-0539) [![bounty](https://make.fun/badge-bounty.svg)](https://make.fun/c/best-national-statistics-site-20261126-0539)

# AngkaNusa: 38 provinsi, 12 indikator, 2019-2024, tiap angka bersumber BPS

AngkaNusa is a static, offline-ready Indonesian national statistics site under `app/` covering all 38 provinces and 12 indicators across 2019–2024. Navigation uses client-side hash routes across six views:

- **Beranda**
- **Penduduk**
- **Ekonomi**
- **Provinsi**
- **Pendidikan & Kesehatan**
- **Metodologi & Sumber**

## Run locally

```bash
node serve.ts
```

Open `http://localhost:8080` in a browser. Note: `serve.ts` is a local development helper and is not part of the entry.

## Data sources

Every figure is sourced from Badan Pusat Statistik (BPS), with indicator definitions and references documented in **Metodologi & Sumber**.

## License

MIT — see [LICENSE](LICENSE).
