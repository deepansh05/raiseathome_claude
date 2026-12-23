"""Build the Raise at Home static site into ../site/.
Run: python3 -I build.py  (needs Pillow and qrcode)
"""
import html, io, json, os, shutil, sys, urllib.parse
import qrcode, qrcode.image.svg
from PIL import Image
import subprocess, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import content as C
ROOT = os.path.dirname(HERE)
OUT = os.path.join(ROOT, "site")
PHOTOS = os.path.join(ROOT, "photos")
LOGO_SRC = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "photos", "logo.png")

VPA = "vyapar.171295124316@hdfcbank"
PAYEE = "Raise at Home"
WA = "917983755846"
# Web3Forms access key for emailing demo enquiries to help@raiseathome.com
# (get it free at web3forms.com; the key is public by design). Empty = WhatsApp only, no email.
FORM_KEY = ""
# Google Sheet web-app URL (script in google-sheet/enquiries-script.gs). Saves each enquiry as a row
# and emails help@. Use this OR FORM_KEY. Empty = off.
SHEET_URL = ""
# Parent login and class planner (my-classes.html, team page admin.html). Free Firebase Spark plan.
# Paste the web-app config from Firebase console > Project settings > Your apps. Empty = login off
# (the page then says "coming soon"; add ?preview=1 to the URL to try it with data kept in the browser).
FIREBASE = {
    "apiKey": "AIzaSyDGcSTbpuYj-xrkThsOT7Y8eKjGmW4pMyQ",
    "authDomain": "raise-at-home.firebaseapp.com",
    "projectId": "raise-at-home",
    "storageBucket": "raise-at-home.firebasestorage.app",
    "messagingSenderId": "22203951304",
    "appId": "1:22203951304:web:5f68dfae7cfb4aa13fddfd",
}
# Team members who can open admin.html are NOT listed here (this repo and the site are public).
# Add each one in Firebase console > Firestore > collection "admins" > document ID = their email in lowercase.
# Parent self-service rules: cancellations a month, and how many hours ahead.
CANCELS_PER_MONTH = 2
NOTICE_HOURS = 48
# Times parents can pick, in their own time zone: from START to END o'clock every STEP minutes.
SLOTS = {"start": 7, "end": 21, "step": 30}
# Default GST % on monthly invoices (editable per invoice on the team page). Invoice layout: src/invoice-template.html
GST_RATE = 18
PHONE = "+91 79837 55846"
INSTA = "https://www.instagram.com/raiseathome/"
VIDEO = "https://www.instagram.com/p/DdFrky3TSDR/"
REEL = "https://www.instagram.com/raiseathome/reel/DdLKm9TTQMu/"
IG_ICON = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>'
IG_BTN = f'<a class="btn btn-ig" href="{INSTA}" target="_blank" rel="noopener">{IG_ICON}<span>Follow us on Instagram</span></a>'
FI_WA = '<svg viewBox="0 0 32 32" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3zm0 23.6c-2 0-3.9-.5-5.6-1.5l-.4-.2-3.9 1 1-3.8-.3-.4A10.6 10.6 0 1 1 16 26.6zm5.8-7.9c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2l-1 1.2c-.2.2-.4.2-.7.1a8.7 8.7 0 0 1-4.3-3.8c-.3-.6.3-.5 1-1.7.1-.2 0-.4 0-.5l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.1 1.1-1.1 2.7s1.2 3.1 1.3 3.3c.2.2 2.3 3.5 5.5 4.9 2 .9 2.8.9 3.8.8.6-.1 1.9-.8 2.2-1.5.3-.8.3-1.4.2-1.5l-.8-.5z"/></svg>'
FI_PHONE = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>'
FI_PIN = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s7-6.1 7-12a7 7 0 0 0-14 0c0 5.9 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/></svg>'
FI_MAIL = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 6-10 7L2 6"/></svg>'
E = html.escape
import hashlib
_here = os.path.dirname(os.path.abspath(__file__))
VER = hashlib.sha1(b"".join(open(os.path.join(_here, f), "rb").read() for f in ("site.css", "site.js", "parent.js", "app/app.js", "app/app.css", "app/index.html", "app/sw.js", "importer.js", "invoice-template.html", "content.py", "packs.py", "build.py"))).hexdigest()[:8]

def upi(label, amt):
    q = urllib.parse.urlencode({"pa": VPA, "pn": PAYEE, "am": f"{amt:.2f}", "cu": "INR",
                                "tn": f"RAH {label}"[:50]}, quote_via=urllib.parse.quote, safe="@")
    return "upi://pay?" + q

def qr_svg(data):
    img = qrcode.make(data, image_factory=qrcode.image.svg.SvgPathImage, box_size=8, border=2)
    b = io.BytesIO(); img.save(b); s = b.getvalue().decode()
    return s[s.index("<svg"):]

def wa(text):
    return f"https://wa.me/{WA}?text=" + urllib.parse.quote(text)

def pay_block(label, amt):
    u = upi(label, amt)
    return f'''<div class="pay">
  <a class="btn btn-main pay-app" href="{E(u)}">Pay &#8377;{amt:,} with UPI app</a>
  <div class="pay-qr"><div class="qr">{qr_svg(u)}</div><p class="small">Scan with GPay, PhonePe, Paytm or any UPI app</p></div>
  <a class="btn btn-line" href="{E(wa(f'Hi RAH, I have paid Rs {amt:,} for {label}. Sharing the screenshot.'))}" target="_blank" rel="noopener">Paid? Send screenshot on WhatsApp</a>
</div>'''

# Public address of the site, used for link previews (WhatsApp, Facebook, LinkedIn, X).
SITE_URL = "https://www.raiseathome.com/"
OG_TITLE = "Raise at Home (RAH): Skilling the Next Generation of Innovators"
OG_DESC = "Discover our Skill development programs, Creative writing Books and Musical Storytelling Events."
OG_IMG = SITE_URL + "og-preview.jpg"  # built by src/make_og.py, 1200x630, at the top of the repo and site/

def og_tags(fname):
    img = OG_IMG
    # og:url only on the home page; other pages default to the address that was shared.
    url_tag = f'<meta property="og:url" content="{E(SITE_URL)}">' if fname == "index.html" else ""
    return (f'\n<meta property="og:type" content="website"><meta property="og:site_name" content="Raise at Home">'
            f'<meta property="og:title" content="{E(OG_TITLE)}"><meta property="og:description" content="{E(OG_DESC)}">'
            f'{url_tag}<meta property="og:image" content="{E(img)}">'
            f'<meta property="og:image:secure_url" content="{E(img)}"><meta property="og:image:type" content="image/jpeg">'
            f'<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">'
            f'<meta property="og:image:alt" content="A Raise at Home storytelling session, Creative Writing books, and a child working on a worksheet">'
            f'\n<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="{E(OG_TITLE)}">'
            f'<meta name="twitter:description" content="{E(OG_DESC)}"><meta name="twitter:image" content="{E(img)}">')

NAV = [("index.html", "Home"), ("about.html", "Our Philosophy"), ("programs.html", "Programs"),
       ("counselling.html", "Counselling"), ("books-events.html", "Books & Events"),
       ("parent-corner.html", "Parent Corner"), ("resources.html", "Free Resources"), ("careers.html", "Careers")]

# Pages opened from the parent app (/app/) are shown app-style: no website header, footer or chat,
# an app bar with Back, and the app's bottom tabs (see site.js and .in-app rules in site.css).
# Ordinary visitors never get this: it only switches on after the app has been opened in this tab.
APP_MODE_JS = "<script>try{var q=new URLSearchParams(location.search).get('app');if(q==='1')sessionStorage.setItem('rahApp','1');if(q==='0')sessionStorage.removeItem('rahApp');if(sessionStorage.getItem('rahApp'))document.documentElement.classList.add('in-app')}catch(e){}</script>"

def page(fname, title, desc, body, extra_js="", robots=""):
    links = "".join(f'<a href="{h}"{" aria-current=\"page\"" if h == fname else ""}>{t}</a>' for h, t in NAV)
    return f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{E(title)}</title><meta name="description" content="{E(desc)}">{robots}{og_tags(fname)}
<link rel="icon" href="img/logo.png"><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Nunito:wght@600;800&family=Nunito+Sans:opsz,wght@6..12,400;6..12,600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="css/site.css?v={VER}">{APP_MODE_JS}</head>
<body>
<header class="top"><div class="wrap top-in">
  <a class="brand" href="index.html"><img src="img/logo.png" alt="" width="44" height="44"><span><b>Raise at Home</b><small>Magic of skills</small></span></a>
  <a class="btn btn-sun top-cta" href="book-demo.html">Book a demo</a>
  <nav class="nav" aria-label="Main">{links}<a class="btn btn-sun nav-cta" href="book-demo.html">Book a demo</a></nav>
  <details class="login"><summary class="login-link" aria-label="Log in"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/></svg><span>Log in</span><svg class="caret" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></summary>
  <div class="login-menu"><a href="my-classes.html"{' aria-current="page"' if fname == "my-classes.html" else ""}><b>Parent login</b><small>Plan classes, invoices</small></a><a href="admin.html"{' aria-current="page"' if fname == "admin.html" else ""}><b>Team login</b><small>For Raise at Home staff</small></a></div></details>
</div></header>
<main>
{body}
</main>
<footer class="foot"><div class="wrap foot-in">
  <div class="foot-brand"><img src="img/logo-white.png" alt="Raise at Home logo" width="72" height="72"><p class="tag">Magic of skills</p><p class="foot-blurb">Live online classes for families worldwide, and at-home classes where our teachers are based.</p>{IG_BTN}</div>
  <nav aria-label="Quick links"><h4>Quick links</h4><ul class="foot-list"><li><a href="programs.html">Our programs</a></li><li><a href="about.html">Our philosophy</a></li><li><a href="brochure.html">Our brochure</a></li><li><a href="parent-corner.html">Parent Corner</a></li><li><a href="resources.html">Free resources</a></li><li><a href="careers.html">Careers</a></li></ul></nav>
  <div><h4>Talk to us</h4><ul class="foot-list foot-contact"><li><a href="{E(wa('Hi RAH, I would like to know more about your classes.'))}" target="_blank" rel="noopener">{FI_WA}<span>Chat on WhatsApp</span></a></li><li><a href="tel:+917983755846">{FI_PHONE}<span>{PHONE}</span></a></li><li><a href="mailto:help@raiseathome.com">{FI_MAIL}<span>help@raiseathome.com</span></a></li><li><a class="foot-addr" href="https://www.google.com/maps/search/?api=1&amp;query=Whitefield%2C+Bangalore%2C+Karnataka" target="_blank" rel="noopener">{FI_PIN}<span><b>Head office</b>Whitefield, Bangalore (Karnataka)</span></a></li></ul></div>
  <nav aria-label="Policies"><h4>Policies</h4><ul class="foot-list"><li><a href="terms.html">Terms and Conditions</a></li><li><a href="privacy.html">Privacy</a></li><li><a href="refunds.html">Refunds</a></li></ul></nav>
