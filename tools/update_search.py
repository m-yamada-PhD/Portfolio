"""Refreshes what search engines and link previews read. Visible pages do not change.

Run from the site folder after adding a post or changing a title:
    python3 tools/update_search.py

It rewrites the block between the search:start and search:end comments in each
page's head, the plain list of posts in the series pages, and sitemap.xml.
If the site moves to its own address, change BASE and run it again.
"""
import html, json, pathlib, re

BASE = 'https://m-yamada-phd.github.io/Portfolio/'
ROOT = pathlib.Path(__file__).resolve().parent.parent
SKIP = {'posts/new-post-template.html'}
ORG = {'@type': 'CollegeOrUniversity', 'name': 'Whittier College', 'url': 'https://www.whittier.edu/'}
PERSON = {
    '@type': 'Person', '@id': BASE + '#person', 'name': 'Masahiro Yamada',
    'alternateName': 'Dr. Masa', 'honorificSuffix': 'Ph.D.',
    'jobTitle': 'Assistant Professor of Kinesiology', 'worksFor': ORG,
    'url': BASE + 'about.html', 'sameAs': ['https://whittier.edu/node/11974'],
    'knowsAbout': ['Motor learning', 'Motor control', 'Attentional focus', 'Kinesiology'],
}

js = (ROOT / 'assets/posts.js').read_text(encoding='utf-8')
SERIES = dict(re.findall(r"^\s*(\w+): '([^']+)'", js.split('window.POSTS')[0], re.M))
POSTS = json.loads(re.search(r'window\.POSTS = (\[.*\]);', js, re.S)[1])
BY_FILE = {'posts/' + p['file']: p for p in POSTS}


def grab(pattern, text):
    m = re.search(pattern, text, re.S)
    return html.unescape(m[1]) if m else ''


def plain_list(posts):
    return '<ul class="plain">' + ''.join(
        f'<li><a href="posts/{p["file"]}">{html.escape(p["title"], quote=False)}</a></li>' for p in posts) + '</ul>'


urls, series_page = [], {}
pages = [p for p in sorted([*ROOT.glob('*.html'), *ROOT.glob('posts/*.html')])
         if p.relative_to(ROOT).as_posix() not in SKIP]
for page in pages:
    m = re.search(r'id="series" data-series="(\w+)"', page.read_text(encoding='utf-8'))
    if m:
        series_page[m[1]] = page.name

for page in pages:
    name = page.relative_to(ROOT).as_posix()
    old = s = page.read_text(encoding='utf-8')
    url = BASE + ('' if name == 'index.html' else name)
    urls.append(url)
    title = grab(r'<title>(.*?)</title>', s)
    desc = grab(r'<meta name="description" content="(.*?)">', s)
    post = BY_FILE.get(name)
    if name == 'index.html':
        data = [{'@type': 'WebSite', 'name': 'Masahiro Yamada, Ph.D.', 'url': BASE, 'description': desc}, PERSON]
    elif name == 'about.html':
        data = [{'@type': 'ProfilePage', 'url': url, 'mainEntity': PERSON}]
    elif post:
        crumbs = [('Study topics', BASE + 'blog.html')]
        if post['series'] in series_page:
            crumbs.append((SERIES[post['series']], BASE + series_page[post['series']]))
        crumbs.append((post['title'], url))
        data = [{'@type': 'Article', 'headline': post['title'], 'description': desc, 'url': url,
                 'image': BASE + 'assets/share.png', 'inLanguage': 'en', 'isAccessibleForFree': True,
                 'keywords': post.get('terms', []), 'author': PERSON},
                {'@type': 'BreadcrumbList', 'itemListElement': [
                    {'@type': 'ListItem', 'position': i, 'name': n, 'item': u}
                    for i, (n, u) in enumerate(crumbs, 1)]}]
    else:
        data = []
    e = html.escape
    block = ['<!-- search:start (written by tools/update_search.py) -->',
             f'<link rel="canonical" href="{url}">',
             f'<meta property="og:type" content="{"article" if post else "website"}">',
             '<meta property="og:site_name" content="Masahiro Yamada, Ph.D.">',
             f'<meta property="og:title" content="{e(title.split(" | ")[0] if post else title)}">',
             f'<meta property="og:description" content="{e(desc)}">',
             f'<meta property="og:url" content="{url}">',
             f'<meta property="og:image" content="{BASE}assets/share.png">',
             '<meta property="og:image:width" content="1200">',
             '<meta property="og:image:height" content="630">',
             '<meta name="twitter:card" content="summary_large_image">']
    if data:
        ld = json.dumps({'@context': 'https://schema.org', '@graph': data}, ensure_ascii=False).replace('<', '\\u003c')
        block.append(f'<script type="application/ld+json">{ld}</script>')
    block.append('<!-- search:end -->\n')
    s = re.sub(r'<!-- search:start.*?search:end -->\n', '', s, flags=re.S)
    s = s.replace('</head>', '\n'.join(block) + '</head>', 1)

    m = re.search(r'id="series" data-series="(\w+)"', s)
    if m or 'id="posts"' in s:
        listing = plain_list([p for p in POSTS if not m or p['series'] == m[1]])
        s = re.sub(r'(<div class="posts" id="(?:series|posts)"[^>]*>)(?:<ul class="plain">.*?</ul>)?(</div>)',
                   lambda g: g[1] + listing + g[2], s, count=1, flags=re.S)
    if s != old:
        page.write_text(s, encoding='utf-8')

(ROOT / 'sitemap.xml').write_text(
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + ''.join(f'  <url><loc>{u}</loc></url>\n' for u in urls) + '</urlset>\n', encoding='utf-8')
missing = [f for f in BY_FILE if not (ROOT / f).exists()]
print(f'{len(urls)} pages updated.' + (f' Listed in posts.js but not found: {missing}' if missing else ''))
