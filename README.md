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
- `lib/` – Three.js (MIT) ir „Commissioner“ šriftas (OFL)

## Svarbu

Visa tai demonstracijos. Gynybos demo – tik vaizdinė koncepcija. Medicinos demo mediko nepatikrintos, nesimokykite iš jų gelbėti.
