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

# Critical thinking article (16 Dec 2026): pastel theme ("theme": "pastel" -> .post-pastel in site.css).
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
<p class="pp-quote">Independent thinkers do not wait for instructions. They analyse situations, form conclusions, and take responsibility for the decisions they make.</p>
<p>Education today carries a responsibility far greater than delivering information. Exposure to endless facts, opinions and digital content has changed what it means to truly learn.</p>
<p>Memorisation may help students pass exams, but it rarely prepares them to face unfamiliar problems. The modern world needs people who can reason, question and solve problems. That places critical thinking at the centre of meaningful education, where children are guided to understand every finer detail of a topic.</p>
<p>A young person gets a real confidence boost when they realise their thoughts have value and their questions have direction. Their readiness for life after school grows too, because the world rarely provides clear answers. Situations demand judgement, and children who have practised thinking are better prepared to take on that responsibility.</p>
<p>Growth in this area does not happen automatically. Practice, reflection and guided learning shape how children think over time, and even daily choices, simple comparisons and conversations all add to it.</p>

<h2>What are critical thinking skills?</h2>
<p>Silence in a classroom can mean many things. Confusion sometimes. Fear sometimes. And sometimes, real thinking. Critical thinking skills are the ability to analyse information, evaluate evidence, interpret meaning and make reasoned judgements. The Greek word <i>kritikos</i> means "able to judge or discern", and that idea sits quietly at the heart of education.</p>
<p>American psychologists Watson and Glaser describe critical thinking as a combination of knowledge, attitude and performance. It includes recognising assumptions, using deduction, interpreting information, evaluating evidence and applying logical reasoning. These skills let children examine information carefully and reach conclusions through their own judgement, rather than relying only on memorised answers.</p>
<figure class="pp-fig pp-fig-diagram">{_ct_diagram()}<figcaption>Five skills that work together: reasoning, problem solving, evaluating, decision making and analysing.</figcaption></figure>

<h2>Core components of critical thinking</h2>
<p>Critical thinking grows from a few inner abilities that let children question, reflect and move forward with confidence.</p>
{_ct_cards([
 ("Analytical skills", "Looking closely at information helps children notice relationships, contradictions and gaps. Ideas stop feeling distant because they begin to see how the parts connect."),
 ("Logical reasoning", "Reasoning gives children a basis for conclusions they can justify. Research links deductive reasoning with stronger academic performance, not because of memory, but because of trust in that judgement."),
 ("Evaluation skills", "Careful judgement of evidence and claims helps children decide what deserves belief, which strengthens confidence in their own thinking."),
 ("Problem solving", "By working through problems and possible responses, children learn to handle schoolwork and real situations more independently."),
 ("Reflection and self-regulation", "Awareness of their own thinking helps children recognise mistakes and grow, building honesty and maturity."),
 ("Information literacy", "Judging information carefully protects children from misinformation and helps them learn responsibly in a world full of technology."),
])}
{_ct_fig("coro-vocabulary.jpg", "A young boy crouched over a worksheet, concentrating on a task at an RAH session", "Working it out on his own: a quiet moment of real thinking at a Raise at Home session.")}

