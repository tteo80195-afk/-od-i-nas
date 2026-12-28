# Žodžiūno prekybos centras

Naršyklėje veikiantis 3D prekybos centras: parduotuvės pagal sritis, ant pakylų – ankstyvos produktų demonstracijos.
Planas, būsena ir darbo laikas – [PLANAS.md](PLANAS.md).

## Kaip paleisti

Kūrimo žingsnio nėra, bet naršyklė modulių iš `file://` nekrauna, todėl reikia bet kokio vietinio serverio:

```bash
python3 -m http.server 8000
```

Tada atidaryk `http://localhost:8000`. Tinka ir GitHub Pages (iš šakos šaknies).

## Kas kur

- `js/programa.js` – puslapio valdymas, `js/centras.js` – 3D koridorius, `js/katalogas.js` – parduotuvių ir demo sąrašas
- `js/scena.js`, `js/ui.js` – bendros priemonės demo langams
- `demo/<pavadinimas>/demo.js` – vienas demo; eksportuoja funkciją, kuri gauna elementą ir grąžina uždarymo funkciją
- `js/ifc/` – IFC skaitymas, fasado atpažinimas, brėžiniai ir eksportas; patikros lentelė – [PATIKRA.md](demo/ifc-skaitytuvas/PATIKRA.md)
- `js/kalba.js`, `js/zodynas-en.js` – LT/EN: tekstai kode lietuviški, vertimai – žodyne
- `dokumentai/` – spausdinami lapai (PDF, LT ir EN): klausimai medikui ir bandymo lapas statybininkui; perdaromi `irankiai/lapai-pdf.mjs`
- `irankiai/` – pavyzdinio IFC, PDF lapų ir privačios peržiūros paruošimas
- `lib/` – Three.js (MIT), web-ifc (MPL-2.0) ir „Commissioner“ šriftas (OFL), žr. [LICENCIJOS.md](lib/LICENCIJOS.md)

## Svarbu

Visa tai demonstracijos. Gynybos demo – tik vaizdinė koncepcija. Medicinos demo mediko nepatikrintos, nesimokykite iš jų gelbėti.
