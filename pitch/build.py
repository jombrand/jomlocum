# Generates the pitch HTML files (python3 -I build.py). Plain-language copy, real web-app mockups from ui/*.png.
PW, PH = 620, 1100                 # phone size
import json
C = json.load(open('ui/coords.json'))
def c(scr, key, dx=0, dy=0):
    x, y, w, h = C[scr][key]; return (x + w / 2 + dx, y + h / 2 + dy)
def r(scr, key, t, out=None, pad=8):
    x, y, w, h = C[scr][key]; return (x - pad, y - pad, w + 2 * pad, h + 2 * pad, t) + ((out,) if out else ())
K = (PW - 32) / 430                # css px in the screenshot -> px inside the phone
def P(x, y): return (16 + x * K, 16 + y * K)

def phone(layers, taps=(), calls=(), rings=(), d=0.0):
    """layers: dict(img, d, o?, scroll?=(from,to,dur,delay)); taps: (x,y,t); rings: (x,y,w,h,t[,out]); calls: (text,x,y,t,_) in screenshot css px. Labels sit right of the phone."""
    h = ''
    for L in layers:
        sc = L.get('scroll')
        style = f"--d:{L.get('d',0)}s" + (f";--o:{L['o']}s" if 'o' in L else '')
        cls = 'layer out' if 'o' in L else 'layer'
        inner = f'<img src="ui/{L["img"]}.png">'
        if sc: inner = f'<div class="scroll" style="--f:{sc[0]}px;--t:{sc[1]}px;--sd:{sc[2]}s;--d:{sc[3]}s">{inner}</div>'
        h += f'<div class="{cls}" style="{style}">{inner}</div>'
    ov = ''
    for (x, y, t) in taps:
        px, py = P(x, y); ov += f'<div class="tap" style="left:{px}px;top:{py}px;--d:{t}s"></div>'
    for r in rings:
        x, y, w, hh, t = r[:5]; px, py = P(x, y)
        out = f';animation:pop .5s ease both,hide .4s ease both;animation-delay:{t}s,{r[5]}s' if len(r) > 5 else ''
        ov += f'<div class="ring" style="left:{px}px;top:{py}px;width:{w*K}px;height:{hh*K}px;--d:{t}s{out}"></div>'
    for (text, x, y, t, _side) in calls:
        px, py = P(x, y); lx, ly = PW + 18, py - 36
        ov += f'<div class="call" style="left:{lx}px;top:{ly}px;--d:{t}s">{text}</div>'
        ov += (f'<svg class="arrow" style="position:absolute;left:0;top:0;width:{PW+400}px;height:{PH}px;z-index:7;pointer-events:none" viewBox="0 0 {PW+400} {PH}">'
               f'<path style="--len:700;--d:{t+.2}s" d="M{lx-4} {ly+36} L{px+22} {py}"/><path class="head" style="--d:{t+.2}s" d="M{px+22} {py} l26 -16 M{px+22} {py} l26 16"/></svg>')
    return f'<div class="phonewrap a" style="--d:{d}s"><div class="phone"><div class="screen">{h}</div>{ov}</div></div>'

ARW = '<svg viewBox="0 0 70 30"><path d="M4 15 H58 M44 4 L60 15 L44 26" fill="none" stroke="#111214" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>'
DARW = '<svg viewBox="0 0 30 60" style="width:34px"><path d="M15 4 V50 M4 36 L15 52 L26 36" fill="none" stroke="#111214" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>'
def flow(steps, d0=0.0, gap=0.5):
    out = ''
    for i, (n, t) in enumerate(steps):
        if i: out += f'<div class="fade" style="--d:{d0+i*gap-.2}s">{ARW}</div>'
        out += f'<div class="step pop" style="--d:{d0+i*gap}s"><b>{n}</b>{t}</div>'
    return f'<div class="flow">{out}</div>'
def vflow(steps, d0=0.0, gap=0.6, top=520):
    """vertical step list, to the right of the phone"""
    out = ''
    for i, (n, t) in enumerate(steps):
        if i: out += f'<div class="fade" style="--d:{d0+i*gap-.2}s;align-self:center">{DARW}</div>'
        out += f'<div class="step pop" style="--d:{d0+i*gap}s;width:260px"><b>{n}</b>{t}</div>'
    return f'<div style="position:absolute;left:{72+PW+28}px;top:{top}px;width:270px;display:flex;flex-direction:column;align-items:center;gap:10px">{out}</div>'