<h2>Why critical thinking matters</h2>
<p>Questions rarely stay inside textbooks. The thoughts children carry shape how they perform, decide and grow long after lessons end. That deeper influence is why critical thinking matters.</p>
<h3 class="pp-h3">Academic performance</h3>
<p>Learning becomes stronger when children understand <i>why</i> something is true. A recent study of 216 students reported a significant relationship between critical thinking and academic performance.</p>
<ul><li>Students with stronger critical thinking skills showed higher academic success.</li><li>Inferential ability, which helps students draw conclusions from information, showed a clear statistical connection with performance.</li></ul>
<h3 class="pp-h3">Career readiness</h3>
<p>Knowledge supports the work, while thinking supports the decisions that come with it. Managers review situations before choosing a direction. Nurses consider patient information before deciding on care. Across professions, conclusions come from examining information carefully.</p>
<p>Preparation for this begins in a child's early years. Discussion, reasoning and explanation help children become comfortable with making decisions.</p>
<h3 class="pp-h3">Decision making</h3>
<p>Moments of decision do not wait for adulthood. Choosing subjects, responding to a situation with friends, and later, decisions about work and money all ask for the same thing.</p>
<p>When children get space to compare options and explain their thinking, they slowly prepare for this responsibility. A sense of ownership begins to form, and they start to see their decisions as something they shape, not something decided for them.</p>
{_ct_fig("coro-child.jpg", "A curious young child holding a ribbon wand and looking ahead", "Curiosity comes first. Every good question starts with noticing something.")}
<h3 class="pp-h3">Adapting to the modern world</h3>
<p>Information now reaches children long before it reaches the classroom. Phones, longer screen times, social media and online tools bring ideas and claims throughout the day. Some of it helps learning. Some of it needs careful thought. Artificial intelligence has added another layer, where answers appear quickly but still need checking.</p>
<p>Critical thinkers adjust better to change because their strength lies in reasoning, and that steadiness lets them face uncertainty without losing direction.</p>
<h3 class="pp-h3">Lifelong learning</h3>
<p>Learning does not end with school. Critical thinking nurtures intellectual independence that stays with children into adulthood. They learn <i>how</i> to learn, not just <i>what</i> to learn, and that keeps them capable, responsible and aware throughout their lives.</p>

<h2>Examples of critical thinking</h2>
<p>Critical thinking becomes easier to see in how children behave while they learn, and in the everyday choices they make outside school.</p>
<h3 class="pp-h3">In the classroom</h3>
{_ct_situations([
 ("Debates and discussions", ["Question ideas presented in class", "Listen to different viewpoints", "Defend their reasoning with examples"], ["Confidence in expressing thoughts", "Respect for disagreement", "Trust in their own judgement"]),
 ("Case studies and problem solving", ["Examine real school or community problems", "Identify causes and possible solutions", "Compare different outcomes"], ["A sense of responsibility", "A link between learning and real life", "Readiness to face uncertainty"]),
 ("Evaluating information", ["Examine online information carefully", "Question how credible a claim is", "Recognise misleading content"], ["Awareness of misinformation", "A habit of careful judgement", "Protection from blind belief"]),
 ("Reflective journaling", ["Write about their thinking process", "Notice where confusion happened", "Recognise changes in their own views"], ["Self-awareness", "Intellectual honesty", "Better future decisions"]),
], "What children do", "What it builds over time")}
<h3 class="pp-h3">In real life</h3>
{_ct_situations([
 ("A nurse diagnosing a patient", ["Observing symptoms carefully", "Comparing medical possibilities", "Making informed decisions"], ["Patient safety", "Professional responsibility", "Trust in judgement"]),
 ("A manager choosing software", ["Comparing the options", "Weighing risks and benefits", "Thinking about long-term impact"], ["A stable organisation", "Financial responsibility", "Effective leadership"]),
 ("A shopper choosing a product", ["Comparing quality and value", "Reading and judging reviews", "Questioning marketing claims"], ["Financial safety", "Personal responsibility", "Better long-term choices"]),
 ("A citizen weighing public claims", ["Questioning the information presented", "Comparing several viewpoints", "Forming an independent opinion"], ["Responsible participation", "Protection from misinformation", "Social awareness"]),
], "What thinking involves", "What it protects or supports")}

