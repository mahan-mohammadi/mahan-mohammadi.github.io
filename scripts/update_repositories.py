#!/usr/bin/env python3
"""Refresh the static public repository catalog. No credentials required."""
import json
from pathlib import Path
from urllib.request import Request, urlopen

OWNER = 'mahan-mohammadi'
TARGET = Path(__file__).resolve().parents[1] / 'repositories.json'
items = []
for page in range(1, 51):
    req = Request(f'https://api.github.com/users/{OWNER}/repos?per_page=100&page={page}', headers={'Accept': 'application/vnd.github+json', 'User-Agent': 'Mahan-Lab-Catalog'})
    with urlopen(req, timeout=20) as res:
        part = json.load(res)
    if not isinstance(part, list):
        raise ValueError('Unexpected GitHub response')
    items.extend(part)
    if len(part) < 100:
        break
else:
    raise RuntimeError('Pagination safety limit reached')
fields = ('name', 'description', 'language', 'topics', 'stargazers_count', 'pushed_at', 'archived')
items = [{k: r.get(k) for k in fields} for r in items if not r.get('private') and not r.get('fork') and r['name'].lower() not in (OWNER, OWNER + '.github.io')]
tmp = TARGET.with_suffix('.tmp')
tmp.write_text(json.dumps({'items': items}, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
tmp.replace(TARGET)
print(f'Saved {len(items)} public source repositories to {TARGET}')
