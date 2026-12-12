"""Program activity packs: one free 2-page printable per program (word mat + creative activities).
Each pack is plain HTML printed to PDF by build.py (headless Chrome). Pictures are colour emoji and
simple drawings, so nothing needs licensing. To add a pack: add an entry to PACKS and a function below."""

def _mat(words, color, cols=3):
    cards = "".join(f"<div class='wm-card' style='--k:{color}'><span class='wm-pic'>{e}</span><b>{w}</b><small>{h}</small></div>" for e, w, h in words)
    return f"<div class='wm' style='grid-template-columns:repeat({cols},1fr)'>{cards}</div>"

def _p2(title):
    return f"<div class='pb'></div><div class='p2h'><b>Raise at Home</b><span>{title} &middot; page 2</span></div>"

def _lines(n, h=30):
    return "<div class='lines'>" + "".join(f"<div class='ln' style='height:{h}px'></div>" for _ in range(n)) + "</div>"

def _box(title, inner, color, cls=""):
    return f"<div class='act {cls}' style='--k:{color}'><h3>{title}</h3>{inner}</div>"

# ---------------------------------------------------------------- 1 vocabulary
def vocabulary():
    c = "#e0a800"
    mat = _mat([("&#x1F418;", "enormous", "very, very big"), ("&#x1F41C;", "tiny", "very small"), ("&#x26A1;", "speedy", "very fast"),
                ("&#x1F422;", "sluggish", "slow and lazy"), ("&#x1F31E;", "dazzling", "very bright"), ("&#x1F319;", "gloomy", "dark and sad"),
                ("&#x1F36F;", "sticky", "it holds on to you"), ("&#x1F9CA;", "freezing", "very, very cold"), ("&#x1F525;", "scorching", "very, very hot"),
                ("&#x1F407;", "fluffy", "soft and light"), ("&#x1F92B;", "silent", "no sound at all"), ("&#x1F941;", "booming", "loud and deep")], c)
    match = "".join(f"<tr><td class='big'>{e}</td><td class='dot-c'>&#9679;</td><td style='width:90px'></td><td class='dot-c'>&#9679;</td><td>{w}</td></tr>"
                    for e, w in [("&#x1F9CA;", "speedy"), ("&#x26A1;", "enormous"), ("&#x1F418;", "fluffy"), ("&#x1F407;", "freezing")])
    return f"""<h1 style='--k:{c}'>Word Explorer pack</h1><p class='sub'>Vocabulary Development &middot; ages 4 to 9 &middot; Stick the word mat on the fridge. Use one new word every day.</p>
<h2>Word mat: describing words</h2>{mat}
<div class='tips'><b>Grown-ups:</b> say the word, act it out, then ask your child to find something at home that matches it. "Show me something <i>enormous</i>!"</div>
{_p2('Word Explorer pack')}
<div class='grid2'>
{_box('1. Word detective', f"<p>Draw a line from each picture to its word.</p><table class='match'>{match}</table>", c)}
{_box('2. Draw it!', "<p>Draw something <b>enormous</b> next to something <b>tiny</b>.</p><div class='draw' style='height:170px'></div>", c)}
{_box('3. Silly sentence machine', "<p>Pick one from each column. Read your silly sentence aloud!</p><table class='cols3'><tr><th>Who?</th><th>What kind?</th><th>Did what?</th></tr><tr><td>A dragon</td><td>fluffy</td><td>danced on the moon</td></tr><tr><td>My teacher</td><td>sticky</td><td>sneezed glitter</td></tr><tr><td>A tiny ant</td><td>booming</td><td>ate a rainbow</td></tr></table><p>My sentence:</p>" + _lines(2), c, 'wide')}
{_box('4. My word of the week', "<p>Word: ______________ &nbsp; It means: ____________________</p><p>Tick each day you used it:</p><div class='days'>" + "".join(f"<span>{d}<i></i></span>" for d in ['Mon','Tue','Wed','Thu','Fri','Sat','Sun']) + "</div>", c, 'wide')}
</div>"""

