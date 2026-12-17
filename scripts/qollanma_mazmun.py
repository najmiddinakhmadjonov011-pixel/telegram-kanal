"""Mavzular bo'yicha qo'llanma rasmlari mazmuni (REJA.md dagi 15 mavzu tartibida).

Har bir karta: nom, bo'limlar [(sarlavha, [(formula, izoh), ...])], misol (qatorlar).
Barcha tenglama va misollar scripts/qollanma_tekshir.py bilan tekshiriladi.
"""

KARTALAR = [
    {
        "nom": "Atom tuzilishi va modda miqdori",
        "bolimlar": [
            ("Atom tarkibi", [
                ("Z = p⁺ = e⁻", "neytral atomda; Z — tartib raqami"),
                ("N(n⁰) = A − Z", "A — massa soni (proton + neytron)"),
                ("e⁻(ion) = Z − q", "q — ion zaryadi: Fe³⁺ → 26 − 3 = 23;  S²⁻ → 16 + 2 = 18"),
                ("Izotoplar: Z bir xil, A har xil", "izobarlar: A bir xil; izotonlar: N bir xil"),
            ]),
            ("Elektron qavatlar", [
                ("N(e⁻) max = 2n²", "n-qavatda: 1 → 2, 2 → 8, 3 → 18, 4 → 32"),
                ("s — 2, p — 6, d — 10, f — 14", "pog‘onachadagi eng ko‘p elektronlar soni"),
                ("1s 2s 2p 3s 3p 4s 3d 4p 5s 4d 5p 6s 4f 5d 6p", "to‘lish tartibi (n + l qoidasi)"),
                ("Cr: 3d⁵4s¹,  Cu: 3d¹⁰4s¹", "elektron «sakrashi» — tez-tez beriladigan tuzoq"),
            ]),
            ("Kimyoviy bog‘", [
                ("ΔEM < 0,4 → qutbsiz kovalent", "H₂, Cl₂, O₂ (EM — elektromanfiylik)"),
                ("0,4 ≤ ΔEM ≤ 1,7 → qutbli kovalent", "HCl, H₂O, NH₃ (chegaralar taxminiy)"),
                ("ΔEM > 1,7 → ion bog‘", "NaCl, CaF₂, KBr"),
            ]),
            ("Modda miqdori", [
                ("n = m / M = V / 22,4 = N / Nₐ", "Nₐ = 6,02·10²³ mol⁻¹; V — litr, normal sharoitda"),
            ]),
        ],
        "misol": ["11,2 l CO₂ (n.sh.): n = 11,2 / 22,4 = 0,5 mol",
                  "m = 0,5 · 44 = 22 g;  N = 0,5 · 6,02·10²³ = 3,01·10²³ molekula"],
    },
    {
        "nom": "Reaksiya turlari va tenglashtirish",
        "bolimlar": [
            ("Reaksiya turlari", [
                ("A + B → AB", "birikish: CaO + H₂O → Ca(OH)₂"),
                ("AB → A + B", "parchalanish: CaCO₃ → CaO + CO₂"),
                ("A + BC → AC + B", "o‘rin olish: Fe + CuSO₄ → FeSO₄ + Cu"),
                ("AB + CD → AD + CB", "almashinish: NaOH + HCl → NaCl + H₂O"),
            ]),
            ("Issiqlik effekti", [
                ("Ekzotermik: +Q, ΔH < 0", "issiqlik ajraladi (yonish, neytrallanish)"),
                ("Endotermik: −Q, ΔH > 0", "issiqlik yutiladi (CaCO₃ parchalanishi)"),
            ]),
            ("Tenglashtirish tartibi", [
                ("metall → nometall → H → O", "kislorod oxirida tekshiriladi"),
                ("Σm(reagentlar) = Σm(mahsulotlar)", "massaning saqlanish qonuni"),
                ("n(A) / a = n(B) / b", "a, b — tenglamadagi koeffitsientlar"),
                ("ortiqcha–kam masalasi", "hisob kam olingan modda bo‘yicha: n / koeffitsient eng kichik bo‘lgani"),
            ]),
        ],
        "misol": ["2Al + 6HCl → 2AlCl₃ + 3H₂",
                  "5,4 g Al: n = 5,4 / 27 = 0,2 mol → n(H₂) = 0,2 · 3/2 = 0,3 mol",
                  "V(H₂) = 0,3 · 22,4 = 6,72 l"],
    },
    {
        "nom": "Oksidlanish-qaytarilish reaksiyalari",
        "bolimlar": [
            ("Oksidlanish darajasi qoidalari", [
                ("oddiy modda — 0", "Na, O₂, Cl₂, S₈"),
                ("H: +1 (gidridlarda −1)", "NaH, CaH₂ da −1"),
                ("O: −2 (peroksidlarda −1, OF₂ da +2)", "H₂O₂, Na₂O₂ da −1"),
                ("F: doim −1;  IA: +1;  IIA: +2;  Al: +3", ""),
                ("Σ o.d. = 0 (molekula),  = zaryad (ion)", "SO₄²⁻: x + 4·(−2) = −2 → x = +6"),
            ]),
            ("Asosiy tushunchalar", [
                ("Oksidlanish: e⁻ beradi, o.d. ortadi", "e⁻ beruvchi — qaytaruvchi"),
                ("Qaytarilish: e⁻ oladi, o.d. kamayadi", "e⁻ oluvchi — oksidlovchi"),
                ("berilgan e⁻ soni = olingan e⁻ soni", "elektron balans: EKUK topiladi"),
            ]),
            ("KMnO₄ va K₂Cr₂O₇", [
                ("kislotali: Mn⁺⁷ → Mn²⁺ (5e⁻)", "eritma rangsizlanadi"),
                ("neytral: Mn⁺⁷ → MnO₂ (3e⁻)", "qo‘ng‘ir cho‘kma"),
                ("ishqoriy: Mn⁺⁷ → MnO₄²⁻ (1e⁻)", "yashil eritma"),
                ("Cr₂O₇²⁻ → 2Cr³⁺ (6e⁻)", "kislotali muhitda, to‘q sariq → yashil"),
            ]),
        ],
        "misol": ["2KMnO₄ + 16HCl → 2KCl + 2MnCl₂ + 5Cl₂ + 8H₂O",
                  "Mn⁺⁷ + 5e⁻ → Mn²⁺   | ×2   (oksidlovchi)",
                  "2Cl⁻ − 2e⁻ → Cl₂⁰   | ×5   (qaytaruvchi)",
                  "16 HCl dan faqat 10 tasi qaytaruvchi, 6 tasi tuz hosil qiladi"],
    },
    {
        "nom": "Eritmalar va konsentratsiya",
        "bolimlar": [
            ("Asosiy formulalar", [
                ("ω = m(modda) / m(eritma) · 100%", "massa ulushi"),
                ("m(eritma) = m(modda) + m(suv) = ρ · V", "ρ — g/ml, V — ml"),
                ("C = n / V", "molyar konsentratsiya, mol/l (V — litr)"),
                ("Cₙ = C · z", "normal konsentratsiya; z — kislota asosligi yoki asos kislotaliligi"),
                ("C = 10 · ω · ρ / M", "ω — % da, ρ — g/ml da"),
            ]),
            ("Aralashtirish va suyultirish", [
                ("ω₃ = (m₁ω₁ + m₂ω₂) / (m₁ + m₂)", "ikki eritma aralashtirilganda"),
                ("m₁ω₁ = m₂ω₂;  C₁V₁ = C₂V₂", "suv qo‘shib suyultirilganda modda massasi o‘zgarmaydi"),
            ]),
            ("Kristallogidrat va eruvchanlik", [
                ("ω(tuz) = M(tuz) / M(kristallogidrat)", "CuSO₄·5H₂O: 160 / 250 = 0,64 (64%)"),
                ("S = m(modda) / m(suv) · 100", "100 g suvda eriydigan modda massasi"),
                ("ω = S / (100 + S)", "to‘yingan eritmaning massa ulushi"),
            ]),
        ],
        "misol": ["200 g 10% li va 300 g 20% li eritma aralashtirildi:",
                  "m(modda) = 20 + 60 = 80 g;  m(eritma) = 500 g",
                  "ω = 80 / 500 · 100% = 16%"],
    },
    {
        "nom": "Elektrolitik dissotsiatsiya va ion almashinish",
        "bolimlar": [
            ("Dissotsiatsiya", [
                ("α = n(dissotsilangan) / n(umumiy) · 100%", "dissotsiatsiya darajasi"),
                ("Kuchli: HCl, HBr, HI, HNO₃, H₂SO₄, HClO₄", "ishqorlar va deyarli barcha eriydigan tuzlar ham"),
                ("Kuchsiz: HF, H₂S, H₂CO₃, CH₃COOH, NH₃·H₂O", "H₂O ham kuchsiz elektrolit"),
                ("Al₂(SO₄)₃ → 2Al³⁺ + 3SO₄²⁻", "1 mol tuzdan 5 mol ion"),
            ]),
            ("Ion almashinish oxirigacha boradi, agar", [
                ("cho‘kma ↓ tushsa", "Ba²⁺ + SO₄²⁻ → BaSO₄↓"),
                ("gaz ↑ ajralsa", "CO₃²⁻ + 2H⁺ → CO₂↑ + H₂O"),
                ("kuchsiz elektrolit hosil bo‘lsa", "H⁺ + OH⁻ → H₂O"),
            ]),
            ("pH va gidroliz", [
                ("pH = −lg[H⁺];  pH + pOH = 14", "pH < 7 kislotali, = 7 neytral, > 7 ishqoriy"),
                ("kuchli asos + kuchsiz kislota tuzi", "muhit ishqoriy: Na₂CO₃, K₂S, CH₃COONa"),
                ("kuchsiz asos + kuchli kislota tuzi", "muhit kislotali: NH₄Cl, ZnCl₂, CuSO₄"),
                ("kuchli asos + kuchli kislota tuzi", "gidrolizlanmaydi, neytral: NaCl, KNO₃"),
            ]),
        ],
        "misol": ["0,01 mol/l HCl: [H⁺] = 10⁻² → pH = 2",
                  "0,001 mol/l NaOH: [OH⁻] = 10⁻³ → pOH = 3 → pH = 11"],
    },
    {
        "nom": "Oksidlar, kislotalar, asoslar, tuzlar",
        "bolimlar": [
            ("Oksidlar", [
                ("asosli: Na₂O, CaO, CuO, FeO", "kislota bilan → tuz + suv"),
                ("kislotali: CO₂, SO₃, P₂O₅, SiO₂, Mn₂O₇", "ishqor bilan → tuz + suv"),
                ("amfoter: ZnO, Al₂O₃, BeO, Cr₂O₃", "ham kislota, ham ishqor bilan"),
                ("tuz hosil qilmaydigan: CO, NO, N₂O", "befarq oksidlar"),
            ]),
            ("Kislota va tuzlar", [
                ("asoslik = almashinadigan H soni", "H₃PO₄ — 3, H₃PO₃ — 2 (tuzoq!), CH₃COOH — 1"),
                ("o‘rta: Na₂SO₄;  nordon: NaHSO₄", "asosli: (CuOH)₂CO₃;  qo‘sh: KAl(SO₄)₂"),
                ("metall (H dan chapda) + kislota → tuz + H₂↑", "HNO₃ va kons. H₂SO₄ dan tashqari"),
            ]),
            ("Qaysi tuz hosil bo‘ladi?", [
                ("NaOH : H₃PO₄ = 1 : 1 → NaH₂PO₄", "2 : 1 → Na₂HPO₄;  3 : 1 → Na₃PO₄"),
                ("NaOH : CO₂ = 1 : 1 → NaHCO₃", "2 : 1 → Na₂CO₃; oraliqda — ikkala tuz"),
            ]),
        ],
        "misol": ["0,3 mol NaOH + 0,2 mol H₃PO₄ (nisbat 1,5 : 1 — oraliq):",
                  "x mol NaH₂PO₄, y mol Na₂HPO₄:  x + y = 0,2;  x + 2y = 0,3",
                  "x = 0,1 mol;  y = 0,1 mol"],
    },
    {
        "nom": "Metallar",
        "bolimlar": [
            ("Aktivlik qatori", [
                ("Li K Ba Ca Na Mg Al Mn Zn Cr Fe Ni Sn Pb (H) Cu Hg Ag Pt Au", ""),
                ("H dan chapdagilar kislotadan H₂ siqib chiqaradi", "HCl, suyultirilgan H₂SO₄ bilan"),
                ("har bir metall o‘ngdagisini tuzidan siqadi", "Fe + CuSO₄ → FeSO₄ + Cu (IA, IIA dan tashqari)"),
            ]),
            ("Metall + suv va kislotalar", [
                ("2Na + 2H₂O → 2NaOH + H₂↑", "IA va Ca, Sr, Ba — xona haroratida"),
                ("Al, Fe, Cr — sovuq kons. H₂SO₄ va HNO₃ da passiv", "reaksiyaga kirishmaydi"),
                ("HNO₃ + metall → H₂ ajralmaydi", "kons. + Cu → NO₂;  suyul. + Cu → NO"),
                ("Cu + 2H₂SO₄(kons.) → CuSO₄ + SO₂ + 2H₂O", ""),
            ]),
            ("Elektroliz (Faradey qonuni)", [
                ("m = M · I · t / (z · F)", "F = 96500 Kl/mol; t — sekund; z — ion zaryadi"),
                ("katodda: Cu²⁺, Ag⁺ … qaytariladi", "Li … Al ionlari qaytarilmaydi, o‘rniga H₂ ajraladi"),
            ]),
        ],
        "misol": ["CuSO₄ eritmasidan 2 A tok 965 s o‘tkazildi:",
                  "m(Cu) = 64 · 2 · 965 / (2 · 96500) = 0,64 g"],
    },
    {
        "nom": "Nometallar: galogenlar, kislorod, oltingugurt",
        "bolimlar": [
            ("Galogenlar", [
                ("faollik: F₂ > Cl₂ > Br₂ > I₂", "Cl₂ + 2KBr → 2KCl + Br₂"),
                ("kislota kuchi: HF < HCl < HBr < HI", "HF — kuchsiz kislota"),
                ("Cl₂ + 2NaOH → NaCl + NaClO + H₂O", "sovuqda"),
                ("3Cl₂ + 6KOH → 5KCl + KClO₃ + 3H₂O", "qizdirilganda"),
            ]),
            ("Kislorod olish", [
                ("2KMnO₄ → K₂MnO₄ + MnO₂ + O₂", "qizdirilganda"),
                ("2KClO₃ → 2KCl + 3O₂", "MnO₂ katalizator"),
                ("2H₂O₂ → 2H₂O + O₂", "MnO₂ katalizator"),
            ]),
            ("Oltingugurt", [
                ("o.d.: −2 (H₂S), 0 (S), +4 (SO₂), +6 (SO₃)", ""),
                ("2SO₂ + O₂ ⇄ 2SO₃", "V₂O₅ katalizator; SO₃ + H₂O → H₂SO₄"),
            ]),
            ("Sifat reaksiyalari", [
                ("Ag⁺ + Cl⁻ → AgCl↓ oq", "AgBr↓ och sariq, AgI↓ sariq"),
                ("Ba²⁺ + SO₄²⁻ → BaSO₄↓ oq", "kislotada erimaydi"),
            ]),
        ],
        "misol": ["24,5 g KClO₃ (M = 122,5) parchalandi: n = 0,2 mol",
                  "n(O₂) = 0,2 · 3/2 = 0,3 mol → V = 6,72 l"],
    },
    {
        "nom": "Azot va fosfor",
        "bolimlar": [
            ("Azotning oksidlanish darajalari", [
                ("−3 NH₃;  0 N₂;  +1 N₂O;  +2 NO", ""),
                ("+3 N₂O₃, HNO₂;  +4 NO₂;  +5 HNO₃", ""),
            ]),
            ("Ammiak va ammoniy", [
                ("N₂ + 3H₂ ⇄ 2NH₃ + Q", "Fe katalizator, yuqori bosim"),
                ("2NH₄Cl + Ca(OH)₂ → CaCl₂ + 2NH₃↑ + 2H₂O", "laboratoriyada olish"),
                ("4NH₃ + 5O₂ → 4NO + 6H₂O", "Pt katalizator"),
                ("NH₄NO₃ → N₂O + 2H₂O;  NH₄NO₂ → N₂ + 2H₂O", "qizdirilganda"),
            ]),
            ("Nitratlarning parchalanishi", [
                ("Mg dan chap (Li dan tashqari) → nitrit + O₂", "2KNO₃ → 2KNO₂ + O₂"),
                ("Mg … Cu → oksid + NO₂ + O₂", "2Cu(NO₃)₂ → 2CuO + 4NO₂ + O₂"),
                ("Cu dan o‘ng → metall + NO₂ + O₂", "2AgNO₃ → 2Ag + 2NO₂ + O₂"),
            ]),
            ("Fosfor", [
                ("o.d.: −3 PH₃;  +3 P₂O₃;  +5 P₂O₅", "4P + 5O₂ → 2P₂O₅"),
                ("P₂O₅ + 3H₂O → 2H₃PO₄", "Ag⁺ + PO₄³⁻ → Ag₃PO₄↓ sariq"),
            ]),
        ],
        "misol": ["37,6 g Cu(NO₃)₂ (M = 188) parchalandi: n = 0,2 mol",
                  "gazlar: 0,4 mol NO₂ + 0,1 mol O₂ = 0,5 mol → V = 11,2 l"],
    },
    {
        "nom": "Uglerod va kremniy",
        "bolimlar": [
            ("Uglerod", [
                ("o.d.: −4 (CH₄, Al₄C₃), +2 (CO), +4 (CO₂)", ""),
                ("Fe₂O₃ + 3CO → 2Fe + 3CO₂", "CO — qaytaruvchi, zaharli gaz"),
                ("CO₂ + Ca(OH)₂ → CaCO₃↓ + H₂O", "ohakli suv loyqalanadi"),
                ("CaCO₃ + CO₂ + H₂O → Ca(HCO₃)₂", "ortiqcha CO₂ da loyqa yo‘qoladi"),
            ]),
            ("Karbonatlar", [
                ("CaCO₃ + 2HCl → CaCl₂ + CO₂↑ + H₂O", "karbonatga sifat reaksiya"),
                ("2NaHCO₃ → Na₂CO₃ + CO₂ + H₂O", "qizdirilganda"),
                ("vaqtinchalik qattiqlik: Ca(HCO₃)₂, Mg(HCO₃)₂", "qaynatish bilan yo‘qoladi"),
                ("doimiy qattiqlik: CaSO₄, MgCl₂", "Na₂CO₃ bilan yo‘qotiladi"),
            ]),
            ("Karbidlar va kremniy", [
                ("CaC₂ + 2H₂O → Ca(OH)₂ + C₂H₂", "Al₄C₃ + 12H₂O → 4Al(OH)₃ + 3CH₄"),
                ("SiO₂ + 2NaOH → Na₂SiO₃ + H₂O", "suyuqlantirilganda"),
                ("SiO₂ + 4HF → SiF₄ + 2H₂O", "shishani faqat HF yemiradi"),
                ("SiO₂ + 2C → Si + 2CO", "Mg₂Si + 4HCl → 2MgCl₂ + SiH₄"),
            ]),
        ],
        "misol": ["16,8 g NaHCO₃ (M = 84) qizdirildi: n = 0,2 mol",
                  "0,1 mol CO₂ (4,4 g) + 0,1 mol H₂O (1,8 g) chiqib ketadi",
                  "massa 6,2 g kamayadi, 10,6 g Na₂CO₃ qoladi"],
    },
    {
        "nom": "Organik kimyoga kirish. Alkanlar",
        "bolimlar": [
            ("Umumiy formulalar", [
                ("alkan CₙH₂ₙ₊₂", "M = 14n + 2"),
                ("alken, sikloalkan CₙH₂ₙ", "M = 14n"),
                ("alkin, alkadien CₙH₂ₙ₋₂", "M = 14n − 2"),
                ("aren CₙH₂ₙ₋₆", "benzol C₆H₆"),
                ("to‘yingan spirt CₙH₂ₙ₊₁OH", "aldegid CₙH₂ₙO;  kislota, efir CₙH₂ₙO₂"),
                ("gomologik farq — CH₂ (14 g/mol)", ""),
            ]),
            ("Alkanlar", [
                ("metan, etan, propan, butan, pentan", "geksan, geptan, oktan, nonan, dekan (C₁–C₁₀)"),
                ("izomerlar: C₄ — 2, C₅ — 3, C₆ — 5, C₇ — 9", "struktura izomerlari soni"),
                ("CH₄ + Cl₂ → CH₃Cl + HCl", "o‘rin olish, yorug‘likda"),
                ("2CH₃Cl + 2Na → C₂H₆ + 2NaCl", "Vyurs reaksiyasi"),
                ("CH₃COONa + NaOH → CH₄ + Na₂CO₃", "qizdirilganda"),
                ("CₙH₂ₙ₊₂ + (3n+1)/2 O₂ → nCO₂ + (n+1)H₂O", "yonish"),
            ]),
        ],
        "misol": ["Alkan bug‘ining vodorodga nisbatan zichligi 36:",
                  "M = 2 · 36 = 72;  14n + 2 = 72 → n = 5 → C₅H₁₂"],
    },
    {
        "nom": "Alkenlar, alkinlar, arenlar",
        "bolimlar": [
            ("Alkenlar CₙH₂ₙ", [
                ("C₂H₄ + Br₂ → C₂H₄Br₂", "bromli suv rangsizlanadi"),
                ("CH₃–CH=CH₂ + HBr → CH₃–CHBr–CH₃", "Markovnikov: H — vodorodi ko‘p C ga"),
                ("alken + KMnO₄ (suvli) → diol", "Vagner reaksiyasi, eritma rangsizlanadi"),
                ("C₂H₅OH → C₂H₄ + H₂O", "kons. H₂SO₄, t > 140°C"),
            ]),
            ("Alkinlar CₙH₂ₙ₋₂", [
                ("C₂H₂ + 2Br₂ → C₂H₂Br₄", "1 mol alkin 2 mol Br₂ biriktiradi"),
                ("C₂H₂ + H₂O → CH₃CHO", "Kucherov reaksiyasi (Hg²⁺)"),
                ("3C₂H₂ → C₆H₆", "trimerlanish (aktivlangan ko‘mir, 600°C)"),
                ("≡C–H tutgan alkin + [Ag(NH₃)₂]OH → cho‘kma", "uchida ≡C–H bo‘lgan alkinlarga sifat reaksiya"),
            ]),
            ("Arenlar", [
                ("C₆H₆ + Br₂ → C₆H₅Br + HBr", "FeBr₃ katalizator, o‘rin olish"),
                ("C₆H₆ + HNO₃ → C₆H₅NO₂ + H₂O", "kons. H₂SO₄ ishtirokida"),
                ("benzol KMnO₄ ni rangsizlantirmaydi", "toluol esa benzoy kislotagacha oksidlanadi"),
            ]),
        ],
        "misol": ["5,6 g alken 16 g Br₂ ni biriktirdi: n(Br₂) = 16 / 160 = 0,1 mol",
                  "M = 5,6 / 0,1 = 56;  14n = 56 → n = 4 → C₄H₈"],
    },
    {
        "nom": "Spirtlar, aldegidlar, karbon kislotalar",
        "bolimlar": [
            ("Spirtlar va fenol", [
                ("2ROH + 2Na → 2RONa + H₂↑", "n(H₂) = n(OH) / 2"),
                ("birlamchi spirt → aldegid; ikkilamchi → keton", "CuO ta’sirida oksidlanish"),
                ("glitserin, etilenglikol + Cu(OH)₂", "to‘q ko‘k eritma — ko‘p atomli spirtga sifat"),
                ("fenol + bromli suv → oq cho‘kma", "FeCl₃ bilan binafsha rang"),
            ]),
            ("Aldegidlar", [
                ("RCHO + Ag₂O → RCOOH + 2Ag↓", "kumush ko‘zgu (ammiakli eritma)"),
                ("HCHO → 4Ag", "formaldegid 1 mol da 4 mol Ag beradi!"),
                ("RCHO + 2Cu(OH)₂ → RCOOH + Cu₂O↓ + 2H₂O", "qizdirilganda g‘isht-qizil cho‘kma"),
            ]),
            ("Karbon kislotalar", [
                ("RCOOH + NaHCO₃ → RCOONa + CO₂↑ + H₂O", "kislotaga sifat reaksiya"),
                ("RCOOH + R′OH ⇄ RCOOR′ + H₂O", "eterifikatsiya (kons. H₂SO₄)"),
                ("HCOOH da aldegid guruhi bor", "kumush ko‘zgu reaksiyasini beradi"),
            ]),
        ],
        "misol": ["4,4 g to‘yingan aldegiddan 21,6 g Ag ajraldi: n(Ag) = 0,2 mol",
                  "n(aldegid) = 0,1 mol → M = 44 → CH₃CHO (etanal)",
                  "Tekshiring: HCHO bo‘lsa n = 0,05 → M = 88 ≠ 30"],
    },
    {
        "nom": "Kimyoviy kinetika va muvozanat",
        "bolimlar": [
            ("Reaksiya tezligi", [
                ("v = Δc / Δt", "mol/(l·s)"),
                ("aA + bB → …:  v = k·[A]ᵃ·[B]ᵇ", "massalar ta’siri qonuni; qattiq moddalar yozilmaydi"),
                ("v₂ / v₁ = γ^((t₂ − t₁)/10)", "Vant-Goff qoidasi; γ odatda 2–4"),
                ("hajm 2 marta kamaysa, gaz [ ] 2 marta ortadi", "2NO + O₂ → 2NO₂ da v 2²·2 = 8 marta ortadi"),
            ]),
            ("Kimyoviy muvozanat", [
                ("K = [C]ᶜ·[D]ᵈ / ([A]ᵃ·[B]ᵇ)", "aA + bB ⇄ cC + dD"),
                ("T ortsa → endotermik tomonga", "T kamaysa → ekzotermik tomonga"),
                ("P ortsa → gaz mollari kam tomonga", "gaz mollari teng bo‘lsa siljimaydi"),
                ("modda qo‘shilsa → u sarflanadigan tomonga", "mahsulot ajratib olinsa → o‘ngga"),
                ("katalizator muvozanatni siljitmaydi", "faqat unga tezroq erishtiradi"),
            ]),
        ],
        "misol": ["γ = 3, harorat 20°C dan 50°C ga ko‘tarildi:",
                  "v₂ / v₁ = 3^(30/10) = 3³ = 27 marta",
                  "N₂ + 3H₂ ⇄ 2NH₃ + Q: P ortsa → o‘ngga; T ortsa → chapga"],
    },
    {
        "nom": "Masalalar yechish: umumiy formulalar",
        "bolimlar": [
            ("Gazlar", [
                ("PV = nRT", "R = 8,314; P — kPa, V — l, T = t + 273"),
                ("n.sh.: 0°C, 101,3 kPa, Vₘ = 22,4 l/mol", ""),
                ("D = M₁ / M₂;  M = 2·D(H₂) = 29·D(havo)", "nisbiy zichlik"),
                ("M(o‘rtacha) = φ₁M₁ + φ₂M₂ + …", "gazlar aralashmasi, φ — hajmiy ulush"),
            ]),
            ("Formula va unum", [
                ("x : y = ω(A)/Ar(A) : ω(B)/Ar(B)", "eng oddiy formulani topish"),
                ("n(C) = n(CO₂);  n(H) = 2·n(H₂O)", "yonish mahsulotlari bo‘yicha"),
                ("η = m(amaliy) / m(nazariy) · 100%", "unum, hajm yoki mol bilan ham"),
                ("m₁ / E₁ = m₂ / E₂;  E = A / valentlik", "ekvivalentlar qonuni"),
            ]),
            ("Ko‘p ishlatiladigan Ar", [
                ("H 1 · C 12 · N 14 · O 16 · Na 23 · Mg 24", ""),
                ("Al 27 · P 31 · S 32 · Cl 35,5 · K 39 · Ca 40", ""),
                ("Fe 56 · Cu 64 · Zn 65 · Br 80 · Ag 108 · Ba 137", ""),
            ]),
        ],
        "misol": ["CO va CO₂ aralashmasining D(H₂) = 18 → M = 36",
                  "28x + 44(1 − x) = 36 → x = 0,5:  50% CO, 50% CO₂ (hajm bo‘yicha)"],
    },
]