<h2>Benefits of critical thinking for children</h2>
<div class="pp-stats"><div><b>45%</b><span>of organisations struggle to find the skills they need</span></div><div><b>67%</b><span>among large employers</span></div><div><b>~5 yrs</b><span>half-life of professional skills, down from 10 to 15 years</span></div></div>
<h3 class="pp-h3">Deeper cognitive maturity</h3>
<p>At an advanced stage, children stop limiting their thinking to the immediate outcome. A decision is studied not only for its direct result but also for how it affects related things over time.</p>
{_ct_points("Children at this level learn to:", ["Map the second- and third-order consequences that follow a first outcome", "Anticipate how one decision can ripple across connected systems", "Weigh long-term trade-offs alongside immediate gains"])}
<h3 class="pp-h3">Stronger ethical judgement</h3>
<p>Strong thinkers practise humility. They learn to represent opposing views accurately, and in their strongest form, before deciding their own position.</p>
{_ct_points("They learn to:", ["Separate ego from evaluation", "Build positions that stand up to careful scrutiny"])}
<h3 class="pp-h3">Resistance to manipulation</h3>
<p>Instead of asking only "Is this credible?", children learn to ask "What does the source gain if I believe this?"</p>
{_ct_points("They learn to:", ["Decode hidden financial, social or political incentives", "Identify the bigger story behind a claim", "Recognise when &ldquo;everyone thinks so&rdquo; is not a reason"])}
<h3 class="pp-h3">Emotional regulation in complex situations</h3>
<p>Uncertainty creates a natural urge to settle on an answer quickly. Children at this level learn to manage that urge. Conflicting ideas can exist together, and thinking continues without forcing a resolution. Calm supports clearer judgement, because conclusions are not driven by impatience.</p>
{_ct_points("Children learn to:", ["Stay with conflicting ideas without rushing to close them", "Hold judgement until the analysis feels complete", "Remain composed while clarity is still forming"])}
<h3 class="pp-h3">Intellectual independence</h3>
<p>Independent thinkers take intellectual risks. They question the premise itself, changing how they think about a problem instead of just patching weak assumptions.</p>
{_ct_points("Children learn to:", ["Find and question hidden assumptions", "Separate the real problem from quick fixes", "Look for positions that may not be popular but are well thought out"])}
<h3 class="pp-h3">Long-term flexibility</h3>
<p>Good reasoning is rarely black and white. Beliefs are treated as working ideas, updated when new evidence appears.</p>
{_ct_points("An adept thinker can:", ["Update their beliefs without ego getting in the way", "Replace certainty with well-judged confidence"])}
<h3 class="pp-h3">Depth over information overload</h3>
<p>Strategic thinkers connect knowledge across subjects. Something learned in economics may change how they read history; an idea from biology may shape how they approach a systems problem. Thinking depends less on isolated facts and more on the links between ideas.</p>
{_ct_points("They learn to:", ["Cross-pollinate ideas across fields", "Build layered mental models", "Recognise patterns across unrelated subjects"])}

<h2>How to develop critical thinking skills</h2>
<p>Building critical thinking takes more than the occasional question. The right approach turns answer-focused learning into inquiry, where children practise thinking repeatedly and on purpose.</p>
{_ct_fig("gallery/coro-8.jpg", "Children sitting on the floor, watching and responding to an RAH storyteller", "Questions, stories and discussion: how thinking grows at our sessions.")}
{_ct_cards([
 ("Open-ended questions", "Instead of prompting recall, open questions ask children to interpret, justify and evaluate. Well-designed questions activate higher-order thinking and make ideas clearer."),
 ("Discussion-based learning", "Structured discussions and debates improve reasoning and perspective-taking. Responding to counter-arguments sharpens logic and judgement."),
 ("Reflection and journaling", "When children look back at how they reached a conclusion, they refine their judgement and notice their own biases."),
 ("Project-based learning", "Projects need a steady flow of inquiry, putting ideas together and presenting them. Children apply research, analysis and evaluation in one task."),
 ("Information literacy", "Children meet facts, opinions and claims from many sources every day, and no one can monitor it all for them. Learning to check information protects them from accepting what has not been examined."),
 ("Learning together", "Group work shows children perspectives different from their own. Hearing how others read the same problem brings new considerations into focus."),
 ("Varied teaching methods", "Research suggests that varying how we teach affects how well children develop reasoning. Different methods keep every child engaged."),
], "pp-cards pp-steps")}