# ---------------------------------------------------------------- 2 storytelling
def storytelling():
    c = "#ff7a50"
    mat = _mat([("&#x1F478;", "princess", "character"), ("&#x1F9D9;", "wizard", "character"), ("&#x1F996;", "dinosaur", "character"), ("&#x1F916;", "robot", "character"),
                ("&#x1F3F0;", "castle", "place"), ("&#x1F30B;", "volcano", "place"), ("&#x1F3DD;&#xFE0F;", "island", "place"), ("&#x1F680;", "space", "place"),
                ("&#x1F5DD;&#xFE0F;", "golden key", "magic object"), ("&#x1F5FA;&#xFE0F;", "secret map", "magic object"), ("&#x1F95A;", "strange egg", "magic object"), ("&#x1FA84;", "wand", "magic object")], c)
    roll = "".join(f"<tr><td class='die'>{n}</td><td>{a}</td><td>{b}</td><td>{d}</td></tr>" for n, a, b, d in [
        ("&#9856;", "a brave mouse", "in a jungle", "loses their shoes"), ("&#9857;", "a sleepy giant", "under the sea", "finds a talking box"),
        ("&#9858;", "a lost puppy", "on a train", "can't stop hiccuping"), ("&#9859;", "a tiny king", "in a cloud city", "meets a shy monster"),
        ("&#9860;", "a funny robot", "at the market", "gets a mysterious letter"), ("&#9861;", "you!", "at school", "can suddenly fly")])
    steps = "".join(f"<div class='mtn-step'><b>{t}</b><small>{h}</small><div class='draw' style='height:92px'></div></div>" for t, h in [
        ("1. Once upon a time...", "Who? Where?"), ("2. One day...", "What went wrong?"), ("3. So...", "How did they fix it?"), ("4. In the end...", "How did everyone feel?")])
    return f"""<h1 style='--k:{c}'>Story Maker pack</h1><p class='sub'>Storytelling &middot; ages 4 to 10 &middot; Pick a character, a place and a magic object, and you have a story!</p>
<h2>Word mat: story ingredients</h2>{mat}
<div class='tips'><b>Story game:</b> close your eyes and point at the mat three times. Tell a story that uses all three things. Grown-ups go first!</div>
{_p2('Story Maker pack')}
{_box('1. Roll a story', f"<p>Roll a dice three times (or close your eyes and point). Use one from each column.</p><table class='cols3 roll'><tr><th></th><th>Who?</th><th>Where?</th><th>What happens?</th></tr>{roll}</table>", c)}
{_box('2. My story mountain', f"<p>Draw or write your story in four steps. Then tell it to someone with your best voices!</p><div class='mtn'>{steps}</div>", c)}
<div class='tips'><b>Storyteller tricks:</b> use a big voice for giants and a tiny voice for mice, add sound effects, and pause before the exciting part.</div>"""

# ---------------------------------------------------------------- 3 creative writing
def creative_writing():
    c = "#2fa985"
    mat = _mat([("&#x1F440;", "sparkling", "I can see it"), ("&#x1F440;", "shadowy", "I can see it"), ("&#x1F442;", "crunchy", "I can hear it"),
                ("&#x1F442;", "whispering", "I can hear it"), ("&#x1F443;", "smoky", "I can smell it"), ("&#x1F443;", "flowery", "I can smell it"),
                ("&#x270B;", "prickly", "I can touch it"), ("&#x270B;", "silky", "I can touch it"), ("&#x1F445;", "zingy", "I can taste it"),
                ("&#x1F445;", "buttery", "I can taste it"), ("&#x2764;&#xFE0F;", "excited", "I can feel it"), ("&#x2764;&#xFE0F;", "nervous", "I can feel it")], c)
    return f"""<h1 style='--k:{c}'>Little Authors pack</h1><p class='sub'>Creative Writing &middot; ages 5 to 11 &middot; Great writers use their five senses. Borrow these words for your stories.</p>
<h2>Word mat: five-senses words</h2>{mat}
<div class='tips'><b>Try this:</b> turn a plain sentence into a sense-sentence. "The cake was nice." &#8594; "The <i>buttery</i> cake smelled <i>flowery</i> and made me feel <i>excited</i>."</div>
{_p2('Little Authors pack')}
<div class='grid2'>
{_box('1. Postcard from a magic place', "<p>You are on holiday somewhere magic. Draw the picture, then write the postcard.</p><div class='postcard'><div class='draw'></div><div><p class='small'>Dear ____________,</p>" + _lines(5, 26) + "<p class='small'>Love, ____________</p></div></div>", c, 'wide')}
{_box('2. My name poem', "<p>Write your name down the side. Start each line with that letter.</p>" + "<div class='lines'>" + "".join(f"<div class='acro'><span></span><div class='ln'></div></div>" for _ in range(6)) + "</div>", c)}
{_box('3. Finish the story', "<p><i>&ldquo;When I opened the lunch box, it wasn't my lunch inside. It was...&rdquo;</i></p>" + _lines(6, 26), c)}
</div>
<div class='tips'><b>Grown-ups:</b> praise ideas first and spelling later. Ask "What could you hear? What could you smell?" to stretch the writing.</div>"""

