import json
import re
import unicodedata

# ---------------------------------------------------------------------------
# Ingredient phrase -> (productId, default grams/pcs) mapping.
# Order matters: more specific phrases must come before generic ones.
# ---------------------------------------------------------------------------
INGREDIENT_RULES = [
    ("говяжья печень", "govyazhya-pechen", 200),
    ("говяжьей печен", "govyazhya-pechen", 200),
    ("говяжий язык", "govyazhii-yazyk", 250),
    ("говяжье сердце", "govyazhee-serdtse", 200),
    ("говяжьим сердцем", "govyazhee-serdtse", 200),
    ("говяжий фарш", "farsh-myasnoi", 300),
    ("говяжьего фарша", "farsh-myasnoi", 300),
    ("говядина на кости", "govyadina-na-kosti", 350),
    ("говядина мякоть", "govyadina-bez-kosti", 300),
    ("говядина", "govyadina-bez-kosti", 300),
    ("говяжья вырезка", "govyadina-bez-kosti", 250),
    ("говяжья", "govyadina-bez-kosti", 250),
    ("конина", "konina", 300),
    ("казы", "kazy", 150),
    ("баранин", "baranina", 300),
    ("бараньи ребр", "baranina", 350),
    ("баранья лопатк", "baranina", 350),
    ("баранья нога", "baranina", 350),
    ("утк", "utka-tushka", 350),
    ("фарш индейки", "farsh-indeiki", 300),
    ("фарша индейки", "farsh-indeiki", 300),
    ("индейки", "file-indeiki", 300),
    ("индейка", "file-indeiki", 300),
    ("тушка цыпленка", "kuritsa-tushka", 500),
    ("курица (тушка)", "kuritsa-tushka", 500),
    ("куриное филе", "kurinoe-file", 250),
    ("куриная грудка", "kurinoe-file", 250),
    ("куриный фарш", "farsh-kurinyi", 300),
    ("фарша куриного", "farsh-kurinyi", 300),
    ("куриные бедра", "kurinye-bedra", 300),
    ("куриные голени", "kurinye-goleni", 300),
    ("куриная голень", "kurinye-goleni", 300),
    ("куриные крыл", "kurinye-krylya", 350),
    ("куриных крыл", "kurinye-krylya", 350),
    ("куриные сердечки", "kurinye-serdechki", 300),
    ("куриных сердечек", "kurinye-serdechki", 300),
    ("куриные желудки", "kurinye-zheludki", 300),
    ("куриных желудков", "kurinye-zheludki", 300),
    ("куриная печень", "pechen-kurinaya", 250),
    ("куриной печени", "pechen-kurinaya", 250),
    ("курица кусками", "kuritsa-chasti-okorochka", 400),
    ("курица", "kuritsa-chasti-okorochka", 400),
    ("куриц", "kuritsa-chasti-okorochka", 400),
    ("сосиски", "sosiski", 200),
    ("сосисок", "sosiski", 200),
    ("ветчина", "vetchina", 100),
    ("колбаса варен", "kolbasa-varenaya", 100),
    ("вареная колбаса", "kolbasa-varenaya", 100),
    ("полукопченая колбаса", "kolbasa-varenaya", 100),
    ("охотничьи колбаски", "kolbaski-ohotnichi", 150),
    ("охотничьих колбасок", "kolbaski-ohotnichi", 150),
    ("колбаски", "kolbaski-ohotnichi", 150),
    ("грудинк", "grudinka-vareno-kopchenaya", 100),
    ("мясной фарш", "farsh-myasnoi", 300),
    ("мясного фарша", "farsh-myasnoi", 300),
    ("смешанного фарша", "farsh-myasnoi", 300),
    ("говяжий и куриный фарш", "farsh-myasnoi", 300),
    # fish
    ("филе минтая", "mintai-file-zamorozhennoe", 300),
    ("минтай", "mintai-file-zamorozhennoe", 300),
    ("хек тушка", "hek-tushka-zamorozhennaya", 300),
    ("хек", "hek-tushka-zamorozhennaya", 300),
    ("скумбри", "skumbriya-zamorozhennaya", 300),
    ("горбуша консервированная", "gorbusha-konservirovannaya", 200),
    ("горбуши консервированной", "gorbusha-konservirovannaya", 200),
    ("консервированной горбуши", "gorbusha-konservirovannaya", 200),
    ("горбуш", "gorbusha-file-zamorozhennoe", 300),
    ("сайра", "saira-konservirovannaya", 200),
    ("сайры", "saira-konservirovannaya", 200),
    ("сардин", "sardina-konservirovannaya", 180),
    ("тунец", "tunets-konservirovannyi", 150),
    ("тунца", "tunets-konservirovannyi", 150),
    ("туны", "tunets-konservirovannyi", 150),
    ("шпрот", "shproty-konservirovannye", 160),
    ("печень трески", "pechen-treski-konservirovannaya", 150),
    ("форел", "forel", 300),
    ("сазан", "ryba-rechnaya-lesch-karp-sudak", 400),
    ("карп", "ryba-rechnaya-lesch-karp-sudak", 400),
    ("судак", "ryba-rechnaya-lesch-karp-sudak", 400),
    ("щук", "ryba-rechnaya-lesch-karp-sudak", 400),
    ("сельд", "seld-solenaya", 150),
    ("крабовые палочки", "krabovye-palochki", 150),
    ("крабовых палочек", "krabovye-palochki", 150),
    ("кальмар", "kalmary", 250),
    # dairy/eggs
    ("яичные белки", "yaitsa-1-kategorii", 2),
    ("яичный желток", "yaitsa-1-kategorii", 1),
    ("яичных желтк", "yaitsa-1-kategorii", 2),
    ("желтки", "yaitsa-1-kategorii", 2),
    ("яйца", "yaitsa-1-kategorii", 2),
    ("яйцо", "yaitsa-1-kategorii", 1),
    ("молоко", "moloko", 150),
    ("молока", "moloko", 150),
    ("кефир", "kefir-2-3", 200),
    ("айран", "kefir-2-3", 200),
    ("сметана", "smetana", 100),
    ("сливки", "slivki", 100),
    ("творожный сыр", "tvorozhnyi-syr", 150),
    ("творог", "tvorog-5-9", 200),
    ("брынза", "brynza", 100),
    ("фетакса", "brynza", 100),
    ("плавленый сыр", "plavlenyi-syrok", 100),
    ("плавленые сырки", "plavlenyi-syrok", 100),
    ("плавленый сырок", "plavlenyi-syrok", 100),
    ("сгущенное молоко", "sgushchennoe-moloko", 100),
    ("сгущенка", "sgushchennoe-moloko", 100),
    ("сгущенку", "sgushchennoe-moloko", 100),
    ("сливочное масло", "maslo-slivochnoe", 30),
    ("йогурт", "iogurt-naturalnyi", 150),
    ("твердый сыр", "syr", 80),
    ("сыр", "syr", 80),
    # vegetables
    ("картофел", "kartofel", 300),
    ("картошк", "kartofel", 300),
    ("лук-порей", "luk", 80),
    ("репчатый лук", "luk", 80),
    ("зеленый лук", "luk", 40),
    ("лук", "luk", 80),
    ("морковь", "morkov", 80),
    ("моркови", "morkov", 80),
    ("пекинская капуста", "pekinskaya-kapusta", 200),
    ("пекинской капусты", "pekinskaya-kapusta", 200),
    ("квашеная капуста", "kvashenaya-kapusta", 200),
    ("квашеной капусты", "kvashenaya-kapusta", 200),
    ("цветная капуста", "tsvetnaya-kapusta-zamorozhennaya", 250),
    ("цветной капусты", "tsvetnaya-kapusta-zamorozhennaya", 250),
    ("капуста белокочанная", "kapusta-belokochannaya", 200),
    ("капусты", "kapusta-belokochannaya", 200),
    ("капуста", "kapusta-belokochannaya", 200),
    ("брокколи", "brokkoli-zamorozhennaya", 200),
    ("огурцы соленые", "ogurtsy-solenye", 80),
    ("соленые огурцы", "ogurtsy-solenye", 80),
    ("соленого огурца", "ogurtsy-solenye", 80),
    ("соленый огурец", "ogurtsy-solenye", 80),
    ("огурц", "ogurtsy", 100),
    ("огурец", "ogurtsy", 100),
    ("помидор", "pomidory", 150),
    ("томаты", "pomidory", 150),
    ("томатов", "pomidory", 150),
    ("свекла", "svekla", 200),
    ("свеклы", "svekla", 200),
    ("свеклу", "svekla", 200),
    ("тыкв", "tykva", 250),
    ("кабачк", "kabachki", 250),
    ("баклажан", "baklazhany", 250),
    ("перец болгарск", "perets-bolgarskii", 100),
    ("болгарский перец", "perets-bolgarskii", 100),
    ("болгарского перца", "perets-bolgarskii", 100),
    ("чеснок", "chesnok", 10),
    ("чеснока", "chesnok", 10),
    ("шампиньоны маринованные", "shampinony-marinovannye", 100),
    ("маринованные шампиньоны", "shampinony-marinovannye", 100),
    ("маринованные грибы", "shampinony-marinovannye", 100),
    ("опята", "shampinony-marinovannye", 100),
    ("шампиньон", "shampinony", 150),
    ("грибы", "shampinony", 150),
    ("редис", "redis", 80),
    ("редьк", "redka", 150),
    ("щавел", "schavel", 150),
    ("стручковая фасоль", "strucovaya-fasol-zamorozhennaya", 200),
    ("стручковой фасоли", "strucovaya-fasol-zamorozhennaya", 200),
    ("маслин", "maslinyi", 50),
    ("морская капуста", "morskaya-kapusta-marinovannaya", 100),
    ("морской капусты", "morskaya-kapusta-marinovannaya", 100),
    ("нут", "nut", 150),
    ("фасоль сухая", "fasol-suhaya", 150),
    ("белая фасоль", "fasol-konservirovannaya", 150),
    ("красная фасоль", "fasol-konservirovannaya", 150),
    ("фасол", "fasol-konservirovannaya", 150),
    ("горох колотый", "goroh-suhoi", 150),
    ("колотый горох", "goroh-suhoi", 150),
    ("горошек консервированный", "goroshek-konservirovannyi", 100),
    ("горошек", "goroshek-konservirovannyi", 100),
    ("кукуруза консервированная", "kukuruza-konservirovannaya", 100),
    ("кукуруз", "kukuruza-konservirovannaya", 100),
    ("шпинат", "zelen", 1),
    ("зелень", "zelen", 1),
    ("укроп", "zelen", 1),
    ("петрушк", "zelen", 1),
    ("кинз", "zelen", 1),
    ("базилик", "zelen", 1),
    # fruit
    ("яблок", "yabloki", 150),
    ("банан", "banany", 120),
    ("груш", "grushi", 150),
    ("лимон", "limony", 30),
    ("апельсин", "apelsiny", 150),
    ("гранат", "granat", 100),
    ("клюкв", "izyum", 30),
    ("киви", "yabloki", 100),
    ("ягод", "yagody-zamorozhennye", 100),
    ("клубник", "yagody-zamorozhennye", 100),
    ("вишн", "yagody-zamorozhennye", 100),
    ("смородин", "yagody-zamorozhennye", 100),
    ("изюм", "izyum", 30),
    ("курага", "kuraga", 40),
    ("чернослив", "chernosliv", 40),
    ("алыч", "varene", 30),
    # bread
    ("ржаной хлеб", "hleb-rzhanoi", 100),
    ("бородинский хлеб", "hleb-rzhanoi", 100),
    ("черный хлеб", "hleb-rzhanoi", 100),
    ("хлеб ржаной", "hleb-rzhanoi", 100),
    ("булка для хот-дога", "baton", 60),
    ("сдобная булочка", "baton", 60),
    ("батон", "baton", 60),
    ("хлеб для тостов", "baton", 60),
    ("тостовый хлеб", "baton", 60),
    ("белый хлеб", "baton", 60),
    ("хлеб тостовый", "baton", 60),
    ("хлеб", "baton", 60),
    ("лаваш", "lavash", 2),
    ("лепешка тандырная", "baton", 100),
    ("лепешк", "baton", 100),
    # nuts/seeds/sweets
    ("грецкие орехи", "orehi-gretskie", 30),
    ("грецкого ореха", "orehi-gretskie", 30),
    ("орех", "orehi-gretskie", 30),
    ("кокосовая стружка", "kokosovaya-struzhka", 20),
    ("кунжут", "kunzhut", 10),
    ("мак", "mak", 10),
    ("семечки подсолнечника", "semechki-ochishchennye", 60),
    ("семечки", "semechki-ochishchennye", 60),
    ("шоколад", "shokolad", 50),
    ("печенье", "pechenie-pesochnoe", 100),
    ("бисквит", "pechenie-pesochnoe", 100),
    ("сухарики готовые", "suhariki-gotovye", 30),
    ("сухарики", "suhariki-gotovye", 30),
    ("панировочные сухари", "panirovochnye-suhari", 40),
    ("сухари панировочные", "panirovochnye-suhari", 40),
    ("сухари", "panirovochnye-suhari", 40),
    ("тесто слоеное", "testo-sloenoe-gotovoe", 300),
    ("слоеное тесто", "testo-sloenoe-gotovoe", 300),
    # spices/condiments
    ("ванилин", "vanilnyi-sahar", 5),
    ("ванильный сахар", "vanilnyi-sahar", 8),
    ("зира", "zira", 5),
    ("имбир", "imbir-svezhii", 15),
    ("горчиц", "gorchitsa", 15),
    ("хрен", "gorchitsa", 15),
    ("мед", "med", 30),
    ("сахарная пудра", "sahar", 20),
    ("сахар", "sahar", 40),
    ("мука кукурузная", "kukuruznaya-krupa", 100),
    ("кукурузная мука", "kukuruznaya-krupa", 100),
    ("кукурузная крупа", "kukuruznaya-krupa", 100),
    ("мука", "muka-1-sorta", 150),
    ("рис", "ris", 150),
    ("гречк", "grechka", 150),
    ("гречнев", "grechka", 150),
    ("овсяные хлопья", "ovsyanye-hlopya", 60),
    ("геркулес", "ovsyanye-hlopya", 60),
    ("манн", "manka", 60),
    ("перлов", "perlovka", 100),
    ("пшено", "psheno", 100),
    ("ячнев", "yachnevaya-krupa", 100),
    ("булгур", "bulgur", 120),
    ("чечевиц", "chechevitsa", 150),
    ("лапша для лагмана", "lapsha-dlya-lagmana", 200),
    ("лагманная лапша", "lapsha-dlya-lagmana", 200),
    ("фунчоза", "lapsha-funchoza", 150),
    ("лапша кукси", "lapsha-udon", 200),
    ("лапша удон", "lapsha-udon", 200),
    ("лапша пшеничная", "lapsha-udon", 200),
    ("вермишель", "makarony-rozhki", 150),
    ("спагетти", "spagetti", 200),
    ("макарон", "makarony-rozhki", 200),
    ("дрожжи", "drozhzhi-suhie", 7),
    ("разрыхлитель", "razryhlitel", 10),
    ("сода", "soda-pischevaya", 5),
    ("желатин", "zhelatin", 15),
    ("агар-агар", "zhelatin", 15),
    ("крахмал", "krahmal-kukuruznyi", 20),
    ("уксус", "uksus-9", 15),
    ("лимонная кислота", "limonnaya-kislota", 2),
    ("кетчуп", "ketchup", 30),
    ("майонез", "maionez", 60),
    ("томатная паста", "tomatnaya-pasta", 40),
    ("томатный соус", "tomatnaya-pasta", 40),
    ("помидоры в собственном соку", "tomatnaya-pasta", 100),
    ("соевый соус", "soevyi-sous", 20),
    ("растительное масло", "maslo-podsolnechnoe", 20),
    ("подсолнечное масло", "maslo-podsolnechnoe", 20),
    ("оливковое масло", "maslo-podsolnechnoe", 20),
    ("масло", "maslo-podsolnechnoe", 20),
    ("варенье", "varene", 50),
    ("повидло", "varene", 50),
    ("джем", "varene", 50),
    ("чай черный", "chai-chernyi", 5),
    ("кофе растворимый", "kofe-rastvorimyi", 5),
    ("какао", "kakao-poroshok", 20),
    ("соль", "sol", 3),
    ("арахисовая паста", "orehi-gretskie", 30),
    ("арахис", "orehi-gretskie", 30),
    ("фундук", "orehi-gretskie", 30),
    ("курт", "brynza", 60),
    ("каймак", "smetana", 40),
]

