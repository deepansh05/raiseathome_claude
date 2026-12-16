"""Parent Corner articles and free Resources for the Raise at Home site.
Article bodies are trusted HTML written for the site.
To add an article: append a dict to ARTICLES (newest first). To add a resource: append to RESOURCES
and add its printable HTML to RESOURCE_PAGES.
"""

ARTICLES = [
{
 "slug": "vocabulary-games-at-home",
 "title": "10 everyday games that grow your child's vocabulary",
 "tag": "Vocabulary", "ages": "Ages 3 to 10", "mins": 5, "date": "8 December 2026",
 "img": "coro-vocabulary.jpg",
 "summary": "No flashcards needed. Ten quick games you can play in the car, at dinner or before bed.",
 "program": "vocabulary",
 "body": """
<p>Children pick up most new words from conversation, not worksheets. The more varied words they hear and use in a playful way, the faster their vocabulary grows. These games take a few minutes and need nothing but you.</p>
<h2>Games for ages 3 to 6</h2>
<ol>
<li><b>I spy, with describing words.</b> Instead of "something red", try "something smooth, round and shiny". Your child learns adjectives without noticing.</li>
<li><b>The opposite game.</b> You say "hot", they say "cold". Speed it up as they get better.</li>
<li><b>Story bag.</b> Put three random objects in a bag. Your child pulls them out one by one and makes up a story that uses all three.</li>
<li><b>Name five.</b> "Name five things in a kitchen." "Name five animals that live in water." Great for car rides.</li>
</ol>
<h2>Games for ages 6 to 10</h2>
<ol start="5">
<li><b>Word of the day.</b> Pick one interesting word at breakfast, like <i>curious</i> or <i>enormous</i>. Everyone tries to use it at least three times before bedtime.</li>
<li><b>Synonym ladder.</b> Start with "big". Take turns adding a bigger word: large, huge, giant, enormous, gigantic.</li>
<li><b>Twenty questions.</b> Think of an object. Your child can ask only yes or no questions. It builds both vocabulary and clear thinking.</li>
<li><b>Describe it, don't say it.</b> Describe an object without using its name. The other person guesses.</li>
<li><b>Dinner-table debate.</b> "Which is better, rain or sunshine?" Ask them to give three reasons. Introduce linking words like <i>because</i>, <i>however</i> and <i>also</i>.</li>
<li><b>Read, then retell.</b> After a story, ask your child to retell it in their own words, then add a new ending.</li>
</ol>
<h2>Three tips that make it stick</h2>
<ul>
<li>Use a new word yourself, in context, several times that week.</li>
<li>Praise the attempt, not just the right answer.</li>
<li>Keep it short. Five fun minutes beat thirty tired ones.</li>
</ul>
"""},
{
 "slug": "helping-your-child-with-stage-fear",
 "title": "Helping your child with stage fear: a gentle 5-step approach",
 "tag": "Confidence", "ages": "Ages 4 to 15", "mins": 4, "date": "8 December 2026",
 "img": "storytelling-session.jpg",
 "summary": "Freezing up in front of the class is common. Here is how to build courage step by step at home.",
 "program": "public-speaking",
 "body": """
<p>Many children who chat happily at home go quiet in front of a group. Stage fear is common, and with gentle practice most children grow out of it. The key is small steps, lots of practice in safe places, and never forcing.</p>
<h2>1. Name the feeling</h2>
<p>Ask "What does your body feel like when you have to speak in class?" Butterflies, a fast heart and shaky hands are normal. Tell your child that even adults feel this, and it means the body is getting ready.</p>
<h2>2. Start with a tiny audience</h2>
<p>Let them "perform" for a soft toy, then a sibling, then the family at dinner. Each step should feel only slightly brave.</p>
<h2>3. Practise the first line</h2>
<p>The hardest moment is starting. Help your child learn the first sentence of any talk by heart. Once they begin, the rest usually follows.</p>
<h2>4. Teach a calming breath</h2>
<p>Try "smell the flower, blow out the candle": breathe in slowly through the nose, then out slowly through the mouth. Practise it at calm times so it works at nervous times.</p>
<h2>5. Celebrate effort</h2>
<p>Praise them for trying, not for being perfect. "You stood up and spoke even though you were nervous. That was brave."</p>
<h2>When to ask for help</h2>
<p>If fear stops your child from going to school, joining in with friends, or speaking at all in some places, it is worth talking to a counsellor. Our <a href="counselling.html">online counselling sessions</a> can help, and your school counsellor or paediatrician is another good first step.</p>
"""},
{
 "slug": "better-handwriting-10-minutes",
 "title": "Better handwriting in 10 minutes a day",
 "tag": "Handwriting", "ages": "Ages 4 to 12", "mins": 4, "date": "8 December 2026",
 "img": "handwriting-reader.jpg", "fit": True,
 "summary": "Grip, posture and a short daily routine make a bigger difference than pages of copying.",
 "program": "handwriting",
 "body": """
<p>Messy handwriting is rarely about effort. It usually comes from grip, posture or tired hand muscles. A short, regular routine helps far more than long copying sessions.</p>
<h2>Check the basics first</h2>
<ul>
<li><b>Posture:</b> feet flat on the floor, back straight, paper tilted slightly.</li>
<li><b>Grip:</b> pencil held between thumb and index finger, resting on the middle finger. Not too tight.</li>
<li><b>Pencil:</b> a short, thick pencil or a triangular grip is easier for small hands.</li>
</ul>
<h2>The 10-minute routine</h2>
<ol>
<li><b>2 minutes of hand warm-ups.</b> Squeeze a soft ball, roll playdough into snakes, or pick up small objects with fingers.</li>
<li><b>3 minutes of patterns.</b> Zig-zags, loops, waves and circles across the page, staying between two lines.</li>
<li><b>3 minutes of letter families.</b> Practise letters that are formed the same way together, such as c, a, d, g, o and q.</li>
<li><b>2 minutes of a real sentence.</b> Copy one short sentence slowly and neatly. Let your child pick their best word and circle it.</li>
</ol>
<h2>Keep it positive</h2>
<p>Compare today's writing with last week's, not with a sibling's or a classmate's. Small progress, noticed often, keeps children motivated.</p>
<p>Want a ready-made practice sheet? Get our free <a href="resources.html#handwriting-warmups">handwriting warm-up sheet</a>.</p>
"""},
]

RESOURCES = [
 {"slug": "word-play-games", "title": "Word Play: 20 vocabulary games for home", "ages": "Ages 3 to 10", "pages": "1 page",
  "desc": "Quick, no-prep word games sorted by age, with a tick box to track what you've tried.", "color": "#ffd43b"},
 {"slug": "confident-speaker-plan", "title": "My Confident Speaker: a 7-day plan", "ages": "Ages 4 to 12", "pages": "1 page",
  "desc": "One small speaking challenge a day, with a sticker chart your child fills in.", "color": "#c5a3ff"},
 {"slug": "handwriting-warmups", "title": "Handwriting warm-up sheet", "ages": "Ages 4 to 8", "pages": "1 page",
  "desc": "Patterns and letter families to trace, for a 10-minute daily routine.", "color": "#7ccfb4"},
]

