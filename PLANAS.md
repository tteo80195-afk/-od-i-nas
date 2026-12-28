# Žodžiūno prekybos centras – planas

**Tikslas.** Naršyklėje veikiantis 3D prekybos centras: žmogus įeina į koridorių, mato parduotuves pagal sritis,
užeina į vidų ir ant pakylų apžiūri bei išbando produktų demo. Tai demonstracijos būsimoms paramų paraiškoms.

## Taisyklės

- Kiekvienam projektui ne daugiau kaip 15 min. (apie 10 kurti, apie 5 tobulinti), karkasui irgi 15. Matuojama komanda `date`.
- HTML, CSS, JS ir Three.js be kūrimo žingsnio; biblioteka guli `lib/`. Kiekvienas demo – `demo/<pavadinimas>/`, įkeliamas tik atidarius.
- Telefonas ir kompiuteris: pelė, klaviatūra, lietimas, plius paprastas sąrašas. Tikrinama 390 px plotyje.
- Gynybos demo – tik vaizdinė koncepcija, be jokių techninių ar gamybos duomenų.
- Medicinos demo pažymėti: „Demonstracija, mediko nepatikrinta, nesimokykite iš jos gelbėti“.
- Jokių tikrų institucijų ženklų, išgalvotų partnerių, atsiliepimų ar rezultatų. Kainos – tik pavyzdinės.
- Po kiekvieno demo: patikra naršyklėje, commit, push.

## Demo sąrašas (darbo eilės tvarka)

| Eilė | Nr. | Parduotuvė | Demo | Aplankas | Būsena | Laikas (UTC) | Truko |
|---|---|---|---|---|---|---|---|
| 0 | – | – | Centro karkasas | `js/`, `css/` | veikia | 07:32–07:37 | 5 min |
| 1 | 2 | Gynyba | „Teo Shahedas“ | `demo/teo-shahedas` | veikia | 07:37–07:39 | 2 min |
| 2 | 4 | Medicina | Kovos mediko treniruoklis | `demo/mediko-treniruoklis` | veikia | 07:39–07:42 | 3 min |
| 3 | 7 | Statyba | IFC failo skaitytuvas | `demo/ifc-skaitytuvas` | veikia | 07:42–07:47 | 5 min |
| 4 | 1 | Gynyba | Gynybinių dronų salonas | `demo/dronu-salonas` | veikia | 07:48–07:50 | 2 min |
| 5 | 5 | Medicina | Sužeistųjų rūšiavimas | `demo/rusiavimas` | veikia | 07:50–07:51 | 1 min |
| 6 | 3 | Gynyba | Evakavimo planuotojas | `demo/evakavimas` | veikia | 07:51–07:53 | 2 min |
| 7 | 8 | Statyba | Sąmata iš modelio | `demo/samata` | veikia | 07:53–07:53 | 1 min |
| 8 | 6 | Medicina | Rankos tikslumas | `demo/rankos-tikslumas` | veikia | 07:54–07:55 | 1 min |
| 9 | 9 | Juvelyrika | Žiedo konfigūratorius | `demo/ziedas` | veikia | 07:55–07:57 | 2 min |
| 10 | 10 | Maistas | Šaldytuvo likučiai | `demo/saldytuvas` | veikia | 07:57–07:59 | 2 min |
| 11 | 11 | Žaidimai | Karo chirurgo naktis | `demo/chirurgo-naktis` | veikia | 07:59–08:02 | 3 min |

Svarbiausias iš statybos – IFC skaitytuvas (savininko nurodytas AMALTEA paramos terminas – sausio 27 d.).

## Priimti sprendimai