# Phrases to ignore entirely (negligible/free, no product cost impact)
IGNORE_PHRASES = [
    "вода", "газированная вода", "минеральная вода", "безалкогольн",
    "специи", "специи для рыбы", "соль по вкусу", "перец", "черный перец",
    "черный перец горошком", "корица", "хмели-сунели", "кориандр", "паприка",
    "мускатный орех", "лавровый лист", "ванилин или ягодный сироп",
]

SPICE_FALLBACK = "sol"  # generic seasoning phrases get folded into salt (negligible qty, already in most dishes)


def normalize(text: str) -> str:
    return unicodedata.normalize("NFKC", text).lower().strip()


def split_ingredients(text: str) -> list[str]:
    # Split top-level on commas, but keep "(...)" groups intact is unnecessary here
    # since ingredient phrases don't nest commas inside parens in our data.
    parts = [p.strip() for p in text.split(",")]
    return [p for p in parts if p]


def map_phrase(phrase: str):
    p = normalize(phrase)
    for ignore in IGNORE_PHRASES:
        if ignore in p and len(p) < len(ignore) + 15:
            return None
    for keyword, product_id, grams in INGREDIENT_RULES:
        if keyword in p:
            return product_id, grams
    return None


def map_ingredients(ingredients_text: str) -> list[dict]:
    phrases = split_ingredients(ingredients_text)
    result = {}
    order = []
    for phrase in phrases:
        mapped = map_phrase(phrase)
        if not mapped:
            continue
        pid, grams = mapped
        if pid not in result:
            result[pid] = grams
            order.append(pid)
        else:
            result[pid] = max(result[pid], grams)
    return [{"productId": pid, "amount": result[pid]} for pid in order]