def _games():
    young = ["I spy with describing words", "Opposites, fast and slow", "Story bag with 3 objects", "Name five things in a place",
             "Animal sounds and action words", "What's missing? (memory tray)", "Rhyme time", "Colour hunt with new colour names",
             "Simon says with position words", "Picture book: what happens next?"]
    older = ["Word of the day", "Synonym ladder", "Twenty questions", "Describe it, don't say it", "Dinner-table debate",
             "Read, then retell with a new ending", "Alphabet categories", "Word chain (last letter starts the next)",
             "Newspaper headline hunt", "Make a mini dictionary"]
    li = lambda xs, n: "".join(f"<li><span class='box'></span><b>{i}.</b> {x}</li>" for i, x in enumerate(xs, n))
    return f"""<h1>Word Play: 20 vocabulary games for home</h1><p class='sub'>Play one a day. Tick each game once you've tried it.</p>
<div class='cols'><div><h2>Ages 3 to 6</h2><ul class='games'>{li(young,1)}</ul></div>
<div><h2>Ages 6 to 10</h2><ul class='games'>{li(older,11)}</ul></div></div>
<div class='tips'><h2>Make it stick</h2><p>Use a new word yourself several times that week. Praise the attempt. Keep it to five fun minutes.</p></div>"""

def _speaker():
    days = [("Day 1", "Tell a soft toy about your favourite food."), ("Day 2", "Tell the family one thing you did today, standing up."),
            ("Day 3", "Learn the first line of a short poem by heart."), ("Day 4", "Read a short story aloud to a grown-up."),
            ("Day 5", "Ask a shopkeeper or neighbour a question."), ("Day 6", "Do 'show and tell' with one object for one minute."),
            ("Day 7", "Give a 1-minute talk to the family. Take a bow!")]
    rows = "".join(f"<tr><td><b>{d}</b></td><td>{t}</td><td class='star'>&#9734;</td></tr>" for d, t in days)
    return f"""<h1>My Confident Speaker: a 7-day plan</h1><p class='sub'>One small brave step a day. Colour the star when you finish.</p>
<table class='plan'><thead><tr><th>Day</th><th>Today's challenge</th><th>Done</th></tr></thead><tbody>{rows}</tbody></table>
<div class='tips'><h2>Calm breath</h2><p>Smell the flower (breathe in through your nose), blow out the candle (breathe out slowly). Do it three times before you speak.</p>
<h2>For grown-ups</h2><p>Praise effort, not perfection. Never force. If fear stops your child joining in at school, talk to a counsellor.</p></div>"""

def _handwriting():
    def row(path, label):
        return f"<div class='trace'><p>{label}</p><svg viewBox='0 0 700 70' preserveAspectRatio='none'><line x1='0' y1='10' x2='700' y2='10' class='g'/><line x1='0' y1='35' x2='700' y2='35' class='m'/><line x1='0' y1='60' x2='700' y2='60' class='g'/><path d='{path}' class='t'/></svg></div>"
    zig = "M10 60 " + " ".join(f"L{30+i*40} 10 L{50+i*40} 60" for i in range(17))
    wave = "M10 35 " + " ".join(f"Q{30+i*40} {10 if i%2==0 else 60} {50+i*40} 35" for i in range(16))
    loops = "M10 60 " + " ".join(f"C{20+i*45} 0 {60+i*45} 0 {40+i*45} 60" for i in range(15))
    letters = "".join(f"<span>{c}</span>" for c in "c a d g o q  c a d g o q")
    return f"""<h1>Handwriting warm-up sheet</h1><p class='sub'>Name: ________________ &nbsp; Date: __________ &nbsp; Trace slowly, then try on your own.</p>
{row(zig,'1. Zig-zags')}{row(wave,'2. Waves')}{row(loops,'3. Loops')}
<div class='trace'><p>4. Letter family: c a d g o q</p><div class='letters'>{letters}</div><svg viewBox='0 0 700 70' preserveAspectRatio='none'><line x1='0' y1='10' x2='700' y2='10' class='g'/><line x1='0' y1='35' x2='700' y2='35' class='m'/><line x1='0' y1='60' x2='700' y2='60' class='g'/></svg></div>
<div class='trace'><p>5. My best sentence</p><svg viewBox='0 0 700 70' preserveAspectRatio='none'><line x1='0' y1='10' x2='700' y2='10' class='g'/><line x1='0' y1='35' x2='700' y2='35' class='m'/><line x1='0' y1='60' x2='700' y2='60' class='g'/></svg></div>
<div class='tips'><p>Feet flat, back straight, relaxed grip. Ten minutes a day is plenty.</p></div>"""

RESOURCE_PAGES = {"word-play-games": _games, "confident-speaker-plan": _speaker, "handwriting-warmups": _handwriting}

PRINT_CSS = """@page{size:A4;margin:14mm}*{box-sizing:border-box}body{font:14px/1.45 'Nunito Sans',Arial,sans-serif;color:#17231d;margin:0}
header{display:flex;align-items:center;gap:10px;border-bottom:3px solid #005f3f;padding-bottom:8px;margin-bottom:14px}header img{width:44px;height:44px;border-radius:8px}
header b{font:800 17px Nunito,Arial,sans-serif;color:#005f3f}header span{margin-left:auto;font-size:12px;color:#55645c}
h1{font:800 26px/1.15 Nunito,Arial,sans-serif;margin:0 0 4px}h2{font:800 16px Nunito,Arial,sans-serif;color:#005f3f;margin:14px 0 6px}.sub{color:#55645c;margin:0 0 10px}
.cols{display:grid;grid-template-columns:1fr 1fr;gap:20px}.games{list-style:none;padding:0;margin:0}.games li{display:flex;gap:8px;align-items:flex-start;padding:6px 0;border-bottom:1px dashed #d9e3dd}
.box{flex:none;width:14px;height:14px;border:2px solid #005f3f;border-radius:3px;margin-top:2px}
.tips{background:#e9f4ee;border-radius:10px;padding:10px 14px;margin-top:16px}.tips p{margin:0 0 6px}
.plan{width:100%;border-collapse:collapse}.plan th,.plan td{border:2px solid #d9e3dd;padding:12px;text-align:left;vertical-align:middle}.plan th{background:#005f3f;color:#fff}.star{font-size:30px;text-align:center;color:#ffc83d;width:70px}
.trace{margin:10px 0 14px}.trace p{margin:0 0 4px;font-weight:700}.trace svg{width:100%;height:70px;display:block}.g{stroke:#9bb5a7;stroke-width:1.5}.m{stroke:#c8d6ce;stroke-width:1;stroke-dasharray:6 6}
.t{fill:none;stroke:#b9c7bf;stroke-width:3;stroke-dasharray:2 7;stroke-linecap:round}.letters{display:flex;gap:18px;font:400 44px/1 'Nunito',Arial,sans-serif;color:#c8d6ce;height:50px;padding-left:8px;margin-bottom:-58px;position:relative}
footer{margin-top:18px;border-top:1px solid #d9e3dd;padding-top:8px;font-size:12px;color:#55645c}"""

