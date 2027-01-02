<p align="center">
  <img src="static/icon-192.png" width="88" alt="">
</p>

<h1 align="center">Dostupnost jednotky</h1>

<h3 align="center">Vyrobeno s ❤️ a 🔥 u Hasičů Březová-Oleško</h3>

<p align="center">
  Kdo může přijít, na jedno podívání. Zdarma pro všechny jednotky.
</p>

Jednoduchá webová aplikace pro jednotky sboru dobrovolných hasičů (SDH). Členové si
zapíšou dny, kdy nemůžou, a velitel i ostatní hned vidí, kolik lidí je který den
k dispozici. Do stejného plánu se zapisují akce: cvičení, kondiční jízdy, školení,
schůze.

Aplikace funguje v telefonu i na počítači, nic se neinstaluje z obchodu a nikdo si
nezakládá účet. Je zdarma a každá jednotka si ji provozuje sama na svém (bezplatném)
účtu Google Firebase.

<p>
  <img src="docs/screenshots/telefon-plan.png" width="260" alt="Plán v telefonu">
  &nbsp;
  <img src="docs/screenshots/telefon-kalendar.png" width="260" alt="Plán jako kalendář">
  &nbsp;
  <img src="docs/screenshots/pocitac-plan.png" width="560" alt="Plán na počítači">
</p>

Aplikace doplňuje systémy pro výjezdy (např. FIREPORT), nenahrazuje je. Neposílá žádná
upozornění ani e‑maily: kdo chce vědět, podívá se.

## Obsah