# ---------------------------------------------------------------------------
# Id slug generation (simple transliteration)
# ---------------------------------------------------------------------------
TRANSLIT = {
    "а": "a", "б": "b", "в": "v", "г": "g", "д": "d", "е": "e", "ё": "e",
    "ж": "zh", "з": "z", "и": "i", "й": "i", "к": "k", "л": "l", "м": "m",
    "н": "n", "о": "o", "п": "p", "р": "r", "с": "s", "т": "t", "у": "u",
    "ф": "f", "х": "h", "ц": "ts", "ч": "ch", "ш": "sh", "щ": "sch",
    "ъ": "", "ы": "y", "ь": "", "э": "e", "ю": "yu", "я": "ya",
}


def slugify(name: str) -> str:
    s = normalize(name)
    s = re.sub(r"[«»()]", "", s)
    out = []
    for ch in s:
        if ch in TRANSLIT:
            out.append(TRANSLIT[ch])
        elif ch.isalnum():
            out.append(ch)
        else:
            out.append("-")
    slug = "".join(out)
    slug = re.sub(r"-+", "-", slug).strip("-")
    return slug


def unique_id(base: str, used: set) -> str:
    if base not in used:
        used.add(base)
        return base
    i = 2
    while f"{base}-{i}" in used:
        i += 1
    used.add(f"{base}-{i}")
    return f"{base}-{i}"