- Darbas keliamas į šaką `claude/zodziuno-prekybos-centras`, `main` nepaliestas, kol savininkas nepatvirtins.
- Teo Shahedas: judėjimas nupieštas ranka, be fizikos skaičiavimų; prilipimas parodytas tik kaip susilietimas.
- Kameros: iš šono, paskos, viršaus, griovio, visas vaizdas; patempus pele kamera tampa laisva.
- Mediko treniruoklis: visos ribos ir taisyklės sugalvotos demonstracijai; tikrą turinį turi parengti medikai.
- IFC skaitymui naudojama web-ifc biblioteka (repozicijoje, apie 5 MB, kraunama tik atidarius šį demo), nes savo rašytas skaitytuvas tikrų failų nesuprastų.
- Išorinės sienos atpažįstamos pagal savybę IsExternal, o jos nesant – pagal padėtį (ar už sienos yra kita siena).
- Pastato ilgis, plotis ir aukštis keičiami „ištempiant“ per vietą, kur nėra langų ir durų; langai keičiami po vieną. Atgal į IFC failą kol kas neįrašoma, tik į CSV.
- Dronų salonas: keturi modeliai, kiekvienas turi vieną veikimo animaciją; jokių matmenų ar įrangos aprašymų.
- Rūšiavimas: laikas slenka tik nuo sprendimų (apžiūra 1 min., pagalba 2–5 min.), kad būtų galima ramiai galvoti; būklės sugalvotos.
- Evakavimas: žemėlapis 2D (SVG), nes taip telefone aiškiau nei 3D; planą siūlo paprasta paieška, vietovė ir laikai išgalvoti.
- Sąmata: ima tą patį pastatą, kuris paskutinis atidarytas IFC skaitytuve, su pakeistais matmenimis; kainos išgalvotos, pažymėtos ir keičiamos.
- Rankos tikslumas: matuojama ekrano taškais (px), nes tikri milimetrai priklauso nuo įrenginio; liečiant žymeklis rodomas virš piršto.
- Žiedas: STL milimetrais, kiekviena dalis uždara, bet dalys persidengia – sujungti turi meistras; metalo svoris apytikslis.
- Šaldytuvas: 18 paprastų patiekalų, planas parenkamas paieška, kad pirmiausia būtų suvartota tai, kas greičiausiai genda; skaičiai apytiksliai.
- Karo chirurgo naktis: visi žmonės išgalvoti, teisingo atsakymo nėra; kiekvienas iš trijų pasirinkimų keičia rytą.
- IFC: stogu laikoma ir ta perdanga, kurią failas pažymi kaip ROOF; jei pastato nėra kur saugiai ištempti, slankiklio vietoje parodoma, kodėl.
- Jei įrenginys nespėja piešti (mažiau nei apie 22 kadrai per sekundę), raiška mažinama automatiškai.

## Tobulinimas (08:02–08:12, visiems kartu)

- Centras: pakylos perstatytos, kad telefone matytųsi, pridėti suolai, automatinė raiška, aiškesni pranešimai, kai nėra 3D.
- IFC: išbandyta su trimis viešais svetimais failais (vienbutis, dvibutis, klinika; į repoziciją nedėti). Vienbutyje sienos, pažymėtos vien pagal padėtį, sutapo su failo pavadinimais (8 išorinės, 5 vidinės).
- Rūšiavimas: pabaigoje parodo, kiek daugiausia buvo galima išgelbėti ir kokia eile.
- Telefonas horizontaliai: vaizdas ir valdymas šalia vienas kito.

## Kas nepatikrinta

- Tikri telefonai ir planšetės (bandyta tik naršyklės emuliacija 360, 390 ir 844 px pločiu).
- Medicinos turinys – mediko nepatikrintas. Kainos, patiekalų kiekiai ir laikai – pavyzdiniai.
- Žiedo STL – patikrinta tik kompiuteriu, juvelyras jo dar nematė.

## Kas toliau

1. Savininkas peržiūri ir sprendžia, ar kelti į `main`.
2. Prieš AMALTEA terminą (sausio 27 d.) – IFC skaitytuvą išbandyti su savo pastato failu.
3. Medicinos demo parodyti medikui, žiedo STL – juvelyrui.
