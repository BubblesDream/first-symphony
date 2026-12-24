#!/usr/bin/env python3
"""把首頁「關於」區塊裡的成員名單、影片、最近更新，從 data/*.json 產生成靜態 HTML（給搜尋引擎看）。

用法：
  python tools/home_static.py           更新 index.html
  python tools/home_static.py --check   只檢查 index.html 是不是最新（不是最新時結束碼 1）

只改 index.html 裡 <!-- home-static:start --> 和 <!-- home-static:end --> 之間的內容。
成員、影片、更新紀錄有變動時再執行一次。示範資料（is_demo: true）不放進來。
"""
import argparse
import html
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
INDEX = ROOT / 'index.html'
START = '<!-- home-static:start -->'
END = '<!-- home-static:end -->'
UPDATES = 5  # 最近更新放幾則
INDENT = ' ' * 8


def load(name):
    return json.loads((ROOT / 'data' / f'{name}.json').read_text(encoding='utf-8'))


def esc(text):
    return html.escape(str(text or '').strip(), quote=True)


def build():
    members = sorted((m for m in load('members') if m.get('id') and m.get('nickname') and not m.get('is_demo')),
                     key=lambda m: (m.get('sort_order') if isinstance(m.get('sort_order'), int) else 999))
    videos = [v for v in load('videos') if v.get('title') and not v.get('is_demo')]
    videos.sort(key=lambda v: str(v.get('published') or ''), reverse=True)
    updates = [u for u in load('updates') if u.get('text') and not u.get('is_demo')][:UPDATES]

    lines = [START, '<!-- 下面到 home-static:end 由 python tools/home_static.py 產生，請不要手改 -->']
    lines.append(f'<h2>成員名單（{len(members)} 位）</h2>')
    lines.append('<ul class="home-about__members">')
    for m in members:
        role = f'<span class="home-about__role">{esc(m.get("role"))}</span>' if m.get('role') and m.get('role') != '成員' else ''
        lines.append(f'  <li><a href="member.html?id={esc(m["id"])}">{esc(m["nickname"])}</a>{role}</li>')
    lines.append('</ul>')
    if videos:
        lines.append('<h2>影片紀錄</h2>')
        lines.append('<ul>')
        for v in videos:
            date = f'（<time datetime="{esc(v["published"])}">{esc(v["published"])}</time>）' if v.get('published') else ''
            lines.append(f'  <li><a href="videos.html">{esc(v["title"])}</a>{date}</li>')
        lines.append('</ul>')
    if updates:
        lines.append('<h2>最近更新</h2>')
        lines.append('<ul>')
        for u in updates:
            lines.append(f'  <li><time datetime="{esc(u["date"])}">{esc(u["date"])}</time>：{esc(u["text"])}</li>')
        lines.append('</ul>')
    lines.append(END)
    return '\n'.join(INDENT + line for line in lines)


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument('--check', action='store_true', help='只檢查，不改檔')
    args = parser.parse_args()
    text = INDEX.read_text(encoding='utf-8')
    if text.count(START) != 1 or text.count(END) != 1:
        sys.exit(f'index.html 裡找不到唯一的 {START} … {END}')
    head, rest = text.split(START, 1)
    _, tail = rest.split(END, 1)
    new = head + build().lstrip(' ') + tail
    if args.check:
        if new != text:
            sys.exit('index.html 的首頁靜態內容不是最新：請執行 python tools/home_static.py')
        print('首頁靜態內容是最新的')
        return
    if new != text:
        INDEX.write_text(new, encoding='utf-8')
        print('已更新 index.html')
    else:
        print('沒有變動')


if __name__ == '__main__':
    main()