# ---------------------------------------------------------------------------
# Technique detection + templating
# ---------------------------------------------------------------------------
def detect_technique(name: str) -> str:
    n = normalize(name)
    if any(w in n for w in ["суп", "борщ", "щи", "шурпа", "харчо", "рассольник", "окрошка", "уха", "солянка", "бозбаш", "мастава", "бульон", "капустняк"]):
        return "soup"
    if "салат" in n or "винегрет" in n or "хе из" in n:
        return "salad"
    if "каша" in n:
        return "porridge"
    if any(w in n for w in ["пирог", "пирожк", "булочк", "самса", "беляш", "чебурек", "ватрушк", "кекс", "лепешк", "хлеб", "плюшк", "рогалик", "киш", "манник", "баурсак", "слойк", "хачапури"]):
        return "baking"
    if any(w in n for w in ["торт", "желе", "мусс", "пудинг", "крем", "суфле", "безе", "мороженое", "козинак", "халва", "конфет", "ириск", "штрудель"]):
        return "dessert"
    if any(w in n for w in ["блин", "оладь", "сырник", "вафл", "драник", "панкейк"]):
        return "pancake"
    if any(w in n for w in ["запеканка", "запеченн", "запечен"]):
        return "bake_savory"
    if any(w in n for w in ["тушен", "рагу", "гуляш", "жарк", "дымлям", "бигус"]):
        return "stew"
    if any(w in n for w in ["на пару", "паровой", "паровая"]):
        return "steam"
    if any(w in n for w in ["омлет", "яичниц", "скрембл", "шакшука", "тортилья"]):
        return "eggs"
    if any(w in n for w in ["бутерброд", "сэндвич", "тост", "гренк", "рулет из лаваша", "конвертик", "лаваш-ролл", "хот-дог", "кесадиль"]):
        return "sandwich"
    if any(w in n for w in ["плов", "манты", "пельмен", "вареник", "голубц", "лагман", "беш"]):
        return "national"
    if any(w in n for w in ["жарен", "котлет", "шницель", "биточк", "зраз", "наггетс"]):
        return "fry"
    return "main"