def scene(s, e, body):
    mid = ' mid' if 'phonewrap' not in body else ''
    return f'<section class="scene{mid}" data-s="{s}" data-e="{e}">{body}</section>'
def kick(t, d=0): return f'<div class="kicker a" style="--d:{d}s">{t}</div>'
def H(tag, t, d=.1): return f'<{tag} class="a" style="--d:{d}s">{t}</{tag}>'
def sub(t, d=.5): return f'<div class="sub a" style="--d:{d}s">{t}</div>'
def pt(n, t, small='', d=0): return f'<div class="pt a" style="--d:{d}s"><s>{n}</s><div>{t}{f"<small>{small}</small>" if small else ""}</div></div>'
def cta(line, url, d=1.2): return f'<div class="card pop" style="--d:{d}s;text-align:center;padding:44px"><div style="font-family:var(--display);font-size:64px;font-weight:800;letter-spacing:-.02em">{line}</div><div class="sub hl" style="margin-top:10px;font-weight:700">{url}</div></div>'


TG_I = '<svg viewBox="0 0 24 24" width="64" height="64"><circle cx="12" cy="12" r="12" fill="#111214"/><path d="M5.5 11.7l11.6-4.5c.5-.2 1 .1.8.9l-2 9.3c-.1.6-.5.8-1 .5l-2.9-2.2-1.4 1.4c-.2.2-.3.3-.6.3l.2-3 5.4-4.9c.2-.2 0-.3-.4-.1L8.5 13.5l-2.9-.9c-.6-.2-.6-.6.1-.9z" fill="#F4F4F2"/></svg>'
WEB_I = '<svg viewBox="0 0 24 24" width="64" height="64"><circle cx="12" cy="12" r="12" fill="#111214"/><g fill="none" stroke="#4FC9BE" stroke-width="1.5" stroke-linecap="round"><circle cx="12" cy="12" r="6.5"/><path d="M5.5 12h13M12 5.5c2.6 2.4 2.6 10.6 0 13M12 5.5c-2.6 2.4-2.6 10.6 0 13"/></g></svg>'
def join(d=.7, compact=False):
    card = lambda ic, t, u, dd: f'<div class="card pop" style="--d:{dd}s;flex:1;display:flex;flex-direction:column;gap:14px;padding:34px"><div>{ic}</div><div style="font-family:var(--display);font-size:46px;font-weight:600;line-height:1.05;letter-spacing:-.02em">{t}</div><div class="sub hl" style="font-size:34px;font-weight:600">{u}</div></div>'
    return (f'<div style="display:flex;gap:20px;align-items:stretch">{card(TG_I, "Join the Telegram group", "@malaysiadental", d)}'
            f'<div class="fade" style="--d:{d+.5}s;align-self:center;font-family:var(--mono);font-size:30px;font-weight:500;color:var(--ink2)">OR</div>'
            f'{card(WEB_I, "Use the web app", "dental.locumjom.com", d+.25)}</div>'
            f'<div class="card pop" style="--d:{d+1.0}s;text-align:center;padding:30px;background:var(--ink);color:var(--paper);border-color:var(--ink)"><div style="font-family:var(--display);font-size:50px;font-weight:300;letter-spacing:-.02em">Same account. <b style="font-weight:600;color:var(--aqua)">Synced everywhere.</b></div><div style="font-family:var(--mono);font-size:28px;font-weight:500;margin-top:10px;color:#cfd1d2">Log in with Telegram. No second sign-up.</div></div>')

LOGO = open('../brand/logo/locumjom-lockup-light.svg').read().replace('<svg ', '<svg style="height:64px;width:auto" ', 1)

def page(title, tag, scenes, foot='Sample data shown'):
    return f'''<!doctype html><html><head><meta charset="utf-8"><title>{title}</title><link rel="stylesheet" href="brand.css"></head><body>
<div id="stage"><div class="brandbar"><div class="logo">{LOGO}</div><div class="tagline">{tag}</div></div>
{''.join(scenes)}
<div class="prog"><i></i></div><div class="foot"><span>dental.locumjom.com</span><span>{foot}</span></div></div><script src="engine.js"></script></body></html>'''

