# Generates the pitch HTML files (python3 -I build.py). v3: iPhone-17-Pro mockup, one idea per frame, generous negative space.
PW, PH = 540, 1170                 # phone size (iPhone 17 Pro ratio 1206x2622)
B, SB = 13, 56                     # bezel, status bar
import json
C = json.load(open('ui/coords.json'))
def c(scr, key, dx=0, dy=0):
    x, y, w, h = C[scr][key]; return (x + w / 2 + dx, y + h / 2 + dy)
def r(scr, key, t, out=None, pad=8):
    x, y, w, h = C[scr][key]; return (x - pad, y - pad, w + 2 * pad, h + 2 * pad, t) + ((out,) if out else ())
K = (PW - 2 * B) / 430
def P(x, y): return (B + x * K, B + SB + y * K)

STATUS = '<div class="sbar"><b>9:41</b><span><svg width="34" height="22" viewBox="0 0 34 22"><g fill="#111"><rect x="0" y="14" width="5" height="8" rx="1.5"/><rect x="8" y="10" width="5" height="12" rx="1.5"/><rect x="16" y="5" width="5" height="17" rx="1.5"/><rect x="24" y="0" width="5" height="22" rx="1.5"/></g></svg><svg width="52" height="24" viewBox="0 0 52 24"><rect x="1" y="2" width="44" height="20" rx="6" fill="none" stroke="#111" stroke-opacity=".4" stroke-width="2"/><rect x="4" y="5" width="34" height="14" rx="4" fill="#111"/><rect x="47" y="8" width="3" height="8" rx="1.5" fill="#111" fill-opacity=".4"/></svg></span></div>'

def phone(layers, taps=(), calls=(), rings=(), d=0.0):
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
    for r_ in rings:
        x, y, w, hh, t = r_[:5]; px, py = P(x, y)
        out = f';animation:pop .5s ease both,hide .4s ease both;animation-delay:{t}s,{r_[5]}s' if len(r_) > 5 else ''
        ov += f'<div class="ring" style="left:{px}px;top:{py}px;width:{w*K}px;height:{hh*K}px;--d:{t}s{out}"></div>'
    for (text, x, y, t, _side) in calls:
        px, py = P(x, y); lx, ly = PW + 22, py - 32
        ov += f'<div class="call" style="left:{lx}px;top:{ly}px;--d:{t}s">{text}</div>'
        ov += (f'<svg class="arrow" style="position:absolute;left:0;top:0;width:{PW+400}px;height:{PH}px;z-index:7;pointer-events:none" viewBox="0 0 {PW+400} {PH}">'
               f'<path style="--len:700;--d:{t+.2}s" d="M{lx-4} {ly+32} L{px+22} {py}"/><path class="head" style="--d:{t+.2}s" d="M{px+22} {py} l26 -16 M{px+22} {py} l26 16"/></svg>')
    return (f'<div class="phonewrap a" style="--d:{d}s"><div class="phone"><i class="hw b1"></i><i class="hw b2"></i><i class="hw b3"></i><i class="hw b4"></i>'
            f'<div class="screen">{STATUS}<div class="content">{h}</div><div class="island"></div><div class="glare"></div></div>{ov}</div></div>')

ARW = '<svg viewBox="0 0 70 30"><path d="M4 15 H58 M44 4 L60 15 L44 26" fill="none" stroke="#111214" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>'
DARW = '<svg viewBox="0 0 30 60" style="width:34px"><path d="M15 4 V50 M4 36 L15 52 L26 36" fill="none" stroke="#111214" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>'
def flow(steps, d0=0.0, gap=0.5):
    out = ''
    for i, (n, t) in enumerate(steps):
        if i: out += f'<div class="fade" style="--d:{d0+i*gap-.2}s">{ARW}</div>'
        out += f'<div class="step pop" style="--d:{d0+i*gap}s"><b>{n}</b>{t}</div>'
    return f'<div class="flow" style="margin-top:60px">{out}</div>'
def vflow(steps, d0=0.0, gap=0.6, top=560):
    out = ''
    for i, (n, t) in enumerate(steps):
        if i: out += f'<div class="fade" style="--d:{d0+i*gap-.2}s;align-self:center">{DARW}</div>'
        out += f'<div class="step pop" style="--d:{d0+i*gap}s;width:260px"><b>{n}</b>{t}</div>'
    return f'<div style="position:absolute;left:{131+PW+22}px;top:{top}px;width:270px;display:flex;flex-direction:column;align-items:center;gap:10px">{out}</div>'