</div><div class="wrap copy"><p>&copy; 2026 Raise at Home. All rights reserved.</p></div></footer>
<div class="chat" id="chat">
<button class="chat-btn" id="chat-btn" type="button" aria-expanded="false" aria-controls="chat-panel"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-5 4v-4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zm3 6.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zm5 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zm5 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z" transform="translate(0 2)"/></svg><span>Chat with us</span></button>
<section class="chat-panel" id="chat-panel" role="dialog" aria-label="Chat with us" hidden>
<header class="chat-head"><img src="img/logo.png" alt="" width="36" height="36"><div><b>Chat with us</b><small>Quick answers from Raise at Home</small></div><button class="chat-x" id="chat-x" type="button" aria-label="Close chat">&times;</button></header>
<div class="chat-log" id="chat-log" aria-live="polite"></div>
<form class="chat-in" id="chat-in"><input name="q" placeholder="Type your question" autocomplete="off" aria-label="Type your question"><button class="btn btn-main" type="submit">Ask</button></form>
<a class="chat-wa" href="{E(wa('Hi RAH, I would like to know more about your classes.'))}" target="_blank" rel="noopener"><svg viewBox="0 0 32 32" width="18" height="18" aria-hidden="true"><path fill="#fff" d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3zm0 23.6c-2 0-3.9-.5-5.6-1.5l-.4-.2-3.9 1 1-3.8-.3-.4A10.6 10.6 0 1 1 16 26.6zm5.8-7.9c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2l-1 1.2c-.2.2-.4.2-.7.1a8.7 8.7 0 0 1-4.3-3.8c-.3-.6.3-.5 1-1.7.1-.2 0-.4 0-.5l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.1 1.1-1.1 2.7s1.2 3.1 1.3 3.3c.2.2 2.3 3.5 5.5 4.9 2 .9 2.8.9 3.8.8.6-.1 1.9-.8 2.2-1.5.3-.8.3-1.4.2-1.5l-.8-.5z"/></svg>Talk to a person on WhatsApp</a>
</section></div>
<script src="js/chat-data.js?v={VER}"></script>
<script src="js/site.js?v={VER}"></script>{extra_js}
</body></html>'''

# Five program types. Skill development has one shared demo for all its skills.
# (key, name, description, colour, aliases for old links, skills)
SKILLS = [
    ("handwriting", "Handwriting improvement", "Neater, faster, more confident handwriting with guided practice."),
    ("storytelling", "Storytelling", "Build imagination, memory and expression by telling and acting out stories."),
    ("vocabulary", "Vocabulary and pronunciation", "Learn new words through games and stories, and say them clearly and confidently."),
    ("communication", "Effective communication and public speaking", "Speak clearly, listen well and speak up in class or on stage."),
    ("social", "Social and behavioural skills", "Make friends, work in groups, manage feelings and build good habits."),
    ("creative-writing", "Creative writing", "Turn ideas into stories, poems and letters, step by step across 5 levels."),
    ("emotional", "Emotional health and well-being", "Understand and manage feelings, build resilience and self-confidence. Can be tailored into any of our skill development classes."),
]
BESTSELLERS = ("handwriting", "storytelling")  # starred as most loved on home + programs pages
STAR = '<svg class="star" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3 6.1 20.6l1.3-6.6L2.5 9.4l6.6-.8z"/></svg>'

PROGRAM_LABEL = {"skills": "Life skills", "stem": "Future skills", "catchup": "School support", "piano": "Music", "yoga": "Health &amp; Wellness"}

PROGRAM_TYPES = [
    ("skills", "Skill development", "Seven core skills that help children write, speak and connect with confidence, and feel good about themselves. One demo class covers them all: we assess your child and suggest the right mix.", "#ffd43b",
     "vocabulary storytelling creative-writing handwriting communication public-speaking social emotional wellbeing", SKILLS),
    ("stem", "STEM and first principles thinking", "Hands-on science, technology, engineering and maths, and learning to break a problem down to basics and reason it through.", "#7ccfb4", "", None),
    ("catchup", "All subjects catch-up classes", "Support with homework and catching up in every school subject, at your child's pace.", "#a5e36b", "homework", None),
    ("piano", "Piano classes", "Learn to play the piano step by step, from first notes to favourite songs.", "#c5a3ff", "", None),
    ("yoga", "Yoga classes", "Playful yoga for kids that builds focus, flexibility and calm.", "#ff8a65", "", None),
]
PROGRAMS = [(k, n, d, c) for k, n, d, c, _, _ in PROGRAM_TYPES]
SESSIONS = [
    ("Expert Child Psychologist Support", "30 min", 1000, "Specialised support for gifted and high-potential children, and for children with diverse learning, developmental and emotional needs.\nOur aim is to understand each child’s unique strengths and challenges and provide guidance that supports their overall growth, confidence and well-being."),
    ("Child & Parent Counselling Support", "40 min", 1000, "Because every child deserves to feel heard, understood and supported.\nAt Raise at Home, we provide guidance and counselling support to help children navigate their emotions, build self-confidence, develop positive relationships and overcome everyday challenges."),
]

def icon(kind):
    paths = {
        "plan": '<circle cx="24" cy="24" r="18"/><path d="M16 24l6 6 11-12"/>',
        "home": '<path d="M8 22L24 9l16 13"/><path d="M13 19v19h22V19"/><path d="M21 38v-9h6v9"/>',
        "spark": '<path d="M24 6v8M24 34v8M6 24h8M34 24h8M12 12l5 5M31 31l5 5M36 12l-5 5M17 31l-5 5"/><circle cx="24" cy="24" r="5"/>',
    }
    return f'<svg viewBox="0 0 48 48" width="44" height="44" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{paths[kind]}</svg>'

GALLERY = [
    ("coro-1.jpg", "An RAH teacher reading a picture book to children seated on cushions, with a guitarist playing"),
    ("coro-2.jpg", "A father and son dancing with colourful ribbons at an RAH storytelling event"),
    ("reader-1.jpg", "Our fun readers: a girl smiling with her RAH Level 3 Creative Writing book"),
    ("coro-3.jpg", "Children waving ribbons while the RAH teacher and parents cheer"),
    ("ceo-1.jpg", "The RAH team with fellow founders and panellists at CEO Conclave 2.0, Manipal University Jaipur"),
    ("coro-4.jpg", "The RAH teacher holding up a puppet and a picture book for the children"),
    ("coro-5.jpg", "Parents and children in a circle during an RAH musical storytelling session"),
    ("reader-2.jpg", "Our fun readers: a boy holding his RAH Level 4 Creative Writing book"),
    ("coro-6.jpg", "The RAH teacher laughing with the children while telling a story"),
    ("ceo-2.jpg", "RAH on stage with the panellists of CEO Conclave 2.0 at Manipal University Jaipur"),
    ("coro-7.jpg", "A smiling boy dancing with a blue ribbon"),
    ("coro-8.jpg", "A lion puppet used to tell a story to the children"),
    ("reader-3.jpg", "Our fun readers: a young girl holding two RAH Creative Writing books"),
]


def hero_gallery():
    slides = "".join(
        f'<img src="img/gallery/{f}" alt="{a}" width="1400" height="933"{"" if i == 0 else " loading=\"lazy\""}'
        f'{" class=\"" + ("on " if i == 0 else "") + ("tall" if f.startswith("reader") or f == "ceo-2.jpg" else "") + "\""}>' for i, (f, a) in enumerate(GALLERY))
    dots = "".join(f'<button type="button" aria-label="Photo {i + 1}"{" class=\"on\"" if i == 0 else ""}></button>'
                   for i in range(len(GALLERY)))
    return (f'<figure class="hero-pic hero-gal" aria-roledescription="carousel" aria-label="Photos from RAH sessions">'
            f'<div class="hg-track">{slides}</div>'
            f'<button type="button" class="hg-nav hg-prev" aria-label="Previous photo">&#8249;</button>'
            f'<button type="button" class="hg-nav hg-next" aria-label="Next photo">&#8250;</button>'
            f'<div class="hg-dots">{dots}</div></figure>')


def home():
    best = {"skills": "Bestsellers: Handwriting &amp; Storytelling", "stem": "Bestseller: First principles thinking"}
    badge = lambda k: f'<span class="best-badge best-sm">{STAR}{best[k]}</span>' if k in best else ""
    cards = "".join(f'<a class="prog{" has-best" if k in best else ""}" href="programs.html#{k}" style="--c:{c}"><span class="dot"></span><h3>{E(n)}</h3><p>{E(d)}</p>{badge(k)}</a>' for k, n, d, c in PROGRAMS)
    return f'''
<section class="hero"><div class="wrap hero-in">
  <div class="hero-txt">
    <p class="kicker">Live online and at-home learning for kids</p>
    <h1>Skilling the Next Generation of Innovators</h1>
    <p class="lead"><strong>Every Child Is Unique. So Is Their Learning Journey.</strong><br>Personalised Home &amp; Online Classes Tailored to Your Child's Needs.</p>
    <div class="row"><a class="btn btn-sun" href="book-demo.html">Book a demo class</a><a class="btn btn-ghost" href="{E(wa('Hi RAH, I would like to know more about your classes.'))}" target="_blank" rel="noopener">Chat on WhatsApp</a></div>
  </div>
  {hero_gallery()}
</div></section>
{awards_strip()}
{numbers_strip()}

<section class="band"><div class="wrap">
  <h2 class="h2">Why parents choose RAH</h2>
  <div class="why">
    <div>{icon("plan")}<h3>Tailored Program for Every Child</h3><p>We assess your child first, then build a program around their pace, needs and goals.</p></div>
    <div>{icon("home")}<h3>Highly Qualified and Trained Teacher for Every Child</h3><p>Every child learns with a qualified, trained teacher, live online anywhere in the world or at your home.</p></div>
    <div>{icon("spark")}<h3>After-School Skills Your Child Needs</h3><p>Communication, creativity, STEM, music and confidence: the skills school doesn't always teach.</p></div>
  </div>
</div></section>

<section class="band band-soft"><div class="wrap">
  <div class="head-row"><h2 class="h2">Our programs</h2><a href="programs.html" class="more">See all programs</a></div>
  <div class="progs">{cards}</div>
</div></section>

<section class="band"><div class="wrap split">
  <div><h2 class="h2">A Little Support Today. A More Confident Tomorrow!</h2>
  <p>Is your child shy, anxious, restless, struggling with screen dependence, or exceptionally gifted? Our team of experienced counsellors and child psychologists is just one click away, online from anywhere.</p>
  <p>Let&rsquo;s understand your child&rsquo;s needs and help them flourish.</p>
  <a class="btn btn-main" href="counselling.html">Book Your Child&rsquo;s Consultation Today!</a></div>
  <ol class="steps"><li><b>Book a demo class</b><span>&#8377;1,000, paid by UPI.</span></li><li><b>We assess your child</b><span>and suggest a plan.</span></li><li><b>Choose your classes</b><span>hourly or monthly, at home or online.</span></li></ol>
</div></section>

<section class="band band-soft"><div class="wrap split">
  <figure class="pic"><img src="img/coro-ribbon-dance.jpg" alt="An RAH teacher leading a ribbon movement activity with young children while parents watch" width="1400" height="933" loading="lazy"></figure>
  <div><h2 class="h2">See RAH in action</h2><p>Watch our teachers, our classes and the families we work with.</p>
  <div class="row"><a class="btn btn-main" href="{REEL}" target="_blank" rel="noopener">Watch our latest reel</a><a class="btn btn-line" href="{VIDEO}" target="_blank" rel="noopener">Our story video</a></div></div>
</div></section>

{pc_teaser()}
{testimonials()}
{awards_strip(getattr(C, "PARTNERS", []), "Our collaborators and partners", "aw-rev", partner_cta())}
<section class="cta"><div class="wrap"><h2>Give your child a head start.</h2><a class="btn btn-sun" href="book-demo.html">Book a demo class</a></div></section>'''

TIPS_WA = "https://whatsapp.com/channel/0029VaQVMGqGJP8LyXU6nY47"  # RAH Community WhatsApp channel

GOOGLE_G = '<svg viewBox="0 0 48 48" width="16" height="16" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>'
TINTS = ["#ffe8a3", "#ffd1c2", "#c8f0e1", "#d6e0ff", "#ffd6e3", "#e5d8ff", "#dcf5c2"]

AWARD_ICON = '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><circle cx="12" cy="9" r="6" fill="#f5a623"/><circle cx="12" cy="9" r="3.6" fill="#ffd36b"/><path d="M8.2 13.6 6.5 21l5.5-2.6 5.5 2.6-1.7-7.4" fill="#0b5d3b"/></svg>'


PARTNER_MSG = ("Hi RAH, we would like to create an event with Raise at Home.\n"
               "Organisation:\nEvent idea:\nPreferred date and city (or online):\nExpected number of children and age group:")


def partner_cta():
    mail = "mailto:help@raiseathome.com?" + urllib.parse.urlencode({"subject": "Event requests", "body": PARTNER_MSG.replace("Hi RAH, w", "Hi RAH,\n\nW")}, quote_via=urllib.parse.quote)
    return f'''<div class="aw-cta"><p>Want to host a storytelling session, workshop or book fair with us?</p>
<div class="row"><a class="btn btn-sun" href="books-events.html#book-event">Create an event with us</a><a class="btn btn-line" href="{E(mail)}">Email us</a></div></div>'''


# home page "in numbers" strip. Figures from the user (13 Dec 2026); never invent these.
NUMBERS = [(2004, "", "Children taught"), (49150, "", "Classes delivered"), (65, "", "Educators"), (12, "", "Counsellors"), (8, "", "Countries")]
INDIA_CITIES = ["Bengaluru", "Hyderabad", "Goa (Panaji)", "Navi Mumbai", "Ahmedabad", "Kota", "Chandigarh", "Dehradun", "Kolkata", "Delhi", "Indore", "Bhopal"]  # from the user's map, 13 Dec
COUNTRIES = ["India", "UAE (Dubai, Abu Dhabi)", "Qatar", "United Kingdom", "Hungary (Budapest)", "USA (California)", "Canada", "Australia"]  # from the user, 13 Dec
WHERE_MAP = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "where-map.html"), encoding="utf-8").read().split("<!-- split -->")  # [world, India]

def numbers_strip():
    # a number with a prefix (the age range) stays still; the others count up
    def big(n, pre):
        return pre + str(n) if pre else f'<span data-count="{n}">{n:,}</span>'
    cells = "".join(f'<div class="num"><p class="num-big">{big(n, pre)}</p><span class="num-line"></span><p class="num-lbl">{lbl}</p></div>'
                    for n, pre, lbl in NUMBERS)
    return f'''<section class="numbers"><div class="wrap"><p class="num-kick">Families who trust us, around the world</p>