# ───────── 1 · DENTISTS & DSAs ─────────
v1 = [
 scene(0, 3.6, kick('For dentists & DSAs') + H('h1', 'Looking for <span class="hl">locum work</span>?', .15) + sub('No more scrolling through group chats to find it.', 1.0)
        + '<div class="col" style="margin-top:30px"><div class="bub pop" style="--d:1.6s"><small>GROUP CHAT · 214 unread</small>Locum needed Sat!! PM me</div><div class="bub pop" style="--d:2.1s"><small>GROUP CHAT</small>still open?</div></div>'),
 scene(3.6, 10.2, kick('1 · Find') + H('h2', 'Every job in <span class="hl">one place</span>.', .1)
        + phone([dict(img='jobs-full', d=0, scroll=(0, -330, 2.4, 2.6))], taps=[c('jobs', 'state') + (1.4,)],
                rings=[r('jobs', 'filters', .6, 2.8)],
                calls=[('Pick your state and date', *c('jobs', 'state'), 1.0, 'r'), ('Newest first, rate up front', 215, 640, 3.6, 'r')], d=.4)),
 scene(10.2, 15.8, kick('2 · Get alerted') + H('h2', 'Let new jobs <span class="hl">find you</span>.', .1)
        + phone([dict(img='alerts', d=0)], taps=[c('alerts', 'save') + (2.2,)], rings=[r('alerts', 'list', .5)],
                calls=[('Choose role, state and minimum pay', *c('alerts', 'form', 0, -120), 1.0, 'r'), ('Your saved alerts', *c('alerts', 'list'), 0.6, 'r')], d=.3)
        + '<div class="tg pop" style="--d:3.2s;position:absolute;left:72px;width:620px;top:640px;box-shadow:0 30px 70px rgba(0,0,0,.35)"><div class="hd">🔔 LocumJom bot</div><div class="bd"><b>New Dentist job · Selangor</b><br>RM1,200/day · Sun 20 Dec</div><span class="bt">✋ Apply</span></div>'),
 scene(15.8, 23.0, kick('3 · Apply') + H('h2', 'Apply in <span class="hl">three taps</span>.', .1)
        + phone([dict(img='job', d=0, o=2.6), dict(img='job-apply', d=2.6, o=4.8), dict(img='job-apply-filled', d=4.8, o=5.8), dict(img='job-sent', d=5.8)],
                taps=[c('job', 'apply') + (1.4,), c('job-apply', 'yes') + (3.6,), c('job-apply', 'send') + (5.2,)], d=.3)
        + vflow([('1', 'Tap Apply'), ('2', 'Say yes'), ('3', 'Send')], 1.0, 1.1, 640)),
 scene(23.0, 26.0, kick('4 · Get confirmed') + H('h2', 'The clinic replies. <span class="hl">You get their number.</span>', .1)
        + phone([dict(img='my-applications', d=0)], rings=[r('my-applications', 'contact', 1.2)], taps=[c('my-applications', 'badge') + (1.0,)],
                calls=[('Accepted! Their contact shows here', *c('my-applications', 'contact'), 1.5, 'r')], d=.3)),
 scene(26.0, 30, kick('Free for dentists & DSAs') + H('h2', 'Find your next <span class="hl">locum job</span>.', .1) + join(.7)),
]
open('dentists-find-locum-jobs.html', 'w').write(page('For dentists', 'For dentists & DSAs', v1))

