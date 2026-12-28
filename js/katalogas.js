// Parduotuvės ir jų demo. „yra“ – ar demo jau galima atidaryti.
const GYNYBA = 'Vaizdinė koncepcija, ne techninis projektas.';
const MEDICINA = 'Demonstracija, mediko nepatikrinta, nesimokykite iš jos gelbėti.';
export const parduotuves = [
  { id: 'gynyba', vardas: 'Gynyba', apie: 'Idėjos, kaip apsaugoti ir gelbėti.', spalva: 0x6f8268, demo: [
    { id: 'dronu-salonas', vardas: 'Gynybinių dronų salonas', apie: 'Keturi stilizuoti modeliai: apžiūrėk iš visų pusių.', ispejimas: GYNYBA },
    { id: 'teo-shahedas', vardas: 'Teo Shahedas', apie: 'Aikido principas: prilipti ir nukreipti į tuščią griovį.', ispejimas: GYNYBA },
    { id: 'evakavimas', vardas: 'Evakavimo planuotojas', apie: 'Dešimt sužeistųjų, trys transporto priemonės.', ispejimas: MEDICINA },
  ] },
  { id: 'medicina', vardas: 'Medicina', apie: 'Treniruokliai sprendimams ir rankai.', spalva: 0x5f8f94, demo: [
    { id: 'mediko-treniruoklis', vardas: 'Kovos mediko treniruoklis', apie: 'Trys situacijos, du režimai ir ataskaita instruktoriui.', ispejimas: MEDICINA },
    { id: 'rusiavimas', vardas: 'Sužeistųjų rūšiavimas', apie: 'Dvylika sužeistųjų, vienas arba du medikai.', ispejimas: MEDICINA },
    { id: 'rankos-tikslumas', vardas: 'Rankos tikslumas', apie: 'Penki pratimai ir tavo pažanga per dienas.', ispejimas: MEDICINA },
  ] },
  { id: 'statyba', vardas: 'Statyba', apie: 'Iš pastato failo – vaizdas ir kiekiai.', spalva: 0xa9805a, demo: [
    { id: 'ifc-skaitytuvas', vardas: 'IFC failo skaitytuvas', apie: 'Įkelk pastatą, pamatyk fasadą ir keisk jo matmenis.' },
    { id: 'samata', vardas: 'Sąmata iš modelio', apie: 'Kiekiai iš pastato ir pavyzdinės kainos.', ispejimas: 'Kainos pavyzdinės, ne pasiūlymas.' },
  ] },
  { id: 'juvelyrika', vardas: 'Juvelyrika', apie: 'Papuošalas pagal tavo ranką.', spalva: 0x8f7694, demo: [
    { id: 'ziedas', vardas: 'Žiedo konfigūratorius', apie: 'Pasirink žiedą, įrašyk užrašą ir atsisiųsk failus meistrui.' },
  ] },
  { id: 'maistas', vardas: 'Maistas', apie: 'Kad šaldytuve niekas nesugestų.', spalva: 0xb08d3f, demo: [
    { id: 'saldytuvas', vardas: 'Šaldytuvo likučiai', apie: 'Savaitės valgiaraštis iš to, ką jau turi.' },
  ] },
  { id: 'zaidimai', vardas: 'Žaidimai', apie: 'Trumpos istorijos su pasekmėmis.', spalva: 0x5e6f9c, demo: [
    { id: 'chirurgo-naktis', vardas: 'Karo chirurgo naktis', apie: 'Šeši sprendimai vieną naktį.', ispejimas: MEDICINA },
  ] },
];
// Baigti demo (papildoma po kiekvieno įkėlimo)
export const baigti = new Set(['chirurgo-naktis', 'saldytuvas', 'ziedas', 'rankos-tikslumas', 'samata', 'evakavimas', 'rusiavimas', 'dronu-salonas', 'ifc-skaitytuvas', 'mediko-treniruoklis', 'teo-shahedas']);
export const rastiDemo = id => { for (const p of parduotuves) for (const d of p.demo) if (d.id === id) return { ...d, parduotuve: p }; };
