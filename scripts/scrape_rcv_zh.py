import urllib.request
import json
import os
import time
from concurrent.futures import ThreadPoolExecutor, as_completed

BASE_URL = 'https://www.recoveryversion.com.tw'
HEADERS = {'User-Agent': 'Mozilla/5.0', 'Referer': 'https://www.recoveryversion.com.tw/'}
OUT_DIR = os.path.join('public', 'bible', 'zh')
os.makedirs(OUT_DIR, exist_ok=True)

ZH_BOOK_NAMES = [
    "創世記", "出埃及記", "利未記", "民數記", "申命記", "約書亞記", "士師記", "路得記",
    "撒母耳記上", "撒母耳記下", "列王紀上", "列王紀下", "歷代志上", "歷代志下", "以斯拉記", "尼希米記",
    "以斯帖記", "約伯記", "詩篇", "箴言", "傳道書", "雅歌", "以賽亞書", "耶利米書",
    "耶利米哀歌", "以西結書", "但以理書", "何西阿書", "約珥書", "阿摩司書", "俄巴底亞書", "約拿書",
    "彌迦書", "那鴻書", "哈巴谷書", "西番雅書", "哈該書", "撒迦利亞書", "瑪拉基書",
    "馬太福音", "馬可福音", "路加福音", "約翰福音", "使徒行傳", "羅馬書", "哥林多前書", "哥林多後書",
    "加拉太書", "以弗所書", "腓立比書", "歌羅西書", "帖撒羅尼迦前書", "帖撒羅尼迦後書", "提摩太前書", "提摩太後書",
    "提多書", "腓利門書", "希伯來書", "雅各書", "彼得前書", "彼得後書", "約翰一書", "約翰二書",
    "約翰三書", "猶大書", "啟示錄"
]

def fetch_json(path, retries=3):
    for attempt in range(retries):
        try:
            req = urllib.request.Request(BASE_URL + path, headers=HEADERS)
            with urllib.request.urlopen(req, timeout=20) as resp:
                return json.loads(resp.read().decode('utf-8'))
        except Exception as e:
            if attempt == retries - 1:
                raise e
            time.sleep(0.5 * (attempt + 1))
    return []

def build_marked_segment(text, fns):
    if not fns:
        return text
    # Sort descending by note_loc so insertions don't shift earlier indices
    sorted_fns = sorted(fns, key=lambda x: (x.get('note_loc', 0), x.get('note_num', 0)), reverse=True)
    res = text
    for fn in sorted_fns:
        loc = fn.get('note_loc', len(res))
        loc = max(0, min(loc, len(res)))
        n = fn.get('note_num', 1)
        res = res[:loc] + f'<fn n="{n}"/>' + res[loc:]
    return res

def fetch_chapter(book_num, chap_num):
    v_path = f'/api/getVerses?VERSION=1&output[]=content&output[]=unit_code&output[]=segment_code&chapter_code={book_num}&section_code={chap_num}&ORDER=id'
    fn_path = f'/api/getFootnotes?VERSION=1&chapter_code={book_num}&section_code={chap_num}'
    verses_raw = fetch_json(v_path)
    footnotes_raw = fetch_json(fn_path)

    # Group verses by segment_code
    verse_segments = {}
    for item in verses_raw:
        seg = item.get('segment_code')
        if not seg:
            continue
        verse_segments.setdefault(seg, []).append(item)

    # Group footnotes by (segment_code, unit_code)
    fn_by_seg_unit = {}
    footnotes_out = []
    for fn in footnotes_raw:
        seg = fn.get('segment_code', 0)
        unit = fn.get('unit_code', 0)
        fn_by_seg_unit.setdefault((seg, unit), []).append(fn)
        footnotes_out.append({
            'verse': seg,
            'note_idx': fn.get('note_num', 1),
            'keyword': '',
            'text': fn.get('note_content', '').strip()
        })

    verses_out = []
    for seg in sorted(verse_segments.keys()):
        segs = sorted(verse_segments[seg], key=lambda x: x.get('unit_code', 0))
        plain_parts = []
        marked_parts = []
        for s in segs:
            txt = (s.get('content') or '').strip()
            unit = s.get('unit_code', 0)
            plain_parts.append(txt)
            marked_parts.append(build_marked_segment(txt, fn_by_seg_unit.get((seg, unit), [])))
        verses_out.append({
            'verse': seg,
            'text': ''.join(plain_parts),
            'marked_text': ''.join(marked_parts),
            'outlines': None
        })

    return chap_num, {
        'chapter': chap_num,
        'outlines': [],
        'verses': verses_out,
        'footnotes': footnotes_out
    }

def main():
    with open(os.path.join('public', 'bible', 'books.json'), 'r', encoding='utf-8') as f:
        books = json.load(f)

    for idx, book in enumerate(books):
        book_num = idx + 1
        book_id = book['id']
        out_path = os.path.join(OUT_DIR, f'{book_id}.json')
        if os.path.exists(out_path) and os.path.getsize(out_path) > 500:
            continue

        chapters_count = book['chapters_count']
        chapters = {}
        with ThreadPoolExecutor(max_workers=10) as ex:
            futures = [ex.submit(fetch_chapter, book_num, c) for c in range(1, chapters_count + 1)]
            for fut in as_completed(futures):
                c_num, c_data = fut.result()
                chapters[str(c_num)] = c_data

        # Sort chapters numerically
        ordered_chapters = {str(c): chapters[str(c)] for c in range(1, chapters_count + 1) if str(c) in chapters}
        book_json = {
            'id': book_id,
            'name': ZH_BOOK_NAMES[idx] if idx < len(ZH_BOOK_NAMES) else book['name'],
            'name_id': book['name'],
            'testament': book['testament'],
            'chapters_count': chapters_count,
            'intro': None,
            'chapters': ordered_chapters
        }
        with open(out_path, 'w', encoding='utf-8') as f:
            json.dump(book_json, f, ensure_ascii=False)
        print(f'[{book_num}/66] Saved {book_id}.json ({chapters_count} chapters)', flush=True)

if __name__ == '__main__':
    main()