<h2 class="num-h">Impact created</h2><div class="num-grid">{cells}</div>
</div></section>'''

def awards_strip(items=None, title="Recognition and awards", cls="", cta=""):
    items = getattr(C, "AWARDS", []) if items is None else items
    if not items:
        return ""
    def badge(a):
        if a.get("logo") and not a.get("title"):
            st = f' style="height:{a["h"]}px"' if a.get("h") else ""
            img = f'<img src="img/{a["logo"]}" alt="{E(a["name"])}" height="70"{st}>'
            if a.get("url"): img = f'<a href="{E(a["url"])}" target="_blank" rel="noopener">{img}</a>'
            img = f'<span class="aw-img">{img}</span>'
            cap = f'<small>{E(a["note"])}</small>' if a.get("note") else ""
            return f'<li class="aw-logo">{img}{cap}</li>'
        ic = f'<img src="img/{a["logo"]}" alt="" width="34" height="34">' if a.get("logo") else AWARD_ICON
        by = " &middot; ".join(E(x) for x in (a.get("by"), a.get("year")) if x)
        return f'<li class="badge">{ic}<span><b>{E(a["title"])}</b>{f"<small>{by}</small>" if by else ""}</span></li>'
    row = "".join(badge(a) for a in items)
    reps = max(2, -(-6 // len(items)))  # enough copies to fill wide screens
    half = row * reps
    return f'''<section class="awards {cls}" aria-label="{title}"><div class="wrap aw-head"><h2>{title}</h2></div>
<div class="aw-strip"><ul class="aw-track">{half}</ul><ul class="aw-track" aria-hidden="true">{half}</ul></div>{cta}</section>'''


def testimonials():
    # Reviews copied from Raise at Home's Google reviews (C.TESTIMONIALS). The section is hidden while the list is empty.
    if not C.TESTIMONIALS:
        return ""
    cards = ""
    for i, t in enumerate(C.TESTIMONIALS):
        n = int(t.get("stars") or 0)
        stars = f'<span class="tc-stars" aria-label="{n} out of 5 stars">' + "&#9733;" * n + '<span class="off">' + "&#9733;" * (5 - n) + "</span></span>" if n else ""
        title = f'<h3 class="tc-title">{E(t["title"])}</h3>' if t.get("title") else ""
        when = "Google review" + (f" &middot; {E(t['when'])}" if t.get("when") else "")
        cards += f'''<figure class="tcard" style="--t:{TINTS[i % len(TINTS)]}"><div class="tc-top">{f'<img class="tc-av" src="img/{t["photo"]}" alt="" width="88" height="88" loading="lazy">' if t.get("photo") else f'<span class="tc-av" aria-hidden="true">{E(t["name"].strip()[:1].upper())}</span>'}{stars}</div>
{title}<blockquote>&ldquo;{E(t['text'])}&rdquo;</blockquote><button type="button" class="tc-more" hidden>Read more</button><figcaption><b>{E(t['name'])}</b><span>{GOOGLE_G} {when}</span></figcaption></figure>'''
    return f'''<section class="band testi" aria-labelledby="testi-h"><div class="wrap">
<div class="testi-head"><div><p class="pill">&#8599; Testimonials</p><h2 class="h2" id="testi-h">Loved by families</h2></div>
<div class="testi-side"><p>What parents say about Raise at Home, in their own words on Google.</p><div class="testi-ctl"><a class="btn btn-line btn-s" href="{E(C.GOOGLE_REVIEWS_URL)}" target="_blank" rel="noopener">Read all reviews &#8594;</a><button type="button" class="tarr" data-dir="-1" aria-label="Previous reviews">&#8249;</button><button type="button" class="tarr" data-dir="1" aria-label="Next reviews">&#8250;</button></div></div></div>
<div class="ttrack" id="ttrack" tabindex="0" aria-label="Reviews">{cards}</div></div></section>'''

def feat(a, short=False):
    if not a.get("feature"): return ""
    t = "Featured on theAsianparent" if short else a["feature"]
    return f'<span class="feat-badge">{STAR}{E(t)}</span>'


def art_card(a):
    return f'''<a class="art{" art-feat" if a.get("feature") else ""}" {art_href(a)}><img src="img/{a['img']}" alt=""{' class="fit-top"' if a.get("fit") else ""} loading="lazy"><div>{feat(a)}<p class="tagline">{E(a['tag'])} &middot; {E(a['ages'])}{mins_txt(a)}</p><h3>{E(a['title'])}</h3><p>{E(a['summary'])}</p></div></a>'''

def tips_band():
    return f'''<section class="tipsband"><div class="wrap tipsband-in"><div><h2 class="h2">Free weekly parenting tips</h2><p>One practical idea every week, on WhatsApp. Games, reading ideas and confidence boosters. Leave any time.</p></div>
<a class="btn btn-sun" href="{E(TIPS_WA)}" target="_blank" rel="noopener">Join on WhatsApp</a></div></section>'''

def mins_txt(a):
    return f" &middot; {a['mins']} min read" if a.get("mins") else ""


def art_href(a):
    if a.get("url"):
        return f'href="{E(a["url"])}" target="_blank" rel="noopener"'
    return f'href="pc-{a["slug"]}.html"'


def pc_teaser():
    cards = "".join(art_card(a) for a in C.ARTICLES[:3])
    return f'''<section class="band pc-teaser"><div class="wrap"><div class="head-row"><h2 class="h2">From the Parent Corner</h2><a href="parent-corner.html" class="more">All articles</a></div>
<div class="arts">{cards}</div>
<p class="res-cta">Free printables for home: <a href="resources.html">vocabulary games, a confidence plan and handwriting sheets</a>.</p></div></section>'''

def parent_corner():
    arts = C.ARTICLES
    slides = "".join(f'''<a class="slide" {art_href(a)}><img src="img/{a['img']}" alt=""{' class="fit-contain"' if a.get("fit") else ""}><div class="slide-txt">{feat(a)}<p class="tagline">{E(a['tag'])}</p><h2>{E(a['title'])}</h2><p>{E(a['summary'])}</p><p class="small">{E(a['ages'])}{mins_txt(a)}</p><span class="more">Read article</span></div></a>''' for a in arts[:4])
    dots = "".join(f'<button type="button" class="sdot" aria-label="Show article {i+1}"></button>' for i in range(min(4, len(arts))))
    tags = []
    for a in arts:
        if a["tag"] not in tags: tags.append(a["tag"])
    tabs = '<button type="button" class="ctab on" data-tag="all">All</button>' + "".join(f'<button type="button" class="ctab" data-tag="{E(t)}">{E(t)}</button>' for t in tags)
    cards = "".join(f'''<a class="art{" art-feat" if a.get("feature") else ""}" data-tag="{E(a['tag'])}" {art_href(a)}><img src="img/{a['img']}" alt=""{' class="fit-top"' if a.get("fit") else ""} loading="lazy"><div>{feat(a)}<p class="tagline">{E(a['tag'])} &middot; {E(a['ages'])}{mins_txt(a)}</p><h3>{E(a['title'])}</h3><p>{E(a['summary'])}</p></div></a>''' for a in arts)
    latest = "".join(f'''<li><a {art_href(a)}><img src="img/{a['img']}" alt=""{' class="fit-top"' if a.get("fit") else ""} loading="lazy"><span><b>{E(a['title'])}</b><small>{E(a['tag'])}{" &middot; Featured" if a.get("feature") else ""}</small></span></a></li>''' for a in arts[:4])
    res = "".join(f'<li><a href="resources.html#{r["slug"]}">{E(r["title"])}</a></li>' for r in C.RESOURCES)
    return f'''<section class="mag-head"><div class="wrap"><p class="tagline">From the Raise at Home team</p><h1>Parent Corner</h1><p class="lead">Simple, practical ideas to help your child learn, speak and grow at home.</p></div></section>
<section class="mag"><div class="wrap mag-in">
<div class="mag-main">
  <div class="slider-wrap"><div class="slider" id="slider">{slides}</div>
  <button type="button" class="sarrow prev" aria-label="Previous article">&#8249;</button><button type="button" class="sarrow next" aria-label="Next article">&#8250;</button>
  <div class="sdots">{dots}</div></div>
  <div class="ctabs" role="tablist" aria-label="Topics">{tabs}</div>
  <div class="arts arts-2" id="arts">{cards}</div>
</div>
<aside class="mag-side">
  <div class="side-box"><h3>Latest</h3><ul class="latest">{latest}</ul></div>
  <div class="side-box side-g"><h3>Join our community</h3><p>Parenting tips and RAH news on our WhatsApp channel, RAH Community.</p><div class="comm-qr">{qr_svg(TIPS_WA)}</div><p class="small">Scan with your phone camera, or tap below.</p><a class="btn btn-sun" href="{E(TIPS_WA)}" target="_blank" rel="noopener">Join on WhatsApp</a></div>
  <div class="side-box"><h3>Free printables</h3><ul class="reslist">{res}</ul></div>
  <div class="side-box side-sun"><h3>Want expert help?</h3><p>Live online or at-home classes for ages 3 to 16.</p><a class="btn btn-main" href="book-demo.html">Book a demo class</a></div>
</aside>
</div></section>'''

def article(a):
    more = "".join(art_card(b) for b in C.ARTICLES if b is not a)[:]
    return f'''<article class="post{" post-" + a["theme"] if a.get("theme") else ""}"><header class="post-head"><div class="wrap narrow"><p class="tagline"><a href="parent-corner.html">Parent Corner</a> &middot; {E(a['tag'])} &middot; {E(a['ages'])}</p><h1>{E(a['title'])}</h1><p class="small">By the Raise at Home team &middot; {E(a['date'])}{mins_txt(a)}</p></div></header>
<div class="wrap narrow post-body"><img class="post-img{' fit-contain' if a.get('fit') else ''}" src="img/{a['img']}" alt="" >{a['body']}
<aside class="post-cta"><h3>Want an expert to work with your child?</h3><p>Our teachers build these skills through play, at your home or live online, wherever you are.</p><a class="btn btn-main" href="book-demo.html#{a['program']}">Book a demo class</a></aside></div></article>
{tips_band()}<section class="band band-soft"><div class="wrap"><h2 class="h2">More from the Parent Corner</h2><div class="arts">{more}</div></div></section>'''

def resources():
    def card(r):
        prog = f'<p class="res-prog">{E(r["program"])}</p>' if r.get("program") else ""
        return f'''<article class="res" id="{r['slug']}" style="--c:{r['color']}"><div class="res-top"><span class="dot"></span><p class="tagline">{E(r['ages'])} &middot; {E(r['pages'])} &middot; Printable PDF</p></div>
{prog}<h3>{E(r['title'])}</h3><p>{E(r['desc'])}</p><div class="res-btns"><a class="btn btn-main dl-gate" href="resources/{r['slug']}.pdf" data-title="{E(r['title'])}" target="_blank" rel="noopener">Download free PDF</a></div></article>'''
    packs = "".join(card(r) for r in C.RESOURCES if r.get("group") == "packs")
    rest = "".join(card(r) for r in C.RESOURCES if r.get("group") != "packs")
    return f'''<section class="pagehead"><div class="wrap"><h1>Free resources</h1><p class="lead">Printable activities for home, made by Raise at Home teachers. Download any of them free. We'll also send you our weekly parenting tips if you'd like them.</p></div></section>
<section class="band"><div class="wrap"><h2 class="h2">Activity packs for each program</h2><p class="res-intro">Two colourful pages per program: a picture word mat to stick on the fridge, plus creative activities to do together.</p><div class="res-grid">{packs}</div></div></section>
<section class="band band-soft"><div class="wrap"><h2 class="h2">More printables</h2><div class="res-grid">{rest}</div></div></section>{tips_band()}{dl_dialog()}'''

def dl_dialog():
    ages = "".join(f"<option>{a}</option>" for a in range(3, 17))
    return f'''<dialog id="dl-dialog" class="dl-dialog" aria-labelledby="dl-h">