# Parents' terms and conditions, supplied by Raise at Home on 8 Dec 2026 (lightly tidied), plus the
# original customer agreement points that the new text does not already cover (section 13).
PARENT_TERMS_INTRO = ("Welcome to Raise at Home. These terms and conditions govern your use of our services, including online "
    "learning programs, offline tuition classes and educational activities for children. By enrolling in or using our "
    "services, you agree to the terms below.")
PARENT_TERMS = [
 ("Eligibility", None, ["Services are intended for children under parental or guardian supervision.",
   "Parents or guardians must register and provide accurate information."]),
 ("Enrollment and registration", None, ["All enrollments must be completed through our official process.",
   "Accurate student and parent details must be provided.",
   "Raise at Home reserves the right to accept or reject any application."]),
 ("Fees and payments", None, ["Fees must be paid in advance unless otherwise agreed.",
   "Payment schedules will be communicated at the time of enrollment.",
   "Late payments may result in suspension of services.",
   "Fees are non-transferable unless explicitly stated.",
   "Demo classes, sessions, books and event seats are paid in advance by UPI to Raise at Home. A booking is confirmed once we receive your payment screenshot on WhatsApp and reply with a time. Families outside India can arrange payment with us on WhatsApp."]),
 ("Refund and cancellation", None, ["Fees once paid are non-refundable, except in special cases at our discretion.",
   "If a program is cancelled by Raise at Home, a refund or an alternative will be offered.",
   "Classes missed by students are not refunded.",
   "Make-up classes: a student can take up to 2 make-up classes a month for missed classes, only if pre-approved by Raise at Home. Please ask on WhatsApp before the class you will miss."]),
 ("Class rules and conduct", "Students must:", ["Attend classes regularly and on time.",
   "Maintain respectful behaviour towards teachers and peers.",
   "Follow instructions and classroom guidelines."]),
 (None, None, ["Raise at Home reserves the right to suspend or remove a student for misconduct.",
   "Class timings will not be changed once mutually agreed and booked by the parents. For special requests, Raise at Home can change timings if the teacher is available.",
   "Missed classes are not refunded. Make-up classes follow the rule in section 4: up to 2 a month, only if pre-approved by Raise at Home."]),
 ("Online class guidelines", None, ["A stable internet connection and device are required.",
   "Parents should supervise younger children during sessions.",
   "Recording or sharing class content without permission is prohibited."]),
 ("Offline classes and safety", None, ["Parents must ensure the class starts on time.",
   "Raise at Home will take reasonable safety precautions but is not liable for unforeseen incidents beyond its control.",
   "Any medical conditions must be disclosed before enrollment.",
   "The teacher has the full right to end classes if the behaviour of the child or guardian is inappropriate, or if the teacher is not safe at the class location. No refund will be given in such cases."]),
 ("Intellectual property", None, ["All study materials, content and curriculum are the property of Raise at Home.",
   "Materials cannot be copied, distributed or reused without permission, and must not be shared or sold to anyone."]),
 ("Limitation of liability", "Raise at Home is not liable for:", ["Technical issues beyond our control.",
   "Learning outcomes, which depend on student participation.",
   "Any indirect or incidental damages."]),
 ("Privacy", None, ["Personal information will be collected and used only for educational and administrative purposes.",
   "We do not sell or share your data with third parties without consent, except where required by law. See our <a href='privacy.html'>privacy policy</a>."]),
 ("Changes to services or terms", None, ["Raise at Home reserves the right to modify programs, fees or schedules.",
   "These terms may be updated from time to time, and continued use of our services means you accept the updated terms."]),
 ("Termination", "We may end or suspend services if:", ["These terms are violated.",
   "Fees are unpaid.",
   "Behaviour is disruptive or inappropriate.",
   "Parents ask for a teacher's personal information without permission from Raise at Home.",
   "Parents misbehave with a teacher in any way, instead of raising the issue with Raise at Home. Our educators are our pride, and we will not tolerate any misbehaviour towards them."]),
 ("Working with our teachers", "To protect our teachers and our families, parents agree that they will not:", [
   "Use foul language or any kind of bad words with the teacher.",
   "Discuss program packages or fees with the teacher.",
   "Hire the teacher directly or pay them yourself.",
   "Take the teacher's contact details without informing Raise at Home beforehand.",
   "Approach the teacher for others, or share the teacher's number with friends and family."]),
 (None, None, ["Raise at Home may remove a family from its list of customers for future classes if these terms are not followed. Parents are responsible for the monetary value of any damage caused by not following these terms.",
   "Any company information shared with you must be kept confidential and not disclosed to other customers."]),
]
REFUND_TERMS = [
 ("Fees", "Fees once paid are non-refundable, except in special cases at our discretion."),
 ("Cancelled by Raise at Home", "If we cancel a program, we will offer a refund or an alternative."),
 ("Missed classes", "Classes missed by students are not refunded."),
 ("Make-up classes", "Up to 2 make-up classes a month, only if pre-approved by Raise at Home. Please ask on WhatsApp before the class you will miss."),
 ("Unsafe or inappropriate behaviour", "If a teacher ends classes because the behaviour of the child or guardian is inappropriate, or the teacher is not safe at the class location, no refund is given."),
]

