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
---

# Kryptografie
## Od Enigmy k internetu

---

# Postavili jste si Enigmu

Teď víte, jak fungovala.

Rotory, reflektor, propojovací deska. Stovky triliard kombinací.

Němci byli přesvědčeni, že je neprolomitelná.

Mýlili se.

---

# Prolomení Enigmy

Enigma měla slabiny:
- Písmeno se nikdy nezašifrovalo samo na sebe
- Němci byli předvídatelní (počasí, pozdravy, formální fráze)
- Opakovali části klíče

Polští matematici (Rejewski, Różycki, Zygalski) v roce 1932 Enigmu prolomili. Jejich práci převzali Britové v Bletchley Parku.

---

# Alan Turing a Bombe

Alan Turing postavil elektromechanický stroj Bombe, který procházel možná nastavení Enigmy.

Prolomení Enigmy zkrátilo válku o 2–4 roky a zachránilo miliony životů.

Ale zůstal jeden zásadní problém, který ani Enigma nevyřešila.

---

# Problém distribuce klíčů

---

# Symetrická šifra: připomenutí

Všechny šifry, které jsme dosud viděli, jsou symetrické.

To znamená: stejný klíč pro šifrování i dešifrování.

Caesar, Vigenère, Enigma – všechny fungují stejně. Kdo zná klíč, může šifrovat i dešifrovat.

---

# Sdílené tajemství

```
    Alice                              Bob
      │                                 │
      │                                 │
      ▼                                 ▼
┌──────────┐                     ┌──────────┐
│  Klíč K  │                     │  Klíč K  │
└──────────┘                     └──────────┘
      │                                 │
      └────── Šifrovaná zpráva ─────────┘
```

Alice i Bob musí mít stejný klíč K.

Ale jak ho Alice Bobovi bezpečně předá?

---

# Jak předat klíč?

**Osobně:** Alice se s Bobem sejde a předá mu klíč.
Problém: co když je Bob v jiném městě? Jiné zemi?

**Kurýrem:** Alice pošle klíč důvěryhodným poslem.
Problém: co když posla chytí? Co když ho podplatí?

**Poštou:** Určitě ne. Kdokoli může otevřít obálku.

---

# Problém: škálování

Alice chce komunikovat s Bobem. Potřebuje 1 klíč.

Alice chce komunikovat s Bobem, Cyrilem a Danou. Potřebuje 3 klíče.

Co když Alice pracuje ve firmě s 1000 zaměstnanci a každý potřebuje bezpečně komunikovat s každým?

---

# Matematika škálování

Pro n lidí, kteří chtějí komunikovat každý s každým:

```
Počet klíčů = n × (n-1) / 2
```

| Lidí | Klíčů |
|------|-------|
| 2 | 1 |
| 10 | 45 |
| 100 | 4 950 |
| 1 000 | 499 500 |
| 1 000 000 | 499 999 500 000 |

Internet má miliardy uživatelů. Tohle nemůže fungovat.

---

# Zdánlivě nemožný problém

Abychom si mohli bezpečně vyměnit tajemství, musíme už mít společné tajemství.

Ale abychom měli společné tajemství, musíme si ho nejdřív bezpečně vyměnit.

Bludný kruh. Kryptografové si mysleli, že tohle řešení nemá.

Až do roku 1976.

---

# Diffie-Hellman: veřejná dohoda na tajemství

---

# Whitfield Diffie a Martin Hellman

Dva Američané přišli s šíleným nápadem.

Co kdyby se dva lidé mohli dohodnout na tajemství tak, že celou jejich konverzaci může kdokoli odposlouchávat – a přesto tajemství nezjistí?

Zní to jako magie.

---

# Představte si míchání barev

Místo čísel a matematiky si to vysvětlíme na barvách.

Klíčový trik: smíchat dvě barvy je snadné, ale „odmíchat" je zpět je prakticky nemožné.

---

# Krok 1: Veřejná barva

Alice a Bob se dohodnou na společné barvě. Řekněme žluté.

Tuto dohodu může kdokoli odposlouchávat. Žlutá není tajemství.

```
    Alice                              Bob
      │                                 │
      │         "Použijme žlutou"       │
      │◄──────────────────────────────►│
      │                                 │
```

---

# Krok 2: Tajné barvy

Každý si zvolí svou tajnou barvu, kterou nikomu neprozradí.

Alice si zvolí modrou.
Bob si zvolí červenou.