# ---------------------------------------------------------------- 4 handwriting
def handwriting():
    c = "#5b7fe0"
    def tr(word, n=4):
        return "<div class='trw'>" + "".join(f"<span>{word}</span>" for _ in range(n)) + "</div>"
    mat = _mat([("&#x1F34E;", "apple", "Aa"), ("&#x1F43B;", "bear", "Bb"), ("&#x1F431;", "cat", "Cc"), ("&#x1F986;", "duck", "Dd"),
                ("&#x1F95A;", "egg", "Ee"), ("&#x1F41F;", "fish", "Ff"), ("&#x1F347;", "grapes", "Gg"), ("&#x1F3E0;", "house", "Hh"),
                ("&#x1F366;", "ice cream", "Ii"), ("&#x1FAD9;", "jar", "Jj"), ("&#x1FA81;", "kite", "Kk"), ("&#x1F981;", "lion", "Ll")], c)
    mat = mat.replace("<small>", "<small class='abc'>")
    maze = ("<svg viewBox='0 0 320 170' class='maze'><rect x='4' y='4' width='312' height='162' rx='14' fill='none' stroke='#c9d4ef' stroke-width='3'/>"
            "<path d='M20 30 C80 30 60 90 120 90 S170 30 220 50 S260 140 300 140' fill='none' stroke='#5b7fe0' stroke-width='14' stroke-linecap='round' opacity='.18'/>"
            "<path d='M20 30 C80 30 60 90 120 90 S170 30 220 50 S260 140 300 140' fill='none' stroke='#5b7fe0' stroke-width='2.5' stroke-dasharray='3 7' stroke-linecap='round'/>"
            "<text x='8' y='22' font-size='24'>&#x1F41D;</text><text x='286' y='162' font-size='26'>&#x1F33C;</text></svg>")
    return f"""<h1 style='--k:{c}'>Handwriting Fun pack</h1><p class='sub'>Handwriting Improvement &middot; ages 4 to 8 &middot; Say the sound, trace the letter, then write the word.</p>
<h2>Word mat: a to l picture alphabet</h2>{mat}
<div class='tips'><b>Warm up first:</b> wiggle your fingers, squeeze a soft ball, then sit with feet flat and back straight. Hold the pencil like a little bird, gently.</div>
{_p2('Handwriting Fun pack')}
{_box('1. Trace the words', f"<p>Trace slowly along the dots. Then write it once on your own at the end.</p><div class='lines'>{tr('apple')}{tr('bear')}{tr('fish')}{tr('kite')}{tr('lion')}</div>", c)}
<div class='grid2'>
{_box('2. Help the bee find the flower', "<p>Trace the path without lifting your pencil.</p>" + maze, c)}
{_box('3. My name, three sizes', "<p>Write your name tiny, medium and GIANT.</p><div class='sizes lines'><div class='ln' style='height:22px'></div><div class='ln' style='height:38px'></div><div class='ln' style='height:64px'></div></div>", c)}
</div>
{_box('4. Star sentence', "<p>Copy this sentence in your neatest writing: <b>The happy duck ate a big red apple.</b></p>" + _lines(2, 40), c)}"""