# --- Biologiya qo'llanmalari (faqat @biokimyoatm uchun; rasm: qollanma_rasm.py --bio)
BIO_KARTALAR = [
    {
        "nom": "Molekulyar biologiya: DNK va RNK hisoblari",
        "bolimlar": [
            ("Komplementarlik (Chargaff qoidasi)", [
                ("A = T,  G = C", "DNKda; A + G = T + C = 50%"),
                ("A + T + G + C = 100%", "A = 20% bo‘lsa: T = 20%, G = C = 30%"),
                ("DNK → i-RNK: A→U, T→A, G→C, C→G", "transkripsiya; RNKda timin o‘rniga urasil"),
            ]),
            ("Uzunlik va bog‘lar", [
                ("l = n(bir zanjir) · 0,34 nm", "qo‘shni nukleotidlar orasidagi masofa 0,34 nm"),
                ("H = 2·(A–T juftlar) + 3·(G–C juftlar)", "A–T orasida 2 ta, G–C orasida 3 ta vodorod bog‘"),
                ("Fosfodiefir bog‘lar: n − 1", "bitta zanjirda, n — nukleotidlar soni"),
            ]),
            ("Oqsil sintezi", [
                ("1 aminokislota = 1 triplet (3 nukleotid)", "aminokislotalar soni = i-RNK nukleotidlari / 3"),
                ("Stop-kodon aminokislota kodlamaydi", "masalada aytilgan bo‘lsa, 1 tripletni ayiring"),
            ]),
        ],
        "misol": ["DNKda 1200 nukleotid, A = 20%: A = T = 240, G = C = 360",
                  "H = 2·240 + 3·360 = 1560 ta;  l = 600 · 0,34 = 204 nm",
                  "306 nm i-RNK: 306 / 0,34 = 900 nukleotid → 300 triplet"],
    },
    {
        "nom": "Genetika: Mendel qonunlari va populyatsiya",
        "bolimlar": [
            ("Monoduragay chatishtirish", [
                ("Aa × Aa → 1 AA : 2 Aa : 1 aa", "fenotip 3 : 1 (to‘liq dominantlikda)"),
                ("Chala dominantlik: fenotip 1 : 2 : 1", "fenotip genotipga teng bo‘ladi"),
                ("Tahliliy chatishtirish: Aa × aa → 1 : 1", "noma’lum genotipni aniqlash uchun"),
            ]),
            ("Ko‘p belgili chatishtirish", [
                ("AaBb × AaBb → 9 : 3 : 3 : 1", "fenotip bo‘yicha, 16 kombinatsiya"),
                ("Gameta turlari = 2ⁿ", "n — geterozigota gen juftlari soni"),
                ("Genotip sinflari = 3ⁿ;  fenotip = 2ⁿ;  kombinatsiya = 4ⁿ", "duragaylar o‘zaro chatishtirilganda"),
            ]),
            ("Jins va qon guruhlari", [
                ("XᴴXʰ × XᴴY → qizlar sog‘, o‘g‘illarning ½ gemofil", "X bilan bog‘liq retsessiv belgi"),
                ("I(0): ii;  II(A): IᴬIᴬ, Iᴬi;  III(B): IᴮIᴮ, Iᴮi;  IV(AB): IᴬIᴮ", "kodominantlik"),
            ]),
            ("Populyatsiya (Hardi–Vaynberg)", [
                ("p + q = 1;   p² + 2pq + q² = 1", "p² — AA, 2pq — Aa, q² — aa ulushi"),
            ]),
        ],
        "misol": ["AaBbCc: gametalar 2³ = 8;  F₂ da genotip 3³ = 27, fenotip 2³ = 8",
                  "aa = 16%: q = 0,4, p = 0,6 → AA = 36%, Aa = 2·0,6·0,4 = 48%"],
    },
    {
        "nom": "Energiya almashinuvi va fotosintez",
        "bolimlar": [
            ("Glikoliz (sitoplazmada, kislorodsiz)", [
                ("C₆H₁₂O₆ → 2 C₃H₆O₃ (sut kislota) + 2 ATF", "1 mol glukozadan"),
                ("200 kJ = 80 kJ (ATFda) + 120 kJ (issiqlik)", "1 ATF ≈ 40 kJ"),
            ]),
            ("Aerob bosqich (mitoxondriyada)", [
                ("2 C₃H₆O₃ + 6 O₂ → 6 CO₂ + 6 H₂O + 36 ATF", "1 mol glukozadan hosil bo‘lgan sut kislota"),
                ("2600 kJ = 1440 kJ (ATFda) + 1160 kJ (issiqlik)", "36 · 40 = 1440 kJ"),
            ]),
            ("To‘liq parchalanish", [
                ("38 ATF;  2800 kJ = 1520 kJ + 1280 kJ", "ATFda + issiqlik, 1 mol glukoza"),
                ("M(C₆H₁₂O₆) = 180 g/mol", "n = m / 180"),
            ]),
            ("Fotosintez (xloroplastda)", [
                ("6 CO₂ + 6 H₂O → C₆H₁₂O₆ + 6 O₂", "yorug‘lik va xlorofill ishtirokida; 2800 kJ yutiladi"),
            ]),
        ],
        "misol": ["1080 g glukoza = 6 mol: 4 mol to‘liq, 2 mol chala parchalandi",
                  "ATF = 4·38 + 2·2 = 156 mol → 156 · 40 = 6240 kJ",
                  "issiqlik = 4·1280 + 2·120 = 5360 kJ;  CO₂ = 4·6 = 24 mol"],
    },
]
