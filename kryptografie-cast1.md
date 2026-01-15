---
marp: true
theme: default
paginate: true
style: |
  section {
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  }
  h1 {
    color: #2c3e50;
  }
  h2 {
    color: #34495e;
  }
  code {
    background-color: #ecf0f1;
    padding: 2px 8px;
    border-radius: 4px;
  }
  .columns {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 1rem;
  }
---

# Kryptografie
## Od Caesara k Enigmě

---

# Proč šifrujeme?

**Marie Stuartovna, 1586**

Skotská královna ve vězení posílala tajné dopisy spiklencům. Věřila, že její šifra je bezpečná.

Nebyla. Stálo ji to hlavu.

Šifrujeme, protože máme co skrývat: válečné plány, obchodní tajemství, milostné dopisy, politické intriky.

---

# Základní pojmy

**Plaintext** – původní zpráva, kterou chceme utajit

**Ciphertext** – zašifrovaná zpráva

**Klíč** – tajná informace potřebná k šifrování a dešifrování

**Kerckhoffsův princip (1883)**
Bezpečnost šifry musí záviset pouze na utajení klíče, nikoli na utajení metody.

---

# Caesarova šifra

Gaius Julius Caesar posílal zprávy svým generálům pomocí jednoduchého triku: každé písmeno posunul o 3 pozice v abecedě.

```
A → D
B → E
C → F
...
```

Jednoduché, rychlé, účinné – alespoň ve starověku.

---

# Caesarova šifra: jak to funguje

```
Abeceda:  A B C D E F G H I J K L M N O P Q R S T U V W X Y Z
Posun +3: D E F G H I J K L M N O P Q R S T U V W X Y Z A B C
```

**Příklad:**

```
AHOJ  →  DKRM
```

Klíčem je číslo posunu. Caesar používal 3, ale může to být cokoliv od 1 do 25.

---

# Caesarova šifra: příklad

Zašifrovaná zpráva (posun o 3):

```
WDMQD MHQIR UPDFH
```

Rozšifrováno:

```
TAJNA INFOR MACE
```

---

# Caesarova šifra: slabina

Problém: existuje pouze **25 možných klíčů**.

Útočník může vyzkoušet všechny možnosti za pár minut. Tomu říkáme **brute force útok**.

| Posun | Výsledek |
|-------|----------|
| 1 | VCLOV... |
| 2 | UBKNU... |
| 3 | TAJMT... |

Potřebujeme něco silnějšího.

---

# Monoalfabetická substituce

Co kdybychom místo pouhého posunu přiřadili písmena zcela náhodně?

```
A B C D E F G H I J K L M N O P Q R S T U V W X Y Z
↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓
Q W E R T Y U I O P A S D F G H J K L Z X C V B N M
```

Počet možných klíčů: **26!** = 403 291 461 126 605 635 584 000 000

To je číslo s 27 číslicemi.

---

# Zdánlivě neprolomitelné

26! možností. I kdyby počítač zkoušel miliardu klíčů za sekundu, trvalo by prolomení déle než stáří vesmíru.

Brute force nepřipadá v úvahu.

Jsme v bezpečí?

---

# Frekvenční analýza

**Al-Kindí, 9. století, Bagdád**

Arabský učenec si všiml, že každý jazyk má charakteristické frekvence písmen. V angličtině je nejčastější E, pak T, A, O, I...

Pokud v šifrovaném textu je nejčastější písmeno Q, pravděpodobně odpovídá písmenu E.

Šifra padla. Ne hrubou silou, ale chytrostí.

---

# Vzory v jazyce

**Nejčastější písmena v angličtině:**
E (12,7 %), T (9,1 %), A (8,2 %), O (7,5 %), I (7,0 %)

**Nejčastější dvojice:**
TH, HE, IN, ER, AN

**Nejčastější slova:**
THE, AND, TO, OF

Každý jazyk má svůj „otisk prstu". Čeština má zase časté Á, E, O, N, T.

---

# Polyalfabetická šifra: problém a řešení

**Problém:** Při monoalfabetické substituci se E vždy šifruje jako stejné písmeno. To prozrazuje frekvence.

**Řešení:** Co kdybychom použili více abeced střídavě? Jednou by se E šifrovalo jako X, podruhé jako M, potřetí jako B...

Tuto myšlenku dotáhl k dokonalosti Blaise de Vigenère v 16. století.

---

# Vigenèrova šifra: princip

Klíčové slovo určuje, která abeceda se použije pro které písmeno zprávy.

```
Zpráva: TAJNA ZPRAVA
Klíč:   HESLO HESLOH
```