# "Chat with us" FAQ box. Each entry: (question shown as a button, keywords for typed questions, answer HTML).
# Links are relative to the site root. Class fees stay private: never add them here.
WA_LINK = "https://wa.me/917983755846"
FAQ = [
 ("What is Raise at Home?", "about raise home rah what who company do does",
  "Raise at Home offers live learning for children aged 3 to 16: online for families anywhere in the world, or at home with a teacher. "
  "We build the skills school often has no time for: vocabulary, storytelling, creative writing, handwriting, communication, social skills and public speaking, plus homework help. "
  "<a href=\"about.html\">More about us</a>"),
 ("How can you help my child?", "help child kid son daughter shy confidence struggle improve benefit",
  "We start with what your child needs most:<ul>"
  "<li><b>Shy or afraid to speak up?</b> Social Skills &amp; Public Speaking and Effective Communication.</li>"
  "<li><b>Struggling with words?</b> Vocabulary and Storytelling.</li>"
  "<li><b>Finds writing hard?</b> Creative Writing and Handwriting.</li>"
  "<li><b>Needs help with school work?</b> Homework Help.</li>"
  "<li><b>Worried about anxiety or attention?</b> Our <a href=\"counselling.html\">counselling sessions</a>.</li></ul>"
  "The plan fits your child's age, pace and goals. <a href=\"programs.html\">See all programs</a>"),
 ("What ages do you teach?", "age ages old year years toddler teen 3 15",
  "We teach children aged <b>3 to 16</b>. Activities are matched to your child's age and level."),
 ("Which programs do you offer?", "program programs course courses subject subjects offer vocabulary storytelling writing handwriting communication speaking homework",
  "Vocabulary, Storytelling, Creative Writing, Handwriting, Effective Communication, Social Skills &amp; Public Speaking, and Homework Help. "
  "<a href=\"programs.html\">See the programs</a>"),
 ("Online or at home?", "online home offline mode where country location city abroad zoom live visit",
  "Both. <b>Live online</b> classes are open to families anywhere in the world, at a time that suits your time zone. "
  "<b>At-home</b> classes are available where our teachers are based. Tell us your city on WhatsApp and we'll confirm."),
 ("How much are the fees?", "fee fees price prices cost costs charge charges much rate rates expensive",
  "Class fees depend on your child's plan: the program, hours per week, and online or at home. We share them after understanding your child's needs.<ul>"
  "<li><b>Demo class:</b> &#8377;1,000</li>"
  "<li><b>Counselling:</b> &#8377;1,000 per session (<a href=\"counselling.html\">details</a>)</li>"
  "<li><b>Creative Writing books:</b> &#8377;2,400 for the set of 5</li></ul>"
  "For class fee options, message us on WhatsApp with your child's age and program."),
 ("How do I book a demo class?", "demo trial book booking start join enrol enroll register first",
  "The demo class is &#8377;1,000. A teacher meets your child and suggests a plan.<ol>"
  "<li>Fill in the <a href=\"book-demo.html\">demo form</a>.</li><li>Pay &#8377;1,000 by UPI.</li>"
  "<li>Send the payment screenshot on WhatsApp.</li></ol>We then call or WhatsApp you within a day to fix a time."),
 ("How do I pay?", "pay payment upi gpay phonepe paytm card qr bank transfer international abroad dollars",
  "We take payments by <b>UPI</b> (Google Pay, PhonePe, Paytm or any UPI app). Scan the QR code on the page, or tap the pay button on your phone, then send the screenshot on WhatsApp. "
  "Paying from outside India? Message us on WhatsApp and we'll help."),
 ("What if my child misses a class?", "miss missed missing absent makeup make-up reschedule leave sick holiday",
  "Missed classes are not refunded. Your child can take <b>up to 2 make-up classes a month</b>, only if pre-approved by Raise at Home. Please ask on WhatsApp before the class you will miss."),
 ("What is your refund policy?", "refund refunds money back cancel cancellation",
  "Fees once paid are non-refundable, except in special cases at our discretion. If we cancel a program, we offer a refund or an alternative. "
  "<a href=\"refunds.html\">Read the refund policy</a>"),
 ("Do you offer counselling?", "counselling counseling counsellor anxiety stage fear attention behaviour behavior therapy session sessions",
  "Yes. We offer expert child psychology support for gifted and high-potential children, and for children with diverse learning, developmental and emotional needs. "
  "Online sessions: a 30-minute Expert Child Psychologist Support session (&#8377;1,000) and a 40-minute Child &amp; Parent Counselling Support session (&#8377;1,000). <a href=\"counselling.html\">Learn more and book</a>"),
 ("Do you sell books?", "book books workbook workbooks buy shop set",
  "Yes. Our Creative Writing books come as a set of 5 levels for &#8377;2,400. <a href=\"books-events.html\">See books and events</a>"),
 ("Any free resources?", "free resource resources printable printables pdf worksheet worksheets tips parent corner article articles",
  "Yes. Download free printables on our <a href=\"resources.html\">Free Resources</a> page, and read ideas for home in the <a href=\"parent-corner.html\">Parent Corner</a>."),
 ("Talk to a person", "talk person human call phone contact whatsapp number speak someone",
  "Happy to help. Message us on WhatsApp at <b>+91 79837 55846</b>. Use the green button below."),
]

# Program activity packs (src/packs.py): one 2-page printable per program, listed in their own section on Free Resources.
from packs import PACKS, PACK_CSS
for _p in PACKS:
    RESOURCES.append({"slug": _p["slug"], "title": _p["title"], "ages": _p["ages"], "pages": "2 pages", "desc": _p["desc"],
                      "color": _p["color"], "group": "packs", "program": _p["program"]})
    RESOURCE_PAGES[_p["slug"]] = _p["fn"]
PRINT_CSS += PACK_CSS

# Testimonials on the home page: copied from Raise at Home's Google reviews (name, stars, text, optional "when").
GOOGLE_REVIEWS_URL = "https://www.google.com/maps/reviews/@21.618842,76.128255,17z/data=!3m1!4b1!4m6!14m5!1m4!2m3!1sChZDSUhNMG9nS0VJQ0FnSUNYbVpMVkx3EAE!2m1!1s0x0:0xaeaf422ccee61814?entry=ttu"
# stars 0 = rating not given (stars hidden); text lightly tidied for grammar only.
TESTIMONIALS = [
 {"name": "Kavya Gaddam", "photo": "reviews/kavya.jpg", "stars": 5, "when": "Mar 2024", "title": "Impeccable team", "text": "I came to know about RAH through one of my friends and took a demo class for my son, it was impressive. After attending 5 months of classes, I see a lot of improvement in my son's writing and thinking skills. They listen to our feedback and come back with solutions that suit our needs. Highly recommend."},
 {"name": "Neeti Sharma", "photo": "reviews/neeti.jpg", "stars": 5, "when": "Jun 2026", "title": "Highly recommend these classes", "text": "I am extremely thankful for the efforts and dedication shown by Roopam. I have seen a noticeable positive change in my son, especially in his growing interest in reading and his overall improvement. The books recommended and shared during the program were very helpful and played an important role in his progress. What stood out the most was that he genuinely enjoyed the classes and never felt pressured or burdened. The teaching approach is engaging, thoughtful, and designed to build a child's interest naturally. I truly appreciate the concept and the way Roopam worked on developing both reading habits and confidence. It has been a wonderful experience, and I would highly recommend these classes to other parents."},
 {"name": "Prathyusha C", "photo": "reviews/prathyusha.jpg", "stars": 5, "when": "Jun 2025", "title": "Excellent teachers", "text": "My daughter had a thoroughly enjoyable experience learning phonics. Roopam demonstrated great patience and employed a fun, playful approach that kept the children engaged throughout the sessions. The classes were well-structured and created a positive learning environment. My daughter looked forward to attending each session and benefited greatly from the program. We sincerely appreciate the effort and dedication put into making phonics both effective and enjoyable."},
 {"name": "Lauren Rowe", "photo": "reviews/lauren.jpg", "stars": 5, "when": "Dec 2025", "title": "Very supportive teachers", "text": "Over the past several months, my daughter has been working with teachers from Raise At Home. They have been very supportive of her learning journey. The individualised format has been so helpful and engaging."},
 {"name": "Boglarka Saxena", "photo": "reviews/boglarka.jpg", "stars": 5, "when": "Sep 2026", "title": "Highly recommended", "text": "Great service, we benefitted a lot from this! Highly recommended."},
 {"name": "Gaurav Jaidka", "photo": "reviews/gaurav.jpg", "stars": 5, "when": "May 2024", "title": "Professional teachers", "text": "Very professional teachers. I would certainly recommend. Understanding in which area child needs improvement and focus holistically."},
 {"name": "Saumya Mehrotra", "photo": "reviews/saumya.jpg", "stars": 5, "when": "Oct 2025", "title": "Writing skills improved", "text": "Thanks to Roopam, I have seen a lot of improvement in my daughter's English writing skills."},
 {"name": "Nidhi Gite", "stars": 5, "when": "Sep 2024", "title": "Impressed", "text": "I am thoroughly impressed with RAH and would enthusiastically recommend it to anyone looking for a platform dedicated to enriching children's development. I wanted to extend my gratitude for the exceptional experience I've had with your platform. RAH has proven to be an invaluable resource for fostering cognitive, emotional, and self-confidence development in children. Thank you for your outstanding efforts and commitment to empowering young learners."},
]