STEPS_BY_TECHNIQUE = {
    "soup": [
        "Мясо (если есть) залить водой, довести до кипения, снять пену и варить на слабом огне до готовности.",
        "Добавить нарезанный картофель и остальные овощи, варить 10-15 минут.",
        "Ввести оставшиеся ингредиенты по рецепту, посолить и поперчить по вкусу.",
        "Варить ещё 5-10 минут до готовности всех продуктов, в конце добавить зелень.",
        "Дать супу настояться под крышкой 10 минут перед подачей.",
    ],
    "salad": [
        "Подготовить и нарезать все ингредиенты кубиками или соломкой по рецепту.",
        "Отварные компоненты (если есть) остудить и нарезать.",
        "Смешать все ингредиенты в салатнике.",
        "Заправить майонезом, сметаной или маслом по рецепту, посолить по вкусу.",
        "Перемешать и подавать сразу или дать настояться 15-20 минут в холодильнике.",
    ],
    "porridge": [
        "Довести молоко или воду до кипения в кастрюле с толстым дном.",
        "Всыпать крупу, посолить, уменьшить огонь.",
        "Варить, помешивая, 15-20 минут до загустения.",
        "Добавить сахар и сливочное масло, перемешать.",
        "Снять с огня, накрыть крышкой и дать настояться 5 минут перед подачей.",
    ],
    "baking": [
        "Замесить тесто из указанных ингредиентов и дать ему подойти/отдохнуть по рецепту.",
        "Подготовить начинку: нарезать и, если нужно, обжарить или отварить компоненты.",
        "Сформировать изделия, начинив тестом подготовленную начинку.",
        "Выпекать в разогретой духовке (или жарить на сковороде) до золотистой корочки.",
        "Остудить немного перед подачей.",
    ],
    "dessert": [
        "Подготовить все ингредиенты: при необходимости растопить, взбить или отмерить порциями.",
        "Смешать компоненты по рецепту до однородной массы.",
        "Разложить по формам или стаканам и убрать в холодильник (или духовку) до готовности.",
        "Перед подачей украсить по желанию.",
    ],
    "pancake": [
        "Смешать жидкие ингредиенты (молоко/кефир, яйца) с сахаром и солью.",
        "Всыпать муку, размешать до однородности без комков.",
        "Разогреть сковороду с маслом и жарить порциями до румяной корочки с обеих сторон.",
        "Подавать теплыми, со сметаной или начинкой по рецепту.",
    ],
    "bake_savory": [
        "Подготовить и нарезать все ингредиенты.",
        "Выложить слоями или смешать в форме для запекания.",
        "Залить сметаной, яйцом или соусом по рецепту, посыпать сыром при наличии.",
        "Запекать в разогретой духовке до золотистой корочки (20-35 минут).",
        "Дать немного остыть перед подачей.",
    ],
    "stew": [
        "Обжарить мясо (если есть) на растительном масле до румяной корочки.",
        "Добавить нарезанный лук и морковь, обжарить ещё несколько минут.",
        "Ввести остальные овощи и томатную пасту, перемешать.",
        "Залить небольшим количеством воды, накрыть крышкой и тушить на слабом огне до готовности.",
        "Посолить, поперчить, в конце добавить зелень и чеснок.",
    ],
    "steam": [
        "Подготовить и нарезать ингредиенты по рецепту.",
        "Выложить в пароварку или дуршлаг над кипящей водой.",
        "Готовить на пару 15-25 минут до готовности.",
        "Приправить по вкусу перед подачей.",
    ],
    "eggs": [
        "Разогреть сковороду с небольшим количеством масла.",
        "Подготовить и при необходимости обжарить овощи/добавки.",
        "Вылить взбитые яйца (или выложить целиком для яичницы), посолить.",
        "Готовить на среднем огне до желаемой степени готовности, не пересушивая.",
        "Подавать сразу, посыпав зеленью.",
    ],
    "sandwich": [
        "Нарезать хлеб/лаваш и остальные ингредиенты.",
        "Смазать основу соусом по рецепту.",
        "Выложить начинку слоями.",
        "При необходимости подрумянить на сковороде или в тостере.",
        "Подавать сразу.",
    ],
    "national": [
        "Подготовить мясо и овощи: нарезать кусками по рецепту.",
        "Обжарить или отварить мясо до полуготовности.",
        "Добавить остальные ингредиенты (крупу, тесто, овощи) согласно рецепту.",
        "Довести до готовности на медленном огне, периодически проверяя.",
        "Подавать горячим, по традиции — большой порцией на общее блюдо.",
    ],
    "fry": [
        "Подготовить фарш или нарезанное мясо, смешать с остальными ингредиентами по рецепту.",
        "Сформировать котлеты/изделия нужного размера.",
        "Разогреть сковороду с маслом.",
        "Жарить с обеих сторон до румяной корочки и полной готовности внутри.",
        "Подавать с гарниром по вкусу.",
    ],
    "main": [
        "Подготовить все ингредиенты: нарезать, при необходимости замариновать.",
        "Обжарить или отварить основной компонент до полуготовности.",
        "Добавить остальные ингредиенты по рецепту и довести до готовности.",
        "Посолить, поперчить по вкусу, в конце добавить зелень.",
        "Подавать горячим.",
    ],
}