```
    Alice                              Bob
      │                                 │
  [MODRÁ]                           [ČERVENÁ]
   tajná                              tajná
```

---

# Krok 3: Míchání

Alice smíchá žlutou (veřejnou) se svou modrou (tajnou).
Výsledek: zelená. Tu pošle Bobovi.

Bob smíchá žlutou (veřejnou) se svou červenou (tajnou).
Výsledek: oranžová. Tu pošle Alici.

```
    Alice                              Bob
      │                                 │
      │──────── ZELENÁ ───────────────►│
      │                                 │
      │◄─────── ORANŽOVÁ ──────────────│
```

---

# Co vidí útočník?

Útočník odposlouchává a vidí:
- Žlutá (veřejná)
- Zelená (od Alice)
- Oranžová (od Boba)

Ale neví, jaké tajné barvy Alice a Bob použili.

A „odmíchat" zelenou na žlutou a modrou neumí – to je ten klíčový trik.

---

# Krok 4: Finální míchání

Alice vezme oranžovou (od Boba) a přidá svou tajnou modrou.

Bob vezme zelenou (od Alice) a přidá svou tajnou červenou.

Co dostane Alice: oranžová + modrá = ?
Co dostane Bob: zelená + červená = ?

---

# Výsledek: stejná barva

Alice: (žlutá + červená) + modrá = hnědá
Bob: (žlutá + modrá) + červená = hnědá

Oba mají stejnou barvu. Nezáleží na pořadí míchání.

```
    Alice                              Bob
      │                                 │
  [HNĚDÁ]                           [HNĚDÁ]
   tajná                              tajná
   STEJNÁ!                            STEJNÁ!
```

---

# Proč to útočník nezjistí?

Útočník by potřeboval:
1. Vzít zelenou a „odmíchat" ji na žlutou a modrou
2. Nebo vzít oranžovou a „odmíchat" ji na žlutou a červenou

Ale odmíchávání barev je prakticky nemožné.

Takže i když viděl všechnu komunikaci, tajnou hnědou nezná.

---

# Od barev k matematice

V reálném Diffie-Hellmanovi se místo barev používají čísla.

Místo „smíchat barvy" se používá umocňování s modulem (zbytek po dělení).

Místo „odmíchat" je problém diskrétního logaritmu – pro velká čísla prakticky neřešitelný.

---

# Diffie-Hellman s čísly (zjednodušeně)

```
Veřejné: prvočíslo p = 23, základ g = 5

Alice: tajné a = 6
       pošle A = 5^6 mod 23 = 8

Bob:   tajné b = 15  
       pošle B = 5^15 mod 23 = 19

Alice: 19^6 mod 23 = 2
Bob:   8^15 mod 23 = 2

Oba mají tajný klíč: 2
```

---

# Proč je to bezpečné?

Útočník vidí: p=23, g=5, A=8, B=19

Potřebuje zjistit a nebo b.

To znamená vyřešit: 5^a mod 23 = 8

Pro malá čísla jde hádat. Pro čísla s 600 číslicemi? Miliardy let.

---

# Diffie-Hellman: shrnutí

1. Alice a Bob si veřejně vymění „poloviční" informace
2. Každý přidá své tajemství
3. Oba získají stejný výsledek
4. Útočník vidí vše, ale výsledek nezíská

Problém distribuce klíčů vyřešen.

---

# Asymetrická kryptografie

---

# Nový koncept: dva klíče

Diffie-Hellman inspiroval další myšlenku.

Co kdyby každý člověk měl dva klíče?

**Veřejný klíč:** znají ho všichni, není tajný
**Soukromý klíč:** zná ho jen majitel

---

# Jak to funguje?

Co zašifruji veřejným klíčem, může rozšifrovat jen soukromý klíč.

```
Kdokoli                              Alice
   │                                   │
   │  Zašifruje VEŘEJNÝM               │
   │  klíčem Alice                     │
   │                                   │
   │─────── Šifrovaná zpráva ─────────►│
   │                                   │
   │                            Rozšifruje
   │                            SOUKROMÝM
   │                            klíčem
```

---

# Analogie: poštovní schránka

Veřejný klíč je jako štěrbina poštovní schránky.

Kdokoli může vhodit dopis. Štěrbina je veřejná, viditelná.

Soukromý klíč je jako klíč od schránky.

Jen majitel může dopisy vybírat.

---

# Analogie: otevřený trezor

Nebo si představte trezor, který je veřejně přístupný a otevřený.