# Recognition and awards strip on the home page (hidden while empty).
# Each: {"title": ..., "by": "awarding body", "year": "2025", "logo": "awards/file.png" (optional, in photos/awards)}
AWARDS = [
    {"name": "IIM Bangalore NSRCEL", "logo": "awards/iimb-nsrcel.png", "url": "https://nsrcel.org/", "note": "Selected for the Women Startup Program by IIM Bangalore NSRCEL"},
    {"name": "Manipal University Jaipur", "logo": "awards/manipal-university-jaipur.png", "url": "https://jaipur.manipal.edu/", "note": "Educational startup award, CEO Conclave by Manipal University Jaipur"},
]

# Collaborators and partners strip on the home page (hidden while empty). Logos in photos/partners.
PARTNERS = [
    {"name": "Coro", "logo": "partners/coro.png", "note": "Musical storytelling events at Coro"},
    {"name": "The Project Genie", "logo": "partners/project-genie.png", "note": "The Project Genie"},
    {"name": "Amazon.in", "logo": "partners/amazon-in.png", "h": 48, "note": "Amazon.in"},
    {"name": "The ParentInc", "logo": "partners/the-parentinc.png", "h": 40, "note": "The ParentInc"},
    {"name": "theAsianparent Group", "logo": "partners/theasianparent.png", "url": "https://sg.theasianparent.com/10-simple-ways-to-improve-your-childs-handwriting-at-home", "note": "Our handwriting article on theAsianparent"},
    {"name": "Mussoorie Heritage Centre", "logo": "partners/mussoorie-heritage-centre.png", "note": "Mussoorie Heritage Centre"},
    {"name": "Landour Literature & Arts Festival", "logo": "partners/llaf.png", "h": 84, "note": "Landour Literature & Arts Festival"},
]

# Critical thinking article (16 Dec 2026, written for RAH): pastel theme ("theme": "pastel" -> .post-pastel in site.css).
# The 5-skills diagram is drawn here as our own SVG (the picture we were sent is a watermarked stock image).
def _ct_diagram():
    import math
    skills = [("Reasoning", "#e6dcff", "#5b3fa6"), ("Problem", "#d9f2e6", "#1f6b4f", "solving"),
              ("Evaluating", "#ffe2d3", "#9a4a24"), ("Decision", "#dcecfb", "#2b5c8a", "making"),
              ("Analysing", "#fde1ec", "#8c3a5f")]
    out = []
    for i, s in enumerate(skills):
        a = math.radians(-90 + 72 * i)
        x, y = 300 + 190 * math.cos(a), 280 + 190 * math.sin(a)
        txt = (f'<text x="{x:.0f}" y="{y - 4:.0f}">{s[0]}</text><text x="{x:.0f}" y="{y + 22:.0f}">{s[3]}</text>'
               if len(s) > 3 else f'<text x="{x:.0f}" y="{y + 8:.0f}">{s[0]}</text>')
        out.append(f'<g fill="{s[2]}"><circle cx="{x:.0f}" cy="{y:.0f}" r="80" fill="{s[1]}" stroke="#fff" stroke-width="6"/>{txt}</g>')
    return ('<svg class="pp-diagram" viewBox="20 0 560 560" role="img" aria-labelledby="ct-dg">'
            '<title id="ct-dg">Five critical thinking skills: reasoning, problem solving, evaluating, decision making and analysing</title>'
            '<circle cx="300" cy="280" r="190" fill="none" stroke="#c9b8f5" stroke-width="3" stroke-dasharray="4 10" stroke-linecap="round"/>'
            '<circle cx="300" cy="280" r="104" fill="#fff3c4" stroke="#fff" stroke-width="6"/>'
            '<g fill="#5c4a12" font-size="30"><text x="300" y="250">Critical</text><text x="300" y="288">thinking</text><text x="300" y="326">skills</text></g>'
            '<g font-size="23">' + "".join(out) + '</g></svg>')


def _ct_cards(items, cls="pp-cards"):
    return f'<div class="{cls}">' + "".join(f'<div class="pp-card"><h3>{h}</h3><p>{p}</p></div>' for h, p in items) + '</div>'


def _ct_situations(rows, col2, col3):
    def ul(xs): return "<ul>" + "".join(f"<li>{x}</li>" for x in xs) + "</ul>"
    return '<div class="pp-sits">' + "".join(
        f'<div class="pp-sit"><h3>{t}</h3><p class="pp-k">{col2}</p>{ul(a)}<p class="pp-k">{col3}</p>{ul(b)}</div>'
        for t, a, b in rows) + '</div>'


def _ct_fig(src, alt, cap):
    return f'<figure class="pp-fig"><img src="img/{src}" alt="{alt}" width="1400" height="933" loading="lazy"><figcaption>{cap}</figcaption></figure>'


def _ct_points(intro, pts):
    return f'<div class="pp-learn"><p class="pp-k">{intro}</p><ul>' + "".join(f"<li>{p}</li>" for p in pts) + '</ul></div>'