# ---------------------------------------------------------------- 5 communication
def communication():
    c = "#e3608a"
    mat = _mat([("&#x1F600;", "happy", "I feel good"), ("&#x1F622;", "sad", "I feel low"), ("&#x1F620;", "angry", "I feel hot inside"), ("&#x1F628;", "scared", "I feel worried"),
                ("&#x1F62E;", "surprised", "I didn't expect it"), ("&#x1F633;", "shy", "I want to hide"), ("&#x1F60C;", "calm", "I feel peaceful"), ("&#x1F624;", "frustrated", "it's too hard"),
                ("&#x1F970;", "loved", "I feel cared for"), ("&#x1F60E;", "proud", "I did it!"), ("&#x1F971;", "tired", "I need rest"), ("&#x1F914;", "confused", "I don't understand")], c)
    therm = "".join(f"<div class='th' style='background:{bg}'><b>{n}</b><span>{t}</span></div>" for n, t, bg in [
        ("5", "Too big! I need help.", "#ffc9c9"), ("4", "Very upset", "#ffd8a8"), ("3", "A bit upset", "#ffec99"), ("2", "Okay", "#d8f5a2"), ("1", "Calm and happy", "#b2f2bb")])
    cards = "".join(f"<div class='cc'>{q}</div>" for q in ["What made you smile today?", "If you had a superpower, what would it be?", "What is something kind you did?",
                                                         "What was tricky today?", "Who did you play with?", "What would you like to learn next?"])
    return f"""<h1 style='--k:{c}'>Talk and Listen pack</h1><p class='sub'>Effective Communication &middot; ages 4 to 10 &middot; Words for feelings help children say what's going on inside.</p>
<h2>Word mat: feelings words</h2>{mat}
<div class='tips'><b>Feelings check-in:</b> at dinner, everyone points to one face and finishes the sentence <i>"I feel ___ because ___."</i> Grown-ups too!</div>
{_p2('Talk and Listen pack')}
<div class='grid2'>
{_box('1. My feelings thermometer', f"<p>Colour how big your feeling is right now.</p><div class='therm'>{therm}</div>", c)}
{_box('2. Draw what I say', "<p>A grown-up reads this slowly. Listen carefully and draw it!</p><p class='small'><i>A round house with a red door. Two windows. A sun in the corner. A cat on the roof.</i></p><div class='draw' style='height:150px'></div>", c)}
{_box('3. Talk-time cards', f"<p>Cut out the cards. Take turns to pick one, answer, then ask the other person the same question.</p><div class='ccs'>{cards}</div>", c, 'wide')}
{_box('4. I-statements', "<p>Use these when something feels wrong. Practise with a soft toy!</p><div class='spread' style='flex:1;display:flex;flex-direction:column'><p>I feel ____________ when ____________________ .</p><p>I need ____________________________ .</p><p>Can we ____________________________ ?</p></div>", c, 'wide')}
</div>"""

# ---------------------------------------------------------------- 6 public speaking
def public_speaking():
    c = "#8f6ad6"
    mat = _mat([("&#x1F440;", "eye contact", "look at faces"), ("&#x1F642;", "smile", "it helps everyone relax"), ("&#x1F9CD;", "stand tall", "feet flat, shoulders back"),
                ("&#x1F4E2;", "loud voice", "the back row can hear"), ("&#x1F422;", "slow down", "take your time"), ("&#x23F8;&#xFE0F;", "pause", "a little silence is fine"),
                ("&#x1F44B;", "hands", "show with your hands"), ("&#x1F32C;&#xFE0F;", "breathe", "in through the nose"), ("&#x1F4AA;", "brave", "scared AND doing it"),
                ("&#x1F44F;", "audience", "the people listening"), ("&#x1F3A4;", "practise", "say it 3 times"), ("&#x1F31F;", "proud", "you did it!")], c)
    topics = ["My favourite animal", "The best day ever", "If I were a teacher", "My favourite food", "A place I love", "What makes me laugh"]
    import math
    seg = ""
    for i, t in enumerate(topics):
        a0, a1 = i * 60 - 90, (i + 1) * 60 - 90
        x0, y0 = 110 + 100 * math.cos(math.radians(a0)), 110 + 100 * math.sin(math.radians(a0))
        x1, y1 = 110 + 100 * math.cos(math.radians(a1)), 110 + 100 * math.sin(math.radians(a1))
        am = math.radians((a0 + a1) / 2); tx, ty = 110 + 62 * math.cos(am), 110 + 62 * math.sin(am)
        fill = ["#efe7ff", "#ffffff"][i % 2]
        words = t.split(); l1 = " ".join(words[:2]); l2 = " ".join(words[2:])
        seg += f"<path d='M110 110 L{x0:.1f} {y0:.1f} A100 100 0 0 1 {x1:.1f} {y1:.1f} Z' fill='{fill}' stroke='{c}' stroke-width='2'/><text x='{tx:.1f}' y='{ty:.1f}' text-anchor='middle' font-size='10' font-weight='700'><tspan x='{tx:.1f}'>{l1}</tspan><tspan x='{tx:.1f}' dy='12'>{l2}</tspan></text>"
    wheel = f"<svg viewBox='0 0 220 230' class='wheel'>{seg}<circle cx='110' cy='110' r='10' fill='{c}'/><path d='M110 2 l-8 -0 l8 18 l8 -18z' fill='#17231d'/></svg>"
    ladder = "".join(f"<div class='rung'><span class='chk'></span>{t}</div>" for t in ["Talk to the family at dinner for 1 minute", "Tell a joke to a friend",
                     "Read aloud to a grown-up, standing up", "Ask a question in class", "Show and tell in front of the class", "Give a 2-minute talk!"][::-1])
    return f"""<h1 style='--k:{c}'>Brave Speaker pack</h1><p class='sub'>Social Skills and Public Speaking &middot; ages 5 to 12 &middot; The secret tools every good speaker uses.</p>
<h2>Word mat: speaker's toolbox</h2>{mat}
<div class='tips'><b>Before you speak:</b> smell the flower (breathe in through your nose), blow out the candle (breathe out slowly). Three times. Then smile and begin.</div>
{_p2('Brave Speaker pack')}
<div class='grid2'>
{_box('1. Spin a topic', "<p>Put a pencil in a paperclip at the centre and spin. Talk about the topic for 1 minute!</p>" + wheel, c)}
{_box('2. My confidence ladder', f"<p>Start at the bottom. Tick each step when you've done it.</p><div class='ladder'>{ladder}</div>", c)}
{_box('3. Plan my talk', "<div class='spread' style='flex:1;display:flex;flex-direction:column'><p>Topic: ____________________________</p><p><b>Hello!</b> My talk is about ____________________________</p><p><b>First,</b> ____________________________________________</p><p><b>Also,</b> ____________________________________________</p><p><b>The best part is</b> _________________________________</p><p><b>Thank you for listening!</b> &#x1F647;</p></div>", c, 'wide')}
</div>"""

