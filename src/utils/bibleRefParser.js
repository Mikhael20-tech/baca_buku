// Comprehensive Cross-Reference Parser & Resolver (ID, EN, ZH)

export const BOOK_ABBR_MAP = {
  // Indonesian Full & Abbr
  'kejadian': 'kejadian', 'kej': 'kejadian',
  'keluaran': 'keluaran', 'kel': 'keluaran',
  'imamat': 'imamat', 'im': 'imamat',
  'bilangan': 'bilangan', 'bil': 'bilangan',
  'ulangan': 'ulangan', 'ul': 'ulangan',
  'yosua': 'yosua', 'yos': 'yosua',
  'hakim-hakim': 'hakim-hakim', 'hakimhakim': 'hakim-hakim', 'hak': 'hakim-hakim',
  'rut': 'rut',
  '1samuel': '1-samuel', '1sam': '1-samuel',
  '2samuel': '2-samuel', '2sam': '2-samuel',
  '1raja-raja': '1-raja-raja', '1rajaraja': '1-raja-raja', '1raj': '1-raja-raja',
  '2raja-raja': '2-raja-raja', '2rajaraja': '2-raja-raja', '2raj': '2-raja-raja',
  '1tawarikh': '1-tawarikh', '1taw': '1-tawarikh',
  '2tawarikh': '2-tawarikh', '2taw': '2-tawarikh',
  'ezra': 'ezra', 'ezr': 'ezra',
  'nehemia': 'nehemia', 'neh': 'nehemia',
  'ester': 'ester', 'est': 'ester',
  'ayub': 'ayub', 'ayb': 'ayub',
  'mazmur': 'mazmur', 'mzm': 'mazmur',
  'amsal': 'amsal', 'ams': 'amsal',
  'pengkhotbah': 'pengkhotbah', 'pkh': 'pengkhotbah',
  'kidung-agung': 'kidung-agung', 'kidungagung': 'kidung-agung', 'kid': 'kidung-agung',
  'yesaya': 'yesaya', 'yes': 'yesaya',
  'yeremia': 'yeremia', 'yer': 'yeremia',
  'ratapan': 'ratapan', 'rat': 'ratapan',
  'yehezkiel': 'yehezkiel', 'yeh': 'yehezkiel',
  'daniel': 'daniel', 'dan': 'daniel',
  'hosea': 'hosea', 'hos': 'hosea',
  'yoel': 'yoel', 'yl': 'yoel',
  'amos': 'amos', 'am': 'amos',
  'obaja': 'obaja', 'ob': 'obaja',
  'yunus': 'yunus', 'yun': 'yunus',
  'mikha': 'mikha', 'mi': 'mikha',
  'nahum': 'nahum', 'nah': 'nahum',
  'habakuk': 'habakuk', 'hab': 'habakuk',
  'zefanya': 'zefanya', 'zef': 'zefanya',
  'hagai': 'hagai', 'hag': 'hagai',
  'zakharia': 'zakharia', 'za': 'zakharia',
  'maleakhi': 'maleakhi', 'mal': 'maleakhi',
  'matius': 'matius', 'mat': 'matius',
  'markus': 'markus', 'mrk': 'markus',
  'lukas': 'lukas', 'luk': 'lukas',
  'yohanes': 'yohanes', 'yoh': 'yohanes',
  'kisahpararasul': 'kisah-para-rasul', 'kisah': 'kisah-para-rasul', 'kis': 'kisah-para-rasul',
  'roma': 'roma', 'rm': 'roma',
  '1korintus': '1-korintus', '1kor': '1-korintus',
  '2korintus': '2-korintus', '2kor': '2-korintus',
  'galatia': 'galatia', 'gal': 'galatia',
  'efesus': 'efesus', 'ef': 'efesus',
  'filipi': 'filipi', 'flp': 'filipi',
  'kolose': 'kolose', 'kol': 'kolose',
  '1tesalonika': '1-tesalonika', '1tes': '1-tesalonika',
  '2tesalonika': '2-tesalonika', '2tes': '2-tesalonika',
  '1timotius': '1-timotius', '1tim': '1-timotius',
  '2timotius': '2-timotius', '2tim': '2-timotius',
  'titus': 'titus', 'tit': 'titus',
  'filemon': 'filemon', 'flm': 'filemon',
  'ibrani': 'ibrani', 'ibr': 'ibrani',
  'yakobus': 'yakobus', 'yak': 'yakobus',
  '1petrus': '1-petrus', '1ptr': '1-petrus',
  '2petrus': '2-petrus', '2ptr': '2-petrus',
  '1yohanes': '1-yohanes', '1yoh': '1-yohanes',
  '2yohanes': '2-yohanes', '2yoh': '2-yohanes',
  '3yohanes': '3-yohanes', '3yoh': '3-yohanes',
  'yudas': 'yudas', 'yud': 'yudas',
  'wahyu': 'wahyu', 'why': 'wahyu',

  // English Full & Abbr
  'genesis': 'kejadian', 'gen': 'kejadian',
  'exodus': 'keluaran', 'exo': 'keluaran', 'exod': 'keluaran',
  'leviticus': 'imamat', 'lev': 'imamat',
  'numbers': 'bilangan', 'num': 'bilangan',
  'deuteronomy': 'ulangan', 'deut': 'ulangan',
  'joshua': 'yosua', 'josh': 'yosua',
  'judges': 'hakim-hakim', 'judg': 'hakim-hakim',
  'ruth': 'rut',
  '1kings': '1-raja-raja', '1ki': '1-raja-raja',
  '2kings': '2-raja-raja', '2ki': '2-raja-raja',
  '1chronicles': '1-tawarikh', '1chron': '1-tawarikh', '1chr': '1-tawarikh',
  '2chronicles': '2-tawarikh', '2chron': '2-tawarikh', '2chr': '2-tawarikh',
  'nehemiah': 'nehemia',
  'esther': 'ester', 'esth': 'ester',
  'job': 'ayub',
  'psalms': 'mazmur', 'psalm': 'mazmur', 'psa': 'mazmur', 'ps': 'mazmur',
  'proverbs': 'amsal', 'prov': 'amsal', 'prv': 'amsal',
  'ecclesiastes': 'pengkhotbah', 'eccl': 'pengkhotbah', 'ecc': 'pengkhotbah',
  'songofsongs': 'kidung-agung', 'songofsolomon': 'kidung-agung', 'song': 'kidung-agung', 'ss': 'kidung-agung',
  'isaiah': 'yesaya', 'isa': 'yesaya',
  'jeremiah': 'yeremia', 'jer': 'yeremia',
  'lamentations': 'ratapan', 'lam': 'ratapan',
  'ezekiel': 'yehezkiel', 'ezek': 'yehezkiel', 'eze': 'yehezkiel',
  'joel': 'yoel', 'joe': 'yoel',
  'obadiah': 'obaja', 'obad': 'obaja',
  'jonah': 'yunus', 'jon': 'yunus',
  'micah': 'mikha', 'mic': 'mikha',
  'habakkuk': 'habakuk',
  'zephaniah': 'zefanya', 'zeph': 'zefanya', 'zep': 'zefanya',
  'haggai': 'hagai',
  'zechariah': 'zakharia', 'zech': 'zakharia', 'zec': 'zakharia',
  'malachi': 'maleakhi',
  'matthew': 'matius', 'matt': 'matius', 'mt': 'matius',
  'mark': 'markus', 'mk': 'markus',
  'luke': 'lukas', 'lk': 'lukas',
  'john': 'yohanes', 'jhn': 'yohanes', 'jn': 'yohanes',
  'acts': 'kisah-para-rasul', 'act': 'kisah-para-rasul',
  'romans': 'roma', 'rom': 'roma', 'ro': 'roma',
  '1corinthians': '1-korintus', '1cor': '1-korintus', '1co': '1-korintus',
  '2corinthians': '2-korintus', '2cor': '2-korintus', '2co': '2-korintus',
  'galatians': 'galatia', 'ga': 'galatia',
  'ephesians': 'efesus', 'eph': 'efesus', 'ep': 'efesus',
  'philippians': 'filipi', 'phil': 'filipi', 'php': 'filipi',
  'colossians': 'kolose', 'col': 'kolose',
  '1thessalonians': '1-tesalonika', '1thess': '1-tesalonika', '1thes': '1-tesalonika', '1th': '1-tesalonika',
  '2thessalonians': '2-tesalonika', '2thess': '2-tesalonika', '2thes': '2-tesalonika', '2th': '2-tesalonika',
  '1timothy': '1-timotius', '1ti': '1-timotius',
  '2timothy': '2-timotius', '2ti': '2-timotius',
  'philemon': 'filemon', 'philem': 'filemon', 'phm': 'filemon',
  'hebrews': 'ibrani', 'heb': 'ibrani',
  'james': 'yakobus', 'jas': 'yakobus',
  '1peter': '1-petrus', '1pet': '1-petrus', '1pe': '1-petrus',
  '2peter': '2-petrus', '2pet': '2-petrus', '2pe': '2-petrus',
  '1john': '1-yohanes', '1jn': '1-yohanes',
  '2john': '2-yohanes', '2jn': '2-yohanes',
  '3john': '3-yohanes', '3jn': '3-yohanes',
  'jude': 'yudas', 'jud': 'yudas',
  'revelation': 'wahyu', 'rev': 'wahyu',

  // Chinese Simplified & Traditional (Recovery Version)
  '创': 'kejadian', '創': 'kejadian', '创世记': 'kejadian', '創世記': 'kejadian',
  '出': 'keluaran', '出埃及记': 'keluaran', '出埃及記': 'keluaran',
  '利': 'imamat', '利未记': 'imamat', '利未記': 'imamat',
  '民': 'bilangan', '民数记': 'bilangan', '民數記': 'bilangan',
  '申': 'ulangan', '申命记': 'ulangan', '申命記': 'ulangan',
  '书': 'yosua', '書': 'yosua', '约书亚记': 'yosua', '約書亞記': 'yosua',
  '士': 'hakim-hakim', '士师记': 'hakim-hakim', '士師記': 'hakim-hakim',
  '得': 'rut', '路得记': 'rut', '路得記': 'rut',
  '撒上': '1-samuel', '撒母耳记上': '1-samuel', '撒母耳記上': '1-samuel',
  '撒下': '2-samuel', '撒母耳记下': '2-samuel', '撒母耳記下': '2-samuel',
  '王上': '1-raja-raja', '列王纪上': '1-raja-raja', '列王紀上': '1-raja-raja',
  '王下': '2-raja-raja', '列王纪下': '2-raja-raja', '列王紀下': '2-raja-raja',
  '代上': '1-tawarikh', '历代志上': '1-tawarikh', '歷代志上': '1-tawarikh',
  '代下': '2-tawarikh', '历代志下': '2-tawarikh', '歷代志下': '2-tawarikh',
  '拉': 'ezra', '以斯拉记': 'ezra', '以斯拉記': 'ezra',
  '尼': 'nehemia', '尼希米记': 'nehemia', '尼希米記': 'nehemia',
  '斯': 'ester', '以斯帖记': 'ester', '以斯帖記': 'ester',
  '伯': 'ayub', '约伯记': 'ayub', '約伯記': 'ayub',
  '诗': 'mazmur', '詩': 'mazmur', '诗篇': 'mazmur', '詩篇': 'mazmur',
  '箴': 'amsal', '箴言': 'amsal',
  '传': 'pengkhotbah', '傳': 'pengkhotbah', '传道书': 'pengkhotbah', '傳道書': 'pengkhotbah',
  '歌': 'kidung-agung', '雅歌': 'kidung-agung',
  '赛': 'yesaya', '賽': 'yesaya', '以赛亚书': 'yesaya', '以賽亞書': 'yesaya',
  '耶': 'yeremia', '耶利米书': 'yeremia', '耶利米書': 'yeremia',
  '哀': 'ratapan', '耶利米哀歌': 'ratapan',
  '结': 'yehezkiel', '結': 'yehezkiel', '以西结书': 'yehezkiel', '以西結書': 'yehezkiel',
  '但': 'daniel', '但以理书': 'daniel', '但以理書': 'daniel',
  '何': 'hosea', '何西阿书': 'hosea', '何西阿書': 'hosea',
  '珥': 'yoel', '约珥书': 'yoel', '約珥書': 'yoel',
  '摩': 'amos', '阿摩司书': 'amos', '阿摩司書': 'amos',
  '俄': 'obaja', '俄巴底亚书': 'obaja', '俄巴底亞書': 'obaja',
  '拿': 'yunus', '约拿书': 'yunus', '約拿書': 'yunus',
  '弥': 'mikha', '彌': 'mikha', '弥迦书': 'mikha', '彌迦書': 'mikha',
  '鸿': 'nahum', '鴻': 'nahum', '那鸿书': 'nahum', '那鴻書': 'nahum',
  '哈': 'habakuk', '哈巴谷书': 'habakuk', '哈巴谷書': 'habakuk',
  '番': 'zefanya', '西番雅书': 'zefanya', '西番雅書': 'zefanya',
  '该': 'hagai', '該': 'hagai', '哈该书': 'hagai', '哈該書': 'hagai',
  '亚': 'zakharia', '亞': 'zakharia', '撒迦利亚书': 'zakharia', '撒迦利亞書': 'zakharia',
  '玛': 'maleakhi', '瑪': 'maleakhi', '玛拉基书': 'maleakhi', '瑪拉基書': 'maleakhi',
  '太': 'matius', '马太福音': 'matius', '馬太福音': 'matius',
  '可': 'markus', '马可福音': 'markus', '馬可福音': 'markus',
  '路': 'lukas', '路加福音': 'lukas', '路加福音': 'lukas',
  '约': 'yohanes', '約': 'yohanes', '约翰福音': 'yohanes', '約翰福音': 'yohanes',
  '徒': 'kisah-para-rasul', '使徒行传': 'kisah-para-rasul', '使徒行傳': 'kisah-para-rasul',
  '罗': 'roma', '羅': 'roma', '罗马书': 'roma', '羅馬書': 'roma',
  '林前': '1-korintus', '哥林多前书': '1-korintus', '哥林多前書': '1-korintus',
  '林后': '2-korintus', '林後': '2-korintus', '哥林多后书': '2-korintus', '哥林多後書': '2-korintus',
  '加': 'galatia', '加拉太书': 'galatia', '加拉太書': 'galatia',
  '弗': 'efesus', '以弗所书': 'efesus', '以弗所書': 'efesus',
  '腓': 'filipi', '腓立比书': 'filipi', '腓立比書': 'filipi',
  '西': 'kolose', '歌罗西书': 'kolose', '歌羅西書': 'kolose',
  '帖前': '1-tesalonika', '帖撒罗尼迦前书': '1-tesalonika', '帖撒羅尼迦前書': '1-tesalonika',
  '帖后': '2-tesalonika', '帖後': '2-tesalonika', '帖撒罗尼迦后书': '2-tesalonika', '帖撒羅尼迦後書': '2-tesalonika',
  '提前': '1-timotius', '提摩太前书': '1-timotius', '提摩太前書': '1-timotius',
  '提后': '2-timotius', '提後': '2-timotius', '提摩太后书': '2-timotius', '提摩太後書': '2-timotius',
  '多': 'titus', '提多书': 'titus', '提多書': 'titus',
  '门': 'filemon', '門': 'filemon', '腓利门书': 'filemon', '腓利門書': 'filemon',
  '来': 'ibrani', '來': 'ibrani', '希伯来书': 'ibrani', '希伯來書': 'ibrani',
  '雅': 'yakobus', '雅各书': 'yakobus', '雅各書': 'yakobus',
  '彼前': '1-petrus', '彼得前书': '1-petrus', '彼得前書': '1-petrus',
  '彼后': '2-petrus', '彼後': '2-petrus', '彼得后书': '2-petrus', '彼得後書': '2-petrus',
  '约壹': '1-yohanes', '約壹': '1-yohanes', '约翰一书': '1-yohanes', '約翰一書': '1-yohanes',
  '约贰': '2-yohanes', '約貳': '2-yohanes', '约翰二书': '2-yohanes', '約翰二書': '2-yohanes',
  '约叁': '3-yohanes', '約叁': '3-yohanes', '约翰三书': '3-yohanes', '約翰三書': '3-yohanes',
  '犹': 'yudas', '猶': 'yudas', '犹大书': 'yudas', '猶大書': 'yudas',
  '启': 'wahyu', '啟': 'wahyu', '启示录': 'wahyu', '啟示錄': 'wahyu'
};