<button class="dl-x" id="dl-x" type="button" aria-label="Close">&times;</button>
<form id="dl-form" class="form" novalidate>
  <h2 class="h3" id="dl-h">Get your free printable</h2><p class="small">&ldquo;<span id="dl-title"></span>&rdquo;. Tell us a little about you and the download starts right away.</p>
  <input type="checkbox" name="botcheck" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px">
  <label>Parent's name<input name="name" required autocomplete="name"></label>
  <label>Phone / WhatsApp<input name="phone" type="tel" required autocomplete="tel" inputmode="tel"></label>
  <label><span>Email <span class="opt">(optional)</span></span><input name="email" type="email" autocomplete="email"></label>
  <div class="two"><label><span>Country and city <span class="opt">(optional)</span></span><input name="place" autocomplete="address-level2" placeholder="e.g. Dubai, UAE"></label>
  <label>Child's age<select name="age" required><option value="">Choose</option>{ages}</select></label></div>
  <label class="check"><input type="checkbox" name="tips" checked> Send me free weekly parenting tips on WhatsApp</label>
  <p class="err" role="alert" hidden>Please fill in the highlighted fields.</p>
  <button class="btn btn-main" type="submit">Get the PDF</button>
  <p class="small">We use these details only to send you resources and tips from Raise at Home. See our <a href="privacy.html">privacy policy</a>.</p>
</form>
<div id="dl-done" class="dl-done" hidden><h2 class="h3">Thank you!</h2><p>Your download has started. If it didn't, tap below.</p><a class="btn btn-main" id="dl-go" href="#" target="_blank" rel="noopener" download>Download the PDF</a></div>
</dialog>'''

def build_pdfs():
    outdir = os.path.join(OUT, "resources"); os.makedirs(outdir)
    logo = "file://" + os.path.join(OUT, "img", "logo.png")
    chrome = shutil.which("google-chrome") or shutil.which("chromium")
    with tempfile.TemporaryDirectory() as td:
        for r in C.RESOURCES:
            htm = f'''<!DOCTYPE html><html><head><meta charset="utf-8"><style>{C.PRINT_CSS}</style></head><body>
<header><img src="{logo}" alt=""><b>Raise at Home</b><span>raiseathome.com &middot; WhatsApp {PHONE}</span></header>
{C.RESOURCE_PAGES[r['slug']]()}<footer>Free printable from Raise at Home. Personalised learning at home and online for ages 3 to 16. Book a demo class at raiseathome.com</footer></body></html>'''
            src = os.path.join(td, r["slug"] + ".html")
            open(src, "w", encoding="utf-8").write(htm)
            subprocess.run([chrome, "--headless=new", "--no-sandbox", "--disable-gpu", "--no-pdf-header-footer",
                            "--print-to-pdf=" + os.path.join(outdir, r["slug"] + ".pdf"), "file://" + src],
                           check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=120)

def _ph(d): return f'<svg class="philo-ic" viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{d}</svg>'
PH_PATH = _ph('<circle cx="12" cy="12" r="10"/><path d="m16.2 7.8-2.1 6.3-6.3 2.1 2.1-6.3z"/>')
PH_STAR = _ph('<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.2-6.2 3.2L7 14.2 2 9.3l6.9-1z"/>')
PH_HOME = _ph('<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>')
PH_HAND = _ph('<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/>')

def about():
    return f'''
<section class="pagehead"><div class="wrap"><h1>Our Philosophy</h1><p class="lead">A learning company for children everywhere, building the skills textbooks don't teach.</p></div></section>
<section class="band philo-band" id="philosophy"><div class="wrap"><div class="philo">
  <h2 class="philo-h"><span class="philo-k">Our philosophy</span>Raise at Home (RAH): <span lang="hi">राह</span>, pronounced <i>raah</i>, meaning &ldquo;path&rdquo; or &ldquo;way&rdquo;.</h2>
  <div class="philo-grid">
    <ul class="philo-pts">
      <li>{PH_PATH}<p><b>A path and a cheer</b>: &ldquo;RAH&rdquo; means a path, a cheer or an exclamation of encouragement and enthusiasm.</p></li>
      <li>{PH_STAR}<p><b>Joy in excellence</b>: We believe true joy is found in the pursuit of excellence, exploring deeply, and discovering what we are capable of.</p></li>
      <li>{PH_HOME}<p><b>Learning at home</b>: We believe in the philosophy of learning skills at home and in their comfort zone.</p></li>
      <li>{PH_HAND}<p><b>Our responsibility</b>: As Educators of RAH, it is our greatest responsibility to guide every child on this path early in life at their comfort zone and give them the best of this world.</p></li>
    </ul>
    <div class="philo-pics">
      <img src="img/gallery/coro-6.jpg" alt="An RAH teacher holding up a lion puppet during a storytelling session" width="1400" height="933" loading="lazy">
      <img src="img/gallery/coro-7.jpg" alt="A smiling boy dancing with a blue ribbon at an RAH event" width="1400" height="933" loading="lazy">
      <img class="wide" src="img/gallery/coro-1.jpg" alt="Children sitting in a circle around an RAH storyteller" width="1400" height="933" loading="lazy">
    </div>
  </div>
  <p class="philo-end">That is why we are Raise at Home (RAH).</p>
</div></div></section>
<section class="band"><div class="wrap split">
  <div><h2 class="h2">Who we are</h2><p>Raise at Home (RAH) is a learning company for children aged 3 to 16, working with families around the world. Our trained teachers meet your child live online, or come to your home where we teach in person, to build practical skills: clear speaking, confident writing, creative thinking and good learning habits.</p>
  <p>Alongside our skill development classes, we also run <a href="programs.html#stem">STEM and first principles thinking</a> classes, where children explore science, technology, engineering and maths through hands-on activities and learn to break a problem down to basics; <a href="programs.html#piano">piano classes</a> that take children from their first notes to playing songs they love; and playful <a href="programs.html#yoga">yoga for kids</a> that builds focus, flexibility and calm.</p>
  </div>
  <figure class="pic"><img src="img/coro-child.jpg" alt="A young child holding a ribbon wand during an RAH session" width="1400" height="933" loading="lazy"></figure>
</div></section>
<section class="band band-soft where"><div class="wrap"><h2 class="h2">Where we are</h2>
<p class="lead-p">Families in 8 countries learn with us live online, and our educators teach at home in cities across India.</p>
{WHERE_MAP[0]}
<div class="wm-row">{WHERE_MAP[1]}
<div class="wm-lists"><div><h3 class="h3">Countries</h3><ul class="wm-tags">{"".join(f"<li>{c}</li>" for c in COUNTRIES)}</ul></div>
<div><h3 class="h3">Cities in India</h3><ul class="wm-tags">{"".join(f"<li>{c}</li>" for c in INDIA_CITIES)}</ul></div></div></div>
</div></section>
<section class="band founder"><div class="wrap founder-in">
  <video class="fvid" controls preload="none" playsinline poster="media/founder-intro-poster.jpg?v=2" width="480" height="854"><source src="media/founder-intro.mp4?v=2" type="video/mp4">Your browser can't play this video.</video>
  <div><p class="kicker kicker-g">From the founder's desk</p><h2 class="h2">Raise at Home and its products</h2><p>Hear from our founder about why RAH exists, how we teach, and what we want for every child we work with.</p><p class="small">About 2 minutes</p><a class="btn btn-sun" href="book-demo.html">Book a demo class</a></div>
</div></section>
<section class="band band-soft"><div class="wrap"><h2 class="h2">Our approach</h2><ul class="approach"><li><b>Child first.</b> Every plan starts with understanding your child.</li><li><b>Learning by doing.</b> Stories, games, music and activities.</li><li><b>Parents in the loop.</b> Regular updates on progress.</li><li class="ap-sdg"><b>Quality education for all.</b> We support UN Sustainable Development Goal 4.<span class="ap-logos"><img src="img/awards/un-flag.svg" alt="Flag of the United Nations" width="60" height="40" loading="lazy"><img src="img/awards/sdg-wheel.png" alt="UN Sustainable Development Goals logo" width="48" height="48" loading="lazy"></span></li></ul></div></section>
<section class="cta"><div class="wrap"><h2>See how we work with your child.</h2><a class="btn btn-sun" href="book-demo.html">Book a demo class</a></div></section>'''

PROGRAM_LOOK = {  # panel colour, photo in img/ (None = icon panel until a real photo is added)
    "skills": ("#12707a", "programs/skills.jpg", "An RAH teacher reading a picture book to children with a colourful monster puppet while a musician plays guitar", "90% 45%"),
    "stem": ("#5b3a9b", "programs/stem.svg", "STEM: science, technology, engineering and mathematics", "center", "contain"),
    "catchup": ("#24804a", "programs/catchup.jpg", "A teacher helping a young child read through his schoolbook", "12% 50%"),
    "piano": ("#b8326b", "programs/piano.jpg", "A child's hand playing the keys of a white piano", "55% 50%"),
    "yoga": ("#c9582e", "programs/yoga.jpg", "Young children moving and stretching with coloured ribbons in an RAH movement class", "50% 45%"),
}
PROGRAM_ICON = {
    "stem": '<ellipse cx="50" cy="50" rx="42" ry="15"/><ellipse cx="50" cy="50" rx="42" ry="15" transform="rotate(60 50 50)"/><ellipse cx="50" cy="50" rx="42" ry="15" transform="rotate(-60 50 50)"/><circle cx="50" cy="50" r="6"/>',
    "piano": '<path d="M38 76V20l40-10v54"/><ellipse cx="28" cy="76" rx="12" ry="9"/><ellipse cx="68" cy="66" rx="12" ry="9"/><path d="M38 34l40-10"/>',
    "yoga": '<circle cx="50" cy="18" r="9"/><path d="M50 28v34M20 40q16 8 30 6q14 2 30-6M26 82q12-16 24-20q12 4 24 20M18 84h64"/>',
}


def programs():
    def row(i, k, n, d, c, alias, skills):
        bg, photo, alt, *pos = PROGRAM_LOOK[k]
        anchors = "".join(f'<span id="{x}" class="anchor"></span>' for x in alias.split() if x not in {s_[0] for s_ in (skills or [])})
        inner = ""
        if skills:
            inner = '<ul class="pt-skills">' + "".join(
                f'<li id="{sk}" title="{E(sd)}"{" class=\"best\"" if sk in BESTSELLERS else ""}>{STAR + E(sn) + "<b>Bestseller</b>" if sk in BESTSELLERS else E(sn)}</li>' for sk, sn, sd in skills) + '</ul>'
        btn = "Book a demo for skill development" if skills else "Book a demo"
        if photo:
            pic = f'<figure class="pt-photo{' pt-contain' if pos[1:] == ['contain'] else ''}"><img src="img/{photo}" alt="{E(alt)}" loading="lazy"{f' style="object-position:{pos[0]}"' if pos else ''}></figure>'
        else:
            pic = f'<figure class="pt-photo pt-icon" style="--bg:{bg}"><svg viewBox="0 0 100 100" aria-hidden="true">{PROGRAM_ICON[k]}</svg></figure>'
        return f'''<section class="pt-split{' flip' if i % 2 else ''}" id="{k}" style="--bg:{bg}">{anchors}{pic}
<div class="pt-text"><div class="pt-in"><p class="pt-num">{PROGRAM_LABEL[k]}</p><h2>{E(n)}</h2><p>{E(d)}</p>{inner}
<p class="pt-meta">Live online or at home &middot; Hourly or monthly</p><a class="btn btn-sun" href="book-demo.html#{k}">{btn}</a></div></div></section>'''
    rows = "".join(row(i, *t) for i, t in enumerate(PROGRAM_TYPES))
    return f'''