Kdokoli může dovnitř vložit zprávu a zabouchnout dvířka.

Ale jakmile se zavřou, otevřít je může jen majitel s kombinací.

---

# Žádné sdílené tajemství předem

To je ta revoluce.

Alice zveřejní svůj veřejný klíč. Klidně ho může dát na internet, na vizitku, kamkoli.

Kdokoli jí pak může poslat tajnou zprávu – aniž by se s ní kdy předtím potkal.

---

# RSA: praktická realizace

---

# Rivest, Shamir, Adleman (1977)

O rok později tři matematici z MIT našli způsob, jak asymetrickou kryptografii prakticky realizovat.

Ron Rivest, Adi Shamir, Leonard Adleman.

Algoritmus se jmenuje RSA podle jejich iniciál.

---

# RSA stojí na faktorizaci

Základní pozorování:

Vynásobit dvě čísla je snadné.

Rozložit výsledek zpět na činitele je těžké.

---

# Násobení: snadné

```
127 × 131 = ?
```

I bez kalkulačky to zvládnete za minutu.

Výsledek: 16 637

---

# Faktorizace: těžké

```
16 637 = ? × ?
```

Zkuste najít ta dvě čísla. Není to zřejmé.

(Odpověď: 127 × 131)

Pro malá čísla to jde. Ale co když máte číslo s 600 číslicemi?

---

# Velká čísla

RSA používá prvočísla s 300+ číslicemi.

Jejich součin má 600+ číslic.

Na faktorizaci takového čísla by všechny počítače světa potřebovaly víc času, než je stáří vesmíru.

---

# RSA: jak funguje (velmi zjednodušeně)

1. Alice zvolí dvě velká tajná prvočísla p a q
2. Spočítá jejich součin n = p × q (tohle zveřejní)
3. Z p a q odvodí dva exponenty: e (veřejný) a d (tajný)

**Veřejný klíč:** (n, e) – tohle ví všichni
**Soukromý klíč:** (n, d) – tohle ví jen Alice

---

# RSA: šifrování

Bob chce poslat Alici tajnou zprávu M.

Zná Alicin veřejný klíč (n, e).

Spočítá: C = M^e mod n

C je zašifrovaná zpráva. Tu pošle Alici.

---

# RSA: dešifrování

Alice dostane zašifrovanou zprávu C.

Použije svůj soukromý klíč (n, d).

Spočítá: M = C^d mod n

A má původní zprávu M.

---

# Proč to funguje?

Matematika zajišťuje, že:

(M^e)^d mod n = M

Ale bez znalosti d (soukromého klíče) nelze z C získat M.

A d lze spočítat jen ze znalosti p a q – tedy faktorizací n.

---

# RSA: shrnutí bez matematiky

1. Každý má veřejný klíč (může sdílet) a soukromý klíč (tajný)
2. Veřejným klíčem lze zašifrovat zprávu pro majitele
3. Rozšifrovat ji může jen majitel soukromého klíče
4. Bezpečnost závisí na tom, že faktorizace velkých čísel je prakticky nemožná

---

# Digitální podpis

RSA umí ještě jednu věc: podepisování.

Funguje to obráceně:
- Soukromým klíčem „podepíšu"
- Veřejným klíčem kdokoli ověří

---

# Proč potřebujeme podpisy?

E-mail: Jak víte, že vám opravdu píše banka, a ne podvodník?

Dokument: Jak dokážete, že smlouvu podepsal opravdu ředitel?

Software: Jak víte, že aplikaci vytvořil skutečný vývojář?

---

# Jak podpis funguje?

1. Alice vytvoří „otisk" dokumentu (hash – za chvíli vysvětlím)
2. Tento otisk zašifruje svým SOUKROMÝM klíčem = podpis
3. Pošle dokument + podpis

Kdokoli může ověřit:
4. Vezme podpis a dešifruje VEŘEJNÝM klíčem Alice
5. Spočítá hash dokumentu
6. Porovná – pokud se shodují, podpis je pravý

---

# Proč to funguje?

Jen Alice zná svůj soukromý klíč.

Takže jen Alice mohla vytvořit podpis, který jde dešifrovat jejím veřejným klíčem.

Nikdo jiný nemůže podpis zfalšovat.

---

# Kryptografie dnes

---

# Hash: otisk dat

Hash je jednosměrná funkce.

Vezme libovolně dlouhý vstup a vytvoří krátký „otisk" fixní délky.

