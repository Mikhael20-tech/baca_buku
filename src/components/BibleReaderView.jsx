import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  BookOpen, ChevronLeft, ChevronRight, ChevronDown, Search, Sparkles,
  Settings, Sun, Moon, Coffee, ArrowLeft, Bookmark, Copy,
  Check, Share2, ZoomIn, ZoomOut, Compass, List, X,
  Info, Maximize2, Minimize2,
  Columns, BookMarked, Hash, FileText, Scroll, Eye, Clock,
  ArrowLeftRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import BibleIntroModal from './BibleIntroModal';
import BibleBookmarksModal from './BibleBookmarksModal';
import BibleGlobalSearchModal from './BibleGlobalSearchModal';
import BibleRefPreviewModal from './BibleRefPreviewModal';
import BibleVerseCardModal from './BibleVerseCardModal';
import BiblePersonalNoteModal from './BiblePersonalNoteModal';
import BibleNotesListModal from './BibleNotesListModal';
import BibleVerseCompareModal from './BibleVerseCompareModal';
import BibleScofieldIndexModal from './BibleScofieldIndexModal';
import BibleScofieldClassicView from './BibleScofieldClassicView';
import BibleTruthChartsModal from './BibleTruthChartsModal';

const PARALLEL_TRANSLATIONS = [
  { id: 'id', code: 'AVP', name: 'Alkitab Versi Pemulihan' },
  { id: 'tb', code: 'TB', name: 'Terjemahan Baru LAI' },
  { id: 'en', code: 'RCV', name: 'Recovery Version' },
  { id: 'kjv', code: 'KJV', name: 'King James (1769)' },
  { id: 'asv', code: 'ASV', name: 'American Standard' },
  { id: 'net', code: 'NET', name: 'NET Bible' },
  { id: 'scofield', code: 'SCO', name: 'Scofield 1917' },
  { id: 'zh', code: '中文', name: '中文恢復本 (RCV-ZH)' }
];

const getTranslationLabel = (lang) => {
  const found = PARALLEL_TRANSLATIONS.find(t => t.id === lang);
  return found ? `${found.code} — ${found.name}` : (lang ? lang.toUpperCase() : 'ID');
};

const BIBLE_ABBR_MAP = {
  gen: 'kejadian', genesis: 'kejadian', kej: 'kejadian',
  exo: 'keluaran', exodus: 'keluaran', kel: 'keluaran',
  lev: 'imamat', leviticus: 'imamat', im: 'imamat',
  num: 'bilangan', numbers: 'bilangan', bil: 'bilangan',
  deu: 'ulangan', deuteronomy: 'ulangan', ul: 'ulangan',
  jos: 'yosua', joshua: 'yosua', yos: 'yosua',
  jdg: 'hakim-hakim', judges: 'hakim-hakim', hak: 'hakim-hakim',
  rut: 'rut', ruth: 'rut',
  '1sa': '1-samuel', '1samuel': '1-samuel', '1sam': '1-samuel',
  '2sa': '2-samuel', '2samuel': '2-samuel', '2sam': '2-samuel',
  '1ki': '1-raja-raja', '1kings': '1-raja-raja', '1raj': '1-raja-raja',
  '2ki': '2-raja-raja', '2kings': '2-raja-raja', '2raj': '2-raja-raja',
  '1ch': '1-tawarikh', '1chronicles': '1-tawarikh', '1taw': '1-tawarikh',
  '2ch': '2-tawarikh', '2chronicles': '2-tawarikh', '2taw': '2-tawarikh',
  ezr: 'ezra', ezra: 'ezra',
  neh: 'nehemia', nehemiah: 'nehemia',
  est: 'ester', esther: 'ester',
  job: 'ayub', ayub: 'ayub',
  psa: 'mazmur', psalms: 'mazmur', psalm: 'mazmur', maz: 'mazmur',
  pro: 'amsal', proverbs: 'amsal', ams: 'amsal',
  ecc: 'pengkhotbah', ecclesiastes: 'pengkhotbah', pkh: 'pengkhotbah',
  sol: 'kidung-agung', song: 'kidung-agung', 'song of solomon': 'kidung-agung', kid: 'kidung-agung',
  isa: 'yesaya', isaiah: 'yesaya', yes: 'yesaya',
  jer: 'yeremia', jeremiah: 'yeremia', yer: 'yeremia',
  lam: 'ratapan', lamentations: 'ratapan', rat: 'ratapan',
  eze: 'yehezkiel', ezekiel: 'yehezkiel', yeh: 'yehezkiel',
  dan: 'daniel',
  hos: 'hosea',
  joe: 'yoel', joel: 'yoel',
  amo: 'amos',
  oba: 'obaja', obadiah: 'obaja',
  jon: 'yunus', jonah: 'yunus',
  mic: 'mikha', micah: 'mikha',
  nah: 'nahum',
  hab: 'habakuk', habakkuk: 'habakuk',
  zep: 'zefanya', zephaniah: 'zefanya',
  hag: 'hagai', haggai: 'hagai',
  zec: 'zakharia', zechariah: 'zakharia',
  mal: 'maleakhi', malachi: 'maleakhi',
  mat: 'matius', matthew: 'matius',
  mar: 'markus', mark: 'markus',
  luk: 'lukas', luke: 'lukas',
  joh: 'yohanes', john: 'yohanes', yoh: 'yohanes',
  act: 'kisah-para-rasul', acts: 'kisah-para-rasul', kis: 'kisah-para-rasul',
  rom: 'roma', romans: 'roma',
  '1co': '1-korintus', '1corinthians': '1-korintus', '1kor': '1-korintus',
  '2co': '2-korintus', '2corinthians': '2-korintus', '2kor': '2-korintus',
  gal: 'galatia', galatians: 'galatia',
  eph: 'efesus', ephesians: 'efesus',
  php: 'filipi', philippians: 'filipi',
  col: 'kolose', colossians: 'kolose',
  '1th': '1-tesalonika', '1thessalonians': '1-tesalonika', '1tes': '1-tesalonika',
  '2th': '2-tesalonika', '2thessalonians': '2-tesalonika', '2tes': '2-tesalonika',
  '1ti': '1-timotius', '1timothy': '1-timotius', '1tim': '1-timotius',
  '2ti': '2-timotius', '2timothy': '2-timotius', '2tim': '2-timotius',
  tit: 'titus',
  phm: 'filemon', philemon: 'filemon',
  heb: 'ibrani', hebrews: 'ibrani',
  jas: 'yakobus', james: 'yakobus', yak: 'yakobus',
  '1pe': '1-petrus', '1peter': '1-petrus', '1pet': '1-petrus',
  '2pe': '2-petrus', '2peter': '2-petrus', '2pet': '2-petrus',
  '1jo': '1-yohanes', '1john': '1-yohanes', '1yoh': '1-yohanes',
  '2jo': '2-yohanes', '2john': '2-yohanes', '2yoh': '2-yohanes',
  '3jo': '3-yohanes', '3john': '3-yohanes', '3yoh': '3-yohanes',
  jud: 'yudas', jude: 'yudas',
  rev: 'wahyu', revelation: 'wahyu', wah: 'wahyu'
};

const FONTS = [
  { id: 'Cinzel', name: 'Cinzel (Imperial Klasik)', font: "'Cinzel', Georgia, serif" },
  { id: 'Bodoni Moda', name: 'Bodoni Moda (Haute Luxury)', font: "'Bodoni Moda', Georgia, serif" },
  { id: 'Marcellus', name: 'Marcellus (Romawi Anggun)', font: "'Marcellus', Georgia, serif" },
  { id: 'Cormorant Garamond', name: 'Cormorant (Kemewahan Eropa)', font: "'Cormorant Garamond', Georgia, serif" },
  { id: 'Playfair Display', name: 'Playfair (Elegan)', font: "'Playfair Display', Georgia, serif" },
  { id: 'Literata', name: 'Literata (Editorial Modern)', font: "'Literata', Georgia, serif" },
  { id: 'Lora', name: 'Lora (Hangat & Nyaman)', font: "'Lora', Georgia, serif" },
  { id: 'Merriweather', name: 'Merriweather', font: "'Merriweather', Georgia, serif" },
  { id: 'Inter', name: 'SF Pro / Inter (Clean Modern)', font: "'-apple-system', 'BlinkMacSystemFont', 'Plus Jakarta Sans', 'Inter', sans-serif" },
];

const SCOFIELD_DOCS = [
  {
    id: 'preface',
    title: 'Preface to the Present Edition (1917)',
    titleId: 'Kata Pengantar Edisi Revisi 1917',
    desc: 'Penjelasan revisi Oxford 1917, komite konsultasi referensi, dan pengenalan sistem catatan rantai tematik (chain references).',
    descEn: 'Explanation of the 1917 Oxford revision, editorial board, and system of topical chain references.',
    badge: 'Oxford 1917 — Hal. 8',
    icon: Scroll
  },
  {
    id: 'intro',
    title: 'Introduction (To Be Read - 1909)',
    titleId: 'Pengantar 11 Fitur Utama',
    desc: '11 fitur mendasar Scofield Reference Bible, analisis komprehensif, pembagian dispensasi, dan panduan membaca teks Kitab Suci.',
    descEn: '11 distinctive features of the Scofield Bible, panoramic analysis, and guide to dispensational study.',
    badge: 'Edisi 1909 — Hal. 7–8',
    icon: FileText
  },
  {
    id: 'panoramic',
    title: 'A Panoramic View of the Bible',
    titleId: 'Pandangan Panorama Alkitab',
    desc: 'Ikhtisar panorama terpadu seluruh Kitab Suci: Perjanjian Lama sebagai persiapan, dan Perjanjian Baru sebagai penggenapan Kristus.',
    descEn: 'Unified panoramic view of Scripture: Old Testament preparation and New Testament fulfillment in Christ.',
    badge: 'Panorama Biblika — Hal. 9–10',
    icon: Eye
  },
  {
    id: 'pentateuch',
    title: 'The Pentateuch',
    titleId: 'Pengantar 5 Kitab Taurat',
    desc: 'Risalah pengantar khusus 5 Kitab Taurat Musa (Kejadian sampai Ulangan) sebagai fondasi progresif wahyu Allah.',
    descEn: 'Special introduction to the Five Books of Moses (Genesis–Deuteronomy) as progressive revelation foundation.',
    badge: 'Taurat Musa — Hal. 12',
    icon: Compass
  },
  {
    id: 'malachi_to_matthew',
    title: 'From Malachi to Matthew',
    titleId: 'Dari Maleakhi ke Matius (Masa 400 Tahun)',
    desc: 'Jembatan sejarah & rohani masa 400 tahun keheningan profetik: era Persia, Yunani Alexander, Antiokhus Epifanes, kepahlawanan Makabe, hingga era Romawi & lahirnya Kristus.',
    descEn: 'The 400 silent years between the Testaments: Persian, Grecian, Maccabean, and Roman periods leading to Christ.',
    badge: 'Antara PL & PB — Hal. 995–996',
    icon: Clock
  },
  {
    id: 'four_gospels',
    title: 'The Four Gospels',
    titleId: 'Pengantar Empat Injil',
    desc: 'Pengantar umum catatan Injil dan 7 prinsip esensial memahami empat wujud Kristus: Raja (Matius), Hamba (Markus), Manusia Sejati (Lukas), dan Anak Allah (Yohanes).',
    descEn: 'General introduction to the Evangelical record and the sevenfold united testimony of the Gospels.',
    badge: 'Kanonik Injil — Hal. 999–1001',
    icon: BookOpen
  }
];

function getOutlinesList(rawOutlines) {
  if (!rawOutlines) return [];
  if (Array.isArray(rawOutlines)) return rawOutlines;
  if (typeof rawOutlines === 'string') {
    const trimmed = rawOutlines.trim();
    return trimmed ? [trimmed] : [];
  }
  if (typeof rawOutlines === 'object') {
    if (rawOutlines.text) return [rawOutlines.text];
    return [JSON.stringify(rawOutlines)];
  }
  return [String(rawOutlines)];
}

function getOutlineText(otl) {
  if (!otl) return '';
  if (typeof otl === 'string') return otl;
  if (typeof otl === 'object' && otl.text) return otl.text;
  return String(otl);
}