<section class="pagehead"><div class="wrap"><h1>Programs</h1><p class="lead">Hourly or monthly classes, live online from anywhere in the world or at your home. Every program starts with a 1-hour demo class (&#8377;1,000), where we assess your child and suggest a plan.</p></div></section>
<section class="band"><div class="wrap split prog-intro">
  <figure class="pic"><img src="img/coro-vocabulary.jpg" alt="A child smiling while working through an RAH worksheet" width="1400" height="933"></figure>
  <div><h2 class="h2">Learning that feels like play</h2><p>Every class mixes games, stories and hands-on activity sheets, so children build real skills without it feeling like extra school.</p><a class="btn btn-sun" href="book-demo.html">Book a demo class</a></div>
</div></section>
<div class="pt-list wrap">{rows}</div>
<div class="wrap"><p class="small note" style="margin:0 0 56px">Class fees depend on hours and format. We share a plan and fees after the demo.</p></div>'''

def counselling():
    ss = "".join(f'''<article class="sess"><div class="sess-top"><h3>{E(n)}</h3><p class="meta"><span>{t}</span><b>&#8377;{a:,}</b></p><p>{E(d).replace(chr(10), '<br>')}</p></div>
<a class="btn btn-main" href="#book-session" data-sess="{k}">Book this session</a></article>''' for k, (n, t, a, d) in enumerate(SESSIONS))
    sopts = "".join(f'<option value="{k}">{E(n)} ({t}, &#8377;{a:,})</option>' for k, (n, t, a, d) in enumerate(SESSIONS))
    ages = "".join(f"<option>{a}</option>" for a in range(3, 17))
    pays = "".join(f'<div class="c-pay" data-sess="{k}" hidden><h2 class="h2">Pay &#8377;{a:,} for {E(n)}</h2>'
                   + pay_block(n, a).replace("Paid? Send screenshot on WhatsApp", "Paid? Send details and screenshot").replace('class="btn btn-line"', 'class="btn btn-line c-wa"')
                   + '</div>' for k, (n, t, a, d) in enumerate(SESSIONS))
    return f'''
<section class="pagehead"><div class="wrap"><h1>Counselling</h1><p class="lead">Some children need more than lessons. Our online counselling sessions help with the worries and habits that hold them back.</p></div></section>
<section class="band band-soft" id="sessions"><div class="wrap"><h2 class="h2">Online counselling sessions</h2>
<p>All counselling sessions are online, by video call, wherever you are. Choose a session, tell us about your child, then pay by UPI. We reply within a day to fix a time.</p>
<div class="sessions">{ss}</div></div></section>
<section class="band" id="book-session"><div class="wrap demo">
<form id="couns-form" class="form" novalidate>
  <input type="checkbox" name="botcheck" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px">
  <h2 class="h2">Book a counselling session</h2>
  <ol class="formsteps"><li class="on">Your details</li><li>Pay</li><li>Send on WhatsApp</li></ol>
  <label>Session<select name="session" required><option value="">Choose</option>{sopts}</select></label>
  <label>Parent's name<input name="name" required autocomplete="name"></label>
  <label>Phone / WhatsApp<input name="phone" type="tel" required autocomplete="tel" inputmode="tel"></label>
  <label><span>Email <span class="opt">(optional)</span></span><input name="email" type="email" autocomplete="email"></label>
  <label>Country and city<input name="place" required autocomplete="address-level2" placeholder="For example, Dubai, UAE"></label>
  <div class="two"><label>Child's age<select name="age" required><option value="">Choose</option>{ages}</select></label>
  <label><span>Preferred days and times <span class="opt">(optional)</span></span><input name="when" placeholder="For example, weekday evenings"></label></div>
  <label>What would you like support with?<textarea name="concern" rows="4" required placeholder="A few lines about your child and what you have noticed"></textarea></label>
  <p class="small">What you share stays private and is read only by our counselling team.</p>
  <p class="err" role="alert" hidden>Please fill in the highlighted fields.</p>
  <button class="btn btn-sun" type="submit">Continue to payment</button>
</form>
<div id="couns-pay" class="form" hidden>
  <ol class="formsteps"><li class="done">Your details</li><li class="on">Pay</li><li>Send on WhatsApp</li></ol>
  {pays}
  <button class="linkbtn" type="button" id="couns-back">Edit details</button>
</div>
<aside class="contact"><h3>Prefer to talk first?</h3><p><a href="{E(wa('Hi RAH, I have a question about counselling sessions.'))}" target="_blank" rel="noopener">WhatsApp {PHONE}</a></p><p><a href="tel:+917983755846">Call {PHONE}</a></p><p>Sessions are online, for families worldwide.</p></aside>
</div></section>'''

BOOK_LEVELS = [(1, "Creative Writing"), (2, "Creative Writing &amp; Storytelling"), (3, "Creative Writing &amp; Effective Communication"),
               (4, "Creative Writing &amp; Public Speaking Skills"), (5, "Creative Writing &amp; Vocabulary Skills Development")]

BOOK_PICS = [
    ("All five levels of the RAH Creative Writing books"),
    ("Level 1 Creative Writing book"),
    ("Level 2 Creative Writing and Storytelling book"),
    ("Level 3 Creative Writing and Effective Communication book"),
    ("Level 4 Creative Writing and Public Speaking Skills book"),
    ("Level 5 Creative Writing and Vocabulary Skills Development book"),
    ("Inside page: Poetry reading skills, the poem Try Again"),
    ("Inside page: Summer word mat with a sentence-writing activity"),
    ("Inside pages: picture-based writing activities"),
    ("Inside page: Vocabulary skills, a literacy word search"),
    ("Inside page: Test your AI skills activity"),
    ("Inside page: All-season word mat"),
]


def book_viewer(vid="book-look", pics=BOOK_PICS, folder="img/books", main="book", w=1400, h=933, files=None):
    """files: optional list of (big, thumb) image names, so each picture has its own unique file name"""
    files = files or [(f"{main}-{i + 1:02d}.jpg", f"thumb-{i + 1:02d}.jpg") for i in range(len(pics))]
    thumbs = "".join(
        f'<button type="button" data-i="{i}" data-full="{folder}/{files[i][0]}"{" class=\"on\"" if i == 0 else ""} aria-label="{E(a)}"><img src="{folder}/{files[i][1]}" alt="" loading="lazy"></button>'
        for i, a in enumerate(pics))
    return (f'<div class="bv" id="{vid}"><div class="bv-main"><img src="{folder}/{files[0][0]}" alt="{E(pics[0])}" width="{w}" height="{h}">'
            f'<button type="button" class="hg-nav hg-prev" aria-label="Previous picture">&#8249;</button>'
            f'<button type="button" class="hg-nav hg-next" aria-label="Next picture">&#8250;</button>'
            f'<span class="bv-count">1 / {len(pics)}</span></div>'
            f'<p class="bv-cap">{E(pics[0])}</p><div class="bv-thumbs">{thumbs}</div></div>')


# Christmas handwriting worksheets (17 Dec 2026, user; 200-page edition 22 Dec): printable A4 PDF, Rs 500, sent on WhatsApp/email after payment.
# The full PDF is NOT in this public repo (it is in project files rah-products/); the site shows watermarked previews.
XMAS_NAME = "Christmas Digital Handwriting Worksheets for Handwriting improvement"
XMAS_PRICE = 500
XMAS_PAGES = [  # user (22 Dec): show only these pages; never the rest. Files are named by page number (no reuse, so no stale cache).
    (1, "Page 1: the cover"),
    (6, "Page 6: Snowy Day patterns"),
    (40, "Page 40: Number 7"),
    (50, "Page 50: Dot to dot, Santa's house"),
    (100, "Page 100: a spelling page from the middle"),
    (199, "Page 199: a colouring page"),
    (200, "Page 200: the Super Writer certificate"),
]
XMAS_PICS = [c for _, c in XMAS_PAGES]
XMAS_FILES = [(f"page-{n:03d}.jpg", f"page-{n:03d}-thumb.jpg") for n, _ in XMAS_PAGES]


def xmas_worksheets():
    return f'''
<div class="wrap split book-split xmas" id="christmas-worksheets">
  <div class="book-look xmas-look">{book_viewer("xmas-look", XMAS_PICS, "img/worksheets/christmas", "sheet", 909, 1286, XMAS_FILES)}</div>
  <div><p class="xmas-tag">New for Christmas</p> <p class="xmas-tag xmas-age">For ages 2+</p><h2 class="h2">{E(XMAS_NAME)}</h2>
  <p>A 200 pages sheet for Christmas that turns handwriting practice into festive fun: beautiful warm-up patterns, numbers 1 to 20, letters A to Z, Christmas spellings, Santa story writing and lots of colouring pages.</p>
  <ul class="xmas-list"><li>200 pages sheet, printable A4 (digital PDF)</li><li>For ages 2+</li><li>Christmas patterns, numbers, letters, spellings and sentences</li><li>Fun Santa stories to finish, letters to Santa and a wish list</li><li>Colouring pictures, pattern circles and colour by number</li><li>Made by the RAH Handwriting Improvement Program team</li><li>Print at home, as many copies as your family needs</li></ul>
  <p class="price">&#8377;{XMAS_PRICE:,} <span class="small">Digital PDF, sent on WhatsApp and email after payment</span></p>
  <p><button type="button" class="btn btn-sun" id="xmas-buy">Buy now</button> <a class="linkbtn" href="#xmas-look">See the sheets</a></p>
  </div>
</div>
<div class="wrap" id="xmas-order-wrap" hidden><div class="demo">
<form id="xmas-form" class="form" novalidate>
  <input type="checkbox" name="botcheck" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px">
  <ol class="formsteps"><li class="on">Your details</li><li>Pay</li><li>Send screenshot</li></ol>
  <h2 class="h2">Where should we send the worksheets?</h2>
  <label>Name<input name="name" required autocomplete="name"></label>
  <div class="two"><label>Phone / WhatsApp<input name="phone" type="tel" required autocomplete="tel" inputmode="tel"></label>
  <label>Email<input name="email" type="email" required autocomplete="email"></label></div>
  <label>Country<input name="country" required autocomplete="country-name" value="India"></label>
  <p class="err" role="alert" hidden>Please fill in the highlighted fields.</p>
  <button class="btn btn-sun" type="submit">Continue to payment</button>
</form>
<div id="xmas-pay" class="form" hidden>
  <ol class="formsteps"><li class="done">Your details</li><li class="on">Pay</li><li>Send screenshot</li></ol>
  <div class="xmas-in"><h2 class="h2">Pay &#8377;{XMAS_PRICE:,} for the Christmas worksheets</h2>
  <p class="small">Pay by UPI, then send us the payment screenshot on WhatsApp. We send the PDF on WhatsApp and email, usually within a few hours.</p>
  {pay_block("Christmas Handwriting Worksheets", XMAS_PRICE).replace('class="btn btn-line"', 'class="btn btn-line xmas-wa"')}</div>
  <div class="xmas-abroad" hidden><h2 class="h2">Almost done</h2><p>Thank you! UPI works only in India, so we will WhatsApp you another way to pay. You can also message us now.</p><a class="btn btn-main" id="xmas-wa-abroad" href="{E(wa('Hi RAH'))}" target="_blank" rel="noopener">Message us on WhatsApp</a></div>
  <button class="linkbtn" type="button" id="xmas-back">Edit details</button>
</div>
</div></div>'''


# Festival of India handwriting sheets (22 Dec 2026, user): 70-page A4 PDF, Rs 500, ages 2+, same flow as the Christmas worksheets.
# Full PDF is NOT in this public repo (project files rah-products/); only these watermarked preview pages are shown (user's choice).
FEST_NAME = "Festival of India Handwriting Sheets"
FEST_PRICE = 500
FEST_PAGES = [
    (1, "Page 1: the cover"),
    (2, "Page 2: what is inside"),
    (5, "Page 5: Makar Sankranti"),
    (6, "Page 6: Sankranti patterns"),
    (10, "Page 10: Holi"),
    (11, "Page 11: Holi patterns"),
    (13, "Page 13: a short story for Holi"),
    (15, "Page 15: Eid"),
    (38, "Page 38: a short story for Ganesh Chaturthi"),
    (40, "Page 40: Onam"),
    (54, "Page 54: Diwali colouring sheet"),
    (58, "Page 58: a short story for Guru Nanak Jayanti"),
]
FEST_PICS = [c for _, c in FEST_PAGES]
FEST_FILES = [(f"page-{n:03d}.jpg", f"page-{n:03d}-thumb.jpg") for n, _ in FEST_PAGES]


def festival_sheets():
    return f'''
<div class="wrap split book-split xmas" id="festival-sheets">
  <div class="book-look xmas-look">{book_viewer("fest-look", FEST_PICS, "img/worksheets/festivals", "sheet", 909, 1286, FEST_FILES)}</div>
  <div><p class="xmas-tag">New</p> <p class="xmas-tag xmas-age">For ages 2+</p><h2 class="h2">{E(FEST_NAME)}</h2>
  <p>These 70 pages take your child through 12 festivals of India, from Makar Sankranti to Christmas, with colourful pictures, lovely patterns, words to trace and short stories.</p>
  <ul class="xmas-list"><li>70 printable A4 pages (digital PDF)</li><li>For ages 2+</li><li>12 festivals, including Holi, Eid, Raksha Bandhan, Onam, Diwali and Guru Nanak Jayanti</li><li>Writing patterns, letters, words and sentences to trace and write</li><li>12 short stories, each with a question to answer</li><li>Colouring sheets, rangoli pages and a certificate</li><li>Made by the RAH Handwriting Improvement Program team</li><li>Print at home, as many copies as your family needs</li></ul>
  <p class="price">&#8377;{FEST_PRICE:,} <span class="small">Digital PDF, sent on WhatsApp and email after payment</span></p>
  <p><button type="button" class="btn btn-sun" id="fest-buy">Buy now</button> <a class="linkbtn" href="#fest-look">See the sheets</a></p>
  </div>
</div>
<div class="wrap" id="fest-order-wrap" hidden><div class="demo">
<form id="fest-form" class="form" novalidate>
  <input type="checkbox" name="botcheck" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px">
  <ol class="formsteps"><li class="on">Your details</li><li>Pay</li><li>Send screenshot</li></ol>
  <h2 class="h2">Where should we send the sheets?</h2>
  <label>Name<input name="name" required autocomplete="name"></label>
  <div class="two"><label>Phone / WhatsApp<input name="phone" type="tel" required autocomplete="tel" inputmode="tel"></label>
  <label>Email<input name="email" type="email" required autocomplete="email"></label></div>
  <label>Country<input name="country" required autocomplete="country-name" value="India"></label>
  <p class="err" role="alert" hidden>Please fill in the highlighted fields.</p>
  <button class="btn btn-sun" type="submit">Continue to payment</button>
</form>
<div id="fest-pay" class="form" hidden>
  <ol class="formsteps"><li class="done">Your details</li><li class="on">Pay</li><li>Send screenshot</li></ol>
  <div class="xmas-in"><h2 class="h2">Pay &#8377;{FEST_PRICE:,} for the Festival of India sheets</h2>
  <p class="small">Pay by UPI, then send us the payment screenshot on WhatsApp. We send the PDF on WhatsApp and email, usually within a few hours.</p>
  {pay_block(FEST_NAME, FEST_PRICE).replace('class="btn btn-line"', 'class="btn btn-line xmas-wa"')}</div>
  <div class="xmas-abroad" hidden><h2 class="h2">Almost done</h2><p>Thank you! UPI works only in India, so we will WhatsApp you another way to pay. You can also message us now.</p><a class="btn btn-main" id="fest-wa-abroad" href="{E(wa('Hi RAH'))}" target="_blank" rel="noopener">Message us on WhatsApp</a></div>
  <button class="linkbtn" type="button" id="fest-back">Edit details</button>
</div>
</div></div>'''


def books():
    return f'''
<section class="pagehead"><div class="wrap"><h1>Books &amp; Events</h1><p class="lead">Activity books that build writing and speaking skills, and events where stories come alive.</p></div></section>
<section class="band"><div class="wrap split book-split">
  <div class="book-look">{book_viewer()}</div>
  <div><h2 class="h2">Skill Development Books</h2>
  <p>Fun, easy activities that spark creativity and build strong writing skills. There are 5 levels, one book each.</p>
  <div class="book-opts">
  <label class="bo bo-set"><input type="radio" name="bmode" value="set" checked><span><b>Full set of 5 books</b><small>One book for each of the 5 levels</small></span><em><s>&#8377;2,500</s> &#8377;2,400</em></label>
  <label class="bo"><input type="radio" name="bmode" value="custom"><span><b>Choose your own levels</b><small>Any two levels or more, &#8377;500 per book</small></span><em>&#8377;500 each</em></label>
  </div>
  <div class="book-pick" id="book-pick" hidden>{"".join(f'<label><input type="checkbox" name="lv" value="{n}"><span><b>Level {n}</b> {t}</span></label>' for n, t in BOOK_LEVELS)}</div>
  <p class="price" id="book-price"><s>&#8377;2,500</s> <span class="bp-amt">&#8377;2,400</span> <span class="small bp-note">Full set, free shipping in India</span></p>
  <p class="small">Free shipping in India. Shipping abroad is available at an extra charge.</p>
  <p><button type="button" class="btn btn-sun" id="book-buy">Buy now</button> <a class="linkbtn" href="#book-look">Look inside the books</a></p>
  </div>
</div>
<div class="wrap" id="book-order-wrap" hidden><div class="demo">
<form id="book-form" class="form" novalidate>
  <input type="checkbox" name="botcheck" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px">
  <ol class="formsteps"><li class="on">Shipping details</li><li>Pay</li><li>Send screenshot</li></ol>
  <h2 class="h2">Where should we send the books?</h2>
  <label>Email<input name="email" type="email" required autocomplete="email"></label>
  <div class="two"><label>First name<input name="first" required autocomplete="given-name"></label><label>Last name<input name="last" required autocomplete="family-name"></label></div>
  <label>Phone / WhatsApp<input name="phone" type="tel" required autocomplete="tel" inputmode="tel"></label>
  <label>Country<input name="country" required autocomplete="country-name" value="India"></label>
  <label>Address<input name="address" required autocomplete="address-line1" placeholder="House number and street"></label>
  <label><span>Apartment, suite, etc. <span class="opt">(optional)</span></span><input name="address2" autocomplete="address-line2"></label>
  <div class="three"><label>City<input name="city" required autocomplete="address-level2"></label><label>State<input name="state" required autocomplete="address-level1"></label><label>PIN code<input name="pin" required autocomplete="postal-code" inputmode="numeric"></label></div>
  <label><span>Note for us <span class="opt">(optional, for example if you need more than one set)</span></span><textarea name="note" rows="2"></textarea></label>
  <p class="small">Shipping outside India is available at an extra charge. Fill in your address and we will WhatsApp you the total with shipping before you pay.</p>
  <p class="err" role="alert" hidden>Please fill in the highlighted fields.</p>
  <button class="btn btn-sun" type="submit">Continue to payment</button>
</form>
<div id="book-pay" class="form" hidden>
  <ol class="formsteps"><li class="done">Shipping details</li><li class="on">Pay</li><li>Send screenshot</li></ol>
  <h2 class="h2 book-in">Pay <span id="book-amt">&#8377;2,400</span> for <span id="book-what">the full set</span></h2>
  <p class="small book-in">We have received your shipping details. Pay by UPI, then send us the payment screenshot on WhatsApp. We ship within 3 to 5 working days.</p>
  <div class="book-abroad" hidden><h2 class="h2">Order received</h2><p>Thank you! We have received your order and address. Shipping outside India costs extra, so we will WhatsApp you the total with shipping and how to pay. You can also message us now.</p><a class="btn btn-main" id="book-wa-abroad" href="{E(wa('Hi RAH'))}" target="_blank" rel="noopener">Send order on WhatsApp</a></div>
  {"".join(f'<div class="book-payopt" data-amt="{a}"{"" if a == 2400 else " hidden"}>' + pay_block("Creative Writing Books", a).replace('class="btn btn-line"', 'class="btn btn-line book-wa"') + '</div>' for a in (1000, 1500, 2000, 2400))}
  <button class="linkbtn" type="button" id="book-back">Edit details</button>
</div>
</div></div>
{xmas_worksheets()}
{festival_sheets()}
<div class="wrap"><figure class="pic ev-photo book-stall"><img src="img/coro-book-table.jpg" alt="Parents browsing RAH activity books at our book stall" width="1400" height="933" loading="lazy"></figure><p class="small ev-cap">Parents browsing the books at our stall at CORO space</p></div>
</section>
<section class="band band-soft"><div class="wrap split ev-split">
  <div><h2 class="h2">Events</h2><p>Musical storytelling, movement and music workshops, and book fairs, like our Musical Storytelling Time. New events are coming soon.</p>
  <p class="ev-host"><b>Partner with us.</b> Schools, venues and brands can host a session with Raise at Home.</p><p><a class="btn btn-sun" href="#book-event">Book an event with us</a></p>
  </div>
  <figure class="ev-video"><video class="fvid" controls preload="none" playsinline poster="media/coro-storytelling-poster.jpg" width="464" height="832"><source src="media/coro-storytelling.mp4" type="video/mp4">Your browser can't play this video.</video>
  <figcaption>Musical Storytelling at CORO space, Bangalore</figcaption></figure>
</div></section>
{event_form()}'''


# event booking form (user's fields, 14 Dec 2026). Emailed to help@ with subject "Event requests".
EVENT_TYPES = ["Birthday party", "Storytelling event for schools", "Storytelling event for libraries",
               "Creative writing skills event for schools / institutes / communities", "Collaboration event", "Other (please specify)"]
EVENT_SIZES = ["Less than 20", "20-50", "50-100", "100+"]


def event_form():
    types = "".join(f"<option>{E(t)}</option>" for t in EVENT_TYPES)
    sizes = "".join(f"<option>{E(t)}</option>" for t in EVENT_SIZES)
    return f'''
<section class="band" id="book-event"><div class="wrap demo">
<form id="event-form" class="form" novalidate>
  <input type="checkbox" name="botcheck" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px">
  <h2 class="h2">Book an event with us</h2>
  <p>Birthday parties, storytelling and creative writing events for schools, libraries and communities. Tell us about your event and we will get back to you within a day.</p>
  <label>Name<input name="name" required autocomplete="name"></label>
  <div class="two"><label>Phone number<input name="phone" type="tel" required autocomplete="tel" inputmode="tel"></label>
  <label>Email ID<input name="email" type="email" required autocomplete="email"></label></div>
  <label>Type of event<select name="etype" required><option value="">Choose</option>{types}</select></label>
  <label class="ev-other" hidden>Please specify<input name="other" placeholder="Tell us what kind of event"></label>
  <label><span>Name of institute <span class="opt">(optional)</span></span><input name="institute" autocomplete="organization"></label>
  <div class="two"><label>Country<input name="country" required autocomplete="country-name"></label>
  <label>City<input name="city" required autocomplete="address-level2"></label></div>
  <label>Address<input name="address" required autocomplete="street-address"></label>
  <label>Event size<select name="size" required><option value="">Choose</option>{sizes}</select></label>
  <p class="err" role="alert" hidden>Please fill in the highlighted fields.</p>
  <button class="btn btn-sun" type="submit">Send event request</button>
</form>
<div id="event-done" class="form" hidden>
  <h2 class="h2">Thank you!</h2>
  <p>We have received your event request. Our team will contact you within a day. You can also message us now on WhatsApp.</p>
  <p><a class="btn btn-main" id="event-wa" href="{E(wa('Hi RAH'))}" target="_blank" rel="noopener">Message us on WhatsApp</a></p>
  <button class="linkbtn" type="button" id="event-back">Send another request</button>
</div>
<aside class="contact"><h3>Prefer to talk first?</h3><p><a href="{E(wa('Hi RAH, I would like to book an event with Raise at Home.'))}" target="_blank" rel="noopener">WhatsApp {PHONE}</a></p><p><a href="tel:+917983755846">Call {PHONE}</a></p><p><a href="mailto:help@raiseathome.com?subject=Event%20requests">help@raiseathome.com</a></p></aside>
</div></section>'''

def demo():
    opts = "".join(f'<option value="{E(n)}" data-k="{k} {al}">{E(n)}</option>' for k, n, _, _, al, _ in PROGRAM_TYPES)
    ages = "".join(f"<option>{a}</option>" for a in range(3, 17))
    return f'''
<section class="pagehead"><div class="wrap"><h1>Book a demo class, &#8377;1,000</h1><p class="lead">Tell us a little about your child and where you are. After paying, we call or WhatsApp you within a day to fix a time in your time zone.</p></div></section>
<section class="band"><div class="wrap demo">
<form id="demo-form" class="form" novalidate>
  <input type="checkbox" name="botcheck" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px">
  <ol class="formsteps"><li class="on">Your details</li><li>Pay &#8377;1,000</li><li>Send on WhatsApp</li></ol>
  <label>Parent's name<input name="name" required autocomplete="name"></label>
  <label>Phone / WhatsApp<input name="phone" type="tel" required autocomplete="tel" inputmode="tel"></label>
  <label><span>Email <span class="opt">(optional)</span></span><input name="email" type="email" autocomplete="email"></label>
  <label>Country and city<input name="place" required autocomplete="address-level2" placeholder="For example, Dubai, UAE"></label>
  <div class="two"><label>Child's age<select name="age" required><option value="">Choose</option>{ages}</select></label>
  <label>Class mode<select name="mode" required><option value="">Choose</option><option>Online</option><option>At home</option></select></label></div>
  <label>Interested in<select name="program" required><option value="">Choose</option>{opts}<option>Not sure yet</option></select></label>
  <p class="small">Looking for counselling? <a href="counselling.html#book-session">Book an online counselling session</a> instead.</p>
  <label class="area" hidden>Your city and area<input name="area" placeholder="City and area"></label>
  <label><span>Anything we should know? <span class="opt">(optional)</span></span><textarea name="note" rows="3"></textarea></label>
  <p class="err" role="alert" hidden>Please fill in the highlighted fields.</p>
  <button class="btn btn-sun" type="submit">Continue to payment</button>
</form>
<div id="demo-pay" class="form" hidden>
  <ol class="formsteps"><li class="done">Your details</li><li class="on">Pay &#8377;1,000</li><li>Send on WhatsApp</li></ol>
  <h2 class="h2">Pay &#8377;1,000 for the demo class</h2>
  {pay_block("Demo class", 1000).replace("Paid? Send screenshot on WhatsApp", "Paid? Send details and screenshot").replace('class="btn btn-line"', 'class="btn btn-line" id="wa-send"')}
  <button class="linkbtn" type="button" id="demo-back">Edit details</button>
</div>
<aside class="contact"><h3>Prefer to talk first?</h3><p><a href="{E(wa('Hi RAH, I have a question about the demo class.'))}" target="_blank" rel="noopener">WhatsApp {PHONE}</a></p><p><a href="tel:+917983755846">Call {PHONE}</a></p><p>Families worldwide, online and at home</p><p class="small">A paid demo means every slot goes to a family that is ready to start. The fee covers a full 1-hour session and assessment.</p></aside>
</div></section>'''

BROCHURE_PDF = "media/brochure/RAH-brochure-all-ages.pdf"
FI_DL = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m0 0-5-5m5 5 5-5M4 21h16"/></svg>'

LAZY = ' loading="lazy"'

def brochure():
    spreads = sorted(f for f in os.listdir(os.path.join(ROOT, "media", "brochure", "pages")) if f.startswith("spread-"))
    n = len(spreads)
    pics = "".join(
        f'<figure class="br-spread"><img src="media/brochure/pages/{f}?v={VER}" alt="Raise at Home brochure, spread {i} of {n}" width="1800" height="1273"{LAZY if i > 1 else ""}>'
        f'<figcaption>{i} / {n}</figcaption></figure>' for i, f in enumerate(spreads, 1))
    return f'''
<section class="pagehead"><div class="wrap"><h1>Our Brochure</h1><p class="lead">Raise at Home for children of all ages: our philosophy, programs, books, events and how to start.</p>
  <div class="br-actions"><a class="btn btn-sun" href="{BROCHURE_PDF}?v={VER}" download="Raise-at-Home-brochure.pdf">{FI_DL}<span>Download PDF</span></a><a class="btn btn-ghost" href="{BROCHURE_PDF}?v={VER}" target="_blank" rel="noopener">Open full PDF</a></div></div></section>
<section class="band"><div class="wrap br-pages">{pics}</div></section>
<section class="band br-end"><div class="wrap"><a class="btn btn-sun" href="{BROCHURE_PDF}?v={VER}" download="Raise-at-Home-brochure.pdf">{FI_DL}<span>Download the brochure (PDF)</span></a></div></section>
'''

def careers():
    return f'''
<section class="pagehead"><div class="wrap"><h1>We are Growing!</h1><p class="lead">Join our team. If you love teaching children, apply here and attach your resume. We teach live online for families worldwide, and at home where our teachers are based.</p></div></section>
<section class="band"><div class="wrap demo careers-grid">
<form id="career-form" class="form" novalidate>
  <input type="checkbox" name="botcheck" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px">
  <h2 class="h2">Apply now</h2>
  <label>Name<input name="name" required autocomplete="name"></label>
  <div class="two"><label>Phone / WhatsApp<input name="phone" type="tel" required autocomplete="tel" inputmode="tel"></label>
  <label>Email<input name="email" type="email" required autocomplete="email"></label></div>
  <div class="two"><label>Country<input name="country" required autocomplete="country-name" value="India"></label>
  <label>State<input name="state" required autocomplete="address-level1"></label></div>
  <div class="two"><label>City<input name="city" required autocomplete="address-level2"></label>
  <label><span>Locality <span class="opt">(optional)</span></span><input name="locality" placeholder="Area or neighbourhood"></label></div>
  <div class="two"><label>Mode of teaching<select name="mode" required><option value="">Choose</option><option>Online</option><option>At home (in person)</option><option>Both online and at home</option></select></label>
  <label>Convenient travel distance<select name="travel" required><option value="">Choose</option><option>Online only, no travel</option><option>Up to 3 km</option><option>Up to 5 km</option><option>Up to 10 km</option><option>Up to 15 km</option><option>More than 15 km</option></select></label></div>
  <label><span>Message <span class="opt">(subjects you teach, experience, the role you are applying for)</span></span><textarea name="message" rows="4"></textarea></label>
  <label>Resume <span class="opt">(PDF, Word or image, up to 5 MB)</span><input name="resume" type="file" required accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"></label>
  <p class="err" role="alert" hidden>Please fill in the highlighted fields.</p>
  <button class="btn btn-sun" type="submit">Submit application</button>
</form>
<div id="career-done" class="form" hidden role="status"><h2 class="h2">Thank you for applying!</h2><p>We have received your application and resume. Our team will contact you on WhatsApp or email if your profile matches an opening.</p></div>
<aside class="contact career-side"><h3>Why join Raise at Home</h3>
<ul class="perks"><li><b>Teach your way.</b> Choose live online classes, at-home classes or both, and tell us how far you are happy to travel.</li><li><b>Children around the world.</b> Teach children aged 3 to 16 from families in many countries, live online, from wherever you are.</li><li><b>Five programs to grow in.</b> Skill development, STEM and first principles thinking, school catch-up, piano and yoga. Bring your strength and learn new ones.</li><li><b>A schedule you can plan.</b> Class times are fixed once booked, and families give 48 hours' notice to cancel, so your week stays steady.</li><li><b>Respected and protected.</b> Our educators are our pride. RAH handles fees, payments and parent concerns, so you can focus on teaching.</li><li><b>A recognised, growing team.</b> Selected for IIM Bangalore NSRCEL's Women Startup Program and working with partners like Coro. Grow with us through events, content and new programs.</li></ul>
<h3>Teaching with Raise at Home</h3><p>We are looking for teachers for skill development (vocabulary, storytelling, creative writing, handwriting, communication and public speaking), STEM, school catch-up, piano and yoga, for children aged 3 to 16.</p><p class="small">Not a teacher but want to help us grow, in events, content or operations? Apply here and tell us in your message.</p><p><a class="btn btn-line" href="teacher-terms.html">Terms for teachers</a></p><p class="small">Please read these before you apply. Every Raise at Home teacher agrees to them before starting work.</p><p class="small">Questions? Email <a href="mailto:help@raiseathome.com">help@raiseathome.com</a> or WhatsApp {PHONE}.</p></aside>
</div></section>'''

def policy(title, paras, draft=True):
    body = "".join(f"<h2 class='h3'>{E(h)}</h2><p>{E(p)}</p>" for h, p in paras)
    note = "Draft for review by Raise at Home. Last updated December 2026." if draft else "Last updated 8 December 2026. Full details are in our <a href='terms.html'>terms and conditions</a>."
    return f'<section class="pagehead"><div class="wrap"><h1>{E(title)}</h1><p class="small">{note}</p></div></section><section class="band"><div class="wrap prose">{body}</div></section>'

TERMS = [("Services", "Raise at Home provides tutoring, counselling sessions, activity books and events for children. Class plans and fees are agreed with parents after the demo class."),
         ("Bookings and payment", "Demo classes, sessions, books and event seats are paid in advance by UPI to Raise at Home. A booking is confirmed once we receive the payment screenshot on WhatsApp and reply with a time."),
         ("Rescheduling", "Please give at least 24 hours' notice to move a class or session. We will offer the next available slot."),
         ("Conduct and safety", "A parent or guardian should be at home during home classes for children under 10. Online sessions should be joined from a quiet space."),
         ("Contact", f"Questions about these terms: WhatsApp or call {PHONE}.")]
PRIVACY = [("What we collect", "Your name, phone number, optional email, your child's age, your country, city and area, and anything you choose to tell us about your child."),
           ("How we use it", "Only to arrange and deliver classes, sessions and orders, and to contact you about them. We never sell or share your details for marketing."),
           ("Where it goes", "Details from the demo form are sent to us on WhatsApp. Payments go through your own UPI app; we never see your bank details."),
           ("Photos", "We only share photos of children with their parent's permission."),
           ("Your choices", f"Ask us at any time to update or delete your details: WhatsApp or call {PHONE}.")]
REFUNDS = [("Demo class", "If we cannot schedule your demo within 14 days of payment, we refund the full ₹1,000."),
           ("Sessions", "Cancel at least 24 hours before a session for a full refund or a free reschedule."),
           ("Books", "Damaged or wrong books are replaced free if reported within 7 days of delivery."),
           ("Events", "Event seats are refundable up to 48 hours before the event."),
           ("How refunds are paid", "Refunds go back to the UPI ID you paid from, within 7 working days.")]


CUST_TERMS = [
 "You will not use foul language or any kind of bad words with the teacher.",
 "You will not discuss program packages or fees with the teacher.",
 "You will not hire the teacher directly or pay them yourself.",
 "You will not take the teacher's contact details without informing Raise at Home beforehand.",
 "You will not approach the teacher for others, or share the teacher's number with friends and family.",
 "You will not share or sell Raise at Home (RAH) study material to anyone.",
 "Raise at Home may remove you from its list of customers for future classes if these terms are not followed.",
 "You are responsible for the monetary value of any damage caused by not following these terms.",
]
CUST_AFTER = ["By booking with Raise at Home you agree to these terms before starting, and agree to keep any company information shared with you confidential and not disclose it to other customers.",
 "Raise at Home is always there for its teachers and families, and we work hard to serve you better. We kindly request you to follow these terms."]
TEACH_TERMS = [
 "You will not use foul language or any kind of bad words with parents or children.",
 "You will not take the contact details of customers or parents.",
 "You will not share your own contact details with customers or parents.",
 "You will not ask customers or parents about program packages or fees.",
 "You will not answer questions about program packages or fees, even if a customer or parent asks.",
 "You will not work with customers or parents directly, even if they ask you to.",
 "You will not ask customers or parents for work, for themselves or their friends and family. Raise at Home gives you the opportunities to work and earn, and provides proper training.",
 "You will not spend class time gossiping with the child or asking personal questions beyond the coursework and study material.",
 "You will not share or sell Raise at Home (RAH) study material to anyone.",
 "Raise at Home will not provide a character or experience certificate in case of fraudulent activity or not following these terms.",
 "Raise at Home may remove you from its list of teachers for future work.",
 "You are responsible for the monetary value of any damage caused by not following these terms.",
]
TEACH_AFTER = ["Teachers agree to these terms before starting work and follow them at all times while working with Raise at Home. All company information shared with teachers is kept confidential and is not disclosed to customers or competitors.",
 "Raise at Home is always there for your growth and development, with opportunities across the organisation. We kindly request you to follow these terms."]

def terms_page(title, lead, items, after, extra=""):
    li = "".join(f"<li>{E(t)}</li>" for t in items)
    af = "".join(f"<p>{E(t)}</p>" for t in after)
    return f'<section class="pagehead"><div class="wrap"><h1>{E(title)}</h1><p class="lead">{E(lead)}</p></div></section><section class="band"><div class="wrap prose"><ol class="terms">{li}</ol>{af}{extra}</div></section>'

def parent_terms():
    out = []; n = 0
    for head, lead, items in C.PARENT_TERMS:
        if head:
            n += 1; out.append(f"<h2 class='h3'>{n}. {E(head)}</h2>")
        if lead: out.append(f"<p>{E(lead)}</p>")
        out.append("<ul class='tlist'>" + "".join(f"<li>{i}</li>" for i in items) + "</ul>")
    return f'''<section class="pagehead"><div class="wrap"><h1>Terms and conditions for parents</h1><p class="small">Last updated 8 December 2026</p></div></section>
<section class="band"><div class="wrap prose"><p class="lead">{E(C.PARENT_TERMS_INTRO)}</p>{"".join(out)}<p>Teachers follow their own terms and conditions. Questions? WhatsApp or call {PHONE}.</p></div></section>'''

def my_classes():
    data = {"programs": [n for _, n, _, _ in PROGRAMS] + ["Counselling"], "wa": wa("Hi RAH, I need help with my child's class schedule."), "waPay": wa("Hi RAH, I have paid my monthly invoice. Sharing the screenshot.")}
    return f'''<section class="pagehead"><div class="wrap"><h1>My classes</h1><p class="lead">Log in to plan your child's classes for the month, cancel a class or book a make-up class.</p></div></section>
<section class="band"><div class="wrap" id="parent-login">
<p class="pl-preview" id="pl-preview" hidden>Preview mode: nothing here is sent to Raise at Home. Details are kept only in this browser.</p>
<div class="pl-off" id="pl-off" hidden><h2 class="h3">Parent login is coming soon</h2><p>Until then, message us to plan or change your child's classes.</p><a class="btn btn-main" href="{E(data['wa'])}" target="_blank" rel="noopener">Message us on WhatsApp</a></div>
<div id="pl-auth" hidden></div><div id="pl-app" hidden></div>
<noscript><p>Please turn on JavaScript to log in.</p></noscript>
<script type="application/json" id="pl-data">{json.dumps(data)}</script>
</div></section>'''

def admin_page():
    return '''<section class="pagehead"><div class="wrap"><h1>Class requests</h1><p class="lead">Team view: confirm monthly plans, see cancellations and make-up classes.</p></div></section>
<section class="band"><div class="wrap" id="rah-admin"><p class="small">Loading...</p></div></section>'''

RULES_TPL = """rules_version = '2';
// Raise at Home Firestore security rules. Generated by src/build.py. After a rebuild,
// paste this into Firebase console > Firestore > Rules and press Publish.
service cloud.firestore {
  match /databases/{db}/documents {
    function signedIn() { return request.auth != null; }
    // team members: a document in the "admins" collection whose ID is their email (lowercase)
    function isAdmin() { return signedIn() && request.auth.token.email_verified == true
      && exists(/databases/$(db)/documents/admins/$(request.auth.token.email.lower())); }
    function mine() { return signedIn() && resource.data.uid == request.auth.uid; }
    function changed() { return request.resource.data.diff(resource.data).affectedKeys(); }

    // a parent edits their own details, but only the team sets their teacher
    match /admins/{email} {
      allow read: if signedIn() && request.auth.token.email.lower() == email;
      allow write: if false;
    }
    match /parents/{uid} {
      allow read: if isAdmin() || (signedIn() && request.auth.uid == uid);
      allow create: if signedIn() && request.auth.uid == uid && !('teacherId' in request.resource.data);
      allow update: if isAdmin() || (signedIn() && request.auth.uid == uid && !changed().hasAny(['teacherId']));
    }
    // a parent can read only the teacher assigned to them
    match /teachers/{tid} {
      allow read: if isAdmin() || (signedIn()
        && get(/databases/$(db)/documents/parents/$(request.auth.uid)).data.get('teacherId', '') == tid);
      allow write: if isAdmin();
    }
    match /plans/{id} {
      allow read: if isAdmin() || mine();
      allow create: if signedIn() && request.resource.data.uid == request.auth.uid
        && request.resource.data.status == 'requested' && request.resource.data.adminNote == ''
        && request.resource.data.sessions.size() <= 31 && !('invoice' in request.resource.data);
      // a parent edits a request until RAH confirms it (it goes back to 'requested'), or withdraws it
      allow update: if mine() && resource.data.status in ['requested', 'changes']
        && request.resource.data.status in ['requested', 'withdrawn']
        && !changed().hasAny(['uid', 'adminNote', 'created', 'teacherId', 'teacher', 'invoice', 'payClaim', 'mkSlots']) && request.resource.data.sessions.size() <= 31;
      // after confirmation a parent may only change sessions (cancel, book make-up); limits are checked
      // on the page and any late or extra cancellation is flagged on the team page
      allow update: if mine() && resource.data.status == 'confirmed'
        && changed().hasOnly(['sessions', 'updated', 'payClaim']) && request.resource.data.sessions.size() <= resource.data.sessions.size() + 1
        && request.resource.data.sessions.size() <= 31 + CANCELS;
      allow create, update: if isAdmin();
      allow delete: if false;
    }
  }
}
"""

def write(name, s):
    with open(os.path.join(OUT, name), "w", encoding="utf-8") as f:
        f.write(s)

def build_app():
    """Parent app at /app/ (installable on Android and iPhone). Kept apart from the website's pages."""
    out = os.path.join(OUT, "app"); os.makedirs(os.path.join(out, "icons"))
    for f in ("index.html", "app.css", "app.js", "sw.js", "manifest.webmanifest"):
        with open(os.path.join(HERE, "app", f), encoding="utf-8") as fh:
            txt = fh.read().replace("{{VER}}", VER)
        with open(os.path.join(out, f), "w", encoding="utf-8") as fh:
            fh.write(txt)
    lg = Image.open(LOGO_SRC).convert("RGB")
    for n, size in (("icon-192", 192), ("icon-512", 512), ("apple-touch-icon", 180)):
        lg.resize((size, size), Image.LANCZOS).save(os.path.join(out, "icons", n + ".png"), optimize=True)
    # maskable: logo shrunk into the safe zone on the logo's own green
    bg = lg.getpixel((4, 4)); m = Image.new("RGB", (512, 512), bg)
    m.paste(lg.resize((410, 410), Image.LANCZOS), (51, 51)); m.save(os.path.join(out, "icons", "maskable-512.png"), optimize=True)

def main():
    if os.path.isdir(OUT):
        shutil.rmtree(OUT)
    for d in ("css", "js", "img"):
        os.makedirs(os.path.join(OUT, d))
    shutil.copy(os.path.join(HERE, "site.css"), os.path.join(OUT, "css", "site.css"))
    shutil.copy(os.path.join(HERE, "site.js"), os.path.join(OUT, "js", "site.js"))
    shutil.copy(os.path.join(HERE, "parent.js"), os.path.join(OUT, "js", "parent.js"))
    shutil.copy(os.path.join(HERE, "vendor", "qrcode.mjs"), os.path.join(OUT, "js", "qrcode.mjs"))
    shutil.copy(os.path.join(HERE, "importer.js"), os.path.join(OUT, "js", "importer.js"))
    shutil.copy(os.path.join(HERE, "invoice-template.html"), os.path.join(OUT, "invoice-template.html"))
    shutil.copy(os.path.join(HERE, "404.html"), os.path.join(OUT, "404.html"))
    os.makedirs(os.path.join(ROOT, "firebase"), exist_ok=True)
    with open(os.path.join(ROOT, "firebase", "firestore.rules"), "w") as fh:
        fh.write(RULES_TPL.replace("CANCELS", str(CANCELS_PER_MONTH)))
    with open(os.path.join(OUT, "js", "chat-data.js"), "w") as fh:
        fh.write("window.RAH_FORMS=" + json.dumps({"key": FORM_KEY, "sheet": SHEET_URL}) + ";\n")
        fh.write("window.RAH_FB=" + json.dumps({"config": FIREBASE, "rules": {"cancels": CANCELS_PER_MONTH, "noticeHours": NOTICE_HOURS}, "slots": SLOTS, "pay": {"vpa": VPA, "payee": PAYEE}, "gst": GST_RATE, "ver": VER}) + ";\n")
        fh.write("window.RAH_FAQ=" + json.dumps([{"q": q, "k": k, "a": a} for q, k, a in C.FAQ], ensure_ascii=False) + ";\n")
    os.makedirs(os.path.join(OUT, "media"))
    for m in ("founder-intro.mp4", "founder-intro-poster.jpg", "coro-storytelling.mp4", "coro-storytelling-poster.jpg"):
        shutil.copy(os.path.join(ROOT, "media", m), os.path.join(OUT, "media", m))
    # brochure PDF + its spread pictures (made by src/make_brochure.py)
    shutil.copytree(os.path.join(ROOT, "media", "brochure"), os.path.join(OUT, "media", "brochure"))
    Image.open(LOGO_SRC).convert("RGB").resize((192, 192), Image.LANCZOS).save(os.path.join(OUT, "img", "logo.png"), optimize=True)
    # white-on-transparent logo for the dark footer: the green square drops out, the artwork turns white
    lg = Image.open(LOGO_SRC).convert("RGB").resize((192, 192), Image.LANCZOS)
    bg = lg.getpixel((4, 4)); bl = sum(bg) / 3
    alpha = lg.convert("L").point(lambda v: 0 if v < bl + 28 else max(0, min(255, int((v - bl - 28) * 255 / max(1, 200 - bl) ))))
    white = Image.new("RGBA", lg.size, (255, 255, 255, 0)); white.putalpha(alpha)
    white.save(os.path.join(OUT, "img", "logo-white.png"), optimize=True)
    crops = {"storytelling-session": (0, 0, 968, 630), "creative-writing-books": None, "books-stall": None}
    for n, box in crops.items():
        im = Image.open(os.path.join(PHOTOS, n + ".png")).convert("RGB")
        if box: im = im.crop(box)
        im.save(os.path.join(OUT, "img", n + ".jpg"), quality=84, optimize=True, progressive=True)
    for n in ("coro-ribbon-dance", "coro-child", "coro-book-table", "coro-vocabulary", "asianparent-handwriting", "handwriting-reader"):
        im = Image.open(os.path.join(PHOTOS, n + ".jpg")).convert("RGB")
        im.thumbnail((1400, 1400), Image.LANCZOS)
        im.save(os.path.join(OUT, "img", n + ".jpg"), quality=80, optimize=True, progressive=True)
    shutil.copytree(os.path.join(PHOTOS, "books"), os.path.join(OUT, "img", "books"), dirs_exist_ok=True)
    shutil.rmtree(os.path.join(OUT, "img", "worksheets"), ignore_errors=True)  # no leftover preview pages
    shutil.copytree(os.path.join(PHOTOS, "worksheets"), os.path.join(OUT, "img", "worksheets"))
    shutil.copytree(os.path.join(PHOTOS, "map"), os.path.join(OUT, "img", "map"))
    shutil.copytree(os.path.join(HERE, "fonts"), os.path.join(OUT, "fonts"))
    shutil.copytree(os.path.join(PHOTOS, "gallery"), os.path.join(OUT, "img", "gallery"), dirs_exist_ok=True)
    shutil.copytree(os.path.join(PHOTOS, "programs"), os.path.join(OUT, "img", "programs"), dirs_exist_ok=True)
    shutil.copytree(os.path.join(PHOTOS, "partners"), os.path.join(OUT, "img", "partners"), dirs_exist_ok=True)
    shutil.copytree(os.path.join(PHOTOS, "awards"), os.path.join(OUT, "img", "awards"), dirs_exist_ok=True)
    shutil.copytree(os.path.join(PHOTOS, "reviews"), os.path.join(OUT, "img", "reviews"), dirs_exist_ok=True)
    # link-preview picture (og:image) from the photos above
    import importlib.util as ilu
    spec = ilu.spec_from_file_location("make_og", os.path.join(os.path.dirname(os.path.abspath(__file__)), "make_og.py"))
    mo = ilu.module_from_spec(spec); spec.loader.exec_module(mo); mo.main()
    d = "Personalised live online and at-home learning for children aged 3 to 16, for families worldwide."
    write("index.html", page("index.html", "Raise at Home: personalised learning for kids, online and at home", d, home()))
    write("about.html", page("about.html", "Our Philosophy | Raise at Home", d, about()))
    write("programs.html", page("programs.html", "Programs | Raise at Home", d, programs()))
    write("counselling.html", page("counselling.html", "Counselling | Raise at Home", d, counselling()))
    write("books-events.html", page("books-events.html", "Books and Events | Raise at Home", d, books()))
    write("book-demo.html", page("book-demo.html", "Book a demo class | Raise at Home", d, demo()))
    write("careers.html", page("careers.html", "Careers: teach with us | Raise at Home", "Teach with Raise at Home. Apply online with your resume.", careers()))
    write("brochure.html", page("brochure.html", "Our Brochure | Raise at Home", "Read or download the Raise at Home brochure for all ages.", brochure()))
    write("parent-corner.html", page("parent-corner.html", "Parent Corner | Raise at Home", "Practical parenting ideas from Raise at Home: vocabulary, confidence, handwriting and more.", parent_corner()))
    for a in C.ARTICLES:
        if a.get("url"): continue
        write(f"pc-{a['slug']}.html", page("parent-corner.html", f"{a['title']} | Raise at Home", a["summary"], article(a)))
    write("resources.html", page("resources.html", "Free resources | Raise at Home", "Free printable learning activities for children, from Raise at Home.", resources()))
    build_pdfs()
    write("terms.html", page("terms.html", "Terms and Conditions | Raise at Home", d, parent_terms()))
    write("teacher-terms.html", page("teacher-terms.html", "Terms for teachers | Raise at Home", d, terms_page("Terms and conditions for teachers", "Every Raise at Home teacher agrees to these terms before starting work.", TEACH_TERMS, TEACH_AFTER)))
    write("privacy.html", page("privacy.html", "Privacy | Raise at Home", d, policy("Privacy policy", PRIVACY)))
    write("refunds.html", page("refunds.html", "Refunds | Raise at Home", d, policy("Refund and cancellation policy", C.REFUND_TERMS, draft=False)))
    pj = f'<script type="module" src="js/parent.js?v={VER}"></script>'
    write("my-classes.html", page("my-classes.html", "My classes: parent login | Raise at Home", "Log in to plan, cancel and reschedule your child's Raise at Home classes.", my_classes(), pj))
    write("admin.html", page("admin.html", "Class requests (team) | Raise at Home", "Raise at Home team page.", admin_page(), pj, '<meta name="robots" content="noindex">'))
    build_app()
    print("built", sorted(os.listdir(OUT)))

if __name__ == "__main__":
    main()
