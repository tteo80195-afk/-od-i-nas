# Parametrai fasado sistemai: JSON failas

IFC skaitytuve atidaryk pastatą, rask skyrių „Parametrai fasado sistemai“ ir spausk „Atsisiųsti parametrus (JSON)“. Programuoti nereikia. Failas skirtas fasado sistemos programai, todėl raktai angliški. Paaiškinimai skyriuje `legend` – ta kalba, kuria rodomas puslapis.

## Taisyklės

- Metrai, laipsniai, kvadratiniai metrai. Koordinatės – tokios, kokios IFC faile (x, y – planas, z – aukštyn).
- Kiekvienas matuotas dydis turi `value`, `unit`, `method` (kaip rasta), `confidence`, `reasons` (ką patikrinti) ir `sources` (IFC elementų GlobalId).
- `confidence`: `high` – abejonių nerasta, `medium` – vienas šaltinis arba nedidelė abejonė, `low` – reikia patikrinti ranka, `null` – faile nėra.
- Ko faile nėra, to `value` yra `null`, o priežastis įrašoma į `missing`. Reikšmė nespėjama.

## Kas yra faile

| Raktas | Kas tai |
|---|---|
| `source_file` | Failo vardas, dydis, SHA-256 atspaudas, IFC versija, programa, ilgio vienetas |
| `building` | Bendras ilgis, plotis, visas aukštis, aukštis virš ±0,00 |
| `storeys` | Aukštai: `elevation` – kaip įrašyta, `level_z` – tikroji padėtis failo koordinatėse |
| `facades` | Fasadai: `length`, `height`, `azimuth_true_north`, `compass`, keturi kampai `corners`, viršaus ir apačios linija `top_edge`, `bottom_edge`, sienų sąrašas `sources` |
| `slabs` | Perdangos: `length`, `width`, `thickness`, `top_level_z`, plotas, kontūras `outline` |
| `columns` | Kolonos: `x`, `y`, `base_level_z`, `height`, pasvirimas, `cross_section` |
| `orientation`, `location` | TrueNorth, IfcSite platuma ir ilguma, IfcMapConversion |
| `missing` | Ko nerasta ir kodėl |
| `log` | Laikas milisekundėmis, elementų skaičius faile, žmogaus pataisos, žingsniai |

`facades[].kind`: `enclosed` – fasadas iš sienų, `open` – atviras karkasas be sienų, `curved` – lenktas, `minor` – siauresnė nei 1 m arba mažesnė nei 1,5 m² dalis.

## Kaip suprasti fasadą

- Vienas fasadas – viena plokštuma. Sienos, kurių gylis skiriasi ne daugiau kaip 0,3 m, laikomos tuo pačiu fasadu, o tikras skirtumas įrašomas į `depth_spread`.
- Fasado plokštuma – didžiausias iš lauko matomas sienų paviršius. Laukas `plane` nurodo, iš kurio elemento (`global_id`) ir kokiame aukštyje (`z`) ji paimta. Jei kuri nors dalis kyšo labiau (cokolis, juosta), ji įrašyta į `plane.outermost`: `offset` – kiek metrų, `z` – kuriame aukštyje.
- `length` – visos plokštumos ilgis per visus aukštus. Viename aukšte fasadas gali būti trumpesnis, todėl `lengths_by_level` duoda ilgį 1,2 m virš kiekvieno aukšto lygio: `length`, atstumai nuo kairiojo krašto `from` ir `to`, pjūvio aukštis `z`. Lyginant su kita programa, reikia lyginti tą patį aukštį.
- `length.ends_z` – kuriuose aukščiuose siena tikrai siekia kairįjį ir dešinįjį fasado galą.
- Kryptis matuojama nuo tikrosios šiaurės pagal laikrodžio rodyklę: 0 – šiaurė, 90 – rytai. Jei šiaurės faile nėra, lieka tik `angle_from_project_y`.
- Nestačiakampio fasado (frontono) forma yra `top_edge` ir `bottom_edge`: taškai [nuo kairiojo krašto, nuo apačios], žiūrint iš lauko.
- Perdangos ilgis ir plotis – mažiausio stačiakampio, į kurį ji telpa. Tikra forma yra `outline`.
- Žemės lygio programa nenustato, nes jo faile dažniausiai nėra.
