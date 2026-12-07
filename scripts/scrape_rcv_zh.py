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

SUB_LABELS = ['上', '下', '中']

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

def build_marked_segment(text, fns, crs):
    inserts = []
    for fn in fns:
        loc = max(0, min((fn.get('note_loc') or 1) - 1, len(text)))
        n = fn.get('note_num', 1)
        inserts.append((loc, 0, f'<fn n="{n}"/>'))
    for cr in crs:
        loc = max(0, min((cr.get('loc') or 1) - 1, len(text)))
        lbl = cr.get('beaded', '')
        if lbl:
            inserts.append((loc, 1, f'<cr l="{lbl}"/>'))
    if not inserts:
        return text
    inserts.sort(key=lambda x: (x[0], x[1]), reverse=True)
    res = text
    for loc, _, tag in inserts:
        res = res[:loc] + tag + res[loc:]
    return res

def fetch_chapter(book_num, chap_num):
    v_path = f'/api/getVerses?VERSION=1&output[]=content&output[]=unit_code&output[]=segment_code&chapter_code={book_num}&section_code={chap_num}&ORDER=id'
    fn_path = f'/api/getFootnotes?VERSION=1&chapter_code={book_num}&section_code={chap_num}'
    cr_path = f'/api/getFoots?VERSION=1&chapter_code={book_num}&section_code={chap_num}'
    verses_raw = fetch_json(v_path)
    footnotes_raw = fetch_json(fn_path)
    crossrefs_raw = fetch_json(cr_path)

    verse_segments = {}
    for item in verses_raw:
        seg = item.get('segment_code')
        if not seg:
            continue
        verse_segments.setdefault(seg, []).append(item)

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

    cr_by_seg_unit = {}
    crossrefs_out = []
    for cr in crossrefs_raw:
        seg = cr.get('segment_code', 0)
        unit = cr.get('unit_code', 0)
        lbl = (cr.get('beaded') or '').strip()
        txt = (cr.get('beaded_content') or '').strip()
        if not lbl:
            continue
        cr_by_seg_unit.setdefault((seg, unit), []).append(cr)
        crossrefs_out.append({
            'verse': seg,
            'label': lbl,
            'text': txt
        })

    verses_out = []
    for seg in sorted(verse_segments.keys()):
        segs = sorted(verse_segments[seg], key=lambda x: x.get('unit_code', 0))
        plain_parts = []
        marked_parts = []
        sub_segs = []
        for s in segs:
            txt = (s.get('content') or '').strip()
            unit = s.get('unit_code', 0)
            marked_txt = build_marked_segment(
                txt,
                fn_by_seg_unit.get((seg, unit), []),
                cr_by_seg_unit.get((seg, unit), [])
            )
            plain_parts.append(txt)
            marked_parts.append(marked_txt)
            sub_segs.append({
                'unit_code': unit,
                'text': txt,
                'marked_text': marked_txt,
                'outlines': []
            })

        v_obj = {
            'verse': seg,
            'text': ''.join(plain_parts),
            'marked_text': ''.join(marked_parts),
            'outlines': None
        }
        if len(sub_segs) > 1:
            v_obj['_sub_segs'] = sub_segs
        verses_out.append(v_obj)

    return chap_num, {
        'chapter': chap_num,
        'outlines': [],
        'verses': verses_out,
        'footnotes': footnotes_out,
        'cross_refs': crossrefs_out
    }

def parse_book_intro(book_num):
    intros_raw = fetch_json(f'/api/getBookIntros?VERSION=1&output[]=content&output[]=note&chapter_code={book_num}')
    if not intros_raw:
        return None
    intro_obj = {}
    for item in intros_raw:
        c = (item.get('content') or '').strip()
        if not c:
            continue
        parts = c.split('　', 1)
        if len(parts) == 2:
            k, v = parts[0].strip(), parts[1].strip()
            if '主題' in k or '主题' in k:
                intro_obj['Subject'] = v
            else:
                intro_obj[k] = v
        else:
            intro_obj.setdefault('Catatan', c)
    return intro_obj or None

