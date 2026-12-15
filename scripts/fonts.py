"""
Готовит лёгкие веб-шрифты: оставляет только русские буквы, цифры и знаки препинания.
Все шрифты — SIL Open Font License 1.1 (файлы взяты из пакетов @fontsource).

python3 scripts/fonts.py <папка node_modules с пакетами @fontsource> src/assets/fonts
"""
import sys
from fontTools.ttLib import TTFont
from fontTools.subset import Subsetter, Options
from fontTools.varLib import instancer

NM, OUT = sys.argv[1].rstrip('/'), sys.argv[2].rstrip('/')
RU = ''.join(chr(c) for c in range(0x0410, 0x0450)) + 'Ёё№'
PUNCT = '0123456789  .,!?…:;-–—«»„“”"\'’()[]/+×%&*•°'

def cut(src, dst, text, limits=None):
    f = TTFont(f'{NM}/{src}')
    if limits: f = instancer.instantiateVariableFont(f, limits)
    o = Options(); o.flavor = 'woff2'; o.layout_features = ['*']; o.hinting = False; o.name_IDs = [0, 1, 2, 13, 14]
    s = Subsetter(o); s.populate(text=text); s.subset(f)
    f.flavor = 'woff2'; f.save(f'{OUT}/{dst}')
    import os; print(f'{dst:30s}{os.path.getsize(f"{OUT}/{dst}")/1024:6.1f} КБ')

AX = {'wght': (400, 700), 'BNCE': (0, 60), 'INFM': 80, 'SPAC': 0}
cut('@fontsource-variable/shantell-sans/files/shantell-sans-cyrillic-full-normal.woff2', 'hand-ru.woff2', RU, AX)
cut('@fontsource-variable/shantell-sans/files/shantell-sans-latin-full-normal.woff2', 'hand-sym.woff2', PUNCT, AX)
for w in (500, 700):
    cut(f'@fontsource/zen-maru-gothic/files/zen-maru-gothic-cyrillic-{w}-normal.woff2', f'round-ru-{w}.woff2', RU)
    cut(f'@fontsource/zen-maru-gothic/files/zen-maru-gothic-latin-{w}-normal.woff2', f'round-sym-{w}.woff2', PUNCT)
cut('@fontsource/zen-maru-gothic/files/zen-maru-gothic-97-700-normal.woff2', 'heart.woff2', '♡')
cut('@fontsource/marck-script/files/marck-script-cyrillic-400-normal.woff2', 'letter-ru.woff2', RU)
cut('@fontsource/marck-script/files/marck-script-latin-400-normal.woff2', 'letter-sym.woff2', PUNCT)
