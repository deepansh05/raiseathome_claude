import math, random
def gear(n=8):
    pts=[]
    for i in range(n*2):
        a=math.pi*2*i/(n*2); r=40 if i%2==0 else 31
        for da in (-0.13,0.13): pts.append((50+r*math.cos(a+da),50+r*math.sin(a+da)))
    return f'<polygon points="{" ".join(f"{x:.1f},{y:.1f}" for x,y in pts)}"/><circle cx="50" cy="50" r="12"/>'
def hexmol():
    h=[(50+22*math.cos(math.pi/3*i+math.pi/6),50+22*math.sin(math.pi/3*i+math.pi/6)) for i in range(6)]
    return f'<polygon points="{" ".join(f"{x:.1f},{y:.1f}" for x,y in h)}"/><line x1="69" y1="39" x2="88" y2="28"/><line x1="31" y1="61" x2="12" y2="72"/><circle cx="91" cy="26" r="4"/><circle cx="9" cy="74" r="4"/>'
I = {
 "gear": gear(), "gear2": gear(10),
 "atom": '<ellipse cx="50" cy="50" rx="42" ry="15"/><ellipse cx="50" cy="50" rx="42" ry="15" transform="rotate(60 50 50)"/><ellipse cx="50" cy="50" rx="42" ry="15" transform="rotate(-60 50 50)"/><circle cx="50" cy="50" r="6"/>',
 "flask": '<path d="M38 10h24M43 10v28L18 84q-3 8 6 8h52q9 0 6-8L57 38V10"/><path d="M28 66h44"/><circle cx="44" cy="78" r="4"/><circle cx="58" cy="72" r="3"/>',
 "tube": '<path d="M38 8h24M42 8v70a8 8 0 0 0 16 0V8"/><path d="M42 50h16"/>',
 "bulb": '<path d="M35 64q-15-12-15-30a30 30 0 0 1 60 0q0 18-15 30v10H35z"/><path d="M38 84h24M42 93h16M44 64V48l6 6 6-6v16"/>',
 "triangle": '<path d="M10 90L90 90L10 10Z"/><path d="M26 76L56 76L26 46Z"/><path d="M10 70h8M10 50h8M10 30h8M30 90v-8M50 90v-8M70 90v-8"/>',
 "magnifier": '<circle cx="40" cy="40" r="26"/><path d="M59 59l28 28"/><path d="M40 28v24M28 40h24"/>',
 "circuit": '<path d="M50 90V60l-25-20V15M50 60l25-20V15M50 60V30"/><circle cx="25" cy="11" r="5"/><circle cx="75" cy="11" r="5"/><circle cx="50" cy="26" r="5"/>',
 "venn": '<circle cx="35" cy="40" r="24"/><circle cx="65" cy="40" r="24"/><circle cx="50" cy="65" r="24"/>',
 "hexmol": hexmol(),
 "phone": '<rect x="28" y="8" width="44" height="84" rx="8"/><path d="M44 80h12"/><rect x="34" y="18" width="32" height="52" rx="2"/>',
 "globe": '<circle cx="50" cy="50" r="38"/><ellipse cx="50" cy="50" rx="16" ry="38"/><path d="M14 38h72M14 62h72"/>',
 "wrench": '<path d="M70 12a18 18 0 0 0-20 24L14 72a8 8 0 0 0 12 12l36-36a18 18 0 0 0 24-20l-12 12-10-2-2-10z"/>',
 "pencil": '<path d="M20 80l6-22 50-50 16 16-50 50z"/><path d="M26 58l16 16M66 18l16 16"/>',
 "book": '<path d="M50 24q-18-12-40-8v64q22-4 40 8q18-12 40-8V16q-22-4-40 8z"/><path d="M50 24v64"/>',
 "bubble": '<path d="M14 20h72v46H44L26 84V66H14z"/><path d="M28 36h44M28 50h30"/>',
 "mic": '<rect x="36" y="8" width="28" height="48" rx="14"/><path d="M24 44a26 26 0 0 0 52 0M50 70v20M36 92h28"/>',
 "star": '<path d="M50 8l12 27 29 3-22 20 7 29-26-15-26 15 7-29-22-20 29-3z"/>',
 "heart": '<path d="M50 86S12 62 12 36a20 20 0 0 1 38-8a20 20 0 0 1 38 8c0 26-38 50-38 50z"/>',
 "abc": '<text x="50" y="66" text-anchor="middle" font-size="44" font-family="Nunito" font-weight="800" stroke-width="2.5">abc</text>',
 "n123": '<text x="50" y="66" text-anchor="middle" font-size="40" font-family="Nunito" font-weight="800" stroke-width="2.5">1 2 3</text>',
 "ops": '<path d="M20 30h24M32 18v24M56 30h24M20 70h24M58 60l20 20M78 60l-20 20"/><circle cx="32" cy="62" r="2.5"/><circle cx="32" cy="78" r="2.5"/>',
 "clock": '<circle cx="50" cy="50" r="38"/><path d="M50 24v26l18 12"/>',
 "calc": '<rect x="22" y="8" width="56" height="84" rx="8"/><rect x="32" y="18" width="36" height="18"/><path d="M34 50h6M48 50h6M62 50h6M34 64h6M48 64h6M62 64h6M34 78h6M48 78h6M62 78h6"/>',
 "note": '<path d="M38 76V20l40-10v54"/><ellipse cx="28" cy="76" rx="12" ry="9"/><ellipse cx="68" cy="66" rx="12" ry="9"/><path d="M38 34l40-10"/>',
 "note1": '<path d="M52 74V14q14 4 24 18"/><ellipse cx="40" cy="76" rx="13" ry="10"/>',
 "keys": '<rect x="10" y="22" width="80" height="56" rx="4"/><path d="M26 22v56M42 22v56M58 22v56M74 22v56"/><path d="M22 22h8v32h-8zM38 22h8v32h-8zM70 22h8v32h-8z"/>',
 "headphones": '<path d="M18 62V50a32 32 0 0 1 64 0v12"/><rect x="12" y="56" width="16" height="28" rx="5"/><rect x="72" y="56" width="16" height="28" rx="5"/>',
 "sparkle": '<path d="M50 10q6 34 40 40q-34 6-40 40q-6-34-40-40q34-6 40-40z"/>',
 "sun": '<circle cx="50" cy="50" r="18"/><path d="M50 8v14M50 78v14M8 50h14M78 50h14M20 20l10 10M70 70l10 10M80 20l-10 10M30 70l-10 10"/>',
 "flower": '<circle cx="50" cy="40" r="8"/><circle cx="50" cy="22" r="10"/><circle cx="67" cy="34" r="10"/><circle cx="61" cy="54" r="10"/><circle cx="39" cy="54" r="10"/><circle cx="33" cy="34" r="10"/><path d="M50 64v30M50 82q12-10 22-6"/>',
 "leaf": '<path d="M16 84Q20 20 86 14Q82 80 16 84z"/><path d="M16 84L66 34"/>',
 "cloud": '<path d="M26 72h50a16 16 0 0 0 0-32a22 22 0 0 0-42-6a18 18 0 0 0-8 38z"/>',
 "moon": '<path d="M62 12a38 38 0 1 0 26 58a30 30 0 0 1-26-58z"/>',
 "pose": '<circle cx="50" cy="18" r="9"/><path d="M50 28v34M20 40q16 8 30 6q14 2 30-6M26 82q12-16 24-20q12 4 24 20M18 84h64"/>',
}
COL=["#7b5cd6","#22a447","#1c9be0","#e5322b","#f28c13","#d63a8f","#0aa89e"]
T = {
 "stem": ("STEM", ["gear","atom","flask","tube","bulb","triangle","magnifier","circuit","venn","hexmol","phone","globe","wrench","gear2"]),
 "skills": ("Skills", ["pencil","book","bubble","mic","abc","star","heart","bulb","pencil","bubble","book","sparkle","heart","star"]),
 "catchup": ("Catch-up", ["book","abc","ops","triangle","n123","clock","pencil","globe","calc","magnifier","book","atom","pencil","star"]),
 "piano": ("Piano", ["note","keys","note1","headphones","star","sparkle","note","note1","keys","heart","sparkle","note","star","note1"]),
 "yoga": ("Yoga", ["sun","flower","leaf","heart","cloud","moon","pose","sparkle","flower","leaf","sun","heart","cloud","sparkle"]),
}
SLOTS=[(90,95),(300,80),(520,70),(700,70),(900,85),(1110,95),(75,360),(1125,360),(100,600),(330,670),(560,690),(800,670),(1000,640),(1120,560)]
for k,(word,icons) in T.items():
    random.seed(k+"x")
    ic=""
    for (x,y),name in zip(SLOTS,icons):
        s=random.randint(130,165); r=random.randint(-25,25); c=random.choice(COL)
        ic+=f'<g transform="translate({x} {y}) rotate({r}) scale({s/100}) translate(-50 -50)" stroke="{c}" fill="none" stroke-width="{4.2*100/s:.1f}" stroke-linecap="round" stroke-linejoin="round" color="{c}">{I[name].replace("<text","<text fill=\"none\" stroke=\""+c+"\"")}</g>'
    fs = 300 if len(word)<=5 else 205
    letters=""
    for i,ch in enumerate(word):
        letters+=f'<tspan fill="{COL[(i+ (2 if k=="stem" else 0))%len(COL)]}" stroke="{COL[(i+(2 if k=="stem" else 0))%len(COL)]}">{ch}</tspan>'
    svg=f'''<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="750" viewBox="0 0 1200 750">
<rect width="1200" height="750" fill="#fbfdff"/>{ic}
<text x="600" y="{375+fs*0.35:.0f}" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="{fs}" stroke-width="34" stroke-linejoin="round" paint-order="stroke">{letters}</text>
<text x="600" y="{375+fs*0.35:.0f}" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="{fs}" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="16 12" stroke-linecap="round">{word}</text>
</svg>'''
    open(f'{k}.html','w').write(f'''<!doctype html><meta charset=utf-8><link href="https://fonts.googleapis.com/css2?family=Nunito:wght@800;900&display=swap" rel="stylesheet"><style>html,body{{margin:0}}</style>{svg}''')