# ───────── 2 · CLINICS / JOB PROVIDERS ─────────
v2 = [
 scene(0, 3.6, kick('For clinics & job providers') + H('h1', 'Short of a dentist <span class="ac">this Saturday</span>?', .15) + sub('Reach the right locum without chasing replies.', 1.0)),
 scene(3.6, 9.6, kick('1 · Post') + H('h2', 'Post it <span class="hl">your way</span>.', .1)
        + '<div class="col"><div class="bub pop" style="--d:.8s"><small>YOU, ON TELEGRAM</small>need dentist sat 20/12 9-5 PJ 1.2k/day</div>'
       + '</div>'
        + '<svg class="arrow" viewBox="0 0 100 130" style="width:90px;align-self:center;margin:-6px 0"><path style="--len:140;--d:1.9s" d="M50 8 V110"/><path class="head" style="--d:1.9s" d="M20 84 L50 116 L80 84"/></svg>'
        + '<div class="card pop" style="--d:2.7s"><div class="kicker">Clean job card</div><div style="font-family:var(--display);font-size:56px;font-weight:800;margin:6px 0">Dentist · Petaling Jaya</div><div class="sub">Sun 20 Dec · 9am–5pm<br>RM1,200 / day</div></div>'
        + sub('Or use the form on the web. Same result.', 3.8)),
 scene(9.6, 14.8, kick('2 · Reach') + H('h2', 'Your post goes <span class="hl">where locums look</span>.', .1)
        + '<div class="card pop" style="--d:.6s;text-align:center;font-size:44px;font-weight:700">Your job</div>'
        + '<svg class="arrow" viewBox="0 0 700 150" style="width:100%;height:150px"><path style="--len:300;--d:1.1s" d="M350 6 V60 M350 60 L120 120"/><path style="--len:300;--d:1.2s" d="M350 60 L580 120"/><path class="head" style="--d:1.9s" d="M350 60 L350 140"/></svg>'
        + '<div class="col"><div class="pt pop" style="--d:1.9s"><s>✓</s><div>Telegram community<small>Seen by dentists and DSAs in the group</small></div></div>'
        + '<div class="pt pop" style="--d:2.4s"><s>✓</s><div>Web app<small>Searchable by state, date and rate</small></div></div>'
        + '<div class="pt pop" style="--d:2.9s"><s>✓</s><div>Job alerts<small>Locums who asked for it get a message</small></div></div></div>'),
 scene(14.8, 22.2, kick('3 · Choose') + H('h2', 'See who applied. <span class="hl">Tap to accept.</span>', .1)
        + phone([dict(img='my-listings', d=0)], rings=[r('my-listings', 'applicant', 1.0)], taps=[c('my-listings', 'accept') + (3.2,)],
                calls=[('Profile, experience and rating', *c('my-listings', 'applicant', 0, -100), 1.2, 'r'), ('Accept, Shortlist or Decline', *c('my-listings', 'accept'), 2.6, 'r')], d=.3)),
 scene(22.2, 26.0, kick('4 · Stay protected') + H('h2', 'Fair for <span class="hl">both sides</span>.', .1)
        + '<div class="col" style="gap:30px">' + pt('🚩', 'Report a no-show in two taps', 'Admins review every report privately.', .6)
        + pt('↩', 'The other person can reply first', 'A 24-hour right of reply, before any action.', 1.4)
        + pt('✓', 'You check each dentist’s numbers', 'MDC and APC are self-declared. You verify before you engage.', 2.2) + '</div>'),
 scene(26.0, 30, kick('Free for clinics') + H('h2', 'Post your <span class="hl">next locum job</span>.', .1) + join(.7)),
]
open('clinics-fill-your-chair.html', 'w').write(page('For clinics', 'For clinics & job providers', v2))

# ───────── 3 · EVENT ORGANISERS ─────────
v3 = [
 scene(0, 3.8, kick('For event organisers') + H('h1', 'Fill your <span class="hl">seats</span> with the right dentists.', .15) + sub('CPD talks, workshops and exhibitions, in front of the dental community.', 1.0)),
 scene(3.8, 10.6, kick('1 · Submit') + H('h2', 'One short form.', .1)
        + phone([dict(img='events', d=0, o=3.4), dict(img='event-new', d=3.4)], taps=[c('events', 'submit') + (2.5,)],
                calls=[('Tap Submit an event', *c('events', 'submit'), 2.2, 'r'), ('Title, date, fee, CPD points and link', 215, 330, 4.4, 'r')], d=.3)),
 scene(10.6, 16.0, kick('2 · Quick check') + H('h2', 'We review it, <span class="hl">then it goes live</span>.', .1)
        + flow([('1', 'You submit'), ('2', 'Admin checks'), ('3', 'It’s published')], .7, .9)
        + sub('This keeps the calendar trusted, with no spam.', 3.6)),
 scene(16.0, 23.4, kick('3 · Get seen') + H('h2', 'Listed where <span class="hl">dentists already look</span>.', .1)
        + phone([dict(img='events', d=0)], rings=[r('events', 'card', 1.0)], calls=[('Date, venue, fee and CPD points at a glance', *c('events', 'card', 0, -30), 1.2, 'r'), ('“Details & registration” sends them to your link', *c('events', 'card', 0, 60), 2.4, 'r')], d=.3)),
 scene(23.4, 26.0, kick('And in the community') + H('h2', 'Also posted in the <span class="hl">Dental Events</span> topic.', .1)
        + '<div class="tg pop" style="--d:.7s"><div class="hd">📅 Dental Events</div><div class="bd"><b>Practical Endodontics Hands-on Workshop</b><br>17 Jan · KL Convention Hall<br>RM450 · 6 CPD points</div><span class="bt">Details &amp; registration →</span></div>'
        + sub('Plus a pinned “Upcoming events” list, refreshed daily.', 1.6)),
 scene(26.0, 30, kick('Organising something?') + H('h2', 'Put it in front of <span class="hl">dentists</span>.', .1) + join(.7)),
]
open('event-organisers-fill-your-seats.html', 'w').write(page('For event organisers', 'For event organisers', v3))