Každé písmeno klíče určuje posun:
- H = posun o 7
- E = posun o 4
- S = posun o 18
- ...

---

# Vigenèrova šifra: příklad

```
Zpráva: T  A  J  N  A  Z  P  R  A  V  A
Klíč:   H  E  S  L  O  H  E  S  L  O  H
Posun:  7  4  18 11 14 7  4  18 11 14 7
Šifra:  A  E  B  Y  O  G  T  J  L  J  H
```

Výsledek: `AEBYO GTJLJ H`

Stejné písmeno (A) se šifruje pokaždé jinak!

---

# 300 let neprolomitelná

Vigenèrova šifra dostala přezdívku **„le chiffre indéchiffrable"** – nerozluštitelná šifra.

Po tři sta let jí kryptografové věřili. Byla základem diplomatické komunikace, vojenských tajemství, špionáže.

Byla to ale falešná jistota.

---

# Babbage a Kasiski

**Charles Babbage** (1854) a nezávisle **Friedrich Kasiski** (1863) přišli na slabinu.

Klíčové slovo se opakuje. Pokud je klíč dlouhý 5 písmen, každé 5. písmeno je šifrováno stejnou abecedou.

Hledáme opakující se vzory v šifře. Z jejich vzdáleností odvodíme délku klíče. A pak? Rozpadne se to na několik Caesarových šifer.

---

# Nová doba, nové potřeby

**První světová válka** změnila vše.

Rádiová komunikace – rychlá, ale kdokoliv může odposlouchávat.

Miliony zpráv denně – ruční šifrování je pomalé a náchylné k chybám.

Potřebujeme stroj.

---

# Proč stroj?

**Rychlost:** Operátor pouze píše na klávesnici, šifrování je okamžité.

**Složitost:** Stroj zvládne kombinace, které by člověk nikdy neudržel v hlavě.

**Konzistence:** Žádné lidské chyby při aplikování šifry.

V roce 1918 německý inženýr Arthur Scherbius patentuje Enigmu.

---

# Khan Academy
https://www.khanacademy.org/computing/computer-science/cryptography


---

# Anatomie Enigmy

```
[Klávesnice] → [Rotory] → [Reflektor] → [Rotory] → [Světýlka]
     ↓              ↓           ↓            ↓           ↓
  Stisk A      Permutace    Odraz      Permutace   Rozsvítí se Q
```

Signál projde rotory tam, odrazí se od reflektoru, projde rotory zpět. Písmeno na klávesnici se rozsvítí jako jiné písmeno na panelu světýlek.

---

# Rotory

Enigma měla 3 rotory (později až 5), každý s 26 pozicemi.

Po každém stisku klávesy se první rotor otočí o jednu pozici. Po 26 stiscích se otočí druhý rotor. A tak dále – jako počítadlo kilometrů v autě.

Každá pozice rotoru = jiná abeceda.

26 × 26 × 26 = **17 576** různých poloh rotorů.

---

# Reflektor

Reflektor zajišťuje, že:

1. Signál se vrací zpět přes rotory – symetrické šifrování
2. Písmeno se nikdy nezašifruje samo na sebe (A nikdy není A)

Bod 2 se později ukáže jako kritická slabina.

Díky reflektoru: stejné nastavení = šifrování i dešifrování. Stačí napsat zašifrovaný text a vyjde původní zpráva.

---

# Propojovací deska (Steckerbrett)

Na přední straně Enigmy byla deska s 26 zdířkami. Kabely propojovaly páry písmen, které se před vstupem do rotorů prohodily.

Typicky se propojovalo 10 párů písmen.

Počet možností: **150 738 274 937 250**

Tohle už není jen složité. Tohle je astronomické.

---

# Kolik kombinací?

**Pozice rotorů:** 17 576
**Pořadí rotorů (výběr 3 z 5):** 60
**Propojovací deska:** 150 738 274 937 250

Celkem: přibližně **158 962 555 217 826 360 000** kombinací

To je 1,6 × 10²⁰. Stovky triliard možností.

Němci byli přesvědčeni, že Enigmu nelze prolomit.

---

# A teď si jednu postavíme

Pochopili jste principy:
- Substituce písmen
- Rotující abecedy  
- Symetrické šifrování díky reflektoru

Teď si postavíme papírovou verzi Enigmy a vyzkoušíme si, jak to celé funguje v praxi.

---

# Čas na stavbu!

https://mckoss.com/posts/paper-enigma/
https://www.youtube.com/watch?v=UKbP3Rjxhy0