const CHINESE_DIGITS = {
  '零': 0, '〇': 0,
  '一': 1, '二': 2, '兩': 2, '两': 2,
  '三': 3, '四': 4, '五': 5,
  '六': 6, '七': 7, '八': 8, '九': 9
};

export function parseChineseChapter(str) {
  const trimmed = String(str).trim();
  if (/^\d+$/.test(trimmed)) return parseInt(trimmed, 10);

  // Format posisional tanpa 十/百 (misal "二二" -> 22, "一一九" -> 119)
  if (!/[十百]/.test(trimmed)) {
    const digits = trimmed
      .split('')
      .map((ch) => CHINESE_DIGITS[ch])
      .filter((n) => n !== undefined);
    return digits.length > 0 ? parseInt(digits.join(''), 10) : NaN;
  }

  // Format standar dengan 十/百 (misal "二十二" -> 22, "一百零五" -> 105)
  let total = 0;
  let current = 0;
  for (const ch of trimmed) {
    if (ch in CHINESE_DIGITS) {
      current = CHINESE_DIGITS[ch];
    } else if (ch === '十') {
      total += (current === 0 ? 1 : current) * 10;
      current = 0;
    } else if (ch === '百') {
      total += (current === 0 ? 1 : current) * 100;
      current = 0;
    }
  }
  return total + current;
}

