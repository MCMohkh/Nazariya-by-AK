"""Copy hotlinked client logos into assets/clients/ and repoint the HTML."""
import glob, hashlib, html, os, re, urllib.request
EXT = {'image/svg+xml': 'svg', 'image/png': 'png', 'image/webp': 'webp', 'image/jpeg': 'jpg', 'image/avif': 'avif'}
os.makedirs('assets/clients', exist_ok=True)
done = {}
for page in glob.glob('*.html'):
    text = open(page, encoding='utf-8').read()
    for src in set(re.findall(r'<img[^>]*?src="(https?://[^"]+)"', text)):
        if src not in done:
            try:
                req = urllib.request.Request(html.unescape(src), headers={'User-Agent': 'Mozilla/5.0'})
                with urllib.request.urlopen(req, timeout=20) as r:
                    kind, data = r.headers.get_content_type(), r.read()
                path = f'assets/clients/{hashlib.sha1(src.encode()).hexdigest()[:10]}.{EXT[kind]}'
                open(path, 'wb').write(data)
                done[src] = path
                print('saved', path, src)
            except Exception as e:
                done[src] = None
                print('FAILED', src, e)
        if done[src]:
            text = text.replace(f'src="{src}"', f'src="{done[src]}"')
    open(page, 'w', encoding='utf-8').write(text)