def scene(s, e, body):
    mid = ' mid' if 'phonewrap' not in body else ''
    return f'<section class="scene{mid}" data-s="{s}" data-e="{e}">{body}</section>'
def kick(t, d=0): return f'<div class="kicker a" style="--d:{d}s">{t}</div>'
def H(tag, t, d=.1): return f'<{tag} class="a" style="--d:{d}s">{t}</{tag}>'
def sub(t, d=.5): return f'<div class="sub a" style="--d:{d}s">{t}</div>'
def pt(n, t, small='', d=0): return f'<div class="pt a" style="--d:{d}s"><s>{n}</s><div>{t}{f"<small>{small}</small>" if small else ""}</div></div>'

TG_I = '<svg viewBox="0 0 24 24" width="64" height="64"><circle cx="12" cy="12" r="12" fill="#111214"/><path d="M5.5 11.7l11.6-4.5c.5-.2 1 .1.8.9l-2 9.3c-.1.6-.5.8-1 .5l-2.9-2.2-1.4 1.4c-.2.2-.3.3-.6.3l.2-3 5.4-4.9c.2-.2 0-.3-.4-.1L8.5 13.5l-2.9-.9c-.6-.2-.6-.6.1-.9z" fill="#F4F4F2"/></svg>'
WEB_I = '<svg viewBox="0 0 24 24" width="64" height="64"><circle cx="12" cy="12" r="12" fill="#111214"/><g fill="none" stroke="#4FC9BE" stroke-width="1.5" stroke-linecap="round"><circle cx="12" cy="12" r="6.5"/><path d="M5.5 12h13M12 5.5c2.6 2.4 2.6 10.6 0 13M12 5.5c-2.6 2.4-2.6 10.6 0 13"/></g></svg>'
def join(d=.7, compact=False):
    card = lambda ic, t, u, dd: f'<div class="card pop" style="--d:{dd}s;flex:1;display:flex;flex-direction:column;gap:14px;padding:34px"><div>{ic}</div><div style="font-family:var(--display);font-size:46px;font-weight:600;line-height:1.05;letter-spacing:-.02em">{t}</div><div class="sub hl" style="font-size:34px;font-weight:600">{u}</div></div>'
    return (f'<div style="display:flex;gap:20px;align-items:stretch">{card(TG_I, "Join the Telegram group", "@malaysiadental", d)}'
            f'<div class="fade" style="--d:{d+.5}s;align-self:center;font-family:var(--mono);font-size:30px;font-weight:500;color:var(--ink2)">OR</div>'
            f'{card(WEB_I, "Use the web app", "dental.locumjom.com", d+.25)}</div>'
            f'<div class="card pop" style="--d:{d+1.0}s;text-align:center;padding:30px;background:var(--ink);color:var(--paper);border-color:var(--ink)"><div style="font-family:var(--display);font-size:50px;font-weight:300;letter-spacing:-.02em">Same account. <b style="font-weight:600;color:var(--aqua)">Synced everywhere.</b></div><div style="font-family:var(--mono);font-size:28px;font-weight:500;margin-top:10px;color:#cfd1d2">Log in with Telegram. No second sign-up.</div></div>')

LOGO = open('../brand/logo/locumjom-lockup-light.svg').read().replace('<svg ', '<svg style="height:76px;width:auto" ', 1)

def page(title, tag, scenes, foot='Sample data shown', dur=30):
    return f'''<!doctype html><html><head><meta charset="utf-8"><title>{title}</title><link rel="stylesheet" href="brand.css"></head><body data-dur="{dur}">
<div id="stage"><div class="brandbar"><div class="logo">{LOGO}</div><div class="tagline">{tag}</div></div>
{''.join(scenes)}
<div class="prog"><i></i></div><div class="foot"><span>dental.locumjom.com</span><span>{foot}</span></div></div><script src="engine.js"></script></body></html>'''