# ---------------------------------------------------------------- 7 homework help
def homework():
    c = "#5aa02c"
    mat = _mat([("&#x1F4CB;", "plan", "decide what to do first"), ("&#x1F3AF;", "focus", "one thing at a time"), ("&#x1F50E;", "check", "look again for mistakes"), ("&#x2753;", "ask", "it's okay to ask for help"),
                ("&#x1F4D6;", "read", "read the question twice"), ("&#x270F;&#xFE0F;", "try", "have a go first"), ("&#x23F0;", "timer", "work, then take a break"), ("&#x1F9E0;", "remember", "say it in your own words"),
                ("&#x1F9F9;", "tidy", "a clear desk, a clear mind"), ("&#x1F964;", "water", "a sip helps you think"), ("&#x1F938;", "brain break", "move for 2 minutes"), ("&#x2705;", "done!", "tick it off")], c)
    rows = "".join(f"<tr><td><b>{d}</b></td><td></td><td></td><td class='c'>&#x1F345;&#x1F345;&#x1F345;</td><td class='c'><span class='chk'></span></td></tr>" for d in ["Mon", "Tue", "Wed", "Thu", "Fri"])
    desk = "".join(f"<div class='rung'><span class='chk'></span>{t}</div>" for t in ["Pencil, eraser and sharpener", "Water bottle", "Books and notebook", "No TV or tablet nearby", "Good light", "A timer"])
    breaks = "".join(f"<div class='cc'>{t}</div>" for t in ["&#x1F938; 10 star jumps", "&#x1F9D8; Stretch like a cat", "&#x1F4A7; Drink some water", "&#x1F3B5; Dance to one song", "&#x1F32C;&#xFE0F; 5 big breaths", "&#x1F6B6; Walk round the house"])
    return f"""<h1 style='--k:{c}'>Homework Hero pack</h1><p class='sub'>Homework Help and Catch-up &middot; ages 6 to 14 &middot; Good habits make homework quicker and calmer.</p>
<h2>Word mat: homework hero habits</h2>{mat}
<div class='tips'><b>The hero routine:</b> snack and water, clear the desk, plan the order, set a timer for 20 minutes, take a 5-minute brain break, then check your work.</div>
{_p2('Homework Hero pack')}
{_box('1. My homework planner', f"<p>Write each day's homework. Colour one tomato for every 20 minutes of focus. Tick when done!</p><table class='plan2'><tr><th>Day</th><th>Subject</th><th>What to do</th><th>Focus</th><th>Done</th></tr>{rows}</table>", c)}
<div class='grid2'>
{_box('2. Ready-to-learn desk', f"<p>Tick everything before you start.</p><div class='ladder'>{desk}</div>", c)}
{_box('3. Brain-break cards', f"<p>Cut out. After each timer, pick one!</p><div class='ccs two'>{breaks}</div>", c)}
</div>
<div class='tips'><b>Grown-ups:</b> sit nearby but let them try first. Ask "What does the question want you to do?" rather than giving the answer. Praise the effort and the routine.</div>"""