# ───────── 4 · SUPPLIERS ─────────
v4 = [
 scene(0, 3.8, kick('For dental suppliers') + H('h1', 'Your products, in front of <span class="hl">clinics</span>.', .15) + sub('A trusted, dental-only community. No general-public noise.', 1.0)),
 scene(3.8, 10.2, kick('1 · Post') + H('h2', 'Share a catalogue <span class="hl">or a promo</span>.', .1)
        + '<div class="col"><div class="bub pop" style="--d:.7s"><small>YOU</small>New composite range. 15% off for December orders. Order by WhatsApp.</div></div>'
        + '<svg class="arrow" viewBox="0 0 100 130" style="width:90px;align-self:center"><path style="--len:140;--d:1.6s" d="M50 8 V110"/><path class="head" style="--d:1.6s" d="M20 84 L50 116 L80 84"/></svg>'
        + '<div class="tg pop" style="--d:2.3s"><div class="hd">🛍 Suppliers · New Catalog &amp; Promos</div><div class="bd"><b>New composite range</b><br>15% off for December orders.</div><span class="bt">Message the supplier →</span></div>'),
 scene(10.2, 15.6, kick('2 · Approved') + H('h2', 'A quick admin check <span class="hl">keeps it clean</span>.', .1)
        + flow([('1', 'You post'), ('2', 'Admin approves'), ('3', 'Members see it')], .7, .9)
        + sub('Only approved promos appear. Sales posts elsewhere in the group aren’t allowed.', 3.6)),
 scene(15.6, 22.0, kick('3 · Also hire') + H('h2', 'Need staff? <span class="hl">Post a job</span> too.', .1)
        + phone([dict(img='post', d=0, o=3.2), dict(img='post-2', d=3.2)], taps=[(70, 225, 1.4)],
                calls=[('Suppliers can post jobs like clinics', 215, 225, 1.2, 'r'), ('Always include a rate (a number)', 215, 470, 4.2, 'r')], d=.3)),
 scene(22.0, 26.0, kick('4 · Members choose') + H('h2', 'Respectful of <span class="hl">members’ privacy</span>.', .1)
        + '<div class="col" style="gap:30px">' + pt('✓', 'Dentists opt in to supplier news', 'It is off by default. They can change it any time.', .6)
        + pt('✓', 'Phone numbers are never shared', 'Only name, role and area, and only for members who agree.', 1.5)
        + pt('✓', 'No patient information, ever', 'Dental-only, and kept professional.', 2.4) + '</div>'),
 scene(26.0, 30, kick('Supplying dental clinics?') + H('h2', 'Join the <span class="hl">@malaysiadental</span> community.', .1) + join(.7)),
]
open('suppliers-reach-clinics.html', 'w').write(page('For suppliers', 'For dental suppliers', v4, 'Sample data shown'))