# ───────── 1 · DENTISTS & DSAs ─────────
v1 = [
 scene(0, 3.6, kick('For dentists & DSAs') + H('h1', 'Find your next <span class="hl">locum</span>.', .15) + sub('Without the group-chat scroll.', 1.0)),
 scene(3.6, 10.0, kick('1 · Find') + H('h2', 'Every job, <span class="hl">one place</span>.', .1)
        + phone([dict(img='jobs-full', d=0, scroll=(0, -330, 2.4, 2.6))], taps=[c('jobs', 'state') + (1.4,)],
                calls=[('Filter by state and date', *c('jobs', 'state'), 1.0, 'r')], d=.4)),
 scene(10.0, 15.6, kick('2 · Get alerted') + H('h2', 'Let jobs <span class="hl">find you</span>.', .1)
        + phone([dict(img='alerts', d=0)], taps=[c('alerts', 'save') + (2.2,)], rings=[r('alerts', 'list', .8)],
                calls=[('Set it once', *c('alerts', 'form', 0, -120), 1.0, 'r')], d=.3)),
 scene(15.6, 22.4, kick('3 · Apply') + H('h2', 'Apply in <span class="hl">three taps</span>.', .1)
        + phone([dict(img='job', d=0, o=2.6), dict(img='job-apply', d=2.6, o=4.8), dict(img='job-apply-filled', d=4.8, o=5.8), dict(img='job-sent', d=5.8)],
                taps=[c('job', 'apply') + (1.4,), c('job-apply', 'yes') + (3.6,), c('job-apply', 'send') + (5.2,)], d=.3)
        + vflow([('1', 'Apply'), ('2', 'Say yes'), ('3', 'Send')], 1.0, 1.4)),
 scene(22.4, 26.0, kick('4 · Confirmed') + H('h2', 'Hear back. <span class="hl">Get their number.</span>', .1)
        + phone([dict(img='my-applications', d=0)], rings=[r('my-applications', 'contact', 1.2)], taps=[c('my-applications', 'badge') + (1.0,)], d=.3)),
 scene(26.0, 30, kick('Free for dentists & DSAs') + H('h2', 'Pick the door <span class="hl">you like</span>.', .1) + join(.7)),
]
open('dentists-find-locum-jobs.html', 'w').write(page('For dentists', 'For dentists & DSAs', v1))

# ───────── 2 · CLINICS ─────────
v2 = [
 scene(0, 3.6, kick('For clinics & job providers') + H('h1', 'Short of a dentist <span class="ac">this Saturday</span>?', .15) + sub('Post it in a minute.', 1.0)),
 scene(3.6, 9.6, kick('1 · Post') + H('h2', 'Post it <span class="hl">your way</span>.', .1)
        + '<div class="col" style="margin-top:30px"><div class="bub pop" style="--d:.8s"><small>YOU, ON TELEGRAM</small>need dentist sat 20/12 9-5 PJ 1.2k/day</div></div>'
        + '<svg class="arrow" viewBox="0 0 100 130" style="width:90px;align-self:center;margin:4px 0"><path style="--len:140;--d:1.9s" d="M50 8 V110"/><path class="head" style="--d:1.9s" d="M20 84 L50 116 L80 84"/></svg>'
        + '<div class="card pop" style="--d:2.7s"><div class="kicker">A clean job card</div><div style="font-family:var(--display);font-size:56px;font-weight:600;margin:8px 0;letter-spacing:-.02em">Dentist · Petaling Jaya</div><div class="sub" style="font-size:40px">Sun 20 Dec · 9am–5pm · RM1,200 / day</div></div>'),
 scene(9.6, 15.0, kick('2 · Reach') + H('h2', 'Seen where locums <span class="hl">look</span>.', .1)
        + '<div class="col" style="margin-top:40px;gap:26px"><div class="pt pop" style="--d:.9s"><s>✓</s><div>Telegram community</div></div><div class="pt pop" style="--d:1.5s"><s>✓</s><div>Web app</div></div><div class="pt pop" style="--d:2.1s"><s>✓</s><div>Instant job alerts</div></div></div>'),
 scene(15.0, 22.0, kick('3 · Choose') + H('h2', 'See who applied. <span class="hl">Tap to accept.</span>', .1)
        + phone([dict(img='my-listings', d=0)], rings=[r('my-listings', 'applicant', 1.0)], taps=[c('my-listings', 'accept') + (3.0,)],
                calls=[('Accept, shortlist or decline', *c('my-listings', 'accept'), 2.4, 'r')], d=.3)),
 scene(22.0, 26.0, kick('4 · Protected') + H('h2', 'Fair for <span class="hl">both sides</span>.', .1)
        + '<div class="col" style="margin-top:40px;gap:30px">' + pt('🚩', 'Report a no-show', '', .6) + pt('↩', 'Right of reply in 24 hours', '', 1.3) + pt('✓', 'Admins review privately', '', 2.0) + '</div>'),
 scene(26.0, 30, kick('Free for clinics') + H('h2', 'Pick the door <span class="hl">you like</span>.', .1) + join(.7)),
]
open('clinics-fill-your-chair.html', 'w').write(page('For clinics', 'For clinics & job providers', v2))