<h2>Challenges in developing critical thinking</h2>
<div class="pp-stats"><div><b>93%</b><span>of teachers worldwide say critical thinking is important</span></div><div><b>21%</b><span>have the right materials to teach it</span></div><div><b>~50%</b><span>don't have enough time</span></div><div><b>17%</b><span>have had formal training to teach it</span></div></div>
{_ct_cards([
 ("Exam-focused education", "Systems that reward correct recall naturally push children towards memorising. Research has shown cases where higher grades did not reflect stronger thinking."),
 ("Passive learning", "When children only listen, and don't ask questions, share ideas or use what they've learned, they get few chances to practise reasoning. Thinking improves through taking part."),
 ("Limited teacher training", "Teaching critical thinking needs specific methods, like planned questions, guided discussions and thinking activities. Few teachers receive formal training in them."),
 ("Time constraints", "Better thinking takes time, practice, feedback and revision. Strict syllabi and tight schedules often leave little room for open discussion or real-world problems."),
 ("Technology dependency", "Children are used to finding answers in seconds. Speed helps, but it shortens how long they stay with a question, and time spent working through uncertainty is what shapes judgement."),
 ("Fear of failure", "Many children hold back ideas or don't question assumptions because they are afraid of being wrong. Critical thinking needs trying, revising and learning from mistakes."),
], "pp-cards pp-chal")}
<p>Recognising these challenges helps parents and educators plan more intentionally, balancing the syllabus with real chances to practise thinking.</p>

<h2>Why critical thinking is essential today</h2>
<p>Today's world is hyper-reactive. Opinions are everywhere, information is easy to find, and responses are instant. In that setting the real advantage is not knowing more, but being able to think clearly.</p>
<p>Children who practise critical thinking start trusting their own minds. Information stops feeling like something they must accept and starts to feel like something they can examine.</p>
<p class="pp-quote">Instead of waiting for someone else to confirm the answer, they begin to stand by their own reasoning. New challenges become something they can face, work through and understand on their own.</p>

<h2>Frequently asked questions</h2>
<div class="pp-faq">
<details><summary>What are critical thinking skills for students?</summary><p>Critical thinking helps children analyse information, ask questions, evaluate evidence and make smart decisions. They test ideas in practice and can confidently justify their conclusions, rather than only memorising textbooks.</p></details>
<details><summary>Why are critical thinking skills important in education?</summary><p>Critical thinking improves problem solving and academic performance, and boosts confidence. It prepares children for real-life decisions, not just exams, and helps them handle uncertainty and adapt to changing demands.</p></details>
<details><summary>What are examples of critical thinking skills?</summary><p>Evaluating arguments, spotting bias, comparing solutions, solving problems, reaching logical conclusions, questioning sources, and checking one's own logic before deciding or forming an opinion.</p></details>
<details><summary>What are the core elements of critical thinking?</summary><p>Analysis, logical reasoning, evaluating evidence, inference, reflection and information literacy. Together they help children make fair, well-informed decisions and move from uncertainty to clarity.</p></details>
<details><summary>Can critical thinking be taught?</summary><p>Yes. Open-ended questions, discussing real-world issues and project-based learning all build it. With the right environment and regular practice, every child's reasoning and decision making can improve.</p></details>
</div>
"""

ARTICLES.insert(0, {
 "slug": "critical-thinking-skills-in-education",
 "title": "Critical thinking skills in education",
 "tag": "Thinking skills", "ages": "Ages 3 to 16", "mins": 12, "date": "16 December 2026",
 "img": "gallery/coro-1.jpg", "theme": "pastel",
 "summary": "Why the ability to question, reason and decide matters more than memorising, and how children build it step by step.",
 "program": "stem",
 "body": CT_BODY,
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