def _fill(fn):
    """Lay each pack out as two full A4 pages: page 1 grows the word mat, page 2 grows the activity boxes."""
    def run():
        h = fn(); i = h.index("<div class='pb'></div>")
        return "<div class='p1'>" + h[:i] + "</div>" + "<div class='pb'></div><div class='p2'>" + h[i + len("<div class='pb'></div>"):] + "</div>"
    return run

PACKS = [
    {"slug": "pack-vocabulary", "fn": _fill(vocabulary), "title": "Word Explorer pack", "program": "Vocabulary Development", "ages": "Ages 4 to 9", "color": "#ffd43b",
     "desc": "A 12-picture describing-words mat, plus a word detective puzzle, a draw-it box and a silly sentence machine."},
    {"slug": "pack-storytelling", "fn": _fill(storytelling), "title": "Story Maker pack", "program": "Storytelling", "ages": "Ages 4 to 10", "color": "#ff8a65",
     "desc": "A story-ingredients word mat (characters, places, magic objects), a roll-a-story game and a story mountain to draw."},
    {"slug": "pack-creative-writing", "fn": _fill(creative_writing), "title": "Little Authors pack", "program": "Creative Writing", "ages": "Ages 5 to 11", "color": "#7ccfb4",
     "desc": "A five-senses word mat, a postcard from a magic place, a name poem and a story starter to finish."},
    {"slug": "pack-handwriting", "fn": _fill(handwriting), "title": "Handwriting Fun pack", "program": "Handwriting Improvement", "ages": "Ages 4 to 8", "color": "#9fb7ff",
     "desc": "A picture alphabet word mat (a to l), words to trace, a bee maze and a name-in-three-sizes challenge."},
    {"slug": "pack-communication", "fn": _fill(communication), "title": "Talk and Listen pack", "program": "Effective Communication", "ages": "Ages 4 to 10", "color": "#ffb3c7",
     "desc": "A feelings word mat with faces, a feelings thermometer, a listen-and-draw game and cut-out talk-time cards."},
    {"slug": "pack-public-speaking", "fn": _fill(public_speaking), "title": "Brave Speaker pack", "program": "Social Skills and Public Speaking", "ages": "Ages 5 to 12", "color": "#c5a3ff",
     "desc": "A speaker's toolbox word mat, a spin-a-topic wheel, a confidence ladder and a talk planner."},
    {"slug": "pack-homework", "fn": _fill(homework), "title": "Homework Hero pack", "program": "Homework Help and Catch-up", "ages": "Ages 6 to 14", "color": "#a5e36b",
     "desc": "A study-habits word mat, a weekly planner with focus tomatoes, a desk checklist and brain-break cards."},
]