# ───────── 3 · EVENT ORGANISERS ─────────
v3 = [
 scene(0, 3.8, kick('For event organisers') + H('h1', 'Fill your <span class="hl">seats</span>.', .15) + sub('CPD talks, workshops and exhibitions.', 1.0)),
 scene(3.8, 10.4, kick('1 · Submit') + H('h2', 'One short <span class="hl">form</span>.', .1)
        + phone([dict(img='events', d=0, o=3.4), dict(img='event-new', d=3.4)], taps=[c('events', 'submit') + (2.5,)],
                calls=[('Submit an event', *c('events', 'submit'), 2.2, 'r')], d=.3)),
 scene(10.4, 16.0, kick('2 · Checked') + H('h2', 'We check. <span class="hl">Then it’s live.</span>', .1)
        + flow([('1', 'You submit'), ('2', 'Admin checks'), ('3', 'Published')], .7, .9)),
 scene(16.0, 22.6, kick('3 · Seen') + H('h2', 'Listed where dentists <span class="hl">look</span>.', .1)
        + phone([dict(img='events', d=0)], rings=[r('events', 'card', 1.0)], d=.3)),
 scene(22.6, 26.0, kick('And in the group') + H('h2', 'Also in <span class="hl">Dental Events</span>.', .1)
        + '<div class="tg pop" style="--d:.7s;margin-top:30px"><div class="hd">📅 Dental Events</div><div class="bd"><b>Practical Endodontics Hands-on Workshop</b><br>17 Jan · KL · RM450 · 6 CPD</div></div>'),
 scene(26.0, 30, kick('Organising something?') + H('h2', 'Pick the door <span class="hl">you like</span>.', .1) + join(.7)),
]
open('event-organisers-fill-your-seats.html', 'w').write(page('For event organisers', 'For event organisers', v3))

# ───────── 4 · SUPPLIERS ─────────
v4 = [
 scene(0, 3.8, kick('For dental suppliers') + H('h1', 'Reach <span class="hl">clinics</span>.', .15) + sub('Dental-only. No general-public noise.', 1.0)),
 scene(3.8, 10.0, kick('1 · Post') + H('h2', 'Share a catalogue <span class="hl">or promo</span>.', .1)
        + '<div class="tg pop" style="--d:.8s;margin-top:40px"><div class="hd">🛍 New Catalog &amp; Promos</div><div class="bd"><b>New composite range</b><br>15% off for December orders.</div><span class="bt">Message the supplier →</span></div>'),
 scene(10.0, 15.6, kick('2 · Approved') + H('h2', 'Admin approves. <span class="hl">Members see it.</span>', .1)
        + flow([('1', 'You post'), ('2', 'Admin approves'), ('3', 'Members see it')], .7, .9)),
 scene(15.6, 22.0, kick('3 · Hiring') + H('h2', 'Hiring? <span class="hl">Post a job</span> too.', .1)
        + phone([dict(img='post', d=0, o=3.2), dict(img='post-2', d=3.2)], taps=[(70, 225, 1.4)],
                calls=[('Every job shows a rate', 215, 470, 4.2, 'r')], d=.3)),
 scene(22.0, 26.0, kick('4 · Members choose') + H('h2', 'Respectful of <span class="hl">privacy</span>.', .1)
        + '<div class="col" style="margin-top:40px;gap:30px">' + pt('✓', 'Supplier news is opt-in', '', .6) + pt('✓', 'Phone numbers never shared', '', 1.4) + pt('✓', 'No patient data, ever', '', 2.2) + '</div>'),
 scene(26.0, 30, kick('Supplying dental clinics?') + H('h2', 'Pick the door <span class="hl">you like</span>.', .1) + join(.7)),
]
open('suppliers-reach-clinics.html', 'w').write(page('For suppliers', 'For dental suppliers', v4, 'Sample data shown'))