- [Co aplikace umí](#co-aplikace-umí)
- [Než začnete](#než-začnete)
- [Návod na zprovoznění](#návod-na-zprovoznění)
- [Jak se připojí ostatní členové](#jak-se-připojí-ostatní-členové)
- [Ikona na ploše telefonu](#ikona-na-ploše-telefonu)
- [Nová verze aplikace](#nová-verze-aplikace)
- [Když něco nejde](#když-něco-nejde)
- [Bezpečnost a soukromí](#bezpečnost-a-soukromí)
- [Pro vývojáře](#pro-vývojáře)

## Co aplikace umí

**Plán.** Dny pod sebou jako v kalendáři. U každého dne je řada barevných políček
s křestními jmény, jedno za každého člena: barevné = může přijít, šedé = nemůže. Když
mají dva členové stejné křestní jméno, přidá se počáteční písmeno příjmení („Jan N.“).
Kdo má vyplněnou přezdívku, ukáže se pod ní. Číslo vpravo („7/10“) říká, kolik lidí ten
den může. Svátky a víkendy jsou zvýrazněné. Tlačítky nahoře se skočí na dnešek, příští
týden nebo další měsíce a filtr ukáže jen víkendy nebo jen dny s akcí. Tlačítko
**Naplánovat akci** založí akci na libovolné datum, které vyberete v kalendáři, bez
posouvání plánu.

**Kalendář.** Přepínačem **Seznam / Kalendář** nahoře se plán ukáže jako běžný měsíční
kalendář (dny v týdnu ve sloupcích, týdny v řádcích, měsíce pod sebou). Kruh kolem
každého dne ukazuje, kolik lidí může: celý kruh = všichni, půlka = polovina. Dny s akcí
mají červené kolečko; když je v jeden den víc akcí, kolečko se rozdělí na díly a každá
akce má svou barvu (stejná barevná tečka je u názvu akce v přehledu dne). Dnešek je
v rámečku. Víkendy a státní svátky mají podbarvený
vnitřek kroužku a červené číslo, na počítači je u svátku i jeho název. Klepnutím na den se otevře jeho přehled.
U dnů s úkoly je ikona seznamu. Telefon si zvolené zobrazení zapamatuje.

**Den.** Klepnutím na den se otevře přehled: kdo může, kdo ne a proč (např.
„Dovolená“). Tady jde jedním tlačítkem zapsat „Tento den nemůžu“ a založit novou akci.
Úkoly můžete označit za hotové přímo v přehledu dne i v detailu akce.

<p>
  <img src="docs/screenshots/telefon-den.png" width="260" alt="Detail dne">
  &nbsp;
  <img src="docs/screenshots/telefon-akce.png" width="260" alt="Detail akce">
  &nbsp;
  <img src="docs/screenshots/telefon-ja.png" width="260" alt="Moje nepřítomnost">
</p>

**Akce.** Název, čas srazu, místo a poznámka. Akce se může opakovat: každý týden,
každý měsíc, nebo podle vlastního pravidla (např. každý první pátek v měsíci). Jeden termín
opakované akce jde přesunout nebo zrušit zvlášť. U akce je vidět, kdo přijde a kdo ne,
a každý může klepnout na „Nemůžu přijít“.

**Úkoly.** Úkolu můžete přiřadit termín, řešitele, den nebo akci. V plánu se úkol
zobrazí u termínu dokončení i u přiřazeného dne. V poli
**Opakování úkolu** vyberte **Podle kalendáře** pro stejná pravidla jako u
nepřítomností (např. každý první pátek v měsíci). Nebo vyberte **Po dokončení**
a zadejte odstup, třeba 2 roky od poslední výměny oleje. Z každé řady je otevřený
jen jeden úkol. Po dokončení se objeví nejbližší další termín, pokud opakování
ještě trvá. Splněné úkoly najdete v **Hotové**. U úkolu přiřazeného k akci se
další termín objeví v přehledu **Úkoly** jako samostatný úkol.

**Střídání.** Hodí se na služby, které má udělat kdokoli z několika lidí, třeba
vytřít klubovnu. Ve formuláři úkolu nastavte **Opakování úkolu**, pak v poli **Řešitel**
vyberte **Střídá se víc lidí** a v **Kdo se střídá** zaškrtněte aspoň dva lidi. U úkolu
je pak vidět, kdo je **Na řadě**. Při odškrtnutí se aplikace zeptá **Kdo to udělal?**
(nahoře jste vy). Kdo to udělal, z řady vypadne. Když se vystřídají všichni, začne
se znovu. Kdo to udělá místo jiného, v dalším kole vynechá, a kdo to neudělal, je
v dalším kole na řadě dvakrát (u jména „2×“). V **Hotové** je u úkolu vidět, kdo ho udělal.

<p>
  <img src="docs/screenshots/telefon-ukoly.png" width="260" alt="Úkol se střídáním: kdo je na řadě">
  &nbsp;
  <img src="docs/screenshots/telefon-kdo-to-udelal.png" width="260" alt="Otázka Kdo to udělal?">
</p>

**Moje nepřítomnost.** Každý si zapíše, kdy nemůže: jeden den, několik dní za sebou
(dovolená), nebo pravidelně (např. „každé úterý – práce“). Přepínač „Nejsem
k dispozici“ platí do odvolání, třeba při nemoci nebo zranění. Kdo ho má zapnutý,
nepočítá se do počtu v plánu ani u akcí (je jen uvedený jako „Dlouhodobě mimo“). Pro
jednotlivé dny jde udělat výjimku. Pod přepínačem si v **Moje barva** každý vybere
barvu, kterou je vidět v plánu.

**Jednotka.** Název jednotky, odkaz pro členy, heslo, odhlášení ostatních zařízení,
seznam členů (přidat, přejmenovat, přezdívka, změnit barvu, archivovat), přehled
nadcházejících nepřítomností a akcí, proběhlé akce (kdo přišel, podle zapsaných
nepřítomností; opravit se to dá klepnutím na člena u akce) a seznam míst, kde se akce
konají, s výchozím místem pro nové akce.

**Poznámky.** V části **Jednotka** klepněte na **Poznámky** a potom na **Nová poznámka**.
Vyplňte **Název** a do pole **Text poznámky** napište třeba zápis ze školení. Tlačítka
nad textem umí zvýraznit slova, vytvořit nadpis, seznam, citaci nebo odkaz.
Přes **Náhled** uvidíte, jak bude zápis vypadat. K úpravám se vrátíte přes
**Zpět k psaní**. Nakonec klepněte na **Uložit poznámku**.

- Poznámka se otevře přes celou šířku obrazovky. Zpět na seznam se dostanete
  přes **Všechny poznámky** pod textem a tlačítky.
- Tlačítky **A−**, **A** a **A+** si při čtení písmo zmenšíte, vrátíte na původní
  velikost nebo zvětšíte.
- Přes **Sdílet** (na podporovaných telefonech) nebo **Kopírovat odkaz** pošlete
  odkaz třeba do WhatsAppu. Kdo k jednotce ještě nemá přístup, musí zadat heslo.
  Odkaz na poznámku sám o sobě nikoho k jednotce nepřihlásí.
- Odkaz obvykle končí šesti znaky, třeba `/pozn/a3f09c`. Pokud mají dvě poznámky
  stejný začátek, aplikace jejich odkazy prodlouží. Funguje i původní odkaz se
  všemi 40 znaky nebo jakýkoli začátek, který právě odpovídá jediné poznámce.
  Když je zkratka nejednoznačná, klepněte na **Všechny poznámky** a vyberte zápis ze seznamu.
- Kdokoli s přístupem k jednotce může přes **Upravit** zápis změnit nebo ho přes
  **Smazat** po potvrzení odstranit všem. Po úpravě platí stejný odkaz.
- Poznámky vyžadují připojení k internetu. Přílohy se do nich nevkládají.

Dále:

- Změny v plánu se ukládají hned a ostatní je vidí během vteřiny.
- Funguje i se špatným signálem; naposledy načtený plán se ukáže i bez připojení.
- Velké písmo: aplikace se přizpůsobí, i když má telefon nastavené zvětšené písmo.
- Správcem je každý člen. Není tu žádný „admin“, kterému by se muselo volat.
- Nové verze se do telefonů načtou samy.

## Než začnete

Budete potřebovat:

- **Účet Google** (Gmail). Nejlépe společný účet jednotky, ne osobní, ať aplikace
  nezmizí, když někdo odejde.
- **Počítač** s Windows nebo macOS a připojením k internetu. Potřeba je jen pro
  zprovoznění a pro nahrání nové verze; pak už se používá jen telefon nebo prohlížeč.
- **Asi 30–45 minut** času.

**Kolik to stojí:** nic. Aplikace běží na bezplatném tarifu Firebase „Spark“, který
nevyžaduje platební kartu. Pro jednotku s desítkami členů jsou limity zdarma víc než
dostatečné (denně 50 000 čtení a 20 000 zápisů v databázi a 360 MB přenosu
z Hostingu; aplikace má zhruba 1 MB a telefon si ji uloží). Kdyby se někdy překročily, aplikace do druhého dne přestane fungovat, ale
nic se nezaplatí.

> **Na placený tarif „Blaze“ nepřecházejte.** Aplikace potřebuje jen tři věci, které
> jsou na Sparku zdarma: **Firestore Database** (edice Standard), **Authentication**
> (anonymní přihlášení) a **Hosting**. Pokud vás konzole Firebase žádá o přechod na
> Blaze nebo o platební kartu, klikli jste na něco navíc. Jen na Blaze jsou:
> **Storage**, **Functions**, **App Hosting** (to je jiná služba než Hosting),
> přihlašování přes **SMS** a **SQL Connect** (zdarma jen na 3 měsíce). Nic z toho
> aplikace nepotřebuje, takže nabídku zavřete a pokračujte podle návodu.
>
> Jaký tarif projekt má, uvidíte vlevo dole v konzoli (**Spark** / **Blaze**). Projekt,
> který už na Blaze přešel, jde vrátit: **Usage and billing** → **Details & settings**
> → **Modify plan** → **Spark**. Pokud Firebase při vracení hlásí, že projekt používá
> službu jen pro Blaze, nejdřív tu službu v konzoli vypněte nebo smažte.

**Jedna instalace = jedna jednotka.** Každá jednotka má vlastní adresu, vlastní data
a vlastní heslo. Data jiných jednotek nikdo nevidí.

## Návod na zprovoznění

Konzole Firebase je v angličtině. U každého kroku proto uvádíme přesný anglický
název tlačítka. Google konzoli občas přeuspořádá; pokud položku v menu nevidíte,
napište její název (např. „Firestore“) do vyhledávání nahoře v konzoli.

### 1. Založte projekt Firebase

1. Otevřete <https://console.firebase.google.com> a přihlaste se účtem Google.
2. Klikněte na **Create a Firebase project** (nebo **Add project**).
3. Napište název, např. `sdh-lhota`. Pod názvem se ukáže **ID projektu**; z něj bude
   adresa aplikace, např. `https://sdh-lhota.web.app`. ID se už nedá změnit. Pokud je
   obsazené, Firebase přidá na konec čísla; ID můžete upravit kliknutím na tužku.
4. Potvrďte podmínky a klikněte na **Continue**.
5. **Gemini** a **Google Analytics** nejsou potřeba, obojí vypněte a klikněte na
   **Create project**. Po chvíli klikněte na **Continue**.

### 2. Zapněte databázi

1. V levém menu otevřete **Databases & Storage** (ve starší podobě konzole **Build**)
   → **Firestore Database** a klikněte na **Create database**.
2. Edici nechte **Standard edition** → **Next**.
3. **Location:** vyberte `eur3 (Europe)` nebo `europe-west3 (Frankfurt)`. Data pak
   zůstanou v Evropské unii. Umístění se později nedá změnit. → **Next**.
4. Nechte vybrané **Start in production mode** a klikněte na **Create**.

### 3. Zapněte přihlašování bez účtu

Aplikace pozná zařízení pomocí „anonymního přihlášení“. Členové nic nevyplňují, jen
to musí být zapnuté.

1. V levém menu otevřete **Security** (ve starší podobě **Build**) → **Authentication**
   a klikněte na **Get started**.
2. Na kartě **Sign-in method** klikněte na **Anonymous**.
3. Zapněte přepínač **Enable** a klikněte na **Save**.

### 4. Přidejte webovou aplikaci

1. Klikněte vlevo nahoře na ozubené kolo vedle **Project Overview** →
   **Project settings**.
2. Dole v části **Your apps** klikněte na ikonu **`</>`** (Web).
3. **App nickname:** napište `Hasiči`.
4. **Zaškrtněte** políčko **Also set up Firebase Hosting for this app**.
5. Klikněte na **Register app**. Další obrazovky jen odklikejte (**Next**, **Next**,
   **Continue to console**). Nic z nich nemusíte kopírovat, o to se postará
   instalační příkaz.

### 5. Nainstalujte Node.js

Node.js je program, který na vašem počítači připraví aplikaci a nahraje ji do Firebase.

1. Otevřete <https://nodejs.org> a stáhněte verzi označenou **LTS**.
2. Nainstalujte ji (pořád **Next** / **Pokračovat**, nic neměňte).
3. Pokud jste měli otevřený příkazový řádek nebo Terminál, zavřete ho.

### 6. Stáhněte aplikaci

1. Na stránce tohoto projektu na GitHubu klikněte na zelené tlačítko **Code** →
   **Download ZIP**.
2. Stažený soubor rozbalte, např. do složky `Dokumenty\hasici`. (Windows: pravým
   tlačítkem na soubor → **Extrahovat vše**. Mac: dvojklik.)

### 7. Spusťte instalaci

Otevřete v rozbalené složce příkazový řádek:

- **Windows:** otevřete složku `hasici` (tu, ve které je soubor `package.json`).
  Klikněte do adresního řádku nahoře v okně složky, napište `cmd` a stiskněte
  **Enter**. Otevře se černé okno.
- **Mac:** v aplikaci Finder klikněte na složku `hasici` pravým tlačítkem →
  **Služby** → **Nový Terminál ve složce**. (Pokud tam položka není: otevřete
  aplikaci **Terminál**, napište `cd ` s mezerou na konci, myší přetáhněte složku
  do okna Terminálu a stiskněte **Enter**.)

Do okna napište tento příkaz a stiskněte **Enter**:

```
npm run setup
```

Instalace vás provede pěti kroky:

1. **Instalace knihoven** – pár minut se stahuje, stačí počkat.
2. **Přihlášení do Firebase** – otevře se prohlížeč. Přihlaste se **stejným účtem
   Google** jako v kroku 1 a povolte přístup. Na otázky v černém okně (sběr údajů,
   Gemini) můžete odpovědět `n` a **Enter**.
3. **Výběr projektu** – napište číslo svého projektu a stiskněte **Enter**.
4. **Nastavení aplikace** – proběhne samo.
5. **Sestavení a nahrání na web** – proběhne samo.

Na konci uvidíte:

```
✔ Hotovo. Aplikace běží na:

    https://sdh-lhota.web.app
```

### 8. Nastavte heslo jednotky (hned!)

Otevřete adresu z předchozího kroku. **Kdo ji otevře jako první, nastaví heslo
jednotky**, proto to udělejte hned a adresu zatím nikomu neposílejte.

1. Zvolte heslo a napište ho dvakrát. Heslo budou zadávat členové, kteří nemají
   odkaz. Použijte aspoň 8 znaků, ne název obce ani „hasici“.
2. Na obrazovce **Kdo jste?** napište své jméno a příjmení a klikněte na **Přidat
   a pokračovat**.

<p>
  <img src="docs/screenshots/telefon-heslo.png" width="260" alt="Nastavení hesla">
</p>

### 9. Doplňte jednotku

Otevřete záložku **Jednotka**:

1. Do **Název jednotky** napište např. „SDH Lhota“.
2. V části **Členové** přidejte ostatní členy jménem a příjmením. Každý dostane
   vlastní barvu. Klepnutím na člena změníte barvu nebo doplníte **Přezdívku** (v plánu
   se pak ukáže místo křestního jména); poslední čtvereček s **+** nabídne libovolnou
   jinou barvu.
3. V části **Místa akcí** můžete zapsat místa, kam se obvykle jezdí (zbrojnice,
   cvičiště…). Při zakládání akce se pak nabízejí. Tlačítkem **Nastavit výchozí** vyberete
   místo, které se do nové akce vyplní samo. Bez výchozího místa zůstane pole prázdné.
4. V části **Odkaz pro členy** klikněte na **Kopírovat** nebo **Sdílet** a pošlete
   odkaz do skupiny jednotky (WhatsApp, Messenger, SMS…).

<p>
  <img src="docs/screenshots/telefon-odkaz.png" width="260" alt="Odkaz pro členy a seznam členů">
</p>

Hotovo. Aplikace běží a o nic dalšího se starat nemusíte.

## Jak se připojí ostatní členové

- **S odkazem:** člen klepne na odkaz ze skupiny. Heslo nezadává.
- **Bez odkazu:** člen otevře adresu aplikace (např. `https://sdh-lhota.web.app`)
  a zadá heslo jednotky.

Pak jen jednou vybere ze seznamu sám sebe („Kdo jste?“). Pokud v seznamu není, klepne
na **Nejsem v seznamu**, napíše své jméno a klepne na **Přidat a pokračovat**. Telefon
si přístup i jméno zapamatuje, příště se aplikace rovnou otevře.

<p>
  <img src="docs/screenshots/telefon-kdo-jste.png" width="260" alt="Výběr člena">
  &nbsp;
  <img src="docs/screenshots/telefon-prihlaseni.png" width="260" alt="Přihlášení heslem">
</p>

Kdo omylem vybral špatné jméno, klepne na **Já** → **Nejsem to já**.

## Ikona na ploše telefonu

Aplikaci jde přidat na plochu telefonu. Pak se otevírá jako běžná aplikace.

- **iPhone (Safari):** otevřete aplikaci → tlačítko **Sdílet** (čtvereček se šipkou)
  → **Přidat na plochu**. Aplikace z plochy se na iPhonu jednou zeptá na heslo,
  protože odkaz se vždy otevře v Safari.
- **Android (Chrome):** otevřete aplikaci → menu **⋮** → **Přidat na plochu** nebo
  **Instalovat aplikaci**.

## Nová verze aplikace

Když vyjde nová verze a chcete ji mít:

1. Stáhněte znovu ZIP (krok 6) a rozbalte ho do nové složky.
2. V nové složce otevřete příkazový řádek (krok 7) a spusťte `npm run setup`.
   Vyberte **stejný projekt** jako minule.

Data (členové, nepřítomnosti, akce) zůstávají ve Firebase a nová verze je převezme.
Telefony si novou verzi načtou samy během pár minut.

Pokud máte ve složce soubor `.env` z minula, stačí místo `npm run setup` příkaz
`npm run deploy`.

## Když něco nejde

**„npm“ není rozpoznán jako příkaz** / **command not found: npm**
Node.js není nainstalovaný, nebo bylo okno otevřené už před instalací. Zavřete okno,
případně restartujte počítač a otevřete ho znovu (krok 7).

**Aplikace píše „Nepodařilo se připojit“**
Nejčastěji není zapnuté anonymní přihlášení (krok 3). Zapněte ho a stránku obnovte.

**Instalace píše, že projekt nemá databázi Firestore**
Vraťte se ke kroku 2 a pak spusťte `npm run setup` znovu.

**Instalace skončila chybou u nahrávání (Hosting)**
Zkontrolujte, že jste v kroku 4 zaškrtli **Also set up Firebase Hosting**. Pokud ne:
v konzoli Firebase otevřete **Hosting** (pozor, ne **App Hosting**, ten chce placený
tarif) → **Get started**, odklikejte průvodce
a spusťte `npm run setup` znovu.

**Zapomněli jsme heslo**
Kdokoli, komu už aplikace funguje, ho změní v záložce **Jednotka** → **Heslo pro
přístup bez odkazu** → **Změnit**. Původní heslo k tomu znát nemusí.

**Heslo nastavil někdo cizí, nebo už nikdo nemá přístup**
V konzoli Firebase otevřete **Firestore Database**, kolekci `config` a smažte
dokumenty `access` a `public` (tři tečky → **Delete document**). Pak otevřete adresu
aplikace a nastavte heslo znovu. Členové, nepřítomnosti a akce zůstanou.

**Chceme odebrat přístup telefonu, který už nemá mít přístup (ztracený telefon,
odchod z jednotky)**
V záložce **Jednotka** klepněte na **Odhlásit…** u **Odhlásit ostatní zařízení**.
Pokud heslo zná i ten, kdo už přístup mít nemá, vyplňte rovnou nové heslo. Pak
klepněte na **Odhlásit ostatní**. Odhlásí se všechna zařízení kromě vašeho a vznikne
nový odkaz. Pošlete ho (a případně nové heslo) jen současným členům.

Samotný **Vytvořit nový odkaz** nebo nové heslo přihlášená zařízení neodpojí.

**Při zadávání hesla to píše „Moc pokusů“**
Po každém pokusu se musí chvíli počkat a čekání se s dalšími pokusy prodlužuje (až
na 5 minut). Chrání to heslo před hádáním. Počkejte, kolik aplikace píše, nebo
otevřete odkaz ze skupiny jednotky.

## Bezpečnost a soukromí

- Kdo má **odkaz** nebo **heslo**, vidí celý plán a může ho měnit. Odkaz proto
  posílejte jen do uzavřené skupiny jednotky, ne na web nebo veřejný Facebook.
- Aplikace ukládá jen jména členů, jejich nepřítomnosti s případnou poznámkou a akce.
  Do poznámek nepište citlivé údaje (např. diagnózy). Stačí „nemoc“.
- Data jsou uložená ve Firebase (Google) v umístění, které jste zvolili v kroku 2.
  Přístup ke konzoli Firebase má jen účet Google, kterým jste projekt založili (a ti,
  koho do projektu sami přidáte).
- Vyhledávače aplikaci neindexují.
- Heslo nejde rychle hádat: po každém pokusu musí zařízení čekat, a čím víc pokusů,
  tím déle. I tak zvolte heslo aspoň o 8 znacích, ne název obce ani „hasici“.

### Ochrana před hádáním hesla (nepovinné)

Útočník může heslo zkoušet z mnoha zařízení najednou. **App Check** pustí do databáze
jen vaši aplikaci otevřenou v opravdovém prohlížeči (neviditelně, nic se nepotvrzuje).
Pro malou jednotku se vejdete do bezplatného limitu.

1. V konzoli Firebase otevřete **App Check** → **Apps**, u své webové aplikace zvolte
   **reCAPTCHA Enterprise** a podle odkazu tam vytvořte klíč typu **Website**. Do
   domén zadejte `váš-projekt.web.app` a `váš-projekt.firebaseapp.com` (a `web.app`,
   pokud používáte náhledy z GitHubu). Klíč vložte do App Check a uložte.
2. Do souboru `.env` přidejte řádek `VITE_FIREBASE_APPCHECK_KEY=` s tímto klíčem
   a spusťte `npm run deploy`. (Nasazujete z GitHubu? Spusťte znovu `make setup-ci`.)
3. Po pár dnech v **App Check** → **APIs** u **Cloud Firestore** a **Authentication**
   zkontrolujte, že skoro všechny požadavky jsou ověřené (**Verified**), a klikněte na
   **Enforce**. Teprve tím se ochrana zapne.

## Pro vývojáře

Seznam funkcí, pokrytí testy a návod ke spuštění najdete v [TESTING.md](TESTING.md).

- SvelteKit (Svelte 5, statická SPA), Tailwind CSS 4, Firebase (Firestore, anonymní
  Auth, Hosting). Podrobný popis návrhu, datového modelu a kódu je v
  [HANDOVER.md](HANDOVER.md).
- `make` vypíše všechny příkazy. Nejdůležitější:
  - `make demo` – aplikace s ukázkovými daty bez Firebase (`/?demo`, `/?demo=30`),
  - `make dev` – aplikace s lokálními emulátory Firebase (potřebuje Javu),
  - `make test-rules` – otestuje `firestore.rules` na emulátorech,
  - `make check`, `make build`, `make deploy`.
- Automatické nasazení z GitHubu (náhled pro každý pull request, ostrá verze po
  sloučení do `main`) se zapne jednorázově příkazem `make setup-ci` (potřebuje
  `gcloud` a `gh`). Bez toho se workflowy v kopiích repozitáře přeskakují.
### Vlastní znak nad poznámkami (nepovinné)

Pro místní instalaci vložte samostatnou stránku se znakem do
`static/note-theme/index.html`. Tuto složku Git vynechává. Samotný znak bude
po nasazení veřejně dostupný, takže do něj nepatří údaje o členech ani zápisy.

Pokud používáte automatické nasazení z GitHubu, přihlaste se pomocí `gh auth login`
a v kořeni projektu se souborem znaku jednou spusťte:

```sh
bash scripts/setup-note-theme.sh
```

Skript založí soukromý repozitář s příponou `-theme` u stejného vlastníka.
Nahraje do něj pouze znak a případnou licenci `meshoptimizer-license.md`.
V hlavním repozitáři nastaví přístup ke čtení (`NOTE_THEME_DEPLOY_KEY`) a název
repozitáře (`NOTE_THEME_REPOSITORY`). Na GitHubu potřebujete právo vytvářet
repozitáře a spravovat nastavení aplikace.

Od příštího ostrého nasazení se znak načte z větve `main` v soukromém repozitáři.
Po změně znaku můžete v hlavním repozitáři spustit **Actions → Deploy → Run workflow**
pro větev `main`. Náhledy změn zůstávají bez znaku. Pokud se znak nepodaří
stáhnout, nasazení se zastaví a původní web zůstane beze změny. Pro vypnutí
vlastního znaku odstraňte proměnnou `NOTE_THEME_REPOSITORY` a nasaďte web znovu.

## Licence

[MIT](LICENSE).
