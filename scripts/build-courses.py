#!/usr/bin/env python3
"""Builds the members-area course files.

  python3 scripts/build-courses.py

Reads   vault/<course>/src/outline.json  plus the lesson .md files and clips.json next to it
Writes  vault/<course>/course.json        (served only to owners, through middleware.js)

Lesson markdown supports these blocks:
  :::principle ... :::        pull quote
  :::example ... :::          example box
  :::try ... :::              "Do this" action list
  :::worksheet                one field per line:  ? Question | placeholder (use \\n for new lines)
  :::checklist                one item per line:   - item text   (ticks save to the member's progress)
Frontmatter: title, minutes, summary, verbatim (a heading in the source book to print word for word).
"""
import json, os, re, sys, html
import markdown

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'vault')
MD = markdown.Markdown(extensions=['tables', 'sane_lists'])


def md(text):
    MD.reset()
    return MD.convert(text.strip())


def frontmatter(raw):
    m = re.match(r'^---\n(.*?)\n---\n', raw, re.S)
    meta, body = {}, raw
    if m:
        body = raw[m.end():]
        for line in m.group(1).splitlines():
            if ':' in line:
                k, v = line.split(':', 1)
                meta[k.strip()] = v.strip()
    return meta, body


def source_sections(path):
    """Splits a source book into {heading: markdown} on '## ' headings."""
    if not path or not os.path.exists(path):
        return {}
    _, body = frontmatter(open(path, encoding='utf-8').read())
    out, cur, buf = {}, None, []
    for line in body.splitlines():
        if line.startswith('## '):
            if cur is not None:
                out[cur] = '\n'.join(buf)
            cur, buf = line[3:].strip(), []
        elif line.startswith('# '):
            continue
        elif line.strip() == '---':
            continue
        else:
            buf.append(line)
    if cur is not None:
        out[cur] = '\n'.join(buf)
    return out


def find_section(sections, key):
    if key == 'intro':
        return next(iter(sections.items()), (None, None))
    for h, b in sections.items():
        if h.upper().startswith(key.upper()):
            return h, b
    raise SystemExit(f'verbatim section not found: {key}')


def render_blocks(lid, body, words):
    out, i, lines = [], 0, body.split('\n')
    plain, n_field, n_check = [], 0, 0

    def flush():
        if plain:
            text = '\n'.join(plain)
            words.append(len(re.findall(r'\w+', text)))
            out.append(md(text))
            plain.clear()

    while i < len(lines):
        line = lines[i]
        m = re.match(r'^:::(\w+)\s*$', line)
        if not m:
            plain.append(line); i += 1; continue
        flush()
        kind, j, inner = m.group(1), i + 1, []
        while j < len(lines) and lines[j].strip() != ':::':
            inner.append(lines[j]); j += 1
        i = j + 1
        text = '\n'.join(inner).strip()
        words.append(len(re.findall(r'\w+', text)))
        if kind == 'principle':
            out.append(f'<blockquote class="pr"><p>{md(text)[3:-4] if md(text).startswith("<p>") else md(text)}</p></blockquote>')
        elif kind == 'example':
            out.append(f'<div class="ex"><span class="tg">Example</span>{md(text)}</div>')
        elif kind == 'try':
            out.append(f'<div class="try"><span class="tg">Do this</span>{md(text)}</div>')
        elif kind == 'worksheet':
            fields = []
            for q in inner:
                q = q.strip()
                if not q.startswith('?'):
                    continue
                q = q[1:].strip()
                label, _, ph = q.partition('|')
                n_field += 1
                fid = f'{lid}:w{n_field}'
                ph = ph.strip().replace('\\n', '\n')
                rows = max(2, ph.count('\n') + 2)
                fields.append(f'<label class="wf"><span>{html.escape(label.strip())}</span><textarea data-f="{fid}" rows="{rows}" placeholder="{html.escape(ph)}"></textarea></label>')
            out.append(f'<div class="ws"><div class="wh"><span class="tg">Worksheet</span><small data-saved>Saves automatically</small></div>{"".join(fields)}</div>')
        elif kind == 'checklist':
            items = []
            for it in inner:
                it = it.strip()
                if not it.startswith('- '):
                    continue
                n_check += 1
                cid = f'{lid}:c{n_check}'
                items.append(f'<li><label><input type="checkbox" data-c="{cid}"><i></i><span>{md(it[2:])[3:-4]}</span></label></li>')
            out.append(f'<ul class="cl">{"".join(items)}</ul>')
        else:
            raise SystemExit(f'{lid}: unknown block :::{kind}')
    flush()
    return '\n'.join(out), n_field, n_check