CT_BODY = f"""
<p class="pp-quote">"But why?" is not a phase to get through. It is the very first sign of a thinker.</p>
<p>Every parent knows the stream of questions that starts around age three. Why is the sky blue? Why do I have to sleep? Why can't the dog talk? It can be tiring at the end of a long day, but those questions are your child's mind switching on. Critical thinking is simply what happens when that curiosity grows up: a child who wonders, checks, weighs things up and then decides for themselves.</p>
<p>The good news is that you don't need special materials or a science lab to grow it. You need a few habits, a little patience, and the willingness to let your child think out loud before you give them the answer.</p>

<h2>What critical thinking looks like in a child</h2>
<p>Critical thinking sounds like a school subject, but in children it shows up in small, everyday moments. We think of it as five skills that keep feeding each other.</p>
<figure class="pp-fig pp-fig-diagram">{_ct_diagram()}<figcaption>Five skills that grow together: reasoning, problem solving, evaluating, decision making and analysing.</figcaption></figure>
{_ct_cards([
 ("Analysing", "Noticing details and breaking a big thing into parts. &ldquo;This puzzle piece has a straight edge, so it goes on the border.&rdquo;"),
 ("Reasoning", "Connecting ideas with <i>because</i> and <i>so</i>. &ldquo;It rained last night, so the ground is wet.&rdquo;"),
 ("Evaluating", "Asking whether something is true, fair or good enough. &ldquo;The advert says it's the best toy ever. Is that a fact?&rdquo;"),
 ("Problem solving", "Trying, getting stuck, and trying another way instead of giving up or asking for rescue."),
 ("Decision making", "Weighing two or more options and being able to explain the choice they made."),
])}

<h2>How it grows with age</h2>
{_ct_situations([
 ("Ages 3 to 6", ["Sorting toys by colour, size or shape", "Guessing what happens next in a story", "Spotting what's &ldquo;wrong&rdquo; in a silly picture"], ["Asking lots of &ldquo;why&rdquo; and &ldquo;what if&rdquo; questions", "Explaining a simple choice: &ldquo;I picked red because...&rdquo;"]),
 ("Ages 7 to 10", ["Comparing two ways to solve a sum", "Planning a small project, like a birthday card or a garden bed", "Telling the difference between a fact and an opinion"], ["Checking their own work without being told", "Giving two reasons for an opinion"]),
 ("Ages 11 to 16", ["Reading news and asking who wrote it and why", "Debating both sides of an issue", "Breaking a big task into steps and deadlines"], ["Changing their mind when they meet better evidence", "Questioning a claim politely, even from an adult"]),
], "What to try", "What you'll start to notice")}
{_ct_fig("coro-vocabulary.jpg", "A young boy crouched over a worksheet, concentrating on a task at an RAH session", "Working it out on his own: a quiet moment of real thinking at a Raise at Home session.")}

<h2>Why every school-going child needs it today</h2>
<p>Our children are growing up with answers on tap. A search bar or an AI chatbot can reply in seconds, and much of what they read online is confident, polished and not always true. The skill that will set them apart is not finding an answer; it is knowing whether to trust it, and what to do next. Here is why it matters so much for a child in school right now.</p>
<p>Think about an ordinary school day. A child reads a chapter and answers questions on it. They work in a group on a project and have to agree on a plan. At break, a friend shares a video that "everyone" is talking about. In the evening there is homework, a phone within reach, and an app that offers to do it for them. At every one of these moments, the child who stops to think, "Does this make sense? Is there a better way? What happens if I do this?", gets more out of the day than the child who simply follows along.</p>
<p>That is what critical thinking gives a school-going child: not more facts, but a better way of handling all the facts, choices and opinions that come their way.</p>
{_ct_cards([
 ("Homework now comes with a shortcut", "AI tools can write an essay or solve a sum in seconds. A child who thinks critically uses them to check and explore ideas, not to skip the learning, and can tell when an answer is simply wrong."),
 ("Schools are asking for it", "More and more lessons, projects and exams now test understanding and application, not just recall. Children who can explain <i>why</i>, and apply an idea to a new problem, are ready for these questions."),
 ("A feed full of claims", "Videos, games, adverts and group chats all compete for a child's belief. Asking who made this, why, and how we know it's true protects them from rumours, scams and fake news."),
 ("Friends and peer pressure", "Should I join in, share that photo, try that dare? A child who is used to weighing choices can pause, think about what happens next and say no with confidence."),
 ("Jobs that don't exist yet", "Many of the careers our children will have haven't been invented. Facts can be looked up, but the ability to solve new problems, reason clearly and keep learning goes with them everywhere."),
 ("Calmer, more confident children", "A child who knows how to work through a problem panics less when things go wrong, owns their decisions, and grows into a teenager who is harder to pressure and easier to talk to."),
])}
<h3 class="pp-h3">More than better marks</h3>
<p>Children who think critically often do better in school, because they understand ideas instead of memorising them, and that understanding sticks. But the real gains show up outside the report card. They ask better questions in class. They take part in discussions instead of waiting for the "right" answer. They cope better when a test or a friendship goes wrong, because they are used to looking at a problem, thinking about it and trying again.</p>
<h3 class="pp-h3">Why the school years are the right time</h3>
<p>Thinking habits form early. Between the ages of 5 and 15, children are learning how to learn, and the habits they build now, whether that is asking "why?" or waiting to be told, tend to stay with them. Schools have full syllabi and limited time, so much of this practice happens best at home and in small, playful sessions where every child gets a chance to speak, try and be wrong safely.</p>
<p class="pp-quote">A school-going child doesn't need to know every answer. They need to know how to find one, test it and stand by it.</p>
{_ct_fig("gallery/coro-4.jpg", "An RAH teacher holding up a book and a puppet while children sit and listen closely", "Listening, wondering and asking questions: the start of thinking for themselves.")}

<h2>Eight everyday habits that build a thinker</h2>
<p>None of these take more than a few minutes. Pick two or three that suit your family and repeat them until they feel natural.</p>
{_ct_cards([
 ("Ask &ldquo;How do you know?&rdquo;", "Use it gently, and not only when they're wrong. It teaches children that ideas need reasons, and that their reasons are worth hearing."),
 ("Pause before you answer", "When your child asks a question, try &ldquo;What do you think?&rdquo; first. Count to five in your head. Their guess is often better than you expect."),
 ("The two-reasons rule", "Whenever your child gives an opinion, ask for two reasons. Favourite food, best cartoon, whether school should start later: anything works."),
 ("Think out loud yourself", "Let them hear how you decide things. &ldquo;This one is cheaper, but that one will last longer, so I'll go with...&rdquo; Children copy the process, not just the result."),
 ("Predict, then check", "Before you bake, plant a seed or drop things in water, ask what they think will happen. Afterwards, talk about why it did or didn't."),
 ("Play with puzzles and games", "Jigsaws, building blocks, chess, card games and riddles all train planning, patience and spotting patterns, without feeling like work."),
 ("Question the advert", "During a commercial or a sponsored video, ask: what are they selling, who gains if we believe this, and what are they not telling us?"),
 ("Let them be wrong, safely", "Resist fixing every mistake straight away. Ask &ldquo;Does that look right to you?&rdquo; and let them find it. Mistakes they discover teach far more than ones we point out."),
], "pp-cards pp-steps")}
{_ct_fig("coro-child.jpg", "A curious young child holding a ribbon wand and looking ahead", "Curiosity comes first. Every good question starts with noticing something.")}

<h2>Small swaps in how we talk</h2>
<p>The questions we ask shape the way children think. A few small changes in everyday conversation make a big difference.</p>
<div class="pp-swaps">
<div><span>Instead of</span><b>"Did you get it right?"</b><span>Try</span><b>"How did you work it out?"</b></div>
<div><span>Instead of</span><b>"That's wrong."</b><span>Try</span><b>"What made you think that?"</b></div>
<div><span>Instead of</span><b>"Because I said so."</b><span>Try</span><b>"Here's my reason. What's yours?"</b></div>
<div><span>Instead of</span><b>"What did you learn today?"</b><span>Try</span><b>"What surprised you today?"</b></div>
<div><span>Instead of</span><b>"Just Google it."</b><span>Try</span><b>"Let's find it, and check two places."</b></div>
<div><span>Instead of</span><b>"Good job!"</b><span>Try</span><b>"I liked how you tried a different way."</b></div>
</div>

<h2>A 15-minute weekly "thinking time"</h2>
<p>If you'd like a simple routine, set aside one slot a week, perhaps on a weekend morning. Keep it light and playful.</p>
{_ct_points("One way to run it:", ["<b>5 minutes, a big question.</b> &ldquo;Should animals live in zoos?&rdquo; or &ldquo;What would happen if there were no money?&rdquo; No wrong answers, only reasons.", "<b>5 minutes, a puzzle or riddle.</b> Solve it together, and talk about the steps you took.", "<b>5 minutes, look back.</b> Ask &ldquo;What changed your mind this week?&rdquo; and share your own answer too."])}

<h2>How we build it at Raise at Home</h2>
<p>Thinking skills run through every Raise at Home program. In <b>STEM and first principles thinking</b>, children learn to break a problem down to its basics and reason it through, rather than memorise a method. In <b>storytelling</b> and <b>creative writing</b>, they predict, imagine other endings and explain their characters' choices. In <b>effective communication and public speaking</b>, they learn to back up an opinion and listen to the other side.</p>
{_ct_fig("gallery/coro-8.jpg", "Children sitting on the floor, watching and responding to an RAH storyteller", "Stories, questions and discussion: thinking skills at a Raise at Home session.")}
<p>Our classes are live online for families anywhere in the world, or at home with a teacher, and every plan is shaped around your child's age, pace and interests.</p>

<h2>Signs it's working</h2>
{_ct_points("Over a few months, look out for these:", ["Your child asks &ldquo;how&rdquo; and &ldquo;why&rdquo; more, and &ldquo;what's the answer&rdquo; less", "They try a second approach before asking for help", "They give reasons without being asked", "They notice when something doesn't add up, in a story, a game or an advert", "They can disagree with you calmly, and sometimes change their mind"])}

<h2>Questions parents ask us</h2>
<div class="pp-faq">
<details><summary>At what age can I start?</summary><p>From about three. At that age it's all play: sorting, guessing, &ldquo;what happens next?&rdquo; and lots of &ldquo;why&rdquo;. The habits simply become more grown-up as your child does.</p></details>
<details><summary>My child just wants the answer. What do I do?</summary><p>That's very normal, especially if they're tired. Offer a hint instead of the answer, or think through the first step together. Keep thinking games short and fun, and save the challenge for times when they're fresh.</p></details>
<details><summary>Won't all this questioning make my child argumentative?</summary><p>Thinking critically is different from arguing. Model it yourself: listen, give reasons, and stay calm. Children who are used to respectful discussion usually argue less, because they know they'll be heard.</p></details>
<details><summary>Do screens and AI tools hurt critical thinking?</summary><p>They don't have to. Use them together and ask questions: who made this, how do we know it's true, can we check it somewhere else? Used that way, screens become great practice.</p></details>
<details><summary>How can Raise at Home help?</summary><p>Our teachers build thinking skills through STEM, storytelling, creative writing and public speaking, live online or at your home. Book a demo class and we'll suggest the right plan for your child.</p></details>
</div>
"""