# ───────── 5 · INVESTORS (plain language) ─────────
v5 = [
 scene(0, 4.2, kick('The problem') + H('h1', 'Dental locums are still found in <span class="ac">chat groups</span>.', .15) + sub('Messy posts. Missed replies. No-shows.', 1.2)),
 scene(4.2, 10.4, kick('Our answer') + H('h2', 'One home for dental <span class="hl">locum work</span>.', .1)
        + phone([dict(img='jobs', d=0)], calls=[('Every job, searchable', *c('jobs', 'filters'), 1.0, 'r'), ('Dentists, DSAs and clinics only', *c('jobs', 'card'), 1.8, 'r')], d=.3)),
 scene(10.4, 16.2, kick('Why people use it') + H('h2', 'Easy for <span class="hl">everyone</span>.', .1)
        + '<div class="col" style="gap:30px">' + pt('🔎', 'Dentists find jobs fast', 'Filter by state, date and pay.', .6)
        + pt('🔔', 'Alerts do the searching', 'A message when a matching job appears.', 1.4)
        + pt('✋', 'Apply in three taps', 'The clinic gets your profile at once.', 2.2)
        + pt('✅', 'Clinics post in any format', 'Telegram message or web form.', 3.0) + '</div>'),
 scene(16.2, 22.2, kick('Why it lasts') + H('h2', 'Built on <span class="hl">trust</span>.', .1)
        + '<div class="col" style="gap:30px">' + pt('🚩', 'Both sides can report problems', 'Clinics and dentists, with a right of reply.', .6)
        + pt('⚖', 'Admins act fairly', 'Warnings, restrictions or removal.', 1.4)
        + pt('🔒', 'Privacy first', 'No patient data. Numbers shared only after accepting.', 2.2) + '</div>'),
 scene(22.2, 26.0, kick('How we run') + H('h2', 'Lean by design.', .1)
        + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:24px">'
        + ''.join(f'<div class="card pop" style="--d:{.6+i*.3}s"><div style="font-family:var(--display);font-size:92px;font-weight:800;color:var(--brand);letter-spacing:-.03em">{a}</div><div class="sub" style="font-size:38px">{b}</div></div>'
                  for i, (a, b) in enumerate([('1', 'person runs it'), ('3', 'ways in: group, bot, web'), ('MY', 'live today'), ('SG·ID·BN', 'next markets prepared')])) + '</div>'),
 scene(26.0, 30, kick('What’s next') + H('h2', 'Trusted database, then <span class="hl">simple payments</span>.', .1)
        + f'<div class="col" style="align-items:flex-start;gap:16px"><span class="chip fade" style="--d:.6s">Featured listings</span><span class="chip fade" style="--d:.8s">Supplier promos &amp; event listings</span></div>' + join(1.2)),
]
open('investors-the-short-story.html', 'w').write(page('Investor pitch', 'The short story', v5, 'Planned items are not yet live'))

# ───────── 6 · TRUST & FAIRNESS ─────────
v6 = [
 scene(0, 4.2, kick('Trust') + H('h1', 'What happens when <span class="ac">something goes wrong</span>?', .15) + sub('A clear, fair process for clinics and dentists alike.', 1.2)),
 scene(4.2, 10.0, kick('1 · Report') + H('h2', 'Either side can <span class="hl">report</span>.', .1)
        + '<div class="col" style="gap:30px">' + pt('🏥', 'Clinics report', 'No-show, false details, rude behaviour.', .6) + pt('🦷', 'Dentists report', 'Unpaid work, false advertising, rude behaviour.', 1.4)
        + pt('✓', 'Only people who worked together', 'One report per job. Private to admins.', 2.2) + '</div>'),
 scene(10.0, 17.4, kick('2 · Review') + H('h2', 'Admins check before <span class="hl">they act</span>.', .1)
        + flow([('1', 'Report in'), ('2', 'Ask for their side'), ('3', 'Decide')], .6, .9)
        + '<div class="card pop" style="--d:3.6s"><div class="kicker">Admin options</div><div style="display:flex;flex-wrap:wrap;gap:14px;margin-top:14px"><span class="chip dark">Ask for a reply</span><span class="chip dark">Restrict 7 / 30 days</span><span class="chip dark">Remove</span><span class="chip dark">Dismiss</span></div></div>'),
 scene(17.4, 23.4, kick('3 · If restricted') + H('h2', 'Clear limits, <span class="hl">clear end date</span>.', .1)
        + '<div class="col" style="gap:28px">' + pt('✕', 'Can’t apply, post or promote', 'Until the date shown.', .6)
        + pt('✓', 'Can still browse and appeal', 'Appeals go to the admins.', 1.4) + pt('↻', 'Lifts on its own', 'Or sooner, if the admins decide.', 2.2) + '</div>'),
 scene(23.4, 26.0, kick('4 · Learn from it') + H('h2', 'Confirmed cases may be <span class="hl">shared</span>.', .1)
        + '<div class="card pop" style="--d:.7s;border-color:var(--accent)"><div style="font-size:42px;font-weight:800;color:var(--accent);margin-bottom:12px">⚠ Community notice</div><div class="sub" style="color:var(--ink)"><b>Dr. A.</b> has been restricted until 14 Jan.<br>Reason: a no-show.<br>Confirmed by admins after review.</div><div class="sub" style="font-size:32px;margin-top:14px">Disagree? You can appeal.</div></div>'),
 scene(26.0, 30, kick('One standard for everyone') + H('h2', 'A community <span class="hl">you can rely on</span>.', .1) + join(.7)),
]
open('trust-and-fairness.html', 'w').write(page('Trust and fairness', 'Trust & fairness', v6, 'Sample content shown'))
print('built')