export default function BibleReaderView({ onBackToHome, onOpenLibrary, onOpenBook, allBooks }) {
  const [bibleLang, setBibleLang] = useState(() => localStorage.getItem('bible_language') || 'id');
  const isEnBible = ['en', 'kjv', 'asv', 'net', 'scofield'].includes(bibleLang);
  const [scofieldLayout, setScofieldLayout] = useState(() => localStorage.getItem('bible_scofield_layout') || 'classic');
  const [viewMode, setViewMode] = useState(() => localStorage.getItem('bible_view_mode') || 'single');
  const [parallelLeftLang, setParallelLeftLang] = useState(() => localStorage.getItem('bible_parallel_left') || 'id');
  const [parallelRightLang, setParallelRightLang] = useState(() => localStorage.getItem('bible_parallel_right') || 'en');
  const [isScofieldIndexOpen, setIsScofieldIndexOpen] = useState(false);
  const [isTruthChartsOpen, setIsTruthChartsOpen] = useState(false);

  const [books, setBooks] = useState([]);
  const [selectedBookId, setSelectedBookId] = useState(() => localStorage.getItem('last_bible_book') || 'matius');
  const [selectedChapter, setSelectedChapter] = useState(() => Number(localStorage.getItem('last_bible_chapter')) || 1);
  const [bookData, setBookData] = useState(null);
  const [parallelBookData, setParallelBookData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchVerse, setSearchVerse] = useState('');

  // Navigation & Feature Modals
  const [isBookPickerOpen, setIsBookPickerOpen] = useState(false);
  const [isChapterPickerOpen, setIsChapterPickerOpen] = useState(false);
  const [chapterVersePickerStep, setChapterVersePickerStep] = useState('chapter');
  const [pickingChapter, setPickingChapter] = useState(() => selectedChapter);
  const [isIntroModalOpen, setIsIntroModalOpen] = useState(false);
  const [introModalInitialTab, setIntroModalInitialTab] = useState('book');
  const [isBookmarksModalOpen, setIsBookmarksModalOpen] = useState(false);
  const [isGlobalSearchOpen, setIsGlobalSearchOpen] = useState(false);
  const [previewReference, setPreviewReference] = useState(null);

  // New Feature Modals: Share Card, Personal Notes, Compare Translation
  const [cardModalVerse, setCardModalVerse] = useState(null);
  const [personalNoteVerse, setPersonalNoteVerse] = useState(null);
  const [isNotesListModalOpen, setIsNotesListModalOpen] = useState(false);
  const [compareVerseData, setCompareVerseData] = useState(null);

  // Personal Notes Storage
  const [personalNotes, setPersonalNotes] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('bible_personal_notes') || '{}');
    } catch {
      return {};
    }
  });

  const [bookPickerTab, setBookPickerTab] = useState('PL');
  const [bookSearchQuery, setBookSearchQuery] = useState('');

  // Reader Settings & Mode
  const [theme, setTheme] = useState(() => localStorage.getItem('bible_theme') || 'sepia');
  const [fontFamily, setFontFamily] = useState(() => localStorage.getItem('bible_font') || 'Bodoni Moda');
  const [fontSize, setFontSize] = useState(() => Number(localStorage.getItem('bible_font_size')) || 20);
  const [contentWidth, setContentWidth] = useState(() => localStorage.getItem('bible_content_width') || 'wide');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isVersionMenuOpen, setIsVersionMenuOpen] = useState(false);
  const [openParallelDropdown, setOpenParallelDropdown] = useState(null);
  const [isDistractionFree, setIsDistractionFree] = useState(false);
  const [copiedVerse, setCopiedVerse] = useState(null);

  // Highlights & Bookmarks Storage
  const [highlights, setHighlights] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('bible_highlights') || '{}');
    } catch {
      return {};
    }
  });

  const [bookmarks, setBookmarks] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('bible_bookmarks') || '[]');
    } catch {
      return [];
    }
  });

  const [activeVerseMenu, setActiveVerseMenu] = useState(null);

  // Footnotes & Recovery Version Features
  const [showFootnoteAnchors, setShowFootnoteAnchors] = useState(true);
  const [showOutlines, setShowOutlines] = useState(true);
  const [activeFootnotePopup, setActiveFootnotePopup] = useState(null);
  const [isClosingFootnote, setIsClosingFootnote] = useState(false);
  const [activeNoteKey, setActiveNoteKey] = useState(null);
  const [highlightedVerse, setHighlightedVerse] = useState(null);
  const [transitionAnim, setTransitionAnim] = useState('animate-chapter-fade');

  const contentRef = useRef(null);
  const touchStartX = useRef(0);
  const touchStartY = useRef(0);

  // 1. Fetch Daftar 66 Kitab
  useEffect(() => {
    let booksUrl = '/bible/books.json';
    if (['tb', 'kjv', 'asv', 'net', 'scofield', 'en', 'zh'].includes(bibleLang)) {
      booksUrl = `/bible/${bibleLang}/books.json`;
    }

    fetch(booksUrl)
      .then(res => {
        if (!res.ok) {
          return fetch('/bible/books.json').then(r => r.json());
        }
        return res.json();
      })
      .then(data => setBooks(data))
      .catch(err => console.error('Gagal memuat index Alkitab:', err));
  }, [bibleLang]);

  // 2. Fetch Data Kitab Utama & Paralel
  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);

    if (viewMode === 'parallel') {
      const getLangUrl = (lang) => {
        if (['tb', 'kjv', 'asv', 'net', 'scofield', 'en', 'zh'].includes(lang)) {
          return `/bible/${lang}/${selectedBookId}.json?v=2`;
        }
        return `/bible/${selectedBookId}.json?v=2`;
      };

      const fetchLeft = fetch(getLangUrl(parallelLeftLang)).then(r => r.ok ? r.json() : null);
      const fetchRight = fetch(getLangUrl(parallelRightLang)).then(r => r.ok ? r.json() : null);

      Promise.all([fetchLeft, fetchRight])
        .then(([leftData, rightData]) => {
          if (!isMounted) return;
          setBookData(leftData || rightData);
          setParallelBookData(rightData || leftData);
          setIsLoading(false);

          const primary = leftData || rightData;
          const availableChaps = Object.keys(primary?.chapters || {}).map(Number);
          if (!availableChaps.includes(selectedChapter) && availableChaps.length > 0) {
            setSelectedChapter(availableChaps[0]);
          }
        })
        .catch(err => {
          if (!isMounted) return;
          console.error('Gagal memuat isi kitab paralel:', err);
          setIsLoading(false);
        });
    } else {
      setParallelBookData(null);
      let primaryUrl = `/bible/${selectedBookId}.json?v=2`;
      if (['tb', 'kjv', 'asv', 'net', 'scofield', 'en', 'zh'].includes(bibleLang)) {
        primaryUrl = `/bible/${bibleLang}/${selectedBookId}.json?v=2`;
      }

      fetch(primaryUrl)
        .then(res => {
          if (!res.ok) {
            return fetch(`/bible/${selectedBookId}.json?v=2`).then(r => r.json());
          }
          return res.json();
        })
        .then(data => {
          if (!isMounted) return;
          setBookData(data);
          setIsLoading(false);

          const availableChaps = Object.keys(data.chapters || {}).map(Number);
          if (!availableChaps.includes(selectedChapter) && availableChaps.length > 0) {
            setSelectedChapter(availableChaps[0]);
          }
        })
        .catch(err => {
          if (!isMounted) return;
          console.error('Gagal memuat isi kitab:', err);
          setIsLoading(false);
        });
    }

    localStorage.setItem('last_bible_book', selectedBookId);
    return () => { isMounted = false; };
  }, [selectedBookId, bibleLang, viewMode, parallelLeftLang, parallelRightLang]);

  // 3. Prefetch Kitab Berikutnya Secara Diam-diam di Waktu Senggang
  useEffect(() => {
    if (!books || books.length === 0) return;
    const currentIdx = books.findIndex(b => b.id === selectedBookId);
    if (currentIdx >= 0 && currentIdx < books.length - 1) {
      const nextBook = books[currentIdx + 1];
      const timer = setTimeout(() => {
        let nextUrl = `/bible/${nextBook.id}.json?v=2`;
        if (['tb', 'kjv', 'asv', 'net', 'scofield', 'en', 'zh'].includes(bibleLang)) {
          nextUrl = `/bible/${bibleLang}/${nextBook.id}.json?v=2`;
        }
        fetch(nextUrl).catch(() => { });
      }, 1200);
      return () => clearTimeout(timer);
    }
  }, [selectedBookId, books, bibleLang]);

  // Simpan pasal aktif & scroll ke atas saat ganti pasal
  useEffect(() => {
    localStorage.setItem('last_bible_chapter', selectedChapter);
    if (contentRef.current) {
      contentRef.current.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [selectedChapter]);

  // Pulihkan posisi scroll ke ayat terakhir yang dibaca
  useEffect(() => {
    if (!isLoading && bookData) {
      const savedVerse = localStorage.getItem('last_bible_verse');
      const savedBook = localStorage.getItem('last_bible_book');
      const savedChap = Number(localStorage.getItem('last_bible_chapter'));
      if (savedVerse && savedBook === selectedBookId && savedChap === selectedChapter) {
        const timer = setTimeout(() => {
          const el = document.getElementById(`verse-${savedVerse}`);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        }, 350);
        return () => clearTimeout(timer);
      }
    }
  }, [isLoading, bookData, selectedBookId, selectedChapter]);

  // Simpan Highlights & Bookmarks
  useEffect(() => {
    localStorage.setItem('bible_highlights', JSON.stringify(highlights));
  }, [highlights]);

  useEffect(() => {
    localStorage.setItem('bible_bookmarks', JSON.stringify(bookmarks));
  }, [bookmarks]);

  useEffect(() => {
    localStorage.setItem('bible_view_mode', viewMode);
  }, [viewMode]);

  const currentBookInfo = useMemo(() => {
    return books.find(b => b.id === selectedBookId) || { name: 'Memuat...', testament: 'PL', chapters_count: 1 };
  }, [books, selectedBookId]);

  const chapterData = useMemo(() => {
    if (!bookData?.chapters) return null;
    return bookData.chapters[selectedChapter] || bookData.chapters[String(selectedChapter)] || null;
  }, [bookData, selectedChapter]);

  const parallelChapterData = useMemo(() => {
    if (!parallelBookData?.chapters) return null;
    return parallelBookData.chapters[selectedChapter] || parallelBookData.chapters[String(selectedChapter)] || null;
  }, [parallelBookData, selectedChapter]);

  const totalChapters = currentBookInfo.chapters_count || Object.keys(bookData?.chapters || {}).length || 1;

  // Build a map of verse -> footnotes for quick lookup
  const footnoteMap = useMemo(() => {
    const map = {};
    if (chapterData?.footnotes && Array.isArray(chapterData.footnotes)) {
      for (const fn of chapterData.footnotes) {
        const v = fn.verse;
        if (!map[v]) map[v] = [];
        if (typeof fn === 'string') {
          map[v].push({ verse: v, note_idx: map[v].length + 1, keyword: '', text: fn });
        } else {
          map[v].push({
            verse: v,
            note_idx: fn.note_idx || map[v].length + 1,
            keyword: fn.keyword || '',
            text: fn.text || ''
          });
        }
      }
    }
    return map;
  }, [chapterData]);

  const parallelFootnoteMap = useMemo(() => {
    const map = {};
    if (parallelChapterData?.footnotes && Array.isArray(parallelChapterData.footnotes)) {
      for (const fn of parallelChapterData.footnotes) {
        const v = fn.verse;
        if (!map[v]) map[v] = [];
        map[v].push({
          verse: v,
          note_idx: fn.note_idx || map[v].length + 1,
          keyword: fn.keyword || '',
          text: fn.text || ''
        });
      }
    }
    return map;
  }, [parallelChapterData]);

  // Build a map of verse -> cross_refs (a, b, c) for Chinese Recovery Version
  const crossRefMap = useMemo(() => {
    const map = {};
    if (chapterData?.cross_refs && Array.isArray(chapterData.cross_refs)) {
      for (const cr of chapterData.cross_refs) {
        const v = cr.verse;
        if (!map[v]) map[v] = [];
        map[v].push({ verse: v, label: cr.label || '', text: cr.text || '' });
      }
    }
    return map;
  }, [chapterData]);

  const parallelCrossRefMap = useMemo(() => {
    const map = {};
    if (parallelChapterData?.cross_refs && Array.isArray(parallelChapterData.cross_refs)) {
      for (const cr of parallelChapterData.cross_refs) {
        const v = cr.verse;
        if (!map[v]) map[v] = [];
        map[v].push({ verse: v, label: cr.label || '', text: cr.text || '' });
      }
    }
    return map;
  }, [parallelChapterData]);

  // Navigasi Next & Prev Pasal
  const handlePrevChapter = useCallback(() => {
    setTransitionAnim('animate-chapter-prev');
    if (contentRef.current) {
      contentRef.current.scrollTo({ top: 0, behavior: 'instant' });
    }
    if (selectedChapter > 1) {
      setSelectedChapter(prev => prev - 1);
    } else {
      const currentIdx = books.findIndex(b => b.id === selectedBookId);
      if (currentIdx > 0) {
        const prevBook = books[currentIdx - 1];
        setSelectedBookId(prevBook.id);
        setSelectedChapter(prevBook.chapters_count || 1);
      }
    }
  }, [selectedChapter, books, selectedBookId]);

  const handleNextChapter = useCallback(() => {
    setTransitionAnim('animate-chapter-next');
    if (contentRef.current) {
      contentRef.current.scrollTo({ top: 0, behavior: 'instant' });
    }
    if (selectedChapter < totalChapters) {
      setSelectedChapter(prev => prev + 1);
    } else {
      const currentIdx = books.findIndex(b => b.id === selectedBookId);
      if (currentIdx < books.length - 1) {
        const nextBook = books[currentIdx + 1];
        setSelectedBookId(nextBook.id);
        setSelectedChapter(1);
      }
    }
  }, [selectedChapter, totalChapters, books, selectedBookId]);

  // Unified Chapter & Verse Picker Handlers
  const handleOpenChapterPicker = (step = 'chapter') => {
    setPickingChapter(selectedChapter);
    setChapterVersePickerStep(step);
    setIsChapterPickerOpen(true);
  };

  const pickingChapterVerses = useMemo(() => {
    if (!bookData?.chapters) return [];
    const chap = bookData.chapters[pickingChapter] || bookData.chapters[String(pickingChapter)];
    if (chap?.verses && Array.isArray(chap.verses) && chap.verses.length > 0) {
      return chap.verses.map(v => (typeof v === 'object' ? v.verse : v));
    }
    if (pickingChapter === selectedChapter && chapterData?.verses?.length > 0) {
      return chapterData.verses.map(v => (typeof v === 'object' ? v.verse : v));
    }
    return Array.from({ length: 30 }, (_, i) => i + 1);
  }, [bookData, pickingChapter, selectedChapter, chapterData]);

  const handleSelectVerseFromPicker = (verseNum) => {
    setIsChapterPickerOpen(false);
    if (selectedChapter !== pickingChapter) {
      setTransitionAnim('animate-chapter-fade');
      if (contentRef.current) contentRef.current.scrollTo({ top: 0, behavior: 'instant' });
      setSelectedChapter(pickingChapter);
      setTimeout(() => {
        const el = document.getElementById(`verse-${verseNum}`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          setHighlightedVerse(verseNum);
          setTimeout(() => setHighlightedVerse(null), 3000);
        }
      }, 350);
    } else {
      const el = document.getElementById(`verse-${verseNum}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setHighlightedVerse(verseNum);
        setTimeout(() => setHighlightedVerse(null), 3000);
      }
    }
  };

  const handleSelectFullChapterFromPicker = (chapNum) => {
    setIsChapterPickerOpen(false);
    if (selectedChapter !== chapNum) {
      setTransitionAnim('animate-chapter-fade');
      if (contentRef.current) contentRef.current.scrollTo({ top: 0, behavior: 'instant' });
      setSelectedChapter(chapNum);
    } else {
      if (contentRef.current) contentRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const [crossRefRows, setCrossRefRows] = useState([]);
  const [isLoadingCrossRefs, setIsLoadingCrossRefs] = useState(false);

  useEffect(() => {
    if (!activeFootnotePopup || !String(activeFootnotePopup.noteIdx).startsWith('串')) {
      setCrossRefRows([]);
      return;
    }
    const rawText = activeFootnotePopup.text || '';
    const ZH_BOOKS = {
      '創': 'kejadian', '创': 'kejadian', '出': 'keluaran', '利': 'imamat', '民': 'bilangan', '申': 'ulangan',
      '書': 'yosua', '书': 'yosua', '士': 'hakim-hakim', '得': 'rut', '撒上': '1-samuel', '撒下': '2-samuel',
      '王上': '1-raja-raja', '王下': '2-raja-raja', '代上': '1-tawarikh', '代下': '2-tawarikh',
      '拉': 'ezra', '尼': 'nehemia', '斯': 'ester', '伯': 'ayub', '詩': 'mazmur', '诗': 'mazmur', '箴': 'amsal',
      '傳': 'pengkhotbah', '传': 'pengkhotbah', '歌': 'kidung-agung', '賽': 'yesaya', '赛': 'yesaya',
      '耶': 'yeremia', '哀': 'ratapan', '結': 'yehezkiel', '结': 'yehezkiel', '但': 'daniel',
      '何': 'hosea', '珥': 'yoel', '摩': 'amos', '俄': 'obaja', '拿': 'yunus', '彌': 'mikha', '弥': 'mikha',
      '鴻': 'nahum', '鸿': 'nahum', '哈': 'habakuk', '番': 'zefanya', '該': 'hagai', '该': 'hagai',
      '亞': 'zakharia', '亚': 'zakharia', '瑪': 'maleakhi', '玛': 'maleakhi',
      '太': 'matius', '可': 'markus', '路': 'lukas', '約': 'yohanes', '约': 'yohanes', '徒': 'kisah-para-rasul',
      '羅': 'roma', '罗': 'roma', '林前': '1-korintus', '林後': '2-korintus', '林后': '2-korintus',
      '加': 'galatia', '弗': 'efesus', '腓': 'filipi', '西': 'kolose',
      '帖前': '1-tesalonika', '帖後': '2-tesalonika', '帖后': '2-tesalonika',
      '提前': '1-timotius', '提後': '2-timotius', '提后': '2-timotius', '多': 'titus',
      '門': 'filemon', '门': 'filemon', '來': 'ibrani', '来': 'ibrani', '雅': 'yakobus',
      '彼前': '1-petrus', '彼後': '2-petrus', '彼后': '2-petrus',
      '約一': '1-yohanes', '约一': '1-yohanes', '約壹': '1-yohanes', '约壹': '1-yohanes',
      '約二': '2-yohanes', '约二': '2-yohanes', '約貳': '2-yohanes', '约贰': '2-yohanes',
      '約三': '3-yohanes', '约三': '3-yohanes', '約叁': '3-yohanes', '约叁': '3-yohanes',
      '猶': 'yudas', '犹': 'yudas', '啟': 'wahyu', '启': 'wahyu'
    };
    const zhNumToInt = (s) => {
      if (!s) return 0;
      if (/^\d+$/.test(s)) return parseInt(s, 10);
      const d = { '〇': 0, '○': 0, '零': 0, '一': 1, '二': 2, '兩': 2, '两': 2, '三': 3, '四': 4, '五': 5, '六': 6, '七': 7, '八': 8, '九': 9 };
      if (!/[十廿卅百]/.test(s)) {
        const digits = s.split('').map(ch => d[ch]).filter(n => n !== undefined);
        return digits.length > 0 ? parseInt(digits.join(''), 10) : 0;
      }
      if (s === '十') return 10;
      let total = 0;
      if (s.includes('百')) {
        const [h, rest] = s.split('百');
        total += (h ? d[h] || 1 : 1) * 100;
        s = rest;
      }
      if (s.includes('廿')) {
        total += 20;
        s = s.replace('廿', '');
      } else if (s.includes('卅')) {
        total += 30;
        s = s.replace('卅', '');
      } else if (s.includes('十')) {
        const [t, rest] = s.split('十');
        total += (t ? d[t] || 1 : 1) * 10;
        s = rest;
      }
      for (const ch of s) {
        if (d[ch] !== undefined) total += d[ch];
      }
      return total;
    };

    const bookKeys = Object.keys(ZH_BOOKS).sort((a, b) => b.length - a.length).join('|');
    const tokens = rawText.split(/[；;，,、]/).map(t => t.trim()).filter(Boolean);
    const parsedRefs = [];
    let lastBookAbbr = '';
    let lastBookId = '';
    let lastChap = 1;

    for (const tok of tokens) {
      const clean = tok.replace(/^參/, '').trim();
      const m = clean.match(new RegExp(`^(${bookKeys})?([一二兩两三四五六七八九十廿卅百〇○零]+)?(\\d+)?`));
      if (!m) continue;
      const bAbbr = m[1] || lastBookAbbr;
      const bId = ZH_BOOKS[bAbbr] || lastBookId;
      if (!bId) continue;
      const chap = m[2] ? zhNumToInt(m[2]) : lastChap;
      const verse = m[3] ? parseInt(m[3], 10) : 1;
      lastBookAbbr = bAbbr;
      lastBookId = bId;
      lastChap = chap;
      parsedRefs.push({ abbr: bAbbr, bookId: bId, chapter: chap, verse, label: `${bAbbr} ${chap}:${verse}` });
      if (parsedRefs.length >= 12) break;
    }

    if (parsedRefs.length === 0) {
      setCrossRefRows([]);
      return;
    }

    let cancelled = false;
    setIsLoadingCrossRefs(true);
    const uniqueBooks = [...new Set(parsedRefs.map(r => r.bookId))];
    Promise.all(
      uniqueBooks.map(id =>
        fetch(`/bible/zh/${id}.json?v=2`)
          .then(r => (r.ok ? r.json() : null))
          .then(data => [id, data])
          .catch(() => [id, null])
      )
    ).then(results => {
      if (cancelled) return;
      const bookMap = Object.fromEntries(results);
      const rows = parsedRefs.map(r => {
        const chData = bookMap[r.bookId]?.chapters?.[String(r.chapter)];
        const vObj = chData?.verses?.find(v => v.verse === r.verse);
        return { ...r, text: vObj?.text || '' };
      }).filter(r => r.text);
      setCrossRefRows(rows);
      setIsLoadingCrossRefs(false);
    });
    return () => { cancelled = true; };
  }, [activeFootnotePopup]);

  const handleOpenFootnote = (verseNum, noteIdx, foundNote, noteLang = bibleLang) => {
    const key = `${verseNum}-${noteIdx}`;
    setActiveNoteKey(key);
    setHighlightedVerse(verseNum);

    const verseEl = document.getElementById(`verse-${verseNum}`);
    if (verseEl) {
      verseEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    const isNoteEn = noteLang === 'en';
    setIsClosingFootnote(false);
    setActiveFootnotePopup({
      verse: verseNum,
      noteIdx: noteIdx,
      keyword: foundNote?.keyword || '',
      text: foundNote?.text || (isNoteEn ? 'Footnote not found.' : 'Catatan kaki tidak ditemukan.'),
      lang: noteLang
    });

    setTimeout(() => {
      setHighlightedVerse(prev => (prev === verseNum ? null : prev));
    }, 3500);
  };

  const handleCloseFootnote = useCallback(() => {
    setIsClosingFootnote(true);
    setTimeout(() => {
      setActiveFootnotePopup(null);
      setIsClosingFootnote(false);
      setActiveNoteKey(null);
    }, 180);
  }, []);

  const handleCopyVerse = (vNum, text) => {
    const fullText = `${currentBookInfo.name} ${selectedChapter}:${vNum} — "${text}"`;
    navigator.clipboard.writeText(fullText);
    setCopiedVerse(vNum);
    setTimeout(() => setCopiedVerse(null), 2000);
  };

  // Touch Swipe Handlers for Mobile Chapter Navigation
  const handleTouchStart = (e) => {
    if (!e.changedTouches || e.changedTouches.length === 0) return;
    const x = e.changedTouches[0].screenX;
    if (x < 30 || x > window.innerWidth - 30) {
      touchStartX.current = null;
      return;
    }
    touchStartX.current = x;
    touchStartY.current = e.changedTouches[0].screenY;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null || !e.changedTouches || e.changedTouches.length === 0) return;
    const diffX = e.changedTouches[0].screenX - touchStartX.current;
    const diffY = e.changedTouches[0].screenY - touchStartY.current;
    if (Math.abs(diffX) > 80 && Math.abs(diffY) < 50) {
      if (diffX < 0) {
        handleNextChapter();
      } else {
        handlePrevChapter();
      }
    }
    touchStartX.current = null;
  };

  // Keyboard navigation (ArrowLeft & ArrowRight) & Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;

      if (e.key === 'Escape') {
        if (previewReference) {
          setPreviewReference(null);
        } else if (activeFootnotePopup) {
          handleCloseFootnote();
        } else if (isIntroModalOpen) {
          setIsIntroModalOpen(false);
        } else if (isBookmarksModalOpen) {
          setIsBookmarksModalOpen(false);
        } else if (isGlobalSearchOpen) {
          setIsGlobalSearchOpen(false);
        } else if (isBookPickerOpen) {
          setIsBookPickerOpen(false);
        } else if (isChapterPickerOpen) {
          setIsChapterPickerOpen(false);
        } else if (isSettingsOpen) {
          setIsSettingsOpen(false);
        } else if (isDistractionFree) {
          setIsDistractionFree(false);
        }
      } else if (e.key === 'ArrowLeft') {
        handlePrevChapter();
      } else if (e.key === 'ArrowRight') {
        handleNextChapter();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsGlobalSearchOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    activeFootnotePopup, previewReference, isIntroModalOpen,
    isBookmarksModalOpen, isGlobalSearchOpen, isBookPickerOpen,
    isChapterPickerOpen, isSettingsOpen, isDistractionFree,
    handlePrevChapter, handleNextChapter, handleCloseFootnote
  ]);

  // Simpan pengaturan tampilan
  useEffect(() => {
    localStorage.setItem('bible_theme', theme);
    localStorage.setItem('bible_font', fontFamily);
    localStorage.setItem('bible_font_size', fontSize);

    import('@capacitor/status-bar').then(({ StatusBar, Style }) => {
      StatusBar.setOverlaysWebView({ overlay: false }).catch(() => { });
      if (theme === 'dark') {
        StatusBar.setStyle({ style: Style.Dark }).catch(() => { });
        StatusBar.setBackgroundColor({ color: '#0F0F11' }).catch(() => { });
      } else if (theme === 'sepia') {
        StatusBar.setStyle({ style: Style.Light }).catch(() => { });
        StatusBar.setBackgroundColor({ color: '#F4EFE6' }).catch(() => { });
      } else {
        StatusBar.setStyle({ style: Style.Light }).catch(() => { });
        StatusBar.setBackgroundColor({ color: '#FAF8F5' }).catch(() => { });
      }
    }).catch(() => { });
  }, [theme, fontFamily, fontSize]);

  // Handle hardware / gesture back button di Android APK
  useEffect(() => {
    const handleAppBack = (e) => {
      if (activeFootnotePopup) {
        setActiveFootnotePopup(null);
        e.preventDefault();
        return;
      }
      if (activeVerseMenu) {
        setActiveVerseMenu(null);
        e.preventDefault();
        return;
      }
      if (isGlobalSearchOpen) {
        setIsGlobalSearchOpen(false);
        e.preventDefault();
        return;
      }
      if (isBookmarksModalOpen) {
        setIsBookmarksModalOpen(false);
        e.preventDefault();
        return;
      }
      if (isNotesListModalOpen) {
        setIsNotesListModalOpen(false);
        e.preventDefault();
        return;
      }
      if (isIntroModalOpen) {
        setIsIntroModalOpen(false);
        e.preventDefault();
        return;
      }
      if (isScofieldIndexOpen) {
        setIsScofieldIndexOpen(false);
        e.preventDefault();
        return;
      }
      if (isTruthChartsOpen) {
        setIsTruthChartsOpen(false);
        e.preventDefault();
        return;
      }
      if (isChapterPickerOpen) {
        if (chapterVersePickerStep === 'verse') {
          setChapterVersePickerStep('chapter');
        } else {
          setIsChapterPickerOpen(false);
        }
        e.preventDefault();
        return;
      }
      if (isBookPickerOpen) {
        setIsBookPickerOpen(false);
        e.preventDefault();
        return;
      }
      if (isSettingsOpen) {
        setIsSettingsOpen(false);
        e.preventDefault();
        return;
      }
    };

    window.addEventListener('app:back', handleAppBack);
    return () => window.removeEventListener('app:back', handleAppBack);
  }, [
    activeFootnotePopup,
    activeVerseMenu,
    isGlobalSearchOpen,
    isBookmarksModalOpen,
    isNotesListModalOpen,
    isIntroModalOpen,
    isScofieldIndexOpen,
    isTruthChartsOpen,
    chapterVersePickerStep,
    isChapterPickerOpen,
    isBookPickerOpen,
    isSettingsOpen
  ]);

  // Highlights & Bookmarks Actions
  const handleSetHighlight = (vNum, color) => {
    const key = `${selectedBookId}-${selectedChapter}-${vNum}`;
    setHighlights(prev => {
      const updated = { ...prev };
      if (!color) {
        delete updated[key];
      } else {
        updated[key] = color;
      }
      return updated;
    });
    setActiveVerseMenu(null);
  };

  const handleToggleBookmark = (vNum, text) => {
    const id = `${selectedBookId}-${selectedChapter}-${vNum}`;
    setBookmarks(prev => {
      const exists = prev.some(b => b.id === id);
      if (exists) {
        return prev.filter(b => b.id !== id);
      } else {
        const newBm = {
          id,
          bookId: selectedBookId,
          bookName: currentBookInfo.name,
          chapter: selectedChapter,
          verse: vNum,
          text: text,
          lang: bibleLang,
          date: new Date().toLocaleDateString(isEnBible ? 'en-US' : 'id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
        };
        return [newBm, ...prev];
      }
    });
    setActiveVerseMenu(null);
  };

  const handleRemoveBookmark = (id) => {
    setBookmarks(prev => prev.filter(b => b.id !== id));
  };

  const handleSavePersonalNote = (verseKey, noteText) => {
    const v = personalNoteVerse;
    if (!v) return;
    const newNotes = {
      ...personalNotes,
      [verseKey]: {
        note: noteText,
        bookId: selectedBookId,
        bookName: currentBookInfo.name,
        chapter: selectedChapter,
        verse: v.verse,
        verseText: v.text,
        lang: bibleLang,
        timestamp: Date.now(),
        date: new Date().toLocaleDateString(isEnBible ? 'en-US' : 'id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
      }
    };
    setPersonalNotes(newNotes);
    localStorage.setItem('bible_personal_notes', JSON.stringify(newNotes));
  };

  const handleDeletePersonalNote = (verseKey) => {
    const updated = { ...personalNotes };
    delete updated[verseKey];
    setPersonalNotes(updated);
    localStorage.setItem('bible_personal_notes', JSON.stringify(updated));
  };

  const handleSelectBookmarkOrSearchResult = (target) => {
    if (target.lang && target.lang !== bibleLang) {
      setBibleLang(target.lang);
      localStorage.setItem('bible_language', target.lang);
    }
    setSelectedBookId(target.bookId);
    setSelectedChapter(target.chapter);
    setTimeout(() => {
      const el = document.getElementById(`verse-${target.verse}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setHighlightedVerse(target.verse);
        setTimeout(() => setHighlightedVerse(null), 3000);
      }
    }, 400);
  };

  const handleSelectScofieldReference = (refStr) => {
    if (!refStr) return;
    const match = refStr.match(/^([0-9]?\s*[A-Za-z]+)\.?\s*(\d+)(?::(\d+))?/);
    if (!match) return;
    const rawBook = match[1].toLowerCase().replace(/\s+/g, '');
    const chap = Number(match[2]) || 1;
    const v = match[3] ? Number(match[3]) : null;

    const targetBookId = BIBLE_ABBR_MAP[rawBook] || rawBook;
    if (targetBookId) {
      if (bibleLang !== 'scofield') {
        setBibleLang('scofield');
        localStorage.setItem('bible_language', 'scofield');
      }
      setSelectedBookId(targetBookId);
      setSelectedChapter(chap);
      if (v) {
        setTimeout(() => {
          const el = document.getElementById(`verse-${v}`) || document.getElementById(`classic-verse-${v}`);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            setHighlightedVerse(v);
            setTimeout(() => setHighlightedVerse(null), 3000);
          }
        }, 500);
      }
    }
  };

  // Theme Styles - Refined to match Landing Page Luxury Aesthetic
  const themeStyles = {
    light: {
      bg: 'bg-[#FAF8F5]',
      contentBg: 'bg-white',
      text: 'text-[#1C1917]',
      secondaryText: 'text-[#78716C]',
      border: 'border-[#1C1917]/10',
      headerBg: 'bg-[#FAF8F5] border-b border-black/[0.06] shadow-[0_2px_12px_rgba(28,25,23,0.03)]',
      verseNum: 'text-[#3B4B34] bg-[#8E9C75]/15 border-[#8E9C75]/25',
      verseHover: 'hover:bg-[#3B4B34]/5',
      outlineBadge: 'bg-[#8E9C75]/15 border-[#8E9C75]/25 text-[#3B4B34]',
      outlineText: 'text-[#1C1917]',
      footnoteBg: 'bg-[#FAF8F5] border-[#1C1917]/10',
      footnoteText: 'text-[#1C1917]',
      footnoteBadge: 'bg-[#3B4B34] text-[#F4EFE6] border-transparent',
    },
    sepia: {
      bg: 'bg-[#F4EFE6]',
      contentBg: 'bg-[#FAF7F2]',
      text: 'text-[#1C1917]',
      secondaryText: 'text-[#78716C]',
      border: 'border-[#1C1917]/10',
      headerBg: 'bg-[#F4EFE6] border-b border-black/[0.06] shadow-[0_2px_12px_rgba(28,25,23,0.03)]',
      verseNum: 'text-[#3B4B34] bg-[#8E9C75]/15 border-[#8E9C75]/25',
      verseHover: 'hover:bg-[#8E9C75]/10',
      outlineBadge: 'bg-[#8E9C75]/15 border-[#8E9C75]/25 text-[#3B4B34]',
      outlineText: 'text-[#3B4B34]',
      footnoteBg: 'bg-[#FAF7F2] border-[#1C1917]/10',
      footnoteText: 'text-[#1C1917]',
      footnoteBadge: 'bg-[#3B4B34] text-[#F4EFE6] border-transparent',
    },
    dark: {
      bg: 'bg-[#0F0F11]',
      contentBg: 'bg-[#18181B]',
      text: 'text-[#F4EFE6]',
      secondaryText: 'text-zinc-400',
      border: 'border-white/10',
      headerBg: 'bg-[#0F0F11] border-b border-white/10 shadow-sm',
      verseNum: 'text-emerald-400 bg-emerald-950/40 border-emerald-800/50',
      verseHover: 'hover:bg-white/5',
      outlineBadge: 'bg-zinc-800/80 border-white/10 text-emerald-300',
      outlineText: 'text-emerald-300',
      footnoteBg: 'bg-[#18181B] border-white/10',
      footnoteText: 'text-zinc-200',
      footnoteBadge: 'bg-emerald-600 text-white border-transparent',
    }
  }[theme];

  const activeFontFamily = FONTS.find(f => f.name === fontFamily)?.font || "'Lora', Georgia, serif";

  const filteredVerses = useMemo(() => {
    if (!chapterData?.verses) return [];
    if (!searchVerse.trim()) return chapterData.verses;
    return chapterData.verses.filter(v =>
      v.text.toLowerCase().includes(searchVerse.toLowerCase()) ||
      String(v.verse).includes(searchVerse)
    );
  }, [chapterData, searchVerse]);

  // Helper render teks catatan kaki dengan referensi yang bisa diklik
  const renderFootnoteTextWithLinks = (text, footnoteLang = bibleLang) => {
    if (!text) return null;

    if (footnoteLang === 'zh' || /[\u4e00-\u9fff]/.test(text)) {
      const ZH_BOOK_NAMES_MAP = {
        '創': 'Kejadian', '创': 'Kejadian', '出': 'Keluaran', '利': 'Imamat', '民': 'Bilangan', '申': 'Ulangan',
        '書': 'Yosua', '书': 'Yosua', '士': 'Hakim-hakim', '得': 'Rut', '撒上': '1 Samuel', '撒下': '2 Samuel',
        '王上': '1 Raja-raja', '王下': '2 Raja-raja', '代上': '1 Tawarikh', '代下': '2 Tawarikh',
        '拉': 'Ezra', '尼': 'Nehemia', '斯': 'Ester', '伯': 'Ayub', '詩': 'Mazmur', '诗': 'Mazmur', '箴': 'Amsal',
        '傳': 'Pengkhotbah', '传': 'Pengkhotbah', '歌': 'Kidung Agung', '賽': 'Yesaya', '赛': 'Yesaya',
        '耶': 'Yeremia', '哀': 'Ratapan', '結': 'Yehezkiel', '结': 'Yehezkiel', '但': 'Daniel',
        '何': 'Hosea', '珥': 'Yoel', '摩': 'Amos', '俄': 'Obaja', '拿': 'Yunus', '彌': 'Mikha', '弥': 'Mikha',
        '鴻': 'Nahum', '鸿': 'Nahum', '哈': 'Habakuk', '番': 'Zefanya', '該': 'Hagai', '该': 'Hagai',
        '亞': 'Zakharia', '亚': 'Zakharia', '瑪': 'Maleakhi', '玛': 'Maleakhi',
        '太': 'Matius', '可': 'Markus', '路': 'Lukas', '約': 'Yohanes', '约': 'Yohanes', '徒': 'Kisah Para Rasul',
        '羅': 'Roma', '罗': 'Roma', '林前': '1 Korintus', '林後': '2 Korintus', '林后': '2 Korintus',
        '加': 'Galatia', '弗': 'Efesus', '腓': 'Filipi', '西': 'Kolose',
        '帖前': '1 Tesalonika', '帖後': '2 Tesalonika', '帖后': '2 Tesalonika',
        '提前': '1 Timotius', '提後': '2 Timotius', '提后': '2 Timotius', '多': 'Titus',
        '門': 'Filemon', '门': 'Filemon', '來': 'Ibrani', '来': 'Ibrani', '雅': 'Yakobus',
        '彼前': '1 Petrus', '彼後': '2 Petrus', '彼后': '2 Petrus',
        '約一': '1 Yohanes', '约一': '1 Yohanes', '約壹': '1 Yohanes', '约壹': '1 Yohanes',
        '約二': '2 Yohanes', '约二': '2 Yohanes', '約貳': '2 Yohanes', '约贰': '2 Yohanes',
        '約三': '3 Yohanes', '约三': '3 Yohanes', '約叁': '3 Yohanes', '约叁': '3 Yohanes',
        '猶': 'Yudas', '犹': 'Yudas', '啟': 'Wahyu', '启': 'Wahyu'
      };
      const zhNum = (s) => {
        if (!s) return 1;
        if (/^\d+$/.test(s)) return parseInt(s, 10);
        const d = { '〇': 0, '○': 0, '零': 0, '一': 1, '二': 2, '兩': 2, '两': 2, '三': 3, '四': 4, '五': 5, '六': 6, '七': 7, '八': 8, '九': 9 };
        if (!/[十廿卅百]/.test(s)) {
          const digits = s.split('').map(ch => d[ch]).filter(n => n !== undefined);
          return digits.length > 0 ? parseInt(digits.join(''), 10) : 1;
        }
        if (s === '十') return 10;
        let total = 0;
        if (s.includes('百')) { const [h, r] = s.split('百'); total += (h ? d[h] || 1 : 1) * 100; s = r; }
        if (s.includes('廿')) { total += 20; s = s.replace('廿', ''); }
        else if (s.includes('卅')) { total += 30; s = s.replace('卅', ''); }
        else if (s.includes('十')) { const [t, r] = s.split('十'); total += (t ? d[t] || 1 : 1) * 10; s = r; }
        for (const ch of s) { if (d[ch] !== undefined) total += d[ch]; }
        return total || 1;
      };
      const keys = Object.keys(ZH_BOOK_NAMES_MAP).sort((a, b) => b.length - a.length).join('|');
      const zhRegex = new RegExp(`((?:(?:${keys})|(?<=[，,、；;\\s]))[一二兩两三四五六七八九十廿卅百〇○零]+\\d+(?:[上中下])?(?:[～\\-]\\d+(?:[上中下])?)?)`, 'g');
      const parts = text.split(zhRegex);
      let lastBookNameId = null;

      return parts.map((part, idx) => {
        const m = part.match(new RegExp(`^(${keys})?([一二兩两三四五六七八九十廿卅百〇○零]+)(\\d+)(?:[上中下])?(?:[～\\-](\\d+))?$`));
        if (m && (m[1] || lastBookNameId)) {
          if (m[1]) {
            lastBookNameId = ZH_BOOK_NAMES_MAP[m[1]];
          }
          const chap = zhNum(m[2]);
          const startVerse = parseInt(m[3], 10);
          const endVerse = m[4] ? parseInt(m[4], 10) : null;
          // Ubah nama kitab ke singkatan yang dikenali BIBLE_ABBR_MAP (mis. "Kisah Para Rasul" -> "kis")
          const bookSlug = lastBookNameId.toLowerCase().replace(/\s+/g, '-');
          const bookAbbr = Object.keys(BIBLE_ABBR_MAP)
            .filter(k => BIBLE_ABBR_MAP[k] === bookSlug)
            .sort((a, b) => a.length - b.length)[0] || lastBookNameId;
          const refString = endVerse
            ? `${bookAbbr} ${chap}:${startVerse}-${endVerse}`
            : `${bookAbbr} ${chap}:${startVerse}`;
          return (
            <button
              key={idx}
              onClick={(e) => {
                e.stopPropagation();
                setPreviewReference({ text: refString, lang: 'zh' });
              }}
              className="inline-flex items-center px-2 py-0.5 mx-0.5 rounded-full font-sans text-xs sm:text-[13px] font-bold bg-sky-500/10 dark:bg-sky-500/15 text-sky-700 dark:text-sky-300 hover:bg-sky-600 hover:text-white border border-sky-500/25 transition-all duration-150 select-none cursor-pointer shadow-2xs"
              title={`Lihat ayat: ${refString}`}
            >
              {part}
            </button>
          );
        }
        if (/[。；;（）()]/.test(part)) {
          lastBookNameId = null;
        }
        return part;
      });
    }

    const regex = /(\b(?:[1-3]\s*[A-Za-z]+|[A-Za-z]+)\.?\s+\d+:\d+(?:-\d+)?\b)/g;
    const parts = text.split(regex);

    return parts.map((part, idx) => {
      if (part.match(regex)) {
        return (
          <button
            key={idx}
            onClick={(e) => {
              e.stopPropagation();
              setPreviewReference({ text: part, lang: footnoteLang });
            }}
            className="inline-flex items-center px-2.5 py-0.5 mx-0.5 rounded-full font-sans text-xs sm:text-[13px] font-bold bg-[#3B4B34]/10 dark:bg-emerald-500/15 text-[#3B4B34] dark:text-emerald-300 hover:bg-[#3B4B34] hover:text-[#F4EFE6] dark:hover:bg-emerald-500/30 border border-[#3B4B34]/20 dark:border-emerald-500/30 transition-all duration-150 select-none cursor-pointer shadow-2xs"
            title={`Lihat ayat rujukan: ${part}`}
          >
            {part}
          </button>
        );
      }
      return part;
    });
  };

  // Helper render teks ayat dengan penanda catatan kaki & rujukan silang a,b,c interaktif (Recovery Version)
  const renderVerseText = (item, sourceLang = bibleLang) => {
    if (!showFootnoteAnchors || !item.marked_text || (!item.marked_text.includes('<fn') && !item.marked_text.includes('<cr'))) {
      return item.text;
    }

    const currentMap = viewMode === 'parallel'
      ? (sourceLang === parallelRightLang ? parallelFootnoteMap : footnoteMap)
      : footnoteMap;
    const currentCrMap = viewMode === 'parallel'
      ? (sourceLang === parallelRightLang ? parallelCrossRefMap : crossRefMap)
      : crossRefMap;

    const parts = item.marked_text.split(/(<fn n="[^"]+"\/>|<cr l="[^"]+"\/>)/g);
    return parts.map((part, pIdx) => {
      const fnMatch = part.match(/<fn n="([^"]+)"\/>/);
      if (fnMatch) {
        const rawNoteId = fnMatch[1];
        const isNumeric = /^\d+$/.test(rawNoteId);
        const noteIdx = isNumeric ? Number(rawNoteId) : rawNoteId;
        const noteList = currentMap[item.verse] || [];
        const foundNote = isNumeric
          ? (noteList.find(n => n.note_idx === noteIdx) || noteList[Number(noteIdx) - 1])
          : (noteList.find(n => String(n.note_idx) === rawNoteId || n.label === rawNoteId) || noteList[0]);

        return (
          <sup
            key={pIdx}
            onClick={(e) => {
              e.stopPropagation();
              handleOpenFootnote(item.verse, noteIdx, foundNote, sourceLang);
            }}
            className={`inline-flex items-center justify-center min-w-[1.25rem] h-5 px-1.5 mx-0.5 -translate-y-1 rounded-full text-[11px] font-bold font-sans cursor-pointer select-none transition-all duration-200 ease-out shadow-2xs ${activeNoteKey === `${item.verse}-${noteIdx}`
              ? 'bg-amber-600 text-white scale-110 shadow-md ring-2 ring-amber-400 fn-badge-active'
              : 'bg-amber-500/15 dark:bg-amber-400/20 text-amber-700 dark:text-amber-300 hover:bg-amber-500 hover:text-white dark:hover:bg-amber-500 dark:hover:text-white hover:scale-115 active:scale-95'
              }`}
            style={{ textDecoration: 'none' }}
            title={`${sourceLang === 'en' ? 'Footnote' : 'Catatan Kaki'} ${noteIdx}${foundNote?.keyword ? `: ${foundNote.keyword}` : ''}`}
          >
            {noteIdx}
          </sup>
        );
      }

      const crMatch = part.match(/<cr l="([^"]+)"\/>/);
      if (crMatch) {
        const crLabel = crMatch[1];
        const crList = currentCrMap[item.verse] || [];
        const foundCr = crList.find(c => c.label === crLabel);

        return (
          <sup
            key={pIdx}
            onClick={(e) => {
              e.stopPropagation();
              handleOpenFootnote(item.verse, `串${crLabel}`, foundCr ? { keyword: `串珠 ${crLabel}`, text: foundCr.text } : null, sourceLang);
            }}
            className={`inline-flex items-center justify-center min-w-[1.25rem] h-5 px-1.5 mx-0.5 -translate-y-1 rounded-full text-[11px] font-bold font-sans cursor-pointer select-none transition-all duration-200 shadow-2xs ${activeNoteKey === `${item.verse}-串${crLabel}`
              ? 'bg-sky-600 text-white scale-110 shadow-md ring-2 ring-sky-400'
              : 'bg-sky-500/15 dark:bg-sky-400/20 text-sky-700 dark:text-sky-300 hover:bg-sky-500 hover:text-white dark:hover:bg-sky-500 dark:hover:text-white hover:scale-115 active:scale-95'
              }`}
            style={{ textDecoration: 'none' }}
            title={`串珠 ${crLabel}: ${foundCr?.text || ''}`}
          >
            {crLabel}
          </sup>
        );
      }

      return part;
    });
  };

  const getHighlightStyle = (vNum) => {
    const key = `${selectedBookId}-${selectedChapter}-${vNum}`;
    const color = highlights[key];
    if (!color) return '';
    if (color === 'yellow') return 'bg-amber-200/75 dark:bg-amber-500/30 rounded px-1 py-0.5 box-decoration-clone';
    if (color === 'green') return 'bg-emerald-200/75 dark:bg-emerald-500/30 rounded px-1 py-0.5 box-decoration-clone';
    if (color === 'blue') return 'bg-sky-200/75 dark:bg-sky-500/30 rounded px-1 py-0.5 box-decoration-clone';
    if (color === 'rose') return 'bg-rose-200/75 dark:bg-rose-500/30 rounded px-1 py-0.5 box-decoration-clone';
    return '';
  };

  const isVerseBookmarked = (vNum) => {
    const id = `${selectedBookId}-${selectedChapter}-${vNum}`;
    return bookmarks.some(b => b.id === id);
  };

  return (
    <div
      className={`h-full flex flex-col ${themeStyles.bg} selection:bg-amber-400 selection:text-slate-950 transition-colors duration-200 overscroll-none touch-pan-y`}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >

      {/* Top Header / App Bar (Hidden in Distraction-Free Fullscreen Mode) */}
      {!isDistractionFree ? (
        <header className={`shrink-0 z-40 backdrop-blur-md border-b ${themeStyles.headerBg} transition-colors shadow-sm`}>

          {/* ========================================================= */}
          {/* DESKTOP HEADER (MD & LARGER): Satu Baris Lebar & Lega     */}
          {/* ========================================================= */}
          <div className="hidden md:flex items-center justify-between px-3 lg:px-6 py-2.5 gap-2.5 w-full">
            {/* Kiri: Tombol Beranda & Selector Kitab */}
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={onBackToHome}
                className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-white/70 dark:border-white/10 bg-white/70 dark:bg-zinc-800/70 backdrop-blur-xl ${themeStyles.text} hover:bg-[#3B4B34] hover:text-[#F4EFE6] hover:border-transparent transition flex items-center justify-center shadow-2xs shrink-0 cursor-pointer`}
                title={isEnBible ? 'Back to Home' : 'Kembali ke Beranda'}
              >
                <ArrowLeft className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
              </button>

              {/* Minimalist Unified Book & Chapter Selector */}
              <div className="flex items-center gap-2 min-w-0">
                {/* Unified Capsule Control */}
                <div className={`flex items-center h-9 sm:h-10 rounded-full border border-white/80 dark:border-white/10 bg-white/70 dark:bg-zinc-800/70 px-1 py-0.5 shadow-[0_2px_12px_rgba(0,0,0,0.03)] backdrop-blur-xl`}>
                  <button
                    type="button"
                    onClick={handlePrevChapter}
                    className={`h-8 w-8 rounded-full ${themeStyles.text} opacity-60 hover:opacity-100 hover:bg-[#1C1917]/5 dark:hover:bg-white/10 transition p-0 flex items-center justify-center shrink-0 cursor-pointer`}
                    title={isEnBible ? 'Previous Chapter (ArrowLeft)' : 'Pasal Sebelumnya (ArrowLeft)'}
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (currentBookInfo?.testament) {
                        setBookPickerTab(currentBookInfo.testament);
                      }
                      setIsBookPickerOpen(true);
                    }}
                    className={`px-3.5 h-8 rounded-full text-sm sm:text-base font-sans font-bold tracking-tight flex items-center gap-1.5 ${themeStyles.text} hover:text-[#3B4B34] dark:hover:text-emerald-400 hover:bg-black/[0.03] dark:hover:bg-white/[0.06] transition cursor-pointer`}
                    title={isEnBible ? 'Select Book' : 'Pilih Kitab'}
                  >
                    <span className="truncate max-w-[120px] lg:max-w-[170px] xl:max-w-[210px]">
                      {currentBookInfo.name}
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 opacity-40 shrink-0" />
                  </button>

                  <div className="w-px h-4 bg-[#1C1917]/15 dark:bg-white/15 mx-0.5 shrink-0" />

                  <button
                    type="button"
                    onClick={() => handleOpenChapterPicker('chapter')}
                    className={`px-3 h-8 rounded-full text-sm sm:text-base font-sans font-semibold tracking-tight tabular-nums flex items-center gap-1 cursor-pointer ${themeStyles.text} hover:bg-black/[0.03] dark:hover:bg-white/[0.06] transition`}
                    title={isEnBible ? 'Select Chapter & Verse' : 'Pilih Pasal & Ayat'}
                  >
                    <span>{selectedChapter}</span>
                    <span className="opacity-45 text-xs font-sans font-medium">/{totalChapters}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleNextChapter}
                    className={`h-8 w-8 rounded-full ${themeStyles.text} opacity-60 hover:opacity-100 hover:bg-[#1C1917]/5 dark:hover:bg-white/10 transition p-0 flex items-center justify-center shrink-0 cursor-pointer`}
                    title={isEnBible ? 'Next Chapter (ArrowRight)' : 'Pasal Berikutnya (ArrowRight)'}
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                {/* Book Info / Intro */}
                {bookData?.intro && (
                  <button
                    type="button"
                    onClick={() => setIsIntroModalOpen(true)}
                    className={`h-9 sm:h-10 w-9 sm:w-10 rounded-full border border-white/80 dark:border-white/10 bg-white/70 dark:bg-zinc-800/70 hover:bg-white dark:hover:bg-zinc-700 ${themeStyles.text} opacity-70 hover:opacity-100 transition hidden xl:flex items-center justify-center cursor-pointer shadow-2xs backdrop-blur-xl`}
                    title={isEnBible ? 'Book Introduction & Background' : 'Pengantar & Pokok Kitab'}
                  >
                    <Info className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Kanan: Navigasi Cepat, Search, Mode Paralel & Settings */}
            <div className="flex items-center gap-2 shrink-0">
              {/* Global Search Button */}
              <button
                type="button"
                onClick={() => setIsGlobalSearchOpen(true)}
                className={`h-9 sm:h-10 w-9 sm:w-10 rounded-full border border-white/80 dark:border-white/10 bg-white/70 dark:bg-zinc-800/70 ${themeStyles.text} hover:bg-white dark:hover:bg-zinc-700 hover:shadow-xs transition flex items-center justify-center cursor-pointer shadow-2xs backdrop-blur-xl`}
                title={isEnBible ? 'Search 66 Books (Ctrl+K)' : 'Pencarian Firman 66 Kitab (Ctrl+K)'}
              >
                <Search className="w-4 h-4" />
              </button>

              {/* Bookmarks Modal Button */}
              <button
                type="button"
                onClick={() => setIsBookmarksModalOpen(true)}
                className={`h-9 sm:h-10 w-9 sm:w-10 rounded-full relative border border-white/80 dark:border-white/10 bg-white/70 dark:bg-zinc-800/70 ${themeStyles.text} hover:bg-white dark:hover:bg-zinc-700 hover:shadow-xs transition flex items-center justify-center cursor-pointer shadow-2xs backdrop-blur-xl`}
                title={isEnBible ? 'Saved Verses & Bookmarks' : 'Ayat Tersimpan & Bookmark'}
              >
                <Bookmark className="w-4 h-4" />
                {bookmarks.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#3B4B34] text-[#F4EFE6] font-mono text-[9px] font-bold flex items-center justify-center shadow-xs">
                    {bookmarks.length}
                  </span>
                )}
              </button>

              {/* Personal Notes Modal Button */}
              <button
                type="button"
                onClick={() => setIsNotesListModalOpen(true)}
                className={`h-9 sm:h-10 w-9 sm:w-10 rounded-full relative border border-white/80 dark:border-white/10 bg-white/70 dark:bg-zinc-800/70 ${themeStyles.text} hover:bg-white dark:hover:bg-zinc-700 hover:shadow-xs transition flex items-center justify-center cursor-pointer shadow-2xs backdrop-blur-xl`}
                title={isEnBible ? 'My Reflection Notes' : 'Catatan Renungan Pribadi'}
              >
                <BookMarked className="w-4 h-4 text-[#3B4B34] dark:text-emerald-400" />
                {Object.keys(personalNotes).length > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#8E9C75] text-[#1C1917] font-mono text-[9px] font-bold flex items-center justify-center shadow-xs">
                    {Object.keys(personalNotes).length}
                  </span>
                )}
              </button>

              {/* Language & Parallel View Selector */}
              <div className={`flex items-center p-1 rounded-full border border-white/80 dark:border-white/10 bg-white/70 dark:bg-zinc-800/70 backdrop-blur-xl shadow-2xs shrink-0 max-w-[260px] sm:max-w-[340px] xl:max-w-none overflow-x-auto no-scrollbar`}>
                <button
                  type="button"
                  onClick={() => {
                    setViewMode('single');
                    setBibleLang('id');
                    localStorage.setItem('bible_language', 'id');
                  }}
                  className={`px-3 py-1 rounded-full text-xs sm:text-[13px] font-sans font-semibold tracking-wider transition-all ${viewMode === 'single' && bibleLang === 'id'
                    ? 'bg-[#3B4B34] text-[#F4EFE6] shadow-xs'
                    : `${themeStyles.text} opacity-60 hover:opacity-100`
                    }`}
                  title="Alkitab Versi Pemulihan (AVP)"
                >
                  AVP
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setViewMode('single');
                    setBibleLang('tb');
                    localStorage.setItem('bible_language', 'tb');
                  }}
                  className={`px-3 py-1 rounded-full text-xs sm:text-[13px] font-sans font-semibold tracking-wider transition-all ${viewMode === 'single' && bibleLang === 'tb'
                    ? 'bg-[#3B4B34] text-[#F4EFE6] shadow-xs'
                    : `${themeStyles.text} opacity-60 hover:opacity-100`
                    }`}
                  title="Alkitab Terjemahan Baru LAI (TB)"
                >
                  TB
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setViewMode('single');
                    setBibleLang('en');
                    localStorage.setItem('bible_language', 'en');
                  }}
                  className={`px-3 py-1 rounded-full text-xs sm:text-[13px] font-sans font-semibold tracking-wider transition-all ${viewMode === 'single' && bibleLang === 'en'
                    ? 'bg-[#3B4B34] text-[#F4EFE6] shadow-xs'
                    : `${themeStyles.text} opacity-60 hover:opacity-100`
                    }`}
                  title="Holy Bible Recovery Version (RCV)"
                >
                  RCV
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setViewMode('single');
                    setBibleLang('kjv');
                    localStorage.setItem('bible_language', 'kjv');
                  }}
                  className={`px-3 py-1 rounded-full text-xs sm:text-[13px] font-sans font-semibold tracking-wider transition-all ${viewMode === 'single' && bibleLang === 'kjv'
                    ? 'bg-[#3B4B34] text-[#F4EFE6] shadow-xs'
                    : `${themeStyles.text} opacity-60 hover:opacity-100`
                    }`}
                  title="King James Version (KJV 1769)"
                >
                  KJV
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setViewMode('single');
                    setBibleLang('asv');
                    localStorage.setItem('bible_language', 'asv');
                  }}
                  className={`px-3 py-1 rounded-full text-xs sm:text-[13px] font-sans font-semibold tracking-wider transition-all ${viewMode === 'single' && bibleLang === 'asv'
                    ? 'bg-[#3B4B34] text-[#F4EFE6] shadow-xs'
                    : `${themeStyles.text} opacity-60 hover:opacity-100`
                    }`}
                  title="American Standard Version (ASV 1901)"
                >
                  ASV
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setViewMode('single');
                    setBibleLang('net');
                    localStorage.setItem('bible_language', 'net');
                  }}
                  className={`px-3 py-1 rounded-full text-xs sm:text-[13px] font-sans font-semibold tracking-wider transition-all ${viewMode === 'single' && bibleLang === 'net'
                    ? 'bg-[#3B4B34] text-[#F4EFE6] shadow-xs'
                    : `${themeStyles.text} opacity-60 hover:opacity-100`
                    }`}
                  title="New English Translation (NET Bible)"
                >
                  NET
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setViewMode('single');
                    setBibleLang('scofield');
                    localStorage.setItem('bible_language', 'scofield');
                  }}
                  className={`px-3 py-1 rounded-full text-xs sm:text-[13px] font-sans font-semibold tracking-wider transition-all ${viewMode === 'single' && bibleLang === 'scofield'
                    ? 'bg-[#3B4B34] text-[#F4EFE6] shadow-xs'
                    : `${themeStyles.text} opacity-60 hover:opacity-100`
                    }`}
                  title="The Scofield Reference Bible 1917"
                >
                  Scofield
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setViewMode('single');
                    setBibleLang('zh');
                    localStorage.setItem('bible_language', 'zh');
                  }}
                  className={`px-3 py-1 rounded-full text-xs sm:text-[13px] font-sans font-semibold tracking-wider transition-all ${viewMode === 'single' && bibleLang === 'zh'
                    ? 'bg-[#3B4B34] text-[#F4EFE6] shadow-xs'
                    : `${themeStyles.text} opacity-60 hover:opacity-100`
                    }`}
                  title="Alkitab Versi Pemulihan Bahasa Mandarin (中文恢復本)"
                >
                  中文
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode(prev => prev === 'parallel' ? 'single' : 'parallel')}
                  className={`px-3 py-1 rounded-full text-xs sm:text-[13px] font-sans font-semibold tracking-wider transition-all flex items-center gap-1 ${viewMode === 'parallel'
                    ? 'bg-[#3B4B34] text-[#F4EFE6] shadow-xs'
                    : `${themeStyles.text} opacity-60 hover:opacity-100`
                    }`}
                  title={isEnBible ? 'Parallel View (ID & EN)' : 'Mode Berdampingan (ID & EN Paralel)'}
                >
                  <Columns className="w-3.5 h-3.5" />
                  <span className="hidden xl:inline">{isEnBible ? 'Parallel' : 'Paralel'}</span>
                </button>
              </div>

              {/* Fullscreen / Distraction-Free Toggle */}
              <button
                type="button"
                onClick={() => setIsDistractionFree(true)}
                className={`shrink-0 h-9 sm:h-10 w-9 sm:w-10 rounded-full border border-white/80 dark:border-white/10 bg-white/70 dark:bg-zinc-800/70 backdrop-blur-xl ${themeStyles.text} hover:bg-white dark:hover:bg-zinc-700 hover:shadow-xs transition hidden xl:flex items-center justify-center cursor-pointer shadow-2xs`}
                title={isEnBible ? 'Fullscreen (Focus Mode)' : 'Layar Penuh (Fokus Membaca)'}
              >
                <Maximize2 className="w-4 h-4" />
              </button>

              {/* Settings Popover */}
              <button
                type="button"
                onClick={() => setIsSettingsOpen(!isSettingsOpen)}
                className={`shrink-0 h-9 sm:h-10 w-9 sm:w-10 rounded-full border ${themeStyles.border} bg-white/80 dark:bg-zinc-800/80 ${themeStyles.text} hover:bg-white dark:hover:bg-zinc-700 hover:shadow-xs transition flex items-center justify-center cursor-pointer shadow-2xs`}
                title={isEnBible ? 'Display Settings' : 'Pengaturan Tampilan'}
              >
                <Settings className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* ========================================================= */}
          {/* MOBILE HEADER (< MD): 1 Baris Minimalis, Bersih & Lapang  */}
          {/* ========================================================= */}
          <div className="flex md:hidden items-center justify-between px-3 py-2 gap-1.5 w-full">
            {/* Kiri: Tombol Kembali & Pemilih Kitab + Pasal */}
            <div className="flex items-center gap-1.5 min-w-0">
              <button
                type="button"
                onClick={onBackToHome}
                className={`shrink-0 rounded-full border border-black/10 dark:border-white/10 bg-white/75 dark:bg-zinc-800/75 ${themeStyles.text} hover:bg-[#3B4B34] hover:text-[#F4EFE6] transition h-9 w-9 p-0 flex items-center justify-center shadow-2xs cursor-pointer`}
                title={isEnBible ? 'Back' : 'Kembali'}
              >
                <ArrowLeft className="w-4 h-4" />
              </button>

              {/* Minimalist Unified Book & Chapter Selector */}
              <div className={`flex items-center h-9 rounded-full border border-black/10 dark:border-white/10 bg-white/75 dark:bg-zinc-800/75 px-1 py-0.5 shadow-2xs min-w-0`}>
                <button
                  type="button"
                  onClick={handlePrevChapter}
                  className={`h-7 w-7 rounded-full ${themeStyles.text} opacity-60 hover:opacity-100 transition p-0 flex items-center justify-center shrink-0 cursor-pointer`}
                  title="Pasal Sebelumnya"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (currentBookInfo?.testament) {
                      setBookPickerTab(currentBookInfo.testament);
                    }
                    setIsBookPickerOpen(true);
                  }}
                  className={`px-2 h-7 rounded-full text-sm font-sans font-bold tracking-tight flex items-center gap-1 ${themeStyles.text} truncate min-w-0 cursor-pointer`}
                >
                  <span className="truncate max-w-[78px] xs:max-w-[100px]">{currentBookInfo.name}</span>
                  <ChevronDown className="w-3 h-3 opacity-45 shrink-0" />
                </button>

                <div className="w-px h-4 bg-[#1C1917]/15 dark:bg-white/15 shrink-0 mx-0.5" />

                <button
                  type="button"
                  onClick={() => handleOpenChapterPicker('chapter')}
                  className={`px-2 h-7 rounded-full text-xs font-sans font-bold tracking-tight tabular-nums ${themeStyles.text} shrink-0 cursor-pointer`}
                  title="Pilih Pasal & Ayat"
                >
                  <span>{selectedChapter}</span>
                </button>

                <button
                  type="button"
                  onClick={handleNextChapter}
                  className={`h-7 w-7 rounded-full ${themeStyles.text} opacity-60 hover:opacity-100 transition p-0 flex items-center justify-center shrink-0 cursor-pointer`}
                  title="Pasal Berikutnya"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Kanan: Pemilih Versi Ringkas, Cari, Pengaturan */}
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setIsSettingsOpen(false);
                  setIsVersionMenuOpen(prev => !prev);
                }}
                className="h-9 px-2.5 rounded-full bg-[#3B4B34] text-[#F4EFE6] text-[11px] font-sans font-bold tracking-wider flex items-center gap-1 shadow-2xs cursor-pointer active:scale-95 transition"
                title="Ganti Terjemahan Alkitab"
              >
                <span>
                  {viewMode === 'parallel'
                    ? 'Paralel'
                    : bibleLang === 'id' ? 'AVP'
                      : bibleLang === 'tb' ? 'TB'
                        : bibleLang === 'en' ? 'RCV'
                          : bibleLang === 'kjv' ? 'KJV'
                            : bibleLang === 'asv' ? 'ASV'
                              : bibleLang === 'net' ? 'NET'
                                : bibleLang === 'zh' ? '中文'
                                  : 'Scofield'}
                </span>
                <ChevronDown className="w-3 h-3 opacity-80" />
              </button>

              <button
                type="button"
                onClick={() => setIsGlobalSearchOpen(true)}
                className={`h-9 w-9 rounded-full border border-black/10 dark:border-white/10 bg-white/75 dark:bg-zinc-800/75 ${themeStyles.text} flex items-center justify-center shadow-2xs cursor-pointer`}
                title="Cari Firman"
              >
                <Search className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsVersionMenuOpen(false);
                  setIsSettingsOpen(!isSettingsOpen);
                }}
                className={`shrink-0 h-9 w-9 rounded-full border border-black/10 dark:border-white/10 bg-white/75 dark:bg-zinc-800/75 ${themeStyles.text} flex items-center justify-center shadow-2xs cursor-pointer`}
                title="Pengaturan & Alat"
              >
                <Settings className="w-4 h-4" />
              </button>
            </div>
          </div>
        </header>
      ) : (
        /* Floating Capsule Control in Distraction-Free Fullscreen Mode */
        <div className="fixed top-3 right-4 z-50 flex items-center gap-2 p-1.5 rounded-2xl bg-black/60 dark:bg-white/10 backdrop-blur-md text-white border border-white/20 shadow-xl transition-all">
          <span className="text-xs font-bold px-2">
            📖 {currentBookInfo.name} {selectedChapter}
          </span>
          <button
            onClick={handlePrevChapter}
            className="p-1 hover:bg-white/20 rounded-lg transition"
            title={isEnBible ? 'Previous Chapter' : 'Pasal Sebelumnya'}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={handleNextChapter}
            className="p-1 hover:bg-white/20 rounded-lg transition"
            title={isEnBible ? 'Next Chapter' : 'Pasal Berikutnya'}
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <div className="w-px h-4 bg-white/20 my-auto" />
          <button
            onClick={() => setIsDistractionFree(false)}
            className="p-1 hover:bg-white/20 rounded-lg transition"
            title={isEnBible ? 'Exit Fullscreen (Esc)' : 'Keluar Layar Penuh (Esc)'}
          >
            <Minimize2 className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Floating Version Switcher Popover (Mobile) */}
      {isVersionMenuOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsVersionMenuOpen(false)} />
          <div className="fixed top-14 right-3 z-50 bg-[#FAF7F2]/95 dark:bg-[#1C1C1E]/95 backdrop-blur-2xl backdrop-saturate-180 border border-white/80 dark:border-white/15 rounded-3xl p-3.5 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.3)] w-68 space-y-2.5 animate-in fade-in zoom-in-95 slide-in-from-top-2 duration-200 origin-top-right">
            <div className="flex items-center justify-between pb-2 border-b border-black/8 dark:border-white/10 px-1">
              <span className="text-xs font-bold tracking-wide text-[#1C1917] dark:text-[#F4EFE6]">Pilih Terjemahan Alkitab</span>
              <button onClick={() => setIsVersionMenuOpen(false)} className="w-6 h-6 rounded-full bg-black/5 dark:bg-white/10 flex items-center justify-center text-slate-500 hover:text-slate-800 dark:text-zinc-400 transition">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { id: 'id', label: 'AVP (Pemulihan)' },
                { id: 'tb', label: 'TB (LAI)' },
                { id: 'en', label: 'RCV (English)' },
                { id: 'kjv', label: 'KJV (1769)' },
                { id: 'asv', label: 'ASV (1901)' },
                { id: 'net', label: 'NET Bible' },
                { id: 'scofield', label: 'Scofield 1917' },
                { id: 'zh', label: '中文恢復本' },
              ].map((ver) => (
                <button
                  key={ver.id}
                  type="button"
                  onClick={() => {
                    setViewMode('single');
                    setBibleLang(ver.id);
                    localStorage.setItem('bible_language', ver.id);
                    setIsVersionMenuOpen(false);
                  }}
                  className={`px-2.5 py-2 rounded-xl text-xs font-semibold text-left border transition cursor-pointer ${viewMode === 'single' && bibleLang === ver.id
                    ? 'bg-[#3B4B34] text-[#F4EFE6] border-transparent shadow-xs'
                    : 'border-slate-200 dark:border-zinc-800 text-slate-700 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-800'
                    }`}
                >
                  {ver.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setViewMode(prev => prev === 'parallel' ? 'single' : 'parallel');
                  setIsVersionMenuOpen(false);
                }}
                className={`px-2.5 py-2 rounded-xl text-xs font-semibold text-left border transition flex items-center gap-1.5 cursor-pointer ${viewMode === 'parallel'
                  ? 'bg-[#3B4B34] text-[#F4EFE6] border-transparent shadow-xs'
                  : 'border-slate-200 dark:border-zinc-800 text-slate-700 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-800'
                  }`}
              >
                <Columns className="w-3.5 h-3.5" />
                <span>Paralel</span>
              </button>
            </div>
          </div>
        </>
      )}

      {/* Floating Settings Popover */}
      {isSettingsOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsSettingsOpen(false)} />
          <div className="fixed top-14 right-3 sm:right-5 z-50 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-2xl p-4 shadow-2xl w-72 space-y-3 max-h-[82vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-zinc-800">
              <h4 className="font-bold text-slate-800 dark:text-zinc-100 text-sm">
                {isEnBible ? 'Reader Settings' : 'Tampilan & Alat'}
              </h4>
              <button onClick={() => setIsSettingsOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Alat & Referensi Cepat (Mobile) */}
            <div className="grid grid-cols-4 gap-1.5 pb-2 border-b border-slate-100 dark:border-zinc-800 md:hidden">
              <button
                type="button"
                onClick={() => { setIsSettingsOpen(false); setIsTruthChartsOpen(true); }}
                className="p-2 rounded-xl border border-amber-300/70 bg-amber-50/70 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 flex flex-col items-center gap-1 text-[10px] font-bold cursor-pointer"
              >
                <Compass className="w-4 h-4" />
                <span>Bagan</span>
              </button>
              <button
                type="button"
                onClick={() => { setIsSettingsOpen(false); setIsBookmarksModalOpen(true); }}
                className="p-2 rounded-xl border border-slate-200 dark:border-zinc-700 text-slate-700 dark:text-zinc-200 flex flex-col items-center gap-1 text-[10px] font-bold relative cursor-pointer"
              >
                <Bookmark className="w-4 h-4" />
                <span>Simpan</span>
                {bookmarks.length > 0 && (
                  <span className="absolute top-1 right-1 px-1 rounded-full bg-[#3B4B34] text-white text-[8px]">{bookmarks.length}</span>
                )}
              </button>
              <button
                type="button"
                onClick={() => { setIsSettingsOpen(false); setIsNotesListModalOpen(true); }}
                className="p-2 rounded-xl border border-slate-200 dark:border-zinc-700 text-slate-700 dark:text-zinc-200 flex flex-col items-center gap-1 text-[10px] font-bold relative cursor-pointer"
              >
                <BookMarked className="w-4 h-4 text-[#3B4B34] dark:text-emerald-400" />
                <span>Catatan</span>
                {Object.keys(personalNotes).length > 0 && (
                  <span className="absolute top-1 right-1 px-1 rounded-full bg-[#8E9C75] text-white text-[8px]">{Object.keys(personalNotes).length}</span>
                )}
              </button>
              {bookData?.intro && (
                <button
                  type="button"
                  onClick={() => { setIsSettingsOpen(false); setIsIntroModalOpen(true); }}
                  className="p-2 rounded-xl border border-slate-200 dark:border-zinc-700 text-slate-700 dark:text-zinc-200 flex flex-col items-center gap-1 text-[10px] font-bold cursor-pointer"
                >
                  <Info className="w-4 h-4 text-amber-600" />
                  <span>Pengantar</span>
                </button>
              )}
            </div>

            {/* Tema */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                {isEnBible ? 'Background Theme' : 'Warna Latar'}
              </label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => setTheme('light')}
                  className={`p-2 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 transition ${theme === 'light' ? 'border-amber-500 bg-amber-50 text-amber-900 shadow-2xs' : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                >
                  <Sun className="w-4 h-4 text-amber-500" /> {isEnBible ? 'Light' : 'Terang'}
                </button>
                <button
                  onClick={() => setTheme('sepia')}
                  className={`p-2 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 transition ${theme === 'sepia' ? 'border-[#8c501e] bg-[#f5ebd9] text-[#5c3a16] shadow-2xs' : 'border-[#dfceb7] bg-[#fbf7f0] text-[#7a6a56]'
                    }`}
                >
                  <Coffee className="w-4 h-4 text-[#8c501e]" /> Sepia
                </button>
                <button
                  onClick={() => setTheme('dark')}
                  className={`p-2 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 transition ${theme === 'dark' ? 'border-amber-400 bg-zinc-800 text-amber-300 shadow-2xs' : 'border-zinc-700 bg-zinc-900 text-zinc-400'
                    }`}
                >
                  <Moon className="w-4 h-4 text-amber-400" /> {isEnBible ? 'Dark' : 'Gelap'}
                </button>
              </div>
            </div>

            {/* Ukuran Font */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-xs">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  {isEnBible ? 'Font Size' : 'Ukuran Huruf'}
                </span>
                <span className="font-mono font-bold text-slate-700 dark:text-zinc-300">{fontSize}px</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setFontSize(prev => Math.max(14, prev - 2))}
                  className="p-1.5 border border-slate-200 dark:border-zinc-700 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-800 transition text-slate-600 dark:text-zinc-300"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <input
                  type="range"
                  min="14"
                  max="32"
                  step="1"
                  value={fontSize}
                  onChange={(e) => setFontSize(Number(e.target.value))}
                  className="flex-1 accent-amber-600"
                />
                <button
                  onClick={() => setFontSize(prev => Math.min(32, prev + 2))}
                  className="p-1.5 border border-slate-200 dark:border-zinc-700 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-800 transition text-slate-600 dark:text-zinc-300"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Jenis Huruf */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                {isEnBible ? 'Font Family' : 'Gaya Font'}
              </label>
              <div className="grid grid-cols-2 gap-1.5 max-h-36 overflow-y-auto pr-1">
                {FONTS.map(f => (
                  <button
                    key={f.id}
                    onClick={() => setFontFamily(f.name)}
                    className={`px-3 py-1.5 rounded-xl text-xs text-left border transition ${fontFamily === f.name
                      ? 'border-amber-500 bg-amber-50/50 dark:bg-amber-500/10 text-amber-800 dark:text-amber-300 font-bold'
                      : 'border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-zinc-800'
                      }`}
                    style={{ fontFamily: f.font }}
                  >
                    {f.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Toggle Fitur Versi Pemulihan */}
            <div className="pt-2 border-t border-slate-100 dark:border-zinc-800 space-y-2">
              <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                {isEnBible ? 'Recovery Features' : 'Fitur Pemulihan'}
              </label>
              <label className="flex items-center justify-between text-xs cursor-pointer select-none">
                <span className="text-slate-700 dark:text-zinc-300">
                  {isEnBible ? 'Footnotes' : 'Catatan Kaki (Footnotes)'}
                </span>
                <input
                  type="checkbox"
                  checked={showFootnoteAnchors}
                  onChange={(e) => setShowFootnoteAnchors(e.target.checked)}
                  className="rounded text-amber-600 focus:ring-amber-500"
                />
              </label>
              <label className="flex items-center justify-between text-xs cursor-pointer select-none">
                <span className="text-slate-700 dark:text-zinc-300">
                  {isEnBible ? 'Spiritual Outlines' : 'Garis Besar Rohani (Outlines)'}
                </span>
                <input
                  type="checkbox"
                  checked={showOutlines}
                  onChange={(e) => setShowOutlines(e.target.checked)}
                  className="rounded text-amber-600 focus:ring-amber-500"
                />
              </label>
            </div>
          </div>
        </>
      )}

      {/* Main Content Area */}
      <main
        ref={contentRef}
        className="flex-1 overflow-y-auto px-3 sm:px-6 py-6 md:py-10 transition-colors"
      >
        <div className={`mx-auto transition-all ${contentWidth === 'wide' ? 'max-w-4xl' : 'max-w-2xl'} space-y-6 ${transitionAnim}`}>

          {/* Header Judul Kitab & Pasal (Artistic Biblical Typography) */}
          <div className="text-center space-y-3 pb-6 border-b border-amber-500/20 dark:border-zinc-800">
            <div className="inline-flex items-center px-3.5 py-1 rounded-full bg-[#8E9C75]/15 text-[#3B4B34] dark:bg-emerald-500/10 dark:text-emerald-300 border border-[#8E9C75]/25 dark:border-emerald-500/20 shadow-2xs">
              <span className="text-[10px] font-bold tracking-[0.22em] uppercase font-serif">
                {isEnBible
                  ? (currentBookInfo.testament === 'PL' ? 'Old Testament' : 'New Testament')
                  : (currentBookInfo.testament === 'PL' ? 'Perjanjian Lama' : 'Perjanjian Baru')}
                {viewMode === 'parallel' && (isEnBible ? ' — Parallel Mode' : ' — Mode Paralel')}
              </span>
            </div>

            <h1
              className={`text-3xl sm:text-4xl md:text-5xl font-bold tracking-wide ${themeStyles.text} flex items-baseline justify-center gap-3 drop-shadow-2xs`}
              style={{ fontFamily: "'Cinzel', 'Playfair Display', 'Cormorant Garamond', Georgia, serif" }}
            >
              <span className="tracking-wide">{currentBookInfo.name}</span>
              <span className="text-amber-600 dark:text-amber-400 font-normal italic font-serif text-3xl sm:text-4xl md:text-5xl">
                {selectedChapter}
              </span>
            </h1>

            {/* Classical Artistic Divider */}
            <div className="flex items-center justify-center gap-3 pt-0.5 text-amber-600/40 dark:text-amber-400/30 select-none">
              <div className="h-px w-12 sm:w-20 bg-gradient-to-r from-transparent to-amber-500/40"></div>
              <span className="text-xs">✦</span>
              <div className="h-px w-12 sm:w-20 bg-gradient-to-l from-transparent to-amber-500/40"></div>
            </div>
          </div>

          {/* Scofield 1917 Specific Toolbar & View Switcher */}
          {bibleLang === 'scofield' && (
            <div className="flex flex-wrap items-center justify-between gap-2.5 p-3 sm:p-3.5 bg-amber-500/10 dark:bg-amber-950/40 border border-amber-300/80 dark:border-amber-800/80 rounded-2xl shadow-xs">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-amber-950 dark:text-amber-200 font-serif">
                  Tata Letak:
                </span>
                <div className="flex items-center p-0.5 rounded-xl border border-amber-300 dark:border-amber-700 bg-white dark:bg-zinc-800">
                  <button
                    onClick={() => {
                      setScofieldLayout('classic');
                      localStorage.setItem('bible_scofield_layout', 'classic');
                    }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold font-serif transition ${scofieldLayout === 'classic'
                      ? 'bg-amber-800 text-white shadow-xs'
                      : 'text-stone-700 dark:text-zinc-300 hover:text-amber-800'
                      }`}
                  >
                    📜 Cetak 1917
                  </button>
                  <button
                    onClick={() => {
                      setScofieldLayout('modern');
                      localStorage.setItem('bible_scofield_layout', 'modern');
                    }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold font-serif transition ${scofieldLayout === 'modern'
                      ? 'bg-amber-800 text-white shadow-xs'
                      : 'text-stone-700 dark:text-zinc-300 hover:text-amber-800'
                      }`}
                  >
                    📱 Modern
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsScofieldIndexOpen(true)}
                  className="h-8 rounded-xl bg-white dark:bg-zinc-800 border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-300 font-bold text-xs flex items-center gap-1.5 hover:bg-amber-100"
                >
                  <Compass className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
                  <span>Indeks Topikal</span>
                  <Badge variant="secondary" className="text-[10px] h-4 px-1 bg-amber-100 text-amber-900 font-mono">541</Badge>
                </Button>
              </div>
            </div>
          )}

          {/* If Scofield Classic View is selected */}
          {bibleLang === 'scofield' && scofieldLayout === 'classic' ? (
            <BibleScofieldClassicView
              bookData={bookData}
              selectedChapter={selectedChapter}
              fontSize={fontSize}
              showOutlines={showOutlines}
              onOpenFootnote={(vNum, nIdx, fn) => handleOpenFootnote(vNum, nIdx, fn, 'scofield')}
              onOpenIndex={() => setIsScofieldIndexOpen(true)}
              onOpenTruthCharts={() => setIsTruthChartsOpen(true)}
              onOpenBookIntro={(tab) => {
                setIntroModalInitialTab(tab || 'book');
                setIsIntroModalOpen(true);
              }}
              onPrevChapter={handlePrevChapter}
              onNextChapter={handleNextChapter}
              canPrev={selectedChapter > 1 || books.findIndex(b => b.id === selectedBookId) > 0}
              canNext={selectedChapter < totalChapters || books.findIndex(b => b.id === selectedBookId) < books.length - 1}
            />
          ) : (
            <>
              {/* Pengantar Lengkap Kitab Scofield (Modern Mode Pada Pasal 1) */}
              {selectedChapter === 1 && bookData?.intro && bibleLang === 'scofield' && (
                <div className="rounded-3xl bg-white/40 dark:bg-white/5 backdrop-blur-md border border-white/60 dark:border-white/10 p-5 sm:p-6 mb-6 shadow-2xs space-y-3.5 transition-all text-[#1C1917] dark:text-[#F4EFE6]">
                  <div className="border-b border-black/5 dark:border-white/10 pb-2.5 text-center">
                    <span className="text-[10px] font-sans uppercase tracking-widest font-semibold text-[#1C1917]/50 dark:text-white/50 block mb-0.5">
                      The Scofield Reference Bible (1917)
                    </span>
                    <h3 className="font-bodoni font-bold text-xl sm:text-2xl tracking-tight">
                      {bookData.name} — Book Introduction
                    </h3>
                  </div>
                  <div className="space-y-3 text-sm sm:text-base leading-relaxed text-justify">
                    {(() => {
                      const htmlStr = bookData.intro.html || '';
                      if (htmlStr) {
                        const cleaned = htmlStr.replace(/<p[^>]*>\s*Book Introduction[^<]*<\/p>/gi, '');
                        const rawParas = cleaned.split(/<\/p>/i);
                        const list = [];
                        for (let p of rawParas) {
                          p = p.replace(/<p[^>]*>/gi, '').trim();
                          if (!p) continue;
                          p = p.replace(/<ref>(.*?)<\/ref>/gi, '<span class="font-mono text-amber-900 dark:text-amber-300 font-bold">$1</span>');
                          list.push(p);
                        }
                        if (list.length > 0) {
                          return list.map((p, idx) => (
                            <p key={idx} dangerouslySetInnerHTML={{ __html: p }} />
                          ));
                        }
                      }
                      return <p>{bookData.intro.text}</p>;
                    })()}
                  </div>
                </div>
              )}

              {/* Pengantar & Pokok Kitab Lengkap (Versi Pemulihan Pada Pasal 1) */}
              {selectedChapter === 1 && bookData?.intro && bibleLang !== 'scofield' && (
                <div className="rounded-[28px] bg-[#FAF7F2]/95 dark:bg-[#1C1C1E]/95 backdrop-blur-2xl backdrop-saturate-180 border border-black/5 dark:border-white/10 p-6 sm:p-8 mb-7 shadow-[0_15px_35px_-10px_rgba(0,0,0,0.05)] space-y-5 transition-all">
                  <div>
                    <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-black/[0.04] dark:bg-white/[0.08] text-xs sm:text-[13px] font-serif font-semibold tracking-[0.14em] text-[#1C1917] dark:text-white uppercase select-none border border-black/10 dark:border-white/10 shadow-2xs">
                      {`Pengantar Kitab — ${bookData.name}`}
                    </span>
                  </div>

                  {(bookData.intro.Pokok || bookData.intro.Subject) && (
                    <div className="space-y-2">
                      <span className="text-xs uppercase font-bold tracking-[0.2em] text-[#1C1917]/65 dark:text-white/60 font-sans block select-none">
                        {bookData.intro.Subject ? 'Subject' : 'Pokok'}
                      </span>
                      <h3 className="font-serif font-bold text-2xl sm:text-3xl text-[#1C1917] dark:text-[#F4EFE6] leading-snug tracking-tight">
                        &ldquo;{bookData.intro.Subject || bookData.intro.Pokok}&rdquo;
                      </h3>
                    </div>
                  )}

                  {Object.keys(bookData.intro).some(k => k !== 'Pokok' && k !== 'Subject') && (
                    <div className="pt-5 border-t border-black/5 dark:border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {Object.entries(bookData.intro).map(([k, v]) => {
                        if (k === 'Pokok' || k === 'Subject') return null;

                        // Terjemahan label Mandarin -> Indonesia (tambahkan kalau ada label lain)
                        const LABEL_ID = {
                          '著者': 'Penulis',
                          '著時': 'Waktu Penulisan',
                          '著地': 'Tempat Penulisan',
                          '受者': 'Penerima',
                          '主題': 'Pokok',
                          '要義': 'Inti',
                        };
                        const labelId = LABEL_ID[k];

                        return (
                          <div key={k} className="p-5 sm:p-6 rounded-2xl bg-white/85 dark:bg-white/5 border border-black/5 dark:border-white/10 space-y-2 shadow-2xs">
                            <div className="flex items-baseline gap-2">
                              <span className="text-xs sm:text-[13px] uppercase font-bold text-[#1C1917]/75 dark:text-white/70 tracking-[0.12em] font-sans select-none">
                                {k}
                              </span>
                              {labelId && (
                                <span className="text-xs text-[#1C1917]/55 dark:text-white/50 font-sans select-none">
                                  {labelId}
                                </span>
                              )}
                            </div>
                            <p className="text-base sm:text-[17px] text-[#1C1917] dark:text-[#F4EFE6] font-sans leading-relaxed sm:leading-[1.75]">
                              {typeof v === 'string' ? renderFootnoteTextWithLinks(v, bibleLang) : v}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* Garis Besar Pasal Utama */}
              {(() => {
                const chapterOutlines = getOutlinesList(chapterData?.outlines);
                const hasVerseOutlines = filteredVerses.some(v => getOutlinesList(v.outlines).length > 0);
                if (!showOutlines || chapterOutlines.length === 0 || hasVerseOutlines) return null;

                return (
                  <div className="space-y-2 py-3 text-center px-4">
                    {chapterOutlines.map((otl, idx) => (
                      <h4
                        key={idx}
                        className={`text-xs sm:text-sm md:text-base font-bold tracking-wide leading-relaxed ${themeStyles.outlineText}`}
                      >
                        {getOutlineText(otl)}
                      </h4>
                    ))}
                  </div>
                );
              })()}

              {/* Bar Kontrol Mode Paralel (Pilih Terjemahan Kiri & Kanan - Artistic Animated Dropdown) */}
              {viewMode === 'parallel' && (
                <div className="mb-5 p-2.5 sm:p-3 rounded-3xl bg-[#3B4B34]/[0.06] dark:bg-white/[0.04] border border-[#3B4B34]/15 dark:border-white/10 backdrop-blur-xl flex flex-wrap items-center justify-between gap-2.5 shadow-[0_8px_30px_rgba(0,0,0,0.04)] relative z-30">
                  {openParallelDropdown && (
                    <div className="fixed inset-0 z-30" onClick={() => setOpenParallelDropdown(null)} />
                  )}

                  {/* Dropdown Kiri */}
                  <div className="relative flex items-center gap-2 flex-1 min-w-[140px] z-40">
                    <span className="text-[10px] font-bold uppercase text-[#1C1917]/55 dark:text-zinc-400 tracking-widest shrink-0">Kiri</span>
                    <button
                      type="button"
                      onClick={() => setOpenParallelDropdown(prev => prev === 'left' ? null : 'left')}
                      className="flex-1 flex items-center justify-between gap-2 px-3.5 py-2 text-xs font-sans font-bold rounded-2xl border border-white/80 dark:border-white/15 bg-white/85 dark:bg-zinc-800/85 backdrop-blur-xl text-[#1C1917] dark:text-[#F4EFE6] shadow-xs hover:shadow-md transition-all duration-200 cursor-pointer active:scale-[0.98]"
                    >
                      <span className="truncate">
                        {PARALLEL_TRANSLATIONS.find(t => t.id === parallelLeftLang)?.code} – {PARALLEL_TRANSLATIONS.find(t => t.id === parallelLeftLang)?.name}
                      </span>
                      <ChevronDown className={`w-3.5 h-3.5 opacity-60 shrink-0 transition-transform duration-200 ${openParallelDropdown === 'left' ? 'rotate-180' : ''}`} />
                    </button>

                    {openParallelDropdown === 'left' && (
                      <div className="absolute left-0 top-full mt-2 w-64 sm:w-72 rounded-3xl bg-[#FAF7F2]/95 dark:bg-[#1C1C1E]/95 backdrop-blur-2xl backdrop-saturate-180 border border-white/80 dark:border-white/15 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.3)] p-1.5 space-y-0.5 z-50 animate-in fade-in zoom-in-95 slide-in-from-top-2 duration-200 origin-top-left">
                        {PARALLEL_TRANSLATIONS.map(t => {
                          const isSelected = parallelLeftLang === t.id;
                          return (
                            <button
                              key={t.id}
                              type="button"
                              onClick={() => {
                                setParallelLeftLang(t.id);
                                localStorage.setItem('bible_parallel_left', t.id);
                                setOpenParallelDropdown(null);
                              }}
                              className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-2xl text-left text-xs font-sans transition-all duration-150 cursor-pointer ${isSelected
                                ? 'bg-[#3B4B34] text-[#F4EFE6] font-bold shadow-sm'
                                : 'text-[#1C1917] dark:text-[#F4EFE6] hover:bg-[#3B4B34]/10 dark:hover:bg-white/10 font-medium'
                                }`}
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <span className={`px-2 py-0.5 rounded-lg text-[10px] font-bold tracking-wider shrink-0 ${isSelected ? 'bg-white/20 text-white' : 'bg-[#3B4B34]/10 dark:bg-white/10 text-[#3B4B34] dark:text-emerald-300'
                                  }`}>
                                  {t.code}
                                </span>
                                <span className="truncate">{t.name}</span>
                              </div>
                              {isSelected && <Check className="w-3.5 h-3.5 shrink-0" />}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Tombol Tukar */}
                  <button
                    type="button"
                    onClick={() => {
                      const temp = parallelLeftLang;
                      setParallelLeftLang(parallelRightLang);
                      setParallelRightLang(temp);
                      localStorage.setItem('bible_parallel_left', parallelRightLang);
                      localStorage.setItem('bible_parallel_right', temp);
                      setOpenParallelDropdown(null);
                    }}
                    className="px-3 py-2 rounded-2xl border border-white/80 dark:border-white/15 bg-white/85 dark:bg-zinc-800/85 hover:bg-[#3B4B34] hover:text-[#F4EFE6] text-[#3B4B34] dark:text-emerald-300 transition-all duration-200 shadow-xs cursor-pointer active:scale-95 flex items-center gap-1.5 text-xs font-bold z-40 group"
                    title="Tukar Posisi Terjemahan"
                  >
                    <ArrowLeftRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:rotate-180" />
                    <span className="hidden sm:inline">Tukar</span>
                  </button>

                  {/* Dropdown Kanan */}
                  <div className="relative flex items-center gap-2 flex-1 min-w-[140px] justify-end z-40">
                    <span className="text-[10px] font-bold uppercase text-[#1C1917]/55 dark:text-zinc-400 tracking-widest shrink-0">Kanan</span>
                    <button
                      type="button"
                      onClick={() => setOpenParallelDropdown(prev => prev === 'right' ? null : 'right')}
                      className="flex-1 flex items-center justify-between gap-2 px-3.5 py-2 text-xs font-sans font-bold rounded-2xl border border-white/80 dark:border-white/15 bg-white/85 dark:bg-zinc-800/85 backdrop-blur-xl text-[#1C1917] dark:text-[#F4EFE6] shadow-xs hover:shadow-md transition-all duration-200 cursor-pointer active:scale-[0.98]"
                    >
                      <span className="truncate">
                        {PARALLEL_TRANSLATIONS.find(t => t.id === parallelRightLang)?.code} – {PARALLEL_TRANSLATIONS.find(t => t.id === parallelRightLang)?.name}
                      </span>
                      <ChevronDown className={`w-3.5 h-3.5 opacity-60 shrink-0 transition-transform duration-200 ${openParallelDropdown === 'right' ? 'rotate-180' : ''}`} />
                    </button>

                    {openParallelDropdown === 'right' && (
                      <div className="absolute right-0 top-full mt-2 w-64 sm:w-72 rounded-3xl bg-[#FAF7F2]/95 dark:bg-[#1C1C1E]/95 backdrop-blur-2xl backdrop-saturate-180 border border-white/80 dark:border-white/15 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.3)] p-1.5 space-y-0.5 z-50 animate-in fade-in zoom-in-95 slide-in-from-top-2 duration-200 origin-top-right">
                        {PARALLEL_TRANSLATIONS.map(t => {
                          const isSelected = parallelRightLang === t.id;
                          return (
                            <button
                              key={t.id}
                              type="button"
                              onClick={() => {
                                setParallelRightLang(t.id);
                                localStorage.setItem('bible_parallel_right', t.id);
                                setOpenParallelDropdown(null);
                              }}
                              className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-2xl text-left text-xs font-sans transition-all duration-150 cursor-pointer ${isSelected
                                ? 'bg-[#3B4B34] text-[#F4EFE6] font-bold shadow-sm'
                                : 'text-[#1C1917] dark:text-[#F4EFE6] hover:bg-[#3B4B34]/10 dark:hover:bg-white/10 font-medium'
                                }`}
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <span className={`px-2 py-0.5 rounded-lg text-[10px] font-bold tracking-wider shrink-0 ${isSelected ? 'bg-white/20 text-white' : 'bg-[#3B4B34]/10 dark:bg-white/10 text-[#3B4B34] dark:text-emerald-300'
                                  }`}>
                                  {t.code}
                                </span>
                                <span className="truncate">{t.name}</span>
                              </div>
                              {isSelected && <Check className="w-3.5 h-3.5 shrink-0" />}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Isi Ayat-Ayat */}
              {isLoading ? (
                <div className="py-20 text-center space-y-4 flex flex-col items-center justify-center">
                  <div className="p-6 rounded-[28px] bg-white/70 dark:bg-zinc-900/70 backdrop-blur-xl border border-white/80 dark:border-white/10 shadow-sm flex flex-col items-center space-y-3">
                    <div className="relative w-7 h-7">
                      <div className="w-7 h-7 rounded-full border-2 border-[#3B4B34]/15 dark:border-white/15"></div>
                      <div className="absolute inset-0 w-7 h-7 rounded-full border-2 border-transparent border-t-[#3B4B34] dark:border-t-emerald-400 animate-spin"></div>
                    </div>
                    <p className="text-xs font-sans font-medium text-[#1C1917]/60 dark:text-zinc-400 tracking-wide">
                      {isEnBible ? 'Preparing scripture passage...' : 'Menyiapkan firman Tuhan...'}
                    </p>
                  </div>
                </div>
              ) : filteredVerses.length === 0 ? (
                <div className="py-16 text-center text-slate-400 text-xs">
                  Ayat tidak ditemukan untuk pencarian ini.
                </div>
              ) : (
                <div className="space-y-2">
                  {filteredVerses.map((item, idx) => {
                    const enItem = parallelChapterData?.verses?.find(ev => ev.verse === item.verse);
                    const isBookmarked = isVerseBookmarked(item.verse);
                    const highlightClass = getHighlightStyle(item.verse);
                    const verseOutlines = getOutlinesList(item.outlines);

                    return (
                      <div key={`${bibleLang}-${selectedBookId}-${selectedChapter}-${item.verse}-${idx}`} className="relative">
                        {/* Garis Besar Rohani di atas ayat */}
                        {showOutlines && verseOutlines.length > 0 && (
                          <div className="pt-6 pb-2.5 space-y-1.5 text-center px-4">
                            {verseOutlines.map((otl, oIdx) => (
                              <h4
                                key={oIdx}
                                className={`text-xs sm:text-sm md:text-base font-bold tracking-wide leading-relaxed ${themeStyles.outlineText}`}
                              >
                                {getOutlineText(otl)}
                              </h4>
                            ))}
                          </div>
                        )}

                        {/* Verse Row */}
                        <div
                          id={`verse-${item.verse}`}
                          onClick={() => {
                            const next = activeVerseMenu === item.verse ? null : item.verse;
                            setActiveVerseMenu(next);
                            if (next) {
                              localStorage.setItem('last_bible_verse', String(next));
                            }
                          }}
                          className={`group relative p-2 sm:p-2.5 rounded-xl transition-all duration-300 ease-out cursor-pointer ${highlightedVerse === item.verse
                            ? 'bg-amber-500/20 ring-2 ring-amber-400/80 shadow-md scale-[1.006]'
                            : highlightClass || themeStyles.verseHover
                            }`}
                        >
                          {/* Mode Paralel (Side-by-Side Kiri & Kanan Dinamis) */}
                          {viewMode === 'parallel' ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-6">
                              {/* Kolom Kiri */}
                              <div className="flex items-start gap-2.5">
                                <span className={`shrink-0 w-7 h-7 rounded-lg font-mono text-[10px] sm:text-xs font-extrabold border flex items-center justify-center select-none shadow-2xs ${themeStyles.verseNum}`}>
                                  {item.verse}
                                </span>
                                <div className="flex-1 min-w-0">
                                  <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-zinc-500 block mb-0.5 font-mono">
                                    {getTranslationLabel(parallelLeftLang)}
                                  </span>
                                  <p
                                    className={`leading-relaxed ${themeStyles.text}`}
                                    style={{ fontFamily: activeFontFamily, fontSize: `${fontSize}px`, lineHeight: 1.85 }}
                                  >
                                    {renderVerseText(item, parallelLeftLang)}
                                  </p>
                                </div>
                              </div>

                              {/* Kolom Kanan */}
                              <div className="border-t md:border-t-0 md:border-l border-slate-200 dark:border-zinc-800 pt-2 md:pt-0 md:pl-4 flex items-start gap-2.5">
                                <div className="flex-1 min-w-0">
                                  <span className="text-[10px] uppercase font-bold text-amber-600 dark:text-amber-400 block mb-0.5 font-mono">
                                    {getTranslationLabel(parallelRightLang)}
                                  </span>
                                  <p
                                    className={`leading-relaxed ${themeStyles.text}`}
                                    style={{ fontFamily: activeFontFamily, fontSize: `${fontSize}px`, lineHeight: 1.85 }}
                                  >
                                    {enItem ? renderVerseText(enItem, parallelRightLang) : '—'}
                                  </p>
                                </div>
                              </div>
                            </div>
                          ) : (
                            /* Mode Tunggal (Normal) */
                            item.sub_verses && item.sub_verses.length > 0 ? (
                              <div className="space-y-3">
                                {item.sub_verses.map((sub, sIdx) => (
                                  <div key={sIdx} className="space-y-2">
                                    {showOutlines && sub.outlines && sub.outlines.length > 0 && (
                                      <div className="py-1.5 space-y-1 text-center">
                                        {sub.outlines.map((oText, oIdx) => (
                                          <p key={oIdx} className={`text-sm sm:text-base font-sans font-semibold tracking-tight ${themeStyles.accent}`}>
                                            {oText}
                                          </p>
                                        ))}
                                      </div>
                                    )}
                                    <div className="flex items-start gap-2.5">
                                      <span className={`shrink-0 min-w-[1.75rem] sm:min-w-[2rem] h-7 sm:h-8 px-1.5 rounded-lg sm:rounded-xl font-mono text-[10px] sm:text-xs font-extrabold border flex items-center justify-center select-none shadow-2xs ${themeStyles.verseNum}`}>
                                        {sub.label}
                                      </span>
                                      <div className="flex-1 min-w-0">
                                        <p
                                          className={`leading-relaxed ${themeStyles.text}`}
                                          style={{
                                            fontFamily: activeFontFamily,
                                            fontSize: `${fontSize}px`,
                                            lineHeight: 1.85
                                          }}
                                        >
                                          <span className={highlightClass}>
                                            {renderVerseText({ ...item, text: sub.text, marked_text: sub.marked_text }, bibleLang)}
                                          </span>
                                        </p>
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <div className="flex items-start gap-2.5">
                                <span className={`shrink-0 w-7 h-7 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl font-mono text-[10px] sm:text-xs font-extrabold border flex items-center justify-center select-none shadow-2xs ${themeStyles.verseNum}`}>
                                  {item.verse}
                                </span>
                                <div className="flex-1 min-w-0">
                                  <p
                                    className={`leading-relaxed ${themeStyles.text}`}
                                    style={{
                                      fontFamily: activeFontFamily,
                                      fontSize: `${fontSize}px`,
                                      lineHeight: 1.85
                                    }}
                                  >
                                    <span className={highlightClass}>
                                      {renderVerseText(item, bibleLang)}
                                    </span>
                                  </p>
                                </div>
                              </div>
                            )
                          )}

                          {/* Excerpt Catatan Pribadi (Jika Ada) */}
                          {personalNotes[`${selectedBookId}-${selectedChapter}-${item.verse}`] && (
                            <div
                              onClick={(e) => {
                                e.stopPropagation();
                                setPersonalNoteVerse(item);
                              }}
                              className="mt-2.5 p-2.5 rounded-xl bg-amber-500/10 dark:bg-amber-950/40 border border-amber-300/60 dark:border-amber-800/60 text-xs text-amber-950 dark:text-amber-200 flex items-start gap-2 cursor-pointer hover:bg-amber-500/15 transition shadow-2xs group"
                            >
                              <BookMarked className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                              <div className="flex-1 min-w-0">
                                <span className="font-bold text-[10px] uppercase tracking-wider text-amber-700 dark:text-amber-400 block mb-0.5">
                                  {isEnBible ? 'My Note' : 'Catatan Pribadi'}:
                                </span>
                                <p className="line-clamp-2 leading-relaxed">
                                  {personalNotes[`${selectedBookId}-${selectedChapter}-${item.verse}`].note}
                                </p>
                              </div>
                            </div>
                          )}

                          {/* Floating Micro-Toolbar for Verse (Highlights, Note, Compare, Share, Bookmark, Copy) */}
                          {activeVerseMenu === item.verse && (
                            <div
                              className="mt-2.5 ml-9 sm:ml-10 inline-flex items-center gap-1 sm:gap-1.5 p-1 bg-white dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-full shadow-lg animate-fade-in"
                              onClick={(e) => e.stopPropagation()}
                            >
                              {/* Color Palette */}
                              <button
                                onClick={() => handleSetHighlight(item.verse, 'yellow')}
                                className="w-5 h-5 rounded-full bg-amber-400 hover:scale-110 transition border border-amber-500/50"
                                title={isEnBible ? 'Yellow Highlight' : 'Stabilo Kuning'}
                              />
                              <button
                                onClick={() => handleSetHighlight(item.verse, 'green')}
                                className="w-5 h-5 rounded-full bg-emerald-400 hover:scale-110 transition border border-emerald-500/50"
                                title={isEnBible ? 'Green Highlight' : 'Stabilo Hijau'}
                              />
                              <button
                                onClick={() => handleSetHighlight(item.verse, 'blue')}
                                className="w-5 h-5 rounded-full bg-sky-400 hover:scale-110 transition border border-sky-500/50"
                                title={isEnBible ? 'Blue Highlight' : 'Stabilo Biru'}
                              />
                              <button
                                onClick={() => handleSetHighlight(item.verse, 'rose')}
                                className="w-5 h-5 rounded-full bg-rose-400 hover:scale-110 transition border border-rose-500/50"
                                title={isEnBible ? 'Pink Highlight' : 'Stabilo Merah Muda'}
                              />
                              <button
                                onClick={() => handleSetHighlight(item.verse, null)}
                                className="w-5 h-5 rounded-full bg-slate-200 dark:bg-zinc-700 hover:scale-110 transition flex items-center justify-center text-[10px] font-bold text-slate-600 dark:text-zinc-300"
                                title={isEnBible ? 'Clear Highlight' : 'Hapus Stabilo'}
                              >
                                ✕
                              </button>

                              <div className="w-px h-4 bg-slate-200 dark:bg-zinc-700 mx-0.5" />

                              {/* Personal Note Button */}
                              <button
                                onClick={() => {
                                  setPersonalNoteVerse(item);
                                  setActiveVerseMenu(null);
                                }}
                                className={`p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-zinc-700 transition ${personalNotes[`${selectedBookId}-${selectedChapter}-${item.verse}`]
                                  ? 'text-amber-600 dark:text-amber-400 font-bold'
                                  : 'text-slate-500 dark:text-zinc-400 hover:text-amber-600'
                                  }`}
                                title={isEnBible ? 'Personal Reflection Note' : 'Catatan Renungan Pribadi'}
                              >
                                <FileText className="w-3.5 h-3.5" />
                              </button>

                              {/* Compare ID, TB, EN, KJV, ASV, NET & Scofield Translation */}
                              <button
                                onClick={async () => {
                                  const vNum = item.verse;
                                  let idV = null;
                                  let tbV = null;
                                  let enV = enItem || null;
                                  let kjvV = null;
                                  let asvV = null;
                                  let netV = null;
                                  let scofieldV = null;
                                  let zhV = null;

                                  if (bibleLang === 'id') idV = item;
                                  else if (bibleLang === 'tb') tbV = item;
                                  else if (bibleLang === 'en') enV = item;
                                  else if (bibleLang === 'kjv') kjvV = item;
                                  else if (bibleLang === 'asv') asvV = item;
                                  else if (bibleLang === 'net') netV = item;
                                  else if (bibleLang === 'scofield') scofieldV = item;
                                  else if (bibleLang === 'zh') zhV = item;

                                  const fetches = [];
                                  if (!idV) {
                                    fetches.push(
                                      fetch(`/bible/${selectedBookId}.json?v=${Date.now()}`)
                                        .then(r => r.ok ? r.json() : null)
                                        .then(d => { idV = d?.chapters?.[selectedChapter]?.verses?.find(v => v.verse === vNum); })
                                        .catch(() => { })
                                    );
                                  }
                                  if (!tbV) {
                                    fetches.push(
                                      fetch(`/bible/tb/${selectedBookId}.json?v=${Date.now()}`)
                                        .then(r => r.ok ? r.json() : null)
                                        .then(d => { tbV = d?.chapters?.[selectedChapter]?.verses?.find(v => v.verse === vNum); })
                                        .catch(() => { })
                                    );
                                  }
                                  if (!enV) {
                                    fetches.push(
                                      fetch(`/bible/en/${selectedBookId}.json?v=${Date.now()}`)
                                        .then(r => r.ok ? r.json() : null)
                                        .then(d => { enV = d?.chapters?.[selectedChapter]?.verses?.find(v => v.verse === vNum); })
                                        .catch(() => { })
                                    );
                                  }
                                  if (!kjvV) {
                                    fetches.push(
                                      fetch(`/bible/kjv/${selectedBookId}.json?v=${Date.now()}`)
                                        .then(r => r.ok ? r.json() : null)
                                        .then(d => { kjvV = d?.chapters?.[selectedChapter]?.verses?.find(v => v.verse === vNum); })
                                        .catch(() => { })
                                    );
                                  }
                                  if (!asvV) {
                                    fetches.push(
                                      fetch(`/bible/asv/${selectedBookId}.json?v=${Date.now()}`)
                                        .then(r => r.ok ? r.json() : null)
                                        .then(d => { asvV = d?.chapters?.[selectedChapter]?.verses?.find(v => v.verse === vNum); })
                                        .catch(() => { })
                                    );
                                  }
                                  if (!netV) {
                                    fetches.push(
                                      fetch(`/bible/net/${selectedBookId}.json?v=${Date.now()}`)
                                        .then(r => r.ok ? r.json() : null)
                                        .then(d => { netV = d?.chapters?.[selectedChapter]?.verses?.find(v => v.verse === vNum); })
                                        .catch(() => { })
                                    );
                                  }
                                  if (!scofieldV) {
                                    fetches.push(
                                      fetch(`/bible/scofield/${selectedBookId}.json?v=${Date.now()}`)
                                        .then(r => r.ok ? r.json() : null)
                                        .then(d => { scofieldV = d?.chapters?.[selectedChapter]?.verses?.find(v => v.verse === vNum); })
                                        .catch(() => { })
                                    );
                                  }
                                  if (!zhV) {
                                    fetches.push(
                                      fetch(`/bible/zh/${selectedBookId}.json?v=${Date.now()}`)
                                        .then(r => r.ok ? r.json() : null)
                                        .then(d => { zhV = d?.chapters?.[selectedChapter]?.verses?.find(v => v.verse === vNum); })
                                        .catch(() => { })
                                    );
                                  }

                                  if (fetches.length > 0) {
                                    await Promise.all(fetches);
                                  }

                                  setCompareVerseData({
                                    verseNum: vNum,
                                    idVerse: idV,
                                    tbVerse: tbV,
                                    enVerse: enV,
                                    kjvVerse: kjvV,
                                    asvVerse: asvV,
                                    netVerse: netV,
                                    scofieldVerse: scofieldV,
                                    zhVerse: zhV
                                  });
                                  setActiveVerseMenu(null);
                                }}
                                className="p-1.5 rounded-full text-slate-500 dark:text-zinc-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-zinc-700 transition"
                                title={isEnBible ? 'Compare 8 Bible Translations' : 'Bandingkan Terjemahan (8 Versi)'}
                              >
                                <Columns className="w-3.5 h-3.5" />
                              </button>

                              {/* Share Verse Card Generator */}
                              <button
                                onClick={() => {
                                  setCardModalVerse({
                                    bookId: selectedBookId,
                                    bookName: currentBookInfo.name,
                                    chapter: selectedChapter,
                                    verse: item.verse,
                                    text: item.text
                                  });
                                  setActiveVerseMenu(null);
                                }}
                                className="p-1.5 rounded-full text-slate-500 dark:text-zinc-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-slate-100 dark:hover:bg-zinc-700 transition"
                                title={isEnBible ? 'Share Verse Card' : 'Buat Kartu Ayat Estetik'}
                              >
                                <Share2 className="w-3.5 h-3.5" />
                              </button>

                              <div className="w-px h-4 bg-slate-200 dark:bg-zinc-700 mx-0.5" />

                              {/* Bookmark Toggle */}
                              <button
                                onClick={() => handleToggleBookmark(item.verse, item.text)}
                                className={`p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-zinc-700 transition ${isBookmarked ? 'text-amber-500' : 'text-slate-400 hover:text-slate-600'
                                  }`}
                                title={isBookmarked ? (isEnBible ? 'Remove Bookmark' : 'Hapus Bookmark') : (isEnBible ? 'Bookmark Verse' : 'Tandai Ayat (Bookmark)')}
                              >
                                <Bookmark className="w-3.5 h-3.5 fill-current" />
                              </button>

                              {/* Copy Verse */}
                              <button
                                onClick={() => handleCopyVerse(item.verse, item.text)}
                                className="p-1.5 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-700 transition"
                                title={isEnBible ? 'Copy Verse' : 'Salin Ayat'}
                              >
                                {copiedVerse === item.verse ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
              {/* Malachi to Matthew Transition Card at end of Malachi */}
              {selectedBookId === 'maleakhi' && selectedChapter === 4 && (
                <div className="p-4 sm:p-5 rounded-3xl bg-gradient-to-r from-amber-500/15 via-orange-500/10 to-amber-500/5 border border-amber-300 dark:border-amber-700/60 space-y-2.5 my-4 shadow-2xs">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-800 dark:text-amber-300 flex items-center justify-center shrink-0">
                      <Clock className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="font-extrabold text-sm text-amber-950 dark:text-amber-200">
                        {isEnBible ? 'End of the Old Testament' : 'Akhir Perjanjian Lama'}
                      </h4>
                      <span className="text-[11px] text-[#3B4B34] dark:text-emerald-400 font-serif">
                        From Malachi to Matthew — Masa 400 Tahun Keheningan Profetik
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-stone-700 dark:text-stone-300 leading-relaxed font-serif">
                    {isEnBible
                      ? 'Before reading Matthew, explore the 400 silent years between the Old and New Testaments as explained in the authentic 1917 Scofield Reference Bible.'
                      : 'Sebelum memasuki Injil Matius, pelajari masa 400 tahun keheningan profetik antara Maleakhi dan Matius dalam naskah otentik Scofield 1917.'}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      onClick={() => {
                        setIntroModalInitialTab('malachi_to_matthew');
                        setIsIntroModalOpen(true);
                      }}
                      className="px-3.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-xs flex items-center gap-1.5 cursor-pointer transition"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>{isEnBible ? 'Read "From Malachi to Matthew"' : 'Baca "From Malachi to Matthew"'}</span>
                    </button>
                    <button
                      onClick={() => {
                        setSelectedBookId('matius');
                        setSelectedChapter(1);
                        if (contentRef.current) contentRef.current.scrollTo({ top: 0, behavior: 'instant' });
                      }}
                      className="px-3 py-1.5 rounded-xl bg-white dark:bg-zinc-800 border border-amber-200 dark:border-zinc-700 text-amber-900 dark:text-amber-200 text-xs font-semibold hover:bg-amber-50 dark:hover:bg-zinc-700 transition cursor-pointer"
                    >
                      {isEnBible ? 'Go to Matthew 1 →' : 'Lanjut ke Matius 1 →'}
                    </button>
                  </div>
                </div>
              )}
            </>
          )}

          {/* Navigasi Bawah Pasal */}
          <div className="pt-6 border-t border-[#1C1917]/8 dark:border-white/8 flex items-center justify-between gap-3">
            <button
              onClick={handlePrevChapter}
              className={`px-4 py-2.5 rounded-2xl border border-white/80 dark:border-white/10 bg-white/70 dark:bg-zinc-800/70 backdrop-blur-xl ${themeStyles.text} font-bold text-xs hover:bg-[#3B4B34] hover:text-[#F4EFE6] hover:border-transparent transition flex items-center gap-2 shadow-2xs cursor-pointer`}
            >
              <ChevronLeft className="w-4 h-4" />
              <span className="hidden sm:inline">{isEnBible ? 'Previous Chapter' : 'Pasal Sebelumnya'}</span>
              <span className="sm:hidden">{isEnBible ? 'Prev' : 'Sblm'}</span>
            </button>

            <span className={`text-xs ${themeStyles.secondaryText} font-sans font-semibold tracking-tight tabular-nums hidden sm:inline`}>
              {currentBookInfo.name} {selectedChapter} / {totalChapters}
            </span>

            <button
              onClick={handleNextChapter}
              className="px-4 py-2.5 rounded-2xl bg-[#3B4B34] hover:bg-[#2C3827] text-[#F4EFE6] font-bold text-xs shadow-md shadow-[#3B4B34]/20 transition flex items-center gap-2 cursor-pointer"
            >
              <span className="hidden sm:inline">{isEnBible ? 'Next Chapter' : 'Pasal Berikutnya'}</span>
              <span className="sm:hidden">{isEnBible ? 'Next' : 'Lanjut'}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

        </div>
      </main>

      {/* MODAL 1: PEMILIH KITAB (66 KITAB) */}
      {isBookPickerOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xl flex items-center justify-center p-3 sm:p-5 overflow-y-auto animate-modal-backdrop-in"
          onClick={() => setIsBookPickerOpen(false)}
        >
          <div
            className="bg-[#FAF7F2]/85 dark:bg-[#1C1C1E]/85 backdrop-blur-2xl backdrop-saturate-180 rounded-3xl max-w-4xl w-full p-6 sm:p-8 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.3)] border border-white/80 dark:border-white/15 my-6 space-y-5 max-h-[85vh] flex flex-col animate-modal-card-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between pb-3 border-b border-[#1C1917]/8 dark:border-white/8">
              <div>
                <span className="text-xs sm:text-sm font-bold tracking-[0.25em] text-[#8E9C75] dark:text-emerald-400 uppercase block mb-1">
                  {isEnBible ? 'Canon of Scripture' : 'Katalog Kitab Suci'}
                </span>
                <h3 className="font-bodoni font-bold text-2xl sm:text-3xl text-[#1C1917] dark:text-[#F4EFE6] tracking-tight">
                  {isEnBible ? '66 Complete Books' : '66 Kitab Lengkap'}
                </h3>
              </div>
              <button
                onClick={() => setIsBookPickerOpen(false)}
                className="w-9 h-9 rounded-full bg-white/60 dark:bg-white/15 backdrop-blur-md border border-white/80 dark:border-white/10 hover:bg-white/90 text-[#78716C] hover:text-[#1C1917] dark:hover:text-white transition cursor-pointer flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Tab PL, PB, Scofield & Search */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <div className="flex p-1 bg-white/40 dark:bg-black/30 backdrop-blur-md rounded-full border border-white/60 dark:border-white/10 overflow-x-auto scrollbar-none shadow-inner">
                <button
                  onClick={() => setBookPickerTab('PL')}
                  className={`flex-1 sm:flex-none px-4 sm:px-5 py-2 rounded-full text-xs sm:text-sm font-serif font-bold transition whitespace-nowrap cursor-pointer ${bookPickerTab === 'PL' ? 'bg-[#3B4B34] text-[#F4EFE6] shadow-sm' : 'text-[#78716C] dark:text-zinc-400 hover:text-[#1C1917]'
                    }`}
                >
                  {isEnBible ? 'Old Testament (39)' : 'Perjanjian Lama (39)'}
                </button>
                <button
                  onClick={() => setBookPickerTab('PB')}
                  className={`flex-1 sm:flex-none px-4 sm:px-5 py-2 rounded-full text-xs sm:text-sm font-serif font-bold transition whitespace-nowrap cursor-pointer ${bookPickerTab === 'PB' ? 'bg-[#3B4B34] text-[#F4EFE6] shadow-sm' : 'text-[#78716C] dark:text-zinc-400 hover:text-[#1C1917]'
                    }`}
                >
                  {isEnBible ? 'New Testament (27)' : 'Perjanjian Baru (27)'}
                </button>
                <button
                  onClick={() => setBookPickerTab('SCOFIELD')}
                  className={`flex-1 sm:flex-none px-4 sm:px-5 py-2 rounded-full text-xs sm:text-sm font-serif font-bold transition flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${bookPickerTab === 'SCOFIELD'
                    ? 'bg-[#3B4B34] text-[#F4EFE6] shadow-sm'
                    : 'text-[#78716C] dark:text-zinc-400 hover:text-[#1C1917]'
                    }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{isEnBible ? 'Scofield (6)' : 'Scofield (6)'}</span>
                </button>
                <button
                  onClick={() => {
                    setIsBookPickerOpen(false);
                    setIsTruthChartsOpen(true);
                  }}
                  className="flex-1 sm:flex-none px-4 sm:px-5 py-2 rounded-full text-xs sm:text-sm font-serif font-bold transition flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer text-[#78716C] dark:text-zinc-400 hover:text-[#3B4B34] hover:bg-[#3B4B34]/10"
                  title="22 Bagan Kebenaran Ilahi (LSM Truth Charts)"
                >
                  <Compass className="w-3.5 h-3.5" />
                  <span>{isEnBible ? 'Truth Charts (22)' : 'Bagan (22)'}</span>
                </button>
              </div>

              <div className="relative flex-1 sm:max-w-xs">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={bookSearchQuery}
                  onChange={(e) => setBookSearchQuery(e.target.value)}
                  placeholder={isEnBible ? "Search book or doc..." : "Cari kitab atau dokumen..."}
                  className="w-full pl-9 pr-4 py-2 bg-white/70 dark:bg-zinc-800/70 backdrop-blur-md border border-white/80 dark:border-white/10 rounded-full text-xs sm:text-sm text-[#1C1917] dark:text-[#F4EFE6] focus:outline-hidden focus:ring-2 focus:ring-[#3B4B34]/20 shadow-2xs"
                />
              </div>
            </div>

            {/* Grid Kitab / Dokumen Scofield */}
            <div className="overflow-y-auto pr-1 flex-1">
              {bookPickerTab === 'SCOFIELD' ? (
                <div className="space-y-3">
                  <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-300/80 dark:border-amber-800/60 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <Sparkles className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" />
                      <span className="text-xs font-bold text-amber-950 dark:text-amber-200">
                        The Scofield Reference Bible 1917 — Oxford University Press Documents
                      </span>
                    </div>
                    <span className="text-[11px] font-mono text-amber-800/80 dark:text-amber-400 hidden sm:inline">
                      6 Dokumen Otentik
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {SCOFIELD_DOCS
                      .filter(d =>
                        !bookSearchQuery ||
                        d.title.toLowerCase().includes(bookSearchQuery.toLowerCase()) ||
                        d.titleId.toLowerCase().includes(bookSearchQuery.toLowerCase()) ||
                        d.desc.toLowerCase().includes(bookSearchQuery.toLowerCase())
                      )
                      .map(doc => {
                        const IconComp = doc.icon;
                        return (
                          <div
                            key={doc.id}
                            onClick={() => {
                              setIsBookPickerOpen(false);
                              setIntroModalInitialTab(doc.id);
                              setIsIntroModalOpen(true);
                            }}
                            className="p-4 rounded-2xl border border-amber-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900/90 hover:border-amber-500 hover:shadow-md transition-all cursor-pointer flex flex-col justify-between group space-y-2.5"
                          >
                            <div className="flex items-start gap-3">
                              <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                                <IconComp className="w-5 h-5" />
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center justify-between gap-1.5">
                                  <h5 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-zinc-100 group-hover:text-amber-700 dark:group-hover:text-amber-400 leading-tight">
                                    {doc.title}
                                  </h5>
                                  <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-amber-600 group-hover:translate-x-0.5 transition-transform shrink-0" />
                                </div>
                                <span className="text-[10px] font-mono text-amber-700 dark:text-amber-400 font-semibold block mt-0.5">
                                  {doc.badge}
                                </span>
                              </div>
                            </div>
                            <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                              {isEnBible ? doc.descEn : doc.desc}
                            </p>
                            <div className="pt-2 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between text-[11px] text-amber-700 dark:text-amber-400 font-bold">
                              <span>{isEnBible ? 'Read Document' : 'Buka & Baca'}</span>
                              <span>→</span>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {/* Pentateuch Banner on Old Testament Tab */}
                  {bookPickerTab === 'PL' && !bookSearchQuery && (
                    <div className="p-3 sm:p-3.5 rounded-2xl bg-gradient-to-r from-amber-500/15 via-orange-500/10 to-amber-500/5 border border-amber-300 dark:border-amber-700/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 shadow-2xs">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl bg-amber-500/25 text-amber-800 dark:text-amber-300 flex items-center justify-center shrink-0">
                          <Compass className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-extrabold text-xs text-amber-950 dark:text-amber-200">The Pentateuch</span>
                            <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded-md bg-amber-200/80 dark:bg-amber-900/60 text-amber-900 dark:text-amber-300">Scofield 1917</span>
                          </div>
                          <p className="text-[11px] text-stone-600 dark:text-stone-300 leading-tight">
                            {isEnBible
                              ? 'Introductory treatise to the Five Books of Moses (Genesis–Deuteronomy)'
                              : 'Pengantar 5 Kitab Taurat Musa (Kejadian–Ulangan)'}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                        <button
                          onClick={() => {
                            setIsBookPickerOpen(false);
                            setIntroModalInitialTab('pentateuch');
                            setIsIntroModalOpen(true);
                          }}
                          className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-2xs flex items-center gap-1.5 cursor-pointer transition"
                        >
                          <BookOpen className="w-3.5 h-3.5" />
                          <span>{isEnBible ? 'Read Pentateuch' : 'Baca Pentateuch'}</span>
                        </button>
                        <button
                          onClick={() => setBookPickerTab('SCOFIELD')}
                          className="px-2.5 py-1.5 rounded-xl bg-white dark:bg-zinc-800 border border-amber-200 dark:border-zinc-700 text-amber-900 dark:text-amber-200 text-xs font-semibold hover:bg-amber-50 dark:hover:bg-zinc-700 transition cursor-pointer"
                        >
                          {isEnBible ? '6 Scofield Docs →' : '6 Dokumen →'}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* The Four Gospels & Malachi-to-Matthew Banner on New Testament Tab */}
                  {bookPickerTab === 'PB' && !bookSearchQuery && (
                    <div className="p-3 sm:p-3.5 rounded-2xl bg-gradient-to-r from-amber-500/15 via-orange-500/10 to-amber-500/5 border border-amber-300 dark:border-amber-700/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 shadow-2xs mb-1">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl bg-amber-500/25 text-amber-800 dark:text-amber-300 flex items-center justify-center shrink-0">
                          <BookOpen className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-extrabold text-xs text-amber-950 dark:text-amber-200">The Four Gospels</span>
                            <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded-md bg-amber-200/80 dark:bg-amber-900/60 text-amber-900 dark:text-amber-300">Scofield 1917</span>
                          </div>
                          <p className="text-[11px] text-stone-600 dark:text-stone-300 leading-tight">
                            {isEnBible
                              ? 'General introduction to the Evangelical record & 7 principles'
                              : 'Pengantar 4 Injil (Matius, Markus, Lukas, Yohanes) & masa 400 tahun'}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                        <button
                          onClick={() => {
                            setIsBookPickerOpen(false);
                            setIntroModalInitialTab('four_gospels');
                            setIsIntroModalOpen(true);
                          }}
                          className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-2xs flex items-center gap-1.5 cursor-pointer transition"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>The Four Gospels</span>
                        </button>
                        <button
                          onClick={() => {
                            setIsBookPickerOpen(false);
                            setIntroModalInitialTab('malachi_to_matthew');
                            setIsIntroModalOpen(true);
                          }}
                          className="px-2.5 py-1.5 rounded-xl bg-white dark:bg-zinc-800 border border-amber-200 dark:border-zinc-700 text-amber-900 dark:text-amber-200 text-xs font-semibold hover:bg-amber-50 dark:hover:bg-zinc-700 transition cursor-pointer"
                        >
                          Maleakhi ke Matius →
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Matching Scofield doc banner if search query matches */}
                  {bookSearchQuery && (
                    SCOFIELD_DOCS.filter(d =>
                      d.title.toLowerCase().includes(bookSearchQuery.toLowerCase()) ||
                      d.titleId.toLowerCase().includes(bookSearchQuery.toLowerCase()) ||
                      d.desc.toLowerCase().includes(bookSearchQuery.toLowerCase())
                    ).length > 0 && (
                      <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-xs font-bold text-amber-900 dark:text-amber-300">
                          <Sparkles className="w-4 h-4 text-amber-600" />
                          <span>Ditemukan dokumen Scofield yang cocok</span>
                        </div>
                        <button
                          onClick={() => setBookPickerTab('SCOFIELD')}
                          className="text-xs font-bold text-amber-700 dark:text-amber-400 hover:underline cursor-pointer"
                        >
                          Buka Tab Scofield →
                        </button>
                      </div>
                    )
                  )}

                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-3.5">
                    {books
                      .filter(b => b.testament === bookPickerTab)
                      .filter(b => b.name.toLowerCase().includes(bookSearchQuery.toLowerCase()) || (b.name_id && b.name_id.toLowerCase().includes(bookSearchQuery.toLowerCase())))
                      .map(b => (
                        <button
                          key={b.id}
                          onClick={() => {
                            setSelectedBookId(b.id);
                            setPickingChapter(1);
                            setChapterVersePickerStep('chapter');
                            setIsBookPickerOpen(false);
                            setTimeout(() => {
                              setIsChapterPickerOpen(true);
                            }, 120);
                          }}
                          className={`p-3.5 sm:p-4 rounded-2xl border text-left transition flex items-center justify-between cursor-pointer ${selectedBookId === b.id
                            ? 'border-transparent bg-[#3B4B34] text-[#F4EFE6] dark:bg-emerald-700 font-bold shadow-md shadow-[#3B4B34]/20'
                            : 'border border-white/80 dark:border-white/10 bg-white/70 hover:bg-white/95 dark:bg-white/5 dark:hover:bg-white/15 backdrop-blur-md text-[#1C1917] dark:text-[#F4EFE6] shadow-[0_2px_8px_rgba(0,0,0,0.03)] hover:shadow-xs'
                            }`}
                        >
                          <div className="min-w-0 pr-1">
                            <h5 className="text-sm sm:text-base font-serif font-bold leading-snug tracking-normal truncate">
                              {b.name}
                            </h5>
                            {b.name_id && isEnBible && (
                              <span className="text-xs font-semibold text-[#8E9C75] dark:text-emerald-400 block mt-0.5 truncate">
                                {b.name_id}
                              </span>
                            )}
                            <span className="text-xs font-sans font-medium text-[#78716C] dark:text-zinc-400 mt-1 block tabular-nums">
                              {b.chapters_count} {isEnBible ? 'chs' : 'pasal'}
                            </span>
                          </div>
                          <ChevronRight className="w-4 h-4 opacity-40 shrink-0" />
                        </button>
                      ))}

                    {/* From Malachi to Matthew card placed at the very end of Old Testament */}
                    {bookPickerTab === 'PL' && !bookSearchQuery && (
                      <div className="col-span-2 sm:col-span-3 md:col-span-4 p-3.5 rounded-2xl bg-gradient-to-r from-amber-500/15 via-orange-500/10 to-amber-500/5 border border-amber-300 dark:border-amber-700/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 shadow-2xs mt-2">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-xl bg-amber-500/25 text-amber-800 dark:text-amber-300 flex items-center justify-center shrink-0">
                            <Clock className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-extrabold text-xs text-amber-950 dark:text-amber-200">
                                {bibleLang === 'en' || bibleLang === 'scofield' ? 'From Malachi to Matthew' : 'Dari Maleakhi ke Matius'}
                              </span>
                              <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded-md bg-amber-200/80 dark:bg-amber-900/60 text-amber-900 dark:text-amber-300">
                                Masa 400 Tahun
                              </span>
                            </div>
                            <p className="text-[11px] text-stone-600 dark:text-stone-300 leading-tight">
                              {bibleLang === 'en' || bibleLang === 'scofield'
                                ? 'The 400 silent years between the Testaments (Persian, Grecian, Maccabean, Roman)'
                                : 'Jembatan sejarah & rohani masa 400 tahun keheningan profetik menuju kelahiran Kristus'}
                            </p>
                          </div>
                        </div>
                        <button
                          onClick={() => {
                            setIsBookPickerOpen(false);
                            setIntroModalInitialTab('malachi_to_matthew');
                            setIsIntroModalOpen(true);
                          }}
                          className="px-3.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-2xs flex items-center gap-1.5 cursor-pointer transition shrink-0 w-full sm:w-auto justify-center"
                        >
                          <BookOpen className="w-3.5 h-3.5" />
                          <span>{bibleLang === 'en' || bibleLang === 'scofield' ? 'Read Document' : 'Buka Pengantar'}</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: PEMILIH PASAL & AYAT TUNGGAL (SEAMLESS 2-STEP — APPLE IOS SHEET SPEC) */}
      {isChapterPickerOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xl flex items-end sm:items-center justify-center p-0 sm:p-5 overflow-y-auto animate-modal-backdrop-in"
          onClick={() => setIsChapterPickerOpen(false)}
        >
          <div
            className="bg-[#FAF7F2]/85 dark:bg-[#1C1C1E]/85 backdrop-blur-2xl backdrop-saturate-180 rounded-t-[32px] sm:rounded-[32px] max-w-lg w-full p-6 sm:p-7 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.3)] border border-white/80 dark:border-white/15 my-0 sm:my-6 space-y-4 max-h-[88vh] flex flex-col animate-modal-card-in"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Apple iOS Drag Grabber Bar */}
            <div className="w-10 h-1 rounded-full bg-[#1C1917]/20 dark:bg-white/25 mx-auto -mt-1 mb-1 shrink-0" />

            {/* Header Modal */}
            <div className="flex items-start justify-between pb-3 border-b border-[#1C1917]/8 dark:border-white/8">
              <div>
                <span className="text-[11px] font-sans font-bold tracking-[0.25em] text-[#8E9C75] dark:text-emerald-400 uppercase block mb-1">
                  {chapterVersePickerStep === 'chapter'
                    ? (bibleLang === 'en' ? 'Step 1 — Select Chapter' : 'Langkah 1 — Pilih Pasal')
                    : (bibleLang === 'en' ? 'Step 2 — Select Verse' : 'Langkah 2 — Pilih Ayat')}
                </span>
                <h3 className="font-serif font-bold text-2xl sm:text-3xl text-[#1C1917] dark:text-[#F4EFE6] tracking-tight leading-tight">
                  {currentBookInfo.name} {chapterVersePickerStep === 'verse' ? <span className="font-serif font-semibold tracking-tight text-xl sm:text-2xl text-[#1C1917]/75 dark:text-[#F4EFE6]/80">— Pasal {pickingChapter}</span> : ''}
                </h3>
              </div>

              <div className="flex items-center gap-2">
                {/* Apple iOS Segmented Control */}
                <div className="flex items-center p-0.5 rounded-[12px] bg-white/40 dark:bg-black/30 backdrop-blur-md border border-white/60 dark:border-white/10 shadow-inner">
                  <button
                    type="button"
                    onClick={() => setChapterVersePickerStep('chapter')}
                    className={`px-3.5 py-1 rounded-[10px] text-xs font-sans font-semibold transition-all duration-150 cursor-pointer ${chapterVersePickerStep === 'chapter'
                      ? 'bg-white/90 dark:bg-white/20 text-[#1C1917] dark:text-white shadow-[0_2px_8px_rgba(0,0,0,0.08)] font-bold'
                      : 'text-[#1C1917]/70 dark:text-white/70 hover:text-[#1C1917] dark:hover:text-white'
                      }`}
                  >
                    {bibleLang === 'en' ? 'Chapter' : 'Pasal'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setChapterVersePickerStep('verse')}
                    className={`px-3.5 py-1 rounded-[10px] text-xs font-sans font-semibold transition-all duration-150 cursor-pointer ${chapterVersePickerStep === 'verse'
                      ? 'bg-white/90 dark:bg-white/20 text-[#1C1917] dark:text-white shadow-[0_2px_8px_rgba(0,0,0,0.08)] font-bold'
                      : 'text-[#1C1917]/70 dark:text-white/70 hover:text-[#1C1917] dark:hover:text-white'
                      }`}
                  >
                    {bibleLang === 'en' ? 'Verse' : 'Ayat'}
                  </button>
                </div>

                {/* Apple iOS Circular Close Button */}
                <button
                  type="button"
                  onClick={() => setIsChapterPickerOpen(false)}
                  className="w-8 h-8 rounded-full bg-white/60 dark:bg-white/15 backdrop-blur-md border border-white/80 dark:border-white/10 hover:bg-white/90 text-[#1C1917]/70 dark:text-white/70 flex items-center justify-center transition cursor-pointer active:scale-95 shrink-0"
                  title="Tutup"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Content: Step 1 Chapter */}
            {chapterVersePickerStep === 'chapter' ? (
              <div className="space-y-3 flex-1 flex flex-col min-h-0">
                <p className="text-xs text-[#78716C] dark:text-zinc-400 font-sans">
                  {bibleLang === 'en'
                    ? 'Select a chapter to pick verse or read:'
                    : 'Pilih nomor pasal untuk langsung memilih ayat:'}
                </p>
                <div className="overflow-y-auto pr-1 flex-1 no-scrollbar">
                  <div className="grid grid-cols-5 sm:grid-cols-6 gap-2.5">
                    {Array.from({ length: totalChapters }, (_, i) => i + 1).map(chapNum => (
                      <button
                        key={chapNum}
                        type="button"
                        onClick={() => {
                          setPickingChapter(chapNum);
                          setChapterVersePickerStep('verse');
                        }}
                        style={{ transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)' }}
                        className={`h-12 sm:h-13 rounded-2xl text-lg sm:text-xl font-serif font-semibold tracking-normal tabular-nums transition-all duration-300 flex items-center justify-center cursor-pointer active:scale-[0.94] ${selectedChapter === chapNum
                          ? 'border-transparent bg-[#3B4B34] text-[#F4EFE6] dark:bg-emerald-600 dark:text-white shadow-[0_6px_18px_rgba(59,75,52,0.35)] scale-[1.03] font-bold'
                          : 'border border-white/80 dark:border-white/10 bg-white/70 hover:bg-white/95 dark:bg-white/5 dark:hover:bg-white/15 backdrop-blur-md text-[#1C1917] dark:text-zinc-100 shadow-[0_2px_8px_rgba(0,0,0,0.03)] hover:shadow-sm hover:-translate-y-0.5'
                          }`}
                        title={`Pasal ${chapNum}`}
                      >
                        {chapNum}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              /* Content: Step 2 Verse */
              <div className="space-y-3 flex-1 flex flex-col min-h-0">
                <div className="flex items-center justify-between gap-2 flex-wrap pb-1">
                  <button
                    type="button"
                    onClick={() => setChapterVersePickerStep('chapter')}
                    className="h-8 px-3.5 rounded-full bg-white/60 dark:bg-white/10 hover:bg-white/90 dark:hover:bg-white/20 backdrop-blur-md border border-white/80 dark:border-white/10 text-xs font-sans font-semibold text-[#1C1917] dark:text-[#F4EFE6] flex items-center gap-1.5 transition-all duration-150 cursor-pointer active:scale-95 shadow-2xs"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>{bibleLang === 'en' ? 'Back to Chapters' : 'Ganti Pasal'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSelectFullChapterFromPicker(pickingChapter)}
                    className="h-8 px-4 rounded-full bg-[#3B4B34] hover:bg-[#2C3827] text-[#F4EFE6] text-xs font-sans font-semibold transition-all duration-150 flex items-center gap-1.5 cursor-pointer shadow-[0_2px_10px_rgba(59,75,52,0.3)] active:scale-95"
                  >
                    <span>{bibleLang === 'en' ? `Read Full Chapter ${pickingChapter}` : `Baca Seluruh Pasal ${pickingChapter}`}</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="overflow-y-auto pr-1 flex-1 no-scrollbar">
                  <div className="grid grid-cols-5 sm:grid-cols-6 gap-2.5">
                    {pickingChapterVerses.map(vNum => (
                      <button
                        key={vNum}
                        type="button"
                        onClick={() => handleSelectVerseFromPicker(vNum)}
                        style={{ transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)' }}
                        className="h-11 sm:h-12 rounded-xl border border-white/80 dark:border-white/10 bg-white/70 hover:bg-[#3B4B34] hover:text-[#F4EFE6] dark:bg-white/5 dark:hover:bg-emerald-600 dark:hover:text-white backdrop-blur-md text-[#1C1917] dark:text-zinc-100 text-base sm:text-lg font-serif font-semibold tracking-normal tabular-nums transition-all duration-300 flex items-center justify-center shadow-[0_2px_6px_rgba(0,0,0,0.03)] hover:shadow-sm hover:-translate-y-0.5 cursor-pointer active:scale-[0.94]"
                        title={`Ayat ${vNum}`}
                      >
                        {vNum}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODAL 3: POPOVER CATATAN KAKI CEPAT (DENGAN RUJUKAN SILANG INTERAKTIF) */}
      {activeFootnotePopup && (
        <div
          className={`fixed inset-0 z-50 bg-black/40 backdrop-blur-xl flex items-center justify-center p-3 sm:p-5 ${isClosingFootnote ? 'animate-modal-backdrop-out' : 'animate-modal-backdrop-in'
            }`}
          onClick={handleCloseFootnote}
        >
          <div
            className={`bg-[#FAF7F2]/95 dark:bg-[#1C1C1E]/95 backdrop-blur-2xl backdrop-saturate-180 rounded-[32px] max-w-lg w-full p-6 sm:p-7 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.3)] border border-white/80 dark:border-white/15 space-y-4 max-h-[85vh] flex flex-col ${isClosingFootnote ? 'animate-modal-card-out' : 'animate-modal-card-in'
              }`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Apple Drag Grabber Bar */}
            <div className="w-10 h-1 rounded-full bg-[#1C1917]/20 dark:bg-white/25 mx-auto -mt-1 mb-1 shrink-0" />

            {/* Header Modal */}
            <div className="flex items-center justify-between pb-3.5 border-b border-[#1C1917]/8 dark:border-white/8">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="px-3 py-1 rounded-full bg-[#3B4B34]/10 dark:bg-emerald-500/15 text-[#3B4B34] dark:text-emerald-400 border border-[#3B4B34]/20 font-sans font-bold text-[11px] tracking-wider uppercase shrink-0">
                  {activeFootnotePopup.lang === 'en' ? `Note ${activeFootnotePopup.noteIdx}` : `Catatan ${activeFootnotePopup.noteIdx}`}
                </span>
                <h3 className="font-sans font-bold text-xl sm:text-2xl text-[#1C1917] dark:text-[#F4EFE6] tracking-tight truncate">
                  {activeFootnotePopup.lang === 'en' ? (currentBookInfo.nameEn || currentBookInfo.name) : currentBookInfo.name} {selectedChapter}:{activeFootnotePopup.verse}
                </h3>
              </div>
              <button
                type="button"
                onClick={handleCloseFootnote}
                className="w-8 h-8 rounded-full bg-white/60 dark:bg-white/15 backdrop-blur-md border border-white/80 dark:border-white/10 hover:bg-white/90 text-[#1C1917]/70 dark:text-white/70 flex items-center justify-center transition cursor-pointer active:scale-95 shrink-0"
                title="Tutup"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Keyword Banner */}
            {activeFootnotePopup.keyword && (
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-2xl bg-white/70 dark:bg-zinc-800/70 backdrop-blur-md border border-white/80 dark:border-white/10 shadow-[0_2px_8px_rgba(0,0,0,0.03)] text-xs text-[#78716C] dark:text-zinc-300 font-sans self-start">
                <span className="text-[10px] uppercase font-bold tracking-wider text-[#8E9C75] dark:text-emerald-400">
                  {activeFootnotePopup.lang === 'en' ? 'Word / Phrase:' : 'Kata / Frasa:'}
                </span>
                <span className="font-sans font-bold text-[#1C1917] dark:text-[#F4EFE6] text-sm">
                  {activeFootnotePopup.keyword}
                </span>
              </div>
            )}

            {/* Footnote Text Content */}
            <div className="overflow-y-auto pr-1 flex-1 py-1">
              <div
                className="text-sm sm:text-base leading-relaxed text-[#1C1917] dark:text-[#F4EFE6] whitespace-pre-line font-sans font-normal selection:bg-[#3B4B34]/15"
                style={{
                  lineHeight: 1.75
                }}
              >
                {renderFootnoteTextWithLinks(activeFootnotePopup.text, activeFootnotePopup.lang || bibleLang)}
              </div>

              {/* Tabel 出處 | 結果 untuk 串珠 (Rujukan Silang Mandarin) */}
              {String(activeFootnotePopup.noteIdx).startsWith('串') && (
                <div className="mt-4">
                  {isLoadingCrossRefs ? (
                    <div className="text-xs text-[#78716C] dark:text-zinc-400 py-2">Memuat ayat rujukan...</div>
                  ) : crossRefRows.length > 0 && (
                    <div className="rounded-xl border border-purple-300/70 dark:border-purple-700/50 overflow-hidden text-xs sm:text-sm">
                      <div className="grid grid-cols-[88px_1fr] bg-purple-50/90 dark:bg-purple-950/50 text-purple-900 dark:text-purple-200 font-bold border-b border-purple-200 dark:border-purple-800/60">
                        <div className="px-2.5 py-1.5 border-r border-purple-200 dark:border-purple-800/60">出處</div>
                        <div className="px-2.5 py-1.5">結果</div>
                      </div>
                      <div className="divide-y divide-purple-100 dark:divide-purple-900/40 bg-white/80 dark:bg-zinc-900/60">
                        {crossRefRows.map((row, rIdx) => (
                          <div key={rIdx} className="grid grid-cols-[88px_1fr]">
                            <button
                              type="button"
                              onClick={() => {
                                handleCloseFootnote();
                                setSelectedBookId(row.bookId);
                                setSelectedChapter(row.chapter);
                                setHighlightedVerse(row.verse);
                              }}
                              className="px-2.5 py-2 border-r border-purple-100 dark:border-purple-900/40 text-sky-600 dark:text-sky-400 hover:underline font-semibold text-left cursor-pointer shrink-0"
                            >
                              {row.label}
                            </button>
                            <div className="px-2.5 py-2 text-[#1C1917] dark:text-zinc-200 leading-relaxed">
                              {row.text}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Footer Buttons */}
            <div className="pt-3.5 border-t border-[#1C1917]/8 dark:border-white/8 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const bookName = activeFootnotePopup.lang === 'en' ? (currentBookInfo.nameEn || currentBookInfo.name) : currentBookInfo.name;
                    const label = activeFootnotePopup.lang === 'en' ? 'Note' : 'Catatan';
                    const copyText = `${bookName} ${selectedChapter}:${activeFootnotePopup.verse} [${label} ${activeFootnotePopup.noteIdx}${activeFootnotePopup.keyword ? ` - ${activeFootnotePopup.keyword}` : ''}]:\n${activeFootnotePopup.text}`;
                    navigator.clipboard.writeText(copyText);
                    alert(activeFootnotePopup.lang === 'en' ? 'Footnote copied to clipboard!' : 'Catatan kaki berhasil disalin!');
                  }}
                  className="px-4 py-2 rounded-full border border-white/80 dark:border-white/10 bg-white/70 dark:bg-zinc-800/70 backdrop-blur-xl hover:bg-white text-xs font-sans font-semibold flex items-center gap-1.5 text-[#1C1917] dark:text-zinc-200 transition cursor-pointer shadow-2xs"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{activeFootnotePopup.lang === 'en' ? 'Copy Note' : 'Salin Catatan'}</span>
                </button>

                {(activeFootnotePopup.keyword?.toLowerCase().includes('malachi to matthew') || activeFootnotePopup.text?.toLowerCase().includes('from malachi to matthew')) && (
                  <button
                    type="button"
                    onClick={() => {
                      setIntroModalInitialTab('malachi_to_matthew');
                      setIsIntroModalOpen(true);
                      handleCloseFootnote();
                    }}
                    className="px-4 py-2 rounded-full bg-[#3B4B34]/15 border border-[#3B4B34]/30 hover:bg-[#3B4B34]/25 text-[#3B4B34] dark:text-emerald-400 text-xs font-sans font-semibold transition flex items-center gap-1.5 cursor-pointer shadow-2xs"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Buka Risalah Lengkap</span>
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={handleCloseFootnote}
                className="px-5 py-2 rounded-full bg-[#3B4B34] hover:bg-[#2C3827] text-[#F4EFE6] text-xs font-sans font-semibold shadow-md shadow-[#3B4B34]/20 transition cursor-pointer active:scale-95"
              >
                {activeFootnotePopup.lang === 'en' ? 'Close' : 'Tutup'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 4: PENGANTAR KITAB LENGKAP */}
      <BibleIntroModal
        isOpen={isIntroModalOpen}
        onClose={() => setIsIntroModalOpen(false)}
        bookData={bookData}
        bibleLang={bibleLang}
        initialTab={introModalInitialTab}
      />

      {/* MODAL 5: AYAT TERSIMPAN & BOOKMARK */}
      <BibleBookmarksModal
        isOpen={isBookmarksModalOpen}
        onClose={() => setIsBookmarksModalOpen(false)}
        bookmarks={bookmarks}
        onRemoveBookmark={handleRemoveBookmark}
        onSelectBookmark={handleSelectBookmarkOrSearchResult}
        bibleLang={bibleLang}
      />

      {/* MODAL 6: PENCARIAN GLOBAL 66 KITAB */}
      <BibleGlobalSearchModal
        isOpen={isGlobalSearchOpen}
        onClose={() => setIsGlobalSearchOpen(false)}
        books={books}
        currentBookId={selectedBookId}
        bibleLang={bibleLang}
        onSelectResult={handleSelectBookmarkOrSearchResult}
      />

      {/* MODAL 7: PREVIEW RUJUKAN SILANG DARI CATATAN KAKI */}
      <BibleRefPreviewModal
        isOpen={Boolean(previewReference)}
        referenceText={typeof previewReference === 'object' ? previewReference?.text : previewReference}
        onClose={() => setPreviewReference(null)}
        bibleLang={typeof previewReference === 'object' ? (previewReference?.lang || bibleLang) : bibleLang}
        books={books}
        fontSize={fontSize}
        fontFamily={activeFontFamily}
        onJumpToPassage={handleSelectBookmarkOrSearchResult}
      />

      {/* MODAL 9: SHARE VERSE CARD GENERATOR */}
      <BibleVerseCardModal
        isOpen={Boolean(cardModalVerse)}
        onClose={() => setCardModalVerse(null)}
        verseData={cardModalVerse}
        bibleLang={bibleLang}
      />

      {/* MODAL 10: TULIS/EDIT CATATAN RENUNGAN PRIBADI */}
      <BiblePersonalNoteModal
        isOpen={Boolean(personalNoteVerse)}
        onClose={() => setPersonalNoteVerse(null)}
        verseData={personalNoteVerse ? {
          bookId: selectedBookId,
          bookName: currentBookInfo.name,
          chapter: selectedChapter,
          verse: personalNoteVerse.verse,
          text: personalNoteVerse.text
        } : null}
        initialNote={personalNoteVerse ? personalNotes[`${selectedBookId}-${selectedChapter}-${personalNoteVerse.verse}`]?.note || '' : ''}
        onSaveNote={handleSavePersonalNote}
        onDeleteNote={handleDeletePersonalNote}
        bibleLang={bibleLang}
      />

      {/* MODAL 11: DAFTAR SEMUA CATATAN RENUNGAN PRIBADI */}
      <BibleNotesListModal
        isOpen={isNotesListModalOpen}
        onClose={() => setIsNotesListModalOpen(false)}
        notes={personalNotes}
        onSelectNote={handleSelectBookmarkOrSearchResult}
        onDeleteNote={handleDeletePersonalNote}
        bibleLang={bibleLang}
      />

      {/* MODAL 12: QUICK VERSE COMPARE ID, EN & SCOFIELD */}
      <BibleVerseCompareModal
        isOpen={Boolean(compareVerseData)}
        onClose={() => setCompareVerseData(null)}
        verseNum={compareVerseData?.verseNum}
        bookName={currentBookInfo.name}
        bookNameEn={currentBookInfo.nameEn || currentBookInfo.name}
        chapter={selectedChapter}
        idVerse={compareVerseData?.idVerse}
        tbVerse={compareVerseData?.tbVerse}
        enVerse={compareVerseData?.enVerse}
        kjvVerse={compareVerseData?.kjvVerse}
        asvVerse={compareVerseData?.asvVerse}
        netVerse={compareVerseData?.netVerse}
        scofieldVerse={compareVerseData?.scofieldVerse}
        zhVerse={compareVerseData?.zhVerse}
        bibleLang={bibleLang}
      />

      {/* MODAL 13: SCOFIELD TOPICAL INDEX */}
      <BibleScofieldIndexModal
        isOpen={isScofieldIndexOpen}
        onClose={() => setIsScofieldIndexOpen(false)}
        onSelectReference={handleSelectScofieldReference}
        bibleLang={bibleLang}
      />

      {/* MODAL 14: 22 BAGAN KEBENARAN ILAHI (LSM TRUTH CHARTS) */}
      <BibleTruthChartsModal
        isOpen={isTruthChartsOpen}
        onClose={() => setIsTruthChartsOpen(false)}
        bibleLang={bibleLang}
        onOpenBook={onOpenBook}
        allBooks={allBooks}
        onOpenLibrary={onOpenLibrary}
      />

    </div>
  );
}