ARTICLES.insert(0, {
 "slug": "raising-a-thinker",
 "title": "Raising a thinker: everyday ways to build critical thinking in your child",
 "tag": "Thinking skills", "ages": "Ages 3 to 16", "mins": 9, "date": "16 December 2026",
 "img": "gallery/coro-1.jpg", "theme": "pastel",
 "summary": "What critical thinking looks like at each age, eight simple habits for home, and the small changes in how we talk that make children think for themselves.",
 "program": "stem",
 "body": CT_BODY,
})

TM_BODY = f"""
<p class="pp-quote">Children aren't born knowing what "ten minutes" feels like. Time is something they learn, a little more each year.</p>
<p>Most families know the after-school rush. Shoes by the door, a snack, a class, homework that somehow takes all evening, and then the bedtime battle. Somewhere in there a parent says "Hurry up!" for the fifth time. It's easy to decide that a child is slow or careless. Usually, though, they simply haven't learned yet how to see time, guess how long things take and choose what comes first.</p>
<p>The good news is that this is a skill, and skills can be taught. You don't need a strict timetable or a planner full of colour codes. You need a few small habits, practised calmly, that slowly hand the clock over to your child.</p>

<h2>Why it's worth teaching early</h2>
<p>Time management sounds like something for exam season, but its real rewards show up long before then, in calmer days and a more independent child.</p>
{_ct_cards([
 ("Calmer mornings and evenings", "When a child knows what comes next and roughly how long it takes, there's less rushing, less nagging and fewer tears at the door."),
 ("Less homework stress", "Work spread over a few days feels small. The same work left to the last night feels like a mountain, for the child and the parent."),
 ("A child who can start on their own", "Knowing how to begin a task, without waiting to be told, is one of the biggest steps towards independence."),
 ("Better learning, not just more", "Short, regular practice sticks far better than one long, tired session. Planned time lets the brain revisit ideas instead of cramming them."),
 ("Real time to play", "Children who finish what they must do can enjoy free time without a cloud over it. Play, rest and hobbies stop feeling stolen."),
 ("Ready for bigger years", "Middle school and high school bring projects, tests and more freedom. The habits a child builds at 8 make that jump far easier at 13."),
])}

<h2>What "time sense" looks like at each age</h2>
<p>Children grow into time gradually. Expect different things at different ages, and pitch your help to where your child is now.</p>
{_ct_situations([
 ("Ages 3 to 6", ["Use events, not hours: &ldquo;after lunch&rdquo;, &ldquo;after bath time&rdquo;", "A picture chart for the morning or bedtime routine", "A sand timer for tidying up or brushing teeth"], ["Following a short routine with fewer reminders", "Understanding &ldquo;first this, then that&rdquo;"]),
 ("Ages 7 to 10", ["Reading the clock and guessing how long a task will take", "A simple after-school checklist they tick themselves", "Packing their school bag the night before"], ["Starting homework with one prompt, not five", "Noticing when they've spent too long on one thing"]),
 ("Ages 11 to 16", ["A weekly planner or calendar for tests and projects", "Breaking a project into steps with their own mini deadlines", "Agreeing on phone and gaming times together"], ["Planning a few days ahead without being asked", "Saying no to something because their week is already full"]),
], "What to try", "What you'll start to notice")}
{_ct_fig("gallery/coro-5.jpg", "Children and parents sitting together on the floor during a Raise at Home session", "A clear beginning, middle and end: children settle best when they know what's coming next.")}

<h2>Why children run out of time</h2>
<p>Before trying to fix it, it helps to know what's really going on. Most time trouble in children comes down to a handful of very normal reasons.</p>
{_ct_cards([
 ("Time is invisible", "A young child can't feel the difference between ten minutes and forty. Without something to see, like a timer or a chart, time simply slips away."),
 ("Guessing wrong", "Children nearly always think a task will be quicker than it is, or much longer than it is. A &ldquo;huge&rdquo; worksheet may take twelve minutes."),
 ("Getting started is hard", "Big or unfamiliar work feels uncomfortable, so the brain looks for something else to do first: sharpen a pencil, get water, check a message."),
 ("A screen within reach", "Every ping or notification pulls attention away, and it takes a while to get it back. A few interruptions can double the time a task takes."),
 ("Too much in one week", "Classes, sport, tuition, events and homework can quietly fill every gap. A tired child works slowly, however willing they are."),
 ("Doing the wrong thing first", "Children tend to start with the easy or fun task and leave the hard one for when they're tired, which is when it feels hardest of all."),
])}

<h2>Seven tools that work at home</h2>
<p>You don't need all of them. Choose two that suit your child's age, try them for two or three weeks, then add another.</p>
{_ct_cards([
 ("Make time something they can see", "Sand timers, a kitchen timer or a visual timer that shows time shrinking turn an idea into something real. &ldquo;You have until the sand runs out&rdquo; works far better than &ldquo;Be quick.&rdquo;"),
 ("Play &ldquo;guess and check&rdquo;", "Before a task, ask &ldquo;How long do you think this will take?&rdquo; Write the guess down, time it, and compare. Over a few weeks, children's guesses get surprisingly accurate."),
 ("Keep the same order every day", "Snack, a short break, homework, then play. When the order stays the same, children stop arguing about it, because there's nothing to decide."),
 ("Shrink the first step", "Instead of &ldquo;do your maths&rdquo;, try &ldquo;do the first two sums&rdquo;. Starting is the hardest part, and once a child has begun, they usually keep going."),
 ("Work in short bursts with breaks", "Focused time followed by a short break beats a long, distracted sit. As a rough guide: 10 minutes for ages 5 to 7, 15 to 20 for ages 8 to 10, and 25 to 40 for older children, each with a 5-minute stretch or snack."),
 ("Sort it into Must, Should and Could", "Ask your child to list what's on their plate and put each item into one of three boxes. <b>Must</b> is due soon. <b>Should</b> helps them grow, like revising or reading. <b>Could</b> is nice but can wait. Must first, then at least one Should."),
 ("Look ahead on Sunday", "Spend ten minutes together looking at the week: tests, classes, birthdays, outings. Spot the busy days early and move work to the quieter ones."),
], "pp-cards pp-steps")}

<h2>A sample weekday for a 9-year-old</h2>
<p>Every family's day looks different, but here is one calm, realistic shape for a school day. Adjust the times to your own.</p>
<div class="pp-plan">
<div><b>3:30</b><span>Home, wash up, snack and 20 minutes of free play</span></div>
<div><b>4:00</b><span>Homework: the Must tasks first, in two 15-minute bursts</span></div>
<div><b>4:40</b><span>Break, then 15 minutes on a Should, like reading or revising</span></div>
<div><b>5:15</b><span>Class, sport or outdoor time</span></div>
<div><b>7:30</b><span>Dinner and family time</span></div>
<div><b>8:15</b><span>Pack the bag for tomorrow, then wind down, with no screens</span></div>
<div><b>8:45</b><span>Story and lights out</span></div>
</div>

<h2>Be the coach, not the clock</h2>
<p>The goal is for your child to manage their own time one day. That means slowly moving from giving orders to asking questions, so the thinking happens in their head, not ours.</p>
<div class="pp-swaps">
<div><span>Instead of</span><b>"Hurry up!"</b><span>Try</span><b>"We leave in 10 minutes. What do you still need to do?"</b></div>
<div><span>Instead of</span><b>"Why isn't your homework done?"</b><span>Try</span><b>"What's your plan for homework today?"</b></div>
<div><span>Instead of</span><b>"Stop wasting time."</b><span>Try</span><b>"What's pulling you away? Shall we move it?"</b></div>
<div><span>Instead of</span><b>"You always leave things to the last minute."</b><span>Try</span><b>"Let's break this into three smaller days."</b></div>
<div><span>Instead of</span><b>"I'll pack your bag."</b><span>Try</span><b>"Check your list and tell me when it's done."</b></div>
<div><span>Instead of</span><b>"Good, you finished."</b><span>Try</span><b>"You guessed 20 minutes and took 18. Nice planning!"</b></div>
</div>

<h3 class="pp-h3">Protect the empty spaces too</h3>
<p>Good time management isn't about filling every minute. Children need unplanned time to play, daydream, be bored and invent their own games. They need enough sleep, too, which does more for focus than any timetable. If your child's week has no breathing room at all, the kindest plan may be to drop one activity rather than squeeze in more.</p>
<p class="pp-quote">A well-planned day isn't a full day. It's one where the important things fit, and there's still time to play.</p>

<h2>How we help at Raise at Home</h2>
<p>Routine is built into how we teach. Classes happen at a fixed time each week, and parents plan the month's classes ahead from their login, so children learn early that the week has a shape. In every session our teachers break a big skill into small, clear steps, so children experience what it feels like to start, keep going and finish.</p>
<p>Our <b>skill development</b> programs also build the habits underneath good time use: listening, following steps, focusing on one thing at a time and speaking up when they're stuck. If attention or sitting still is a real struggle, our <a href="counselling.html">child and parent counselling sessions</a> can help you understand why and what to try next. Classes are live online for families anywhere in the world, or at home with a teacher.</p>

<h2>Signs it's working</h2>
{_ct_points("Over a month or two, look out for these:", ["Fewer reminders needed to start homework or get ready", "Your child asks &ldquo;How much time do I have?&rdquo; before starting", "Their guesses about how long things take get closer", "They tell you about a test or project days before, not the night before", "Free time feels relaxed, because the Must jobs are already done"])}

<h2>Questions parents ask us</h2>
<div class="pp-faq">
<details><summary>Isn't my 5-year-old too young for this?</summary><p>Not for the early version of it. At five, time management is just routines, pictures and timers: knowing that teeth come after pyjamas, and that tidy-up lasts one sand timer. Those are the roots of planning later on.</p></details>
<details><summary>My child takes hours over a little homework. What can I do?</summary><p>Sit nearby for the first few minutes, shrink the first step, remove the phone or tablet from the room and use short timed bursts. If it still takes far too long, have a quiet word with the teacher in case the work is too hard or too much.</p></details>
<details><summary>Should I make a strict timetable?</summary><p>A loose shape works better than a minute-by-minute plan, especially for younger children. Keep the order of the day steady and let the exact times flex. Make it together, so your child feels it's their plan too.</p></details>
<details><summary>What about phones and games?</summary><p>Agree on screen times together and write them into the day, after the Must jobs. Keep phones out of the room during homework bursts. It's much easier to stick to a rule your child helped to make.</p></details>
<details><summary>How can Raise at Home help?</summary><p>Regular weekly classes give children a steady routine, and our teachers build focus, listening and step-by-step working into every session, live online or at your home. Book a demo class and we'll suggest the right plan for your child.</p></details>
</div>
<p class="pp-credit">Top photo: <a href="https://unsplash.com/photos/boy-adjusting-hands-on-a-yellow-heart-shaped-clock-CEv7stYkFQU" target="_blank" rel="noopener">Anna Zaro on Unsplash</a></p>
"""

ARTICLES.insert(0, {
 "slug": "time-management-for-children",
 "title": "Time management for children: helping your child plan, focus and finish",
 "tag": "Life skills", "ages": "Ages 3 to 16", "mins": 8, "date": "16 December 2026",
 "img": "stock/time-clock-boy.jpg", "fit": True, "theme": "pastel",
 "summary": "Why children run out of time, what time sense looks like at each age, and seven simple tools that help your child plan, focus and finish without the nagging.",
 "program": "skills",
 "body": TM_BODY,
})

# Articles published with partners (open on the partner's site; no page of our own).
ARTICLES.insert(0, {
    "feature": "Featured on theAsianparent, Asia's biggest parenting website",
    "slug": "theasianparent-handwriting", "url": "https://sg.theasianparent.com/10-simple-ways-to-improve-your-childs-handwriting-at-home",
    "title": "10 simple ways to improve your child's handwriting at home",
    "tag": "Handwriting", "ages": "Partner article", "mins": 0, "date": "",
    "img": "asianparent-handwriting.jpg",
    "summary": "Our collaboration with The ParentInc: practical, playful ways to build neater handwriting at home. Opens on theAsianparent.",
    "program": "handwriting", "body": "",
})