PACK_CSS = """
h1[style]{border-left:8px solid var(--k);padding-left:10px}
.p1{height:236mm;display:flex;flex-direction:column}.p1 .wm{flex:1;grid-auto-rows:1fr}
.p2{height:240mm;display:flex;flex-direction:column}.lines{flex:1;display:flex;flex-direction:column;justify-content:space-around}.act .ladder,.act .ccs,.act .therm{flex:1;grid-auto-rows:1fr}.act .match,.act .cols3{flex:1}.act .days{flex:1}.act .days span{display:flex;flex-direction:column}.act .days i{flex:1;min-height:44px}.postcard>div{display:flex;flex-direction:column}.spread{justify-content:space-around}.spread p{margin:0}.postcard .draw{height:auto!important}.wm-card .abc{font:800 16px Nunito,Arial,sans-serif;color:var(--k);text-transform:none}.p2>.act,.p2>.grid2{flex:1 1 auto}.act{display:flex;flex-direction:column}.act .draw,.act .mtn,.act .postcard{flex:1}.mtn{grid-auto-rows:1fr}.mtn-step{display:flex;flex-direction:column}.mtn-step .draw{flex:1}
.wm{display:grid;gap:10px;margin:6px 0 12px}.wm-card{border:3px solid var(--k);border-radius:16px;padding:10px 6px;text-align:center;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;break-inside:avoid}
.wm-pic{font-size:66px;line-height:1.1;font-family:'Noto Color Emoji',sans-serif}.wm-card b{font:800 24px Nunito,Arial,sans-serif}.wm-card small{font-size:13px;color:#55645c}
.pb{break-after:page}.p2h{display:flex;justify-content:space-between;border-bottom:2px solid #005f3f;padding-bottom:5px;margin-bottom:10px;font-size:12px;color:#55645c}.p2h b{color:#005f3f;font:800 14px Nunito,Arial,sans-serif}
.grid2{display:grid;grid-template-columns:1fr 1fr;gap:10px}.grid2 .wide{grid-column:1/-1}
.act{border:2px solid var(--k);border-radius:14px;padding:8px 12px 10px;margin:0 0 10px;break-inside:avoid}.grid2 .act{margin:0}.act h3{font:800 15px Nunito,Arial,sans-serif;margin:0 0 4px;color:#17231d}.act p{margin:0 0 6px}
.draw{border:2px dashed #c9d3cd;border-radius:10px;min-height:60px}.ln{border-bottom:1.5px solid #b9c7bf}
.match{width:100%;border-collapse:collapse}.match td{padding:2px 4px}.match .big{font-size:34px;font-family:'Noto Color Emoji',sans-serif;width:50px}.dot-c{color:#9bb5a7;width:14px}
.cols3{width:100%;border-collapse:collapse;font-size:13px}.cols3 th{background:var(--k);color:#fff;padding:4px 6px;text-align:left}.cols3 td{border:1.5px solid #e1e8e4;padding:5px 6px}.roll .die{font-size:24px;text-align:center;width:36px}
.days{display:flex;gap:8px}.days span{flex:1;text-align:center;font-size:12px;font-weight:700}.days i{display:block;height:26px;border:2px solid var(--k);border-radius:8px;margin-top:3px}
.mtn{display:grid;grid-template-columns:repeat(2,1fr);gap:8px}.mtn-step b{display:block}.mtn-step small{color:#55645c;display:block;margin-bottom:3px}
.postcard{display:grid;grid-template-columns:1fr 1.3fr;gap:12px}.postcard .draw{height:170px}.small{font-size:12px}
.acro{display:flex;gap:8px;align-items:flex-end;margin:7px 0}.acro span{width:28px;height:28px;border:2px solid var(--k);border-radius:6px;flex:none}.acro .ln{flex:1;height:24px}
.trw{display:flex;justify-content:space-between;margin:2px 0 8px;border-bottom:1.5px solid #b9c7bf;background:linear-gradient(#fff 49%,#e3e9f8 49%,#e3e9f8 51%,#fff 51%)}
.trw span{font:400 40px/1.25 'Nunito',Arial,sans-serif;color:transparent;-webkit-text-stroke:1.2px #9aaee6;letter-spacing:2px}.trw span:last-child{-webkit-text-stroke:0;color:transparent}
.maze{width:100%;height:auto}.sizes .ln{margin:6px 0}
.therm{display:grid;gap:4px}.th{display:flex;gap:10px;align-items:center;border-radius:10px;padding:6px 10px}.th b{font:800 18px Nunito,Arial,sans-serif;width:20px}
.ccs{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.ccs.two{grid-template-columns:1fr 1fr}.cc{border:2px dashed var(--k);border-radius:10px;padding:10px;text-align:center;font-weight:700;font-size:13px;min-height:48px;display:flex;align-items:center;justify-content:center}
.wheel{width:100%;max-width:230px;display:block;margin:0 auto}.ladder{display:grid;gap:5px}.rung{display:flex;gap:8px;align-items:center;border:1.5px solid #e1e8e4;border-radius:8px;padding:6px 8px;font-size:13px}
.chk{width:16px;height:16px;border:2px solid var(--k,#005f3f);border-radius:4px;flex:none;display:inline-block}
.plan2{width:100%;border-collapse:collapse;font-size:13px}.plan2 th{background:var(--k);color:#fff;padding:5px;text-align:left}.plan2 td{border:1.5px solid #e1e8e4;height:62px;padding:4px 6px}.plan2 .c{text-align:center;font-family:'Noto Color Emoji',sans-serif;opacity:.55}
"""