# ───────── 5 · INVESTORS ─────────
v5 = [
 scene(0, 4.0, kick('The problem') + H('h1', 'Locum work lives in <span class="ac">chat groups</span>.', .15) + sub('Messy. Missed replies. No-shows.', 1.2)),
 scene(4.0, 10.0, kick('Our answer') + H('h2', 'One home for <span class="hl">locum work</span>.', .1)
        + phone([dict(img='jobs', d=0)], calls=[('Every job, searchable', *c('jobs', 'filters'), 1.0, 'r')], d=.3)),
 scene(10.0, 16.0, kick('Why it lasts') + H('h2', 'Built on <span class="hl">trust</span>.', .1)
        + '<div class="col" style="margin-top:40px;gap:30px">' + pt('🚩', 'Two-way reports', '', .6) + pt('⚖', 'Fair admin action', '', 1.4) + pt('🔒', 'Privacy first', '', 2.2) + '</div>'),
 scene(16.0, 21.0, kick('How we run') + H('h2', 'Lean by <span class="hl">design</span>.', .1)
        + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-top:30px">'
        + ''.join(f'<div class="card pop" style="--d:{.6+i*.3}s"><div style="font-family:var(--display);font-size:92px;font-weight:300;font-stretch:75%;color:var(--brand)">{a}</div><div class="sub" style="font-size:36px">{b}</div></div>'
                  for i, (a, b) in enumerate([('1', 'person runs it'), ('2', 'doors: group or web'), ('MY', 'live today'), ('SG·ID·BN', 'prepared next')])) + '</div>'),
 scene(21.0, 26.0, kick('What’s next') + H('h2', 'Simple <span class="hl">payments</span>.', .1)
        + '<div class="col" style="align-items:flex-start;gap:16px;margin-top:30px"><span class="chip fade" style="--d:.6s">Featured listings</span><span class="chip fade" style="--d:.9s">Supplier promos &amp; event listings</span></div>' + sub('Planned. Not yet live.', 1.4)),
 scene(26.0, 30, kick('One account') + H('h2', 'Group <span class="hl">or</span> web.', .1) + join(.7)),
]
open('investors-the-short-story.html', 'w').write(page('Investor pitch', 'The short story', v5, 'Sample data shown'))

# ───────── 6 · TRUST & FAIRNESS ─────────
v6 = [
 scene(0, 4.0, kick('Trust') + H('h1', 'When something goes <span class="ac">wrong</span>.', .15) + sub('A fair process for everyone.', 1.2)),
 scene(4.0, 10.0, kick('1 · Report') + H('h2', 'Either side can <span class="hl">report</span>.', .1)
        + '<div class="col" style="margin-top:40px;gap:30px">' + pt('🏥', 'Clinics report no-shows', '', .6) + pt('🦷', 'Dentists report unpaid work', '', 1.4) + pt('✓', 'Private to admins', '', 2.2) + '</div>'),
 scene(10.0, 17.0, kick('2 · Review') + H('h2', 'Admins check <span class="hl">first</span>.', .1)
        + flow([('1', 'Report'), ('2', 'Their reply'), ('3', 'Decision')], .6, .9)),
 scene(17.0, 23.0, kick('3 · If restricted') + H('h2', 'Clear limits, <span class="hl">clear end date</span>.', .1)
        + '<div class="col" style="margin-top:40px;gap:28px">' + pt('✕', 'Can’t apply or post', '', .6) + pt('✓', 'Can browse and appeal', '', 1.4) + pt('↻', 'Lifts on its own', '', 2.2) + '</div>'),
 scene(23.0, 26.0, kick('4 · Learn') + H('h2', 'Confirmed cases may be <span class="hl">shared</span>.', .1)
        + '<div class="card pop" style="--d:.7s;margin-top:30px"><div style="font-size:42px;font-weight:600;margin-bottom:10px">⚠ Community notice</div><div class="sub" style="color:var(--ink);font-size:40px">A member has been restricted for 30 days after a confirmed no-show.</div></div>'),
 scene(26.0, 30, kick('One standard for everyone') + H('h2', 'A community <span class="hl">you can rely on</span>.', .1) + join(.7)),
]
open('trust-and-fairness.html', 'w').write(page('Trust and fairness', 'Trust & fairness', v6, 'Sample content shown'))

