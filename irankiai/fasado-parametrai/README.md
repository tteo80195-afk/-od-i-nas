# Fasado parametrų bandymai

Puslapiui šių failų nereikia. Jais tikrinama, ar skydelis „Parametrai fasado sistemai“ išmatuoja teisingai.

| Failas | Ką daro |
|---|---|
| `pastatai.py` | Sukuria 12 žinomų matmenų IFC pastatų ir šalia užrašo tikruosius dydžius (`.tiesa`), paimtus iš braižymo skaičių |
| `istraukti.mjs` | Tuo pačiu kodu kaip puslapis ištraukia parametrus į JSON |
| `palyginti.py` | Palygina JSON su tikraisiais dydžiais |
| `nepriklausomas.py` | Bet kurio IFC failo perdangas, kolonas, aukštį, šiaurę ir vietą išmatuoja kita programa (IfcOpenShell) ir palygina su JSON |

Reikia Node 22, Python 3 ir paketų `ifcopenshell`, `shapely`, `trimesh`, `numpy`. Vykdyti tuščiame kataloge:

```bash
npm i web-ifc@0.0.81
```

```bash
python3 <repozicija>/irankiai/fasado-parametrai/pastatai.py pastatai
```

```bash
node <repozicija>/irankiai/fasado-parametrai/istraukti.mjs json pastatai/*.ifc
```

```bash
python3 <repozicija>/irankiai/fasado-parametrai/palyginti.py json pastatai
```

```bash
python3 <repozicija>/irankiai/fasado-parametrai/nepriklausomas.py pastatas.ifc json/pastatas.json
```