TIPS_BY_TECHNIQUE = {
    "soup": "Если суп получился густым, разбавьте его горячей водой или бульоном.",
    "salad": "Заправляйте салат непосредственно перед подачей, чтобы овощи не пустили лишний сок.",
    "porridge": "Для более нежной текстуры замените часть воды молоком.",
    "baking": "Готовые изделия можно заморозить и разогреть позже в духовке.",
    "dessert": "Для более насыщенного вкуса дайте десерту настояться в холодильнике несколько часов.",
    "pancake": "Готовое тесто должно немного постоять 10-15 минут перед жаркой.",
    "bake_savory": "Чтобы верх не подгорел, в середине запекания можно накрыть блюдо фольгой.",
    "stew": "Чем дольше томится блюдо на слабом огне, тем мягче получится мясо.",
    "steam": "Не открывайте крышку слишком часто — так пар не будет выходить, и блюдо приготовится быстрее.",
    "eggs": "Снимайте яичные блюда с огня чуть раньше — они продолжают готовиться от остаточного тепла сковороды.",
    "sandwich": "Для хрустящей корочки обжарьте бутерброд на сухой сковороде под прессом.",
    "national": "Традиционно блюдо подают большой порцией на всю семью или компанию.",
    "fry": "Не выкладывайте слишком много изделий на сковороду сразу — иначе они не прожарятся, а потушатся.",
    "main": "Попробуйте блюдо на соль в конце готовки и при необходимости досолите.",
}