# ───────── 7 · DENTIST JOURNEY (40+ s): join -> log in -> onboarding -> search -> apply -> alert ─────────
v7 = [
 scene(0, 4.0, kick('For dentists & DSAs') + H('h1', 'From first tap to <span class="hl">first locum</span>.', .15) + sub('The whole journey, in under a minute.', 1.2)),
 scene(4.0, 9.5, kick('1 · Join') + H('h2', 'Choose the <span class="hl">door</span> you like.', .1) + join(.7)),
 scene(9.5, 14.5, kick('2 · Log in') + H('h2', 'Log in with <span class="hl">Telegram</span>.', .1)
        + phone([dict(img='signin', d=0)], taps=[c('signin', 'btn') + (2.4,)], rings=[r('signin', 'btn', 1.2)],
                calls=[('One tap. No password.', *c('signin', 'btn'), 1.6, 'r')], d=.3)),
 scene(14.5, 21.5, kick('3 · Onboarding') + H('h2', 'Tell us <span class="hl">who you are</span>.', .1)
        + phone([dict(img='onboard-1', d=0, o=2.8), dict(img='onboard-1b', d=2.8, o=5.0), dict(img='onboard-2', d=5.0)], taps=[(70, 362, 2.0)],
                calls=[('Pick your role', 372, 362, 1.0, 'r'), ('A few quick details, once', 200, 300, 5.4, 'r')], d=.3)),
 scene(21.5, 27.5, kick('4 · Search') + H('h2', 'Find jobs <span class="hl">your way</span>.', .1)
        + phone([dict(img='jobs-full', d=0, scroll=(0, -330, 2.4, 2.6))], taps=[c('jobs', 'state') + (1.4,)],
                calls=[('State, date, rate', *c('jobs', 'state'), 1.0, 'r')], d=.4)),
 scene(27.5, 34.5, kick('5 · Apply') + H('h2', 'Apply in <span class="hl">three taps</span>.', .1)
        + phone([dict(img='job', d=0, o=2.6), dict(img='job-apply', d=2.6, o=4.8), dict(img='job-apply-filled', d=4.8, o=5.8), dict(img='job-sent', d=5.8)],
                taps=[c('job', 'apply') + (1.4,), c('job-apply', 'yes') + (3.6,), c('job-apply', 'send') + (5.2,)], d=.3)
        + vflow([('1', 'Apply'), ('2', 'Say yes'), ('3', 'Send')], 1.0, 1.4)),
 scene(34.5, 40.0, kick('6 · Alerts') + H('h2', 'Set an alert. <span class="hl">Relax.</span>', .1)
        + phone([dict(img='alerts', d=0)], taps=[c('alerts', 'save') + (2.4,)], rings=[r('alerts', 'list', .8)],
                calls=[('New jobs come to you', *c('alerts', 'form', 0, -120), 1.2, 'r')], d=.3)),
 scene(40.0, 44, kick('Free for dentists & DSAs') + H('h2', 'Your next locum is <span class="hl">one tap away</span>.', .1) + join(.7)),
]
open('dentist-journey.html', 'w').write(page('Dentist journey', 'The dentist journey', v7, 'Sample data shown', 44))
print('built journey')
print('built')

# ── 10-second "what's new" guide (owner request 29 Dec): posters can edit, mark filled, delete, reopen
vu = [
 scene(0, 3.6, kick('New · fix a post') + H('h2', 'Typo in your post? <span class="hl">Edit it.</span>', .1)
        + phone([dict(img='my-listings', d=0, o=1.6), dict(img='edit', d=1.6)], taps=[c('my-listings', 'edit') + (1.0,)],
                rings=[r('my-listings', 'edit', .4, 1.5)], d=.2)
        + vflow([('1', 'Tap Edit'), ('2', 'Fix rate, dates, clinic'), ('3', 'Save')], .9, .8)),
 scene(3.6, 7.0, kick('New · one tap') + H('h2', 'Filled? <span class="hl">Mark it.</span> Changed mind? <span class="hl">Reopen.</span>', .1)
        + phone([dict(img='my-listings', d=0)], taps=[c('my-listings', 'filled') + (1.4,)],
                rings=[r('my-listings', 'filled', .5), r('my-listings', 'delete', 1.0)], calls=[('Applicants are told', *c('my-listings', 'filled'), 1.8, 'r')], d=.2)),
 scene(7.0, 10, kick('Also new') + H('h2', 'Smoother for <span class="hl">everyone</span>.', .1)
        + pt('✅', 'Mark jobs done in Telegram', 'Completed or no-show, from /my', .5) + pt('📞', 'Add your number once', 'Apply in one tap', 1.0) + pt('✏️', 'Posts update in place', 'The group card is edited, not reposted', 1.5)),
]
open('whats-new-guide.html', 'w').write(page("What's new", "What's new", vu, 'Sample data shown', 10))