export const REF_REGEX = /\b([1-3]\s*[A-Za-z]+|[A-Za-z]+)\.?\s+(\d+):(\d+)(?:-(\d+))?\b/g;

export function parseReference(refString) {
  if (!refString) return null;

  // 1. Format Latin (ID / EN)
  const latinMatch = refString.match(/\b([1-3]\s*[A-Za-z]+|[A-Za-z]+)\.?\s+(\d+):(\d+)(?:-(\d+))?\b/);
  if (latinMatch) {
    const rawBook = latinMatch[1].replace(/[\s.-]+/g, '').toLowerCase();
    const chapter = Number(latinMatch[2]);
    const verseStart = Number(latinMatch[3]);
    const verseEnd = latinMatch[4] ? Number(latinMatch[4]) : verseStart;
    return {
      raw: latinMatch[0],
      bookId: BOOK_ABBR_MAP[rawBook] || rawBook,
      chapter,
      verseStart,
      verseEnd
    };
  }

  // 2. Format Mandarin (misal: "啟示錄 22:21", "启二二21", "罗九6～8")
  const zhMatch = refString.match(/([\u4e00-\u9fa5]{1,6})\s*([一二兩两三四五六七八九十百零〇]+|\d+)[:：]?(\d+)(?:[~～\-－](\d+))?/);
  if (zhMatch) {
    const rawBook = zhMatch[1].trim();
    const chapter = parseChineseChapter(zhMatch[2]);
    const verseStart = Number(zhMatch[3]);
    const verseEnd = zhMatch[4] ? Number(zhMatch[4]) : verseStart;
    return {
      raw: zhMatch[0],
      bookId: BOOK_ABBR_MAP[rawBook] || rawBook,
      chapter,
      verseStart,
      verseEnd
    };
  }

  return null;
}