APPLIANCES_BY_TECHNIQUE = {
    "soup": (["кастрюля", "плита_газ"], [["кастрюля", "плита_электро"]]),
    "salad": ([], []),
    "porridge": (["кастрюля", "плита_газ"], [["кастрюля", "плита_электро"], ["микроволновка"]]),
    "baking": (["духовка"], []),
    "dessert": ([], []),
    "pancake": (["сковорода", "плита_газ"], [["сковорода", "плита_электро"]]),
    "bake_savory": (["духовка"], []),
    "stew": (["кастрюля", "плита_газ"], [["кастрюля", "плита_электро"], ["мультиварка"]]),
    "steam": (["пароварка"], [["кастрюля"]]),
    "eggs": (["сковорода", "плита_газ"], [["сковорода", "плита_электро"]]),
    "sandwich": ([], [["тостер"], ["сковорода"]]),
    "national": (["кастрюля", "плита_газ"], [["казан"]]),
    "fry": (["сковорода", "плита_газ"], [["сковорода", "плита_электро"]]),
    "main": (["сковорода", "плита_газ"], [["сковорода", "плита_электро"]]),
}

COOK_TIME_BY_TECHNIQUE = {
    "soup": 45, "salad": 20, "porridge": 20, "baking": 50, "dessert": 30,
    "pancake": 25, "bake_savory": 40, "stew": 50, "steam": 25, "eggs": 12,
    "sandwich": 10, "national": 60, "fry": 25, "main": 30,
}