def main():
    with open(os.path.join('public', 'bible', 'books.json'), 'r', encoding='utf-8') as f:
        books = json.load(f)

    for idx, book in enumerate(books):
        book_num = idx + 1
        book_id = book['id']
        out_path = os.path.join(OUT_DIR, f'{book_id}.json')

        chapters_count = book['chapters_count']
        chapters = {}
        with ThreadPoolExecutor(max_workers=20) as ex:
            futures = [ex.submit(fetch_chapter, book_num, c) for c in range(1, chapters_count + 1)]
            for fut in as_completed(futures):
                c_num, c_data = fut.result()
                chapters[str(c_num)] = c_data

        intro_obj = parse_book_intro(book_num)
        outlines_raw = fetch_json(
            f'/api/getOutlines?VERSION=1&output[]=level&output[]=outline_content&output[]=related_chapters&output[]=related_number&output[]=related_section_code&chapter_code={book_num}&ORDER=volume_order'
        )
        for o in (outlines_raw or []):
            ch_str = str(o.get('related_chapters') or 1)
            v_num = int(o.get('related_number') or 1)
            sec_code = int(o.get('related_section_code') or 0)
            o_text = (o.get('outline_content') or '').strip()
            if not o_text or ch_str not in chapters:
                continue
            chapters[ch_str]['outlines'].append({'verse': v_num, 'text': o_text})
            for v in chapters[ch_str]['verses']:
                if v['verse'] == v_num:
                    if '_sub_segs' in v and sec_code > 0:
                        # Attach to matching unit_code sub-segment
                        matched = False
                        for ss in v['_sub_segs']:
                            if ss['unit_code'] == sec_code:
                                ss['outlines'].append(o_text)
                                matched = True
                                break
                        if not matched:
                            v['_sub_segs'][0]['outlines'].append(o_text)
                    else:
                        if '_sub_segs' in v:
                            v['_sub_segs'][0]['outlines'].append(o_text)
                        if v['outlines'] is None:
                            v['outlines'] = []
                        v['outlines'].append(o_text)
                    break

        # Finalize sub_verses only when a multi-segment verse actually has mid-verse outlines
        for ch in chapters.values():
            for v in ch['verses']:
                subs = v.pop('_sub_segs', None)
                if subs and any(ss['outlines'] for ss in subs[1:]):
                    n_subs = len(subs)
                    sub_verses = []
                    for s_i, ss in enumerate(subs):
                        if n_subs == 2:
                            suffix = '上' if s_i == 0 else '下'
                        elif n_subs == 3:
                            suffix = ['上', '中', '下'][s_i]
                        else:
                            suffix = chr(97 + s_i)
                        sub_verses.append({
                            'label': f"{v['verse']}{suffix}",
                            'text': ss['text'],
                            'marked_text': ss['marked_text'],
                            'outlines': ss['outlines']
                        })
                    v['sub_verses'] = sub_verses
                    # Clear verse-level outlines so they aren't duplicated above sub_verses[0]
                    v['outlines'] = None
                elif subs:
                    # Keep normal unified verse if no mid-verse outline splits it
                    all_o = []
                    for ss in subs:
                        all_o.extend(ss['outlines'])
                    if all_o:
                        v['outlines'] = all_o

        ordered_chapters = {str(c): chapters[str(c)] for c in range(1, chapters_count + 1) if str(c) in chapters}
        book_json = {
            'id': book_id,
            'name': ZH_BOOK_NAMES[idx] if idx < len(ZH_BOOK_NAMES) else book['name'],
            'name_id': book['name'],
            'testament': book['testament'],
            'chapters_count': chapters_count,
            'intro': intro_obj,
            'chapters': ordered_chapters
        }
        with open(out_path, 'w', encoding='utf-8') as f:
            json.dump(book_json, f, ensure_ascii=False)
        print(f'[{book_num}/66] Saved {book_id}.json ({chapters_count} ch)', flush=True)

if __name__ == '__main__':
    main()