```
"Ahoj" → 3d2e5f8a...
"Ahoj!" → 9f4c2b1e... (úplně jiný!)
```

Malá změna na vstupu = úplně jiný hash.

---

# Vlastnosti hashe

**Jednosměrnost:** Z hashe nelze zpětně získat původní data.

**Unikátnost:** Dva různé vstupy (prakticky) nikdy nemají stejný hash.

**Citlivost:** Změna jednoho písmene úplně změní hash.

Příklady: SHA-256, SHA-3

---

# Hesla a hashe

Správně napsaný web neukládá vaše heslo.

Ukládá jen jeho hash.

```
Vaše heslo: "TajneHeslo123"
Uloženo:    "8f4a2c9b7e..."
```

Při přihlášení: spočítá hash zadaného hesla a porovná.

---

# Proč je to bezpečnější?

Když hacker ukradne databázi, získá jen hashe.

Z hashe "8f4a2c9b7e..." nezjistí, že heslo bylo "TajneHeslo123".

Proto při zapomenutí hesla vám ho nepošlou – sami ho neznají. Musíte si nastavit nové.

---

# HTTPS: co je ten zámek v prohlížeči?

Když vidíte zámek vedle adresy, komunikace je šifrovaná.

Ale jak to celé funguje?

---

# HTTPS krok za krokem

1. Připojíte se na web (třeba banku)
2. Server vám pošle svůj veřejný klíč + certifikát
3. Váš prohlížeč ověří certifikát (je podepsaný důvěryhodnou autoritou?)
4. Prohlížeč vygeneruje náhodný klíč pro tuto relaci
5. Zašifruje ho veřejným klíčem serveru a pošle
6. Od teď obě strany používají tento sdílený klíč

---

# Proč kombinace?

Asymetrická kryptografie (RSA): bezpečná, ale pomalá.

Symetrická kryptografie (AES): rychlá, ale potřebuje sdílený klíč.

HTTPS kombinuje obojí:
- RSA pro bezpečnou výměnu klíče (na začátku)
- AES pro rychlé šifrování dat (pak celou dobu)

---

# Certifikáty: komu věřit?

Problém: Jak víte, že veřejný klíč patří opravdu bance?

Co kdyby vám podvodník poslal svůj klíč a tvrdil, že je banka?

---

# Certifikační autority (CA)

Existují důvěryhodné organizace, které ověřují identity.

Banka dokáže své vlastnictví domény a CA jí podepíše certifikát.

Váš prohlížeč má zabudovaný seznam důvěryhodných CA.

Když dostane certifikát podepsaný důvěryhodnou CA, věří mu.

---

# Řetězec důvěry

```
Kořenová CA (zabudovaná v prohlížeči)
            │
            ▼ podepsala
    Zprostředkující CA
            │
            ▼ podepsala
    Certifikát webu banka.cz
```

Důvěřujete kořenové CA → důvěřujete všemu, co podepsala.

---

# End-to-end šifrování

Signal, WhatsApp, iMessage.

Zprávy jsou šifrovány na vašem telefonu a dešifrovány až na telefonu příjemce.

Ani provozovatel služby je nemůže přečíst.

---

# Jak end-to-end funguje?

```
Váš telefon              Servery              Příjemce
     │                      │                     │
     │ Zašifrováno          │                     │
     │ veřejným klíčem      │     Jen přeposílá   │
     │ příjemce             │    nečitelná data   │
     │─────────────────────►│────────────────────►│
     │                      │                     │
     │                      │              Rozšifruje
     │                      │              soukromým
     │                      │              klíčem
```

Server vidí jen nesrozumitelná data.

---

# Kvantová hrozba

---

# Kvantové počítače

Kvantové počítače fungují na jiných fyzikálních principech.

Pro některé problémy jsou extrémně rychlejší než klasické počítače.

Špatná zpráva: faktorizace je jeden z těch problémů.

---

# Co to znamená pro RSA?

Kvantový algoritmus (Shorův algoritmus) dokáže faktorizovat obrovská čísla rychle.

RSA, které dnes považujeme za neprolomitelné, by kvantový počítač zlomil za minuty.

Totéž platí pro Diffie-Hellman.

---

# Kdy se to stane?

Dnešní kvantové počítače mají stovky qubitů.

Pro prolomení RSA by bylo potřeba miliony stabilních qubitů.

Odhady: 10–30 let.

Ale: útočníci mohou sbírat šifrovaná data dnes a rozšifrovat je později.


---

# Děkuji za pozornost

Otázky?

---