def build(course):
    base = os.path.join(ROOT, course)
    src = os.path.join(base, 'src')
    outline = json.load(open(os.path.join(src, 'outline.json'), encoding='utf-8'))
    sections = source_sections(os.path.join(src, outline['source'])) if outline.get('source') else {}
    clips = {}
    if os.path.exists(os.path.join(src, 'clips.json')):
        clips = {c['id']: c for c in json.load(open(os.path.join(src, 'clips.json'), encoding='utf-8'))['clips']}

    lessons, total_min, total_words = {}, 0, 0

    def lesson(lid):
        nonlocal total_min, total_words
        if lid in clips:
            c = clips[lid]
            words = []
            body_html = ''
            if c.get('notes'):
                body_html, _, _ = render_blocks(lid, c['notes'], words)
            L = {'id': lid, 'type': 'clip', 'title': c['title'], 'summary': c.get('summary', ''),
                 'minutes': c.get('minutes', max(3, round(c.get('duration', 60) / 60 * 3))),
                 'video': c['video'], 'poster': c.get('poster', ''), 'duration': c.get('duration', 0),
                 'aspect': c.get('aspect', '9:16'), 'beats': c['beats'], 'rep': c.get('rep', ''),
                 'mistakes': c.get('mistakes', []), 'html': body_html}
        else:
            meta, body = frontmatter(open(os.path.join(src, f'{lid}.md'), encoding='utf-8').read())
            words = []
            vb = ''
            if meta.get('verbatim'):
                h, sec = find_section(sections, meta['verbatim'])
                words.append(len(re.findall(r'\w+', sec)))
                vb = f'<section class="vb"><div class="vh"><span class="tg">In Savi’s words</span><b>{html.escape(h)}</b></div>{md(sec)}</section>'
            body_html, nf, nc = render_blocks(lid, body, words)
            L = {'id': lid, 'type': 'read', 'title': meta['title'], 'summary': meta.get('summary', ''),
                 'minutes': int(meta.get('minutes', 8)), 'html': vb + body_html, 'fields': nf, 'checks': nc}
        L['words'] = sum(words)
        total_min += L['minutes']; total_words += L['words']
        lessons[lid] = L
        return lid

    parts = []
    for p in outline['parts']:
        P = {k: v for k, v in p.items() if k not in ('lessons', 'modules')}
        if 'modules' in p:
            P['modules'] = [{'title': m['title'], 'lessons': [lesson(x) for x in m['lessons']]} for m in p['modules']]
        else:
            P['modules'] = [{'title': None, 'lessons': [lesson(x) for x in p['lessons']]}]
        parts.append(P)

    order = [lid for P in parts for M in P['modules'] for lid in M['lessons']]
    out = {k: v for k, v in outline.items() if k not in ('parts', 'source')}
    out.update({'parts': parts, 'order': order, 'lessons': lessons,
                'stats': {'lessons': len(order), 'minutes': total_min, 'words': total_words,
                          'worksheets': sum(1 for l in lessons.values() if l.get('fields')),
                          'clips': sum(1 for l in lessons.values() if l['type'] == 'clip')}})
    with open(os.path.join(base, 'course.json'), 'w', encoding='utf-8') as f:
        json.dump(out, f, ensure_ascii=False, separators=(',', ':'))
    print(f"{course}: {len(order)} lessons, {total_min} min, {total_words} words, {out['stats']['worksheets']} worksheets, {out['stats']['clips']} clips")


if __name__ == '__main__':
    for c in (sys.argv[1:] or [d for d in sorted(os.listdir(ROOT)) if os.path.exists(os.path.join(ROOT, d, 'src', 'outline.json'))]):
        build(c)