DIFFICULTY_BY_TECHNIQUE = {
    "soup": "средне", "salad": "легко", "porridge": "легко", "baking": "средне",
    "dessert": "средне", "pancake": "легко", "bake_savory": "средне", "stew": "средне",
    "steam": "легко", "eggs": "легко", "sandwich": "легко", "national": "сложно",
    "fry": "средне", "main": "средне",
}

FRIDGE_LIFE_BY_TECHNIQUE = {
    "soup": 3, "salad": 1, "porridge": 1, "baking": 3, "dessert": 3,
    "pancake": 2, "bake_savory": 3, "stew": 3, "steam": 2, "eggs": 0,
    "sandwich": 0, "national": 2, "fry": 2, "main": 2,
}

BATCHABLE_TECHNIQUES = {"soup", "stew", "national", "bake_savory"}


def build_dish_fields(name: str, technique: str, tier: str, source_category: str):
    appliances, alternatives = APPLIANCES_BY_TECHNIQUE[technique]
    cook_time = COOK_TIME_BY_TECHNIQUE[technique]
    difficulty = DIFFICULTY_BY_TECHNIQUE[technique]
    fridge_life = FRIDGE_LIFE_BY_TECHNIQUE[technique]
    batch_cookable = technique in BATCHABLE_TECHNIQUES and fridge_life >= 2
    steps = STEPS_BY_TECHNIQUE[technique]
    tips = [TIPS_BY_TECHNIQUE[technique]]
    tags = []
    if tier == "Бюджет":
        tags.append("бюджетное")
    if source_category == "quick" or cook_time <= 15:
        tags.append("быстрое")
    return {
        "appliances": appliances,
        "applianceAlternatives": alternatives,
        "cookTimeMin": cook_time,
        "difficulty": difficulty,
        "fridgeLifeDays": fridge_life,
        "batchCookable": batch_cookable,
        "steps": steps,
        "tips": tips,
        "tags": tags,
    }


# ---------------------------------------------------------------------------
# Category/mealTypes assignment per source category
# ---------------------------------------------------------------------------
def classify_breakfast(name: str, technique: str):
    n = normalize(name)
    if technique == "porridge":
        cat = "каша"
    elif technique == "sandwich":
        cat = "закуска"
    elif technique == "pancake" or any(w in n for w in ["запеканка", "гранола", "круассан", "булочка"]):
        cat = "выпечка"
    else:
        cat = "второе"
    return cat, ["завтрак"]


def classify_lunch(name: str, technique: str):
    if technique == "soup":
        return "суп", ["обед"]
    return "второе", ["обед"]


def classify_dinner(name: str, technique: str):
    return "второе", ["ужин"]


def classify_salads(name: str, technique: str):
    return "салат", ["обед", "ужин"]


def classify_soups(name: str, technique: str):
    return "суп", ["обед"]


def classify_meat(name: str, technique: str):
    return "второе", ["обед", "ужин"]


def classify_fish(name: str, technique: str):
    return "второе", ["обед", "ужин"]


def classify_desserts(name: str, technique: str):
    return "десерт", ["полдник", "перекус"]


def classify_baking(name: str, technique: str):
    return "выпечка", ["полдник", "перекус"]


def classify_quick(name: str, technique: str):
    n = normalize(name)
    if technique == "soup":
        return "суп", ["обед"]
    if technique == "salad":
        return "салат", ["обед", "ужин"]
    if technique == "dessert" or any(w in n for w in ["творог с бананом", "банан с медом", "фруктовый перекус", "десерт"]):
        return "десерт", ["полдник", "перекус"]
    if technique == "sandwich":
        return "закуска", ["завтрак", "перекус"]
    if technique == "eggs":
        return "второе", ["завтрак", "перекус"]
    return "второе", ["обед", "ужин", "перекус"]


CLASSIFIERS = {
    "breakfast": classify_breakfast,
    "lunch": classify_lunch,
    "dinner": classify_dinner,
    "salads": classify_salads,
    "soups": classify_soups,
    "meat": classify_meat,
    "fish": classify_fish,
    "desserts": classify_desserts,
    "baking": classify_baking,
    "quick": classify_quick,
}
