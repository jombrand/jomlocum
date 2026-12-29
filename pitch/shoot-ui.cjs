// Renders the REAL web app (web/dist) with a mocked API and fake data → mobile screenshots used as mockups in the pitch videos.
const { chromium } = require('playwright');
const { spawn } = require('node:child_process');
const hr = (h) => new Date(Date.now() - h * 3600e3).toISOString();
const states = [[14,'Kuala Lumpur'],[15,'Selangor'],[1,'Johor'],[7,'Pulau Pinang'],[12,'Sabah']].map(([id,name]) => ({ id, level: 1, parent_id: null, name }));
const districts = [{ id: 101, level: 2, parent_id: 15, name: 'Petaling' }, { id: 102, level: 2, parent_id: 15, name: 'Klang' }];
const L = (o) => ({ status: 'open', kind: 'locum_vacancy', role_needed: 'dentist', slots: [], posted_at: hr(2), rating_count: 0, ...o });
const sl = (date, start = '09:00', end = '17:00') => ({ date, part: 'custom', start, end });
const listings = [
  L({ ref: 'V0201', clinic_name: 'Mutiara Dental Centre', state: 'Selangor', district: 'Petaling', area: 'Petaling Jaya', rate_amount_sen: 120000, rate_unit: 'day', slots: [sl('2026-12-20')], rating_avg: '4.8', rating_count: 6, requirements: 'Active APC. Comfortable with general dentistry.', notes: 'Chairside assistant provided. Parking available.', contact_name: 'Dr. Lim' }),
  L({ ref: 'V0202', clinic_name: 'Pantai Smile Clinic', state: 'Kuala Lumpur', area: 'Bangsar', rate_percent: '40', slots: [sl('2026-12-22', '10:00', '19:00')], posted_at: hr(5) }),
  L({ ref: 'V0203', clinic_name: 'Taman Bunga Dental', state: 'Selangor', district: 'Klang', rate_amount_sen: 9000, rate_unit: 'hour', slots: [sl('2026-12-27', '09:00', '13:00')], posted_at: hr(9), rating_avg: '4.6', rating_count: 3 }),
  L({ ref: 'V0204', clinic_name: 'Sinar Pergigian', state: 'Johor', area: 'Johor Bahru', rate_amount_sen: 110000, rate_unit: 'day', slots: [sl('2027-01-03')], posted_at: hr(20) }),
];
const me = { tg_user_id: 1, display_name: 'Dr. Aisyah', full_name: 'Aisyah', phone: '+60123456789', role: 'dentist', segment: 'gdp', home_region_id: 15, apc_expiry: null, verification_status: 'none', rating_count: 0, onboarded: true, is_admin: false, consent: {}, org: null, roles: [{ role: 'dentist', years: 4 }], details_complete: true };
const clinicMe = { ...me, display_name: 'Dr. Lim', role: 'clinic', segment: 'clinic_provider', roles: [{ role: 'clinic', years: 8 }], org: { kind: 'clinic', name: 'Mutiara Dental Centre', phone: '+60312345678', email: 'hello@example.com' } };
const events = [
  { ref: 'E0031', title: 'Practical Endodontics Hands-on Workshop', organiser_name: 'Sample Dental Academy', starts_at: '2027-01-17T01:00:00Z', is_online: false, venue: 'Kuala Lumpur Convention Hall', state: 'Kuala Lumpur', fee_sen: 45000, cpd_points: '6', description: 'One-day hands-on session. Limited to 30 seats.', url: 'https://example.com' },
  { ref: 'E0032', title: 'Digital Dentistry Evening Talk', organiser_name: 'Sample Dental Society', starts_at: '2027-01-24T11:00:00Z', is_online: true, fee_sen: 0, cpd_points: '2', description: 'Free online talk, open to all dentists and DSAs.' },
];
const applications = [
  { id: 'a1', status: 'accepted', created_at: hr(30), slot_date: '2026-12-20', ref: 'V0201', kind: 'locum_vacancy', role_needed: 'dentist', clinic_name: 'Mutiara Dental Centre', state: 'Selangor', district: 'Petaling', area: 'Petaling Jaya', rate_amount_sen: 120000, rate_unit: 'day', slots: [sl('2026-12-20')], listing_status: 'open', contact: { name: 'Dr. Lim', phone: '+60312345678', username: 'drlim' }, reviewed: false, reported: false },
  { id: 'a2', status: 'applied', created_at: hr(3), slot_date: null, ref: 'V0203', kind: 'locum_vacancy', role_needed: 'dentist', clinic_name: 'Taman Bunga Dental', state: 'Selangor', district: 'Klang', rate_amount_sen: 9000, rate_unit: 'hour', slots: [sl('2026-12-27', '09:00', '13:00')], listing_status: 'open', reviewed: false, reported: false },
];
const posted = [{ ref: 'V0201', status: 'open', kind: 'locum_vacancy', role_needed: 'dentist', clinic_name: 'Mutiara Dental Centre', first_date: '2026-12-20', applicants: [
  { id: 'p1', status: 'applied', created_at: hr(1), name: 'Dr. Aisyah', segment: 'gdp', mdc_no: '12345', apc_no: '2026/678', rating_avg: '4.9', rating_count: 5, years_experience: 4, has_cv: true, message: 'Available all day. I can start at 8:30.', reviewed: false, reported: false },
  { id: 'p2', status: 'shortlisted', created_at: hr(4), name: 'Dr. Farid', segment: 'gdp', mdc_no: '22110', apc_no: '2026/411', rating_avg: '4.7', rating_count: 3, years_experience: 7, has_cv: false, reviewed: false, reported: false }] },
  { ref: 'V0198', status: 'filled', kind: 'locum_vacancy', role_needed: 'dsa', clinic_name: 'Mutiara Dental Centre', first_date: '2026-12-14', applicants: [] }];
const alerts = [
  { id: 'al1', role_needed: 'dentist', state_ids: [15], district_ids: [], kinds: ['locum_vacancy'], min_rate_sen: null },
  { id: 'al2', role_needed: 'dentist', state_ids: [14], district_ids: [], kinds: ['locum_vacancy', 'permanent'], min_rate_sen: 100000 },
];
const J = (b, s = 200) => ({ status: s, contentType: 'application/json', body: JSON.stringify(b) });

(async () => {
  const srv = spawn('python3', ['-m', 'http.server', '4173', '-d', '/home/user/jomlocum/web/dist'], { stdio: 'ignore' });
  await new Promise((r) => setTimeout(r, 800));
  const b = await chromium.launch();
  const mk = async (who) => {
    const ctx = await b.newContext({ viewport: { width: 430, height: 900 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await ctx.addInitScript(() => { localStorage.setItem('jl_token', 'demo'); localStorage.removeItem('jl_filters'); });
    await ctx.route('**/api/**', (r) => {
      const u = new URL(r.request().url()); const p = u.pathname.replace(/^.*\/api/, ''); const m = r.request().method();
      if (p === '/me') return r.fulfill(J(who === 'clinic' ? clinicMe : me));
      if (p === '/regions') return r.fulfill(J([...states, ...districts]));
      if (p === '/listings' && m === 'GET') return r.fulfill(J(listings));
      if (/^\/listings\/V\d+$/.test(p)) return r.fulfill(J(listings.find((x) => x.ref === p.split('/')[2]) ?? listings[0]));
      if (/\/apply$/.test(p)) return r.fulfill(J({ id: 'x' }));
      if (p === '/me/applications') return r.fulfill(J(applications));
      if (p === '/me/listings') return r.fulfill(J(posted));
      if (p === '/me/listings/V0201') return r.fulfill(J({ ref: 'V0201', status: 'open', kind: 'locum_vacancy', role_needed: 'dentist', clinic_name: 'Mutiara Dental Centre', contact_name: 'Dr. Lim', state_id: 15, district_id: 101, area: 'Petaling Jaya', specialty: null, rate_rm: '1200.00', rate_unit: 'day', rate_percent: null, rate_note: null, requirements: null, notes: null, slots: [{ date: '2026-12-20', part: 'custom', start: '09:00', end: '17:00' }] }));
      if (p === '/alerts' && m === 'GET') return r.fulfill(J(alerts));
      if (p === '/events') return r.fulfill(J(events));
      return r.fulfill(J({}));
    });
    return ctx.newPage();
  };
  const go = async (pg, hash, wait = 700) => { await pg.goto('http://localhost:4173/#' + hash); await pg.reload(); await pg.waitForTimeout(wait); };
  const C = {};
  const box = async (pg, scr, key, loc) => { const bb = await loc.first().boundingBox().catch(() => null); if (bb) (C[scr] ??= {})[key] = [bb.x, bb.y, bb.width, bb.height]; };
  const shot = (pg, n, full = false) => pg.screenshot({ path: `ui/${n}.png`, fullPage: full });

  let pg = await mk('dentist');
  await go(pg, '/jobs'); await shot(pg, 'jobs');
  await box(pg, 'jobs', 'state', pg.locator('select').first()); await box(pg, 'jobs', 'card', pg.locator('article.card').first()); await box(pg, 'jobs', 'filters', pg.locator('section.filters'));
  await pg.addStyleTag({ content: '.tabs{display:none!important}' }); await shot(pg, 'jobs-full', true); await pg.reload(); await pg.waitForTimeout(500);
  await pg.evaluate(() => window.scrollTo(0, 520)); await pg.waitForTimeout(200); await shot(pg, 'jobs-scrolled');
  await go(pg, '/job/V0201'); await shot(pg, 'job'); await box(pg, 'job', 'apply', pg.getByRole('button', { name: /Apply/ }));
  await pg.getByRole('button', { name: /Apply/ }).first().click(); await pg.waitForTimeout(300);
  await pg.evaluate(() => window.scrollTo(0, 400)); await shot(pg, 'job-apply'); await box(pg, 'job-apply', 'yes', pg.getByLabel('Yes')); await box(pg, 'job-apply', 'send', pg.getByRole('button', { name: /Send application/ })); await box(pg, 'job-apply', 'text', pg.locator('textarea'));
  await pg.getByLabel('Yes').check().catch(() => {});
  await pg.locator('textarea').fill('Available all day. I can start at 8:30.');
  await shot(pg, 'job-apply-filled');
  await pg.getByRole('button', { name: /Send application/ }).click(); await pg.waitForTimeout(500);
  await pg.evaluate(() => window.scrollTo(0, 400)); await shot(pg, 'job-sent');
  await go(pg, '/my'); await shot(pg, 'my-applications'); await box(pg, 'my-applications', 'badge', pg.locator('.badge').first()); await box(pg, 'my-applications', 'card', pg.locator('section.card').first()); await box(pg, 'my-applications', 'contact', pg.locator('.notice').first());
  await go(pg, '/alerts'); await shot(pg, 'alerts'); await box(pg, 'alerts', 'list', pg.locator('ul.alerts')); await box(pg, 'alerts', 'save', pg.getByRole('button', { name: /Save alert/ })); await box(pg, 'alerts', 'form', pg.locator('section.form'));
  await go(pg, '/events'); await shot(pg, 'events'); await box(pg, 'events', 'submit', pg.getByText('Submit an event')); await box(pg, 'events', 'card', pg.locator('article.card').first());

  pg = await mk('clinic');
  await go(pg, '/post'); await shot(pg, 'post'); await box(pg, 'post', 'chip', pg.getByRole('button', { name: /Locum needed/ }));
  await pg.evaluate(() => window.scrollTo(0, 450)); await shot(pg, 'post-2');
  await go(pg, '/my'); await shot(pg, 'my-listings'); await box(pg, 'my-listings', 'accept', pg.getByRole('button', { name: 'Accept' })); await box(pg, 'my-listings', 'applicant', pg.locator('.applicant'));
  await box(pg, 'my-listings', 'edit', pg.getByRole('link', { name: /Edit/ })); await box(pg, 'my-listings', 'filled', pg.getByRole('button', { name: /Mark as filled/ })); await box(pg, 'my-listings', 'delete', pg.getByRole('button', { name: /Delete/ })); await box(pg, 'my-listings', 'reopen', pg.getByRole('button', { name: /Reopen/ }));
  await go(pg, '/edit/V0201', 900); await pg.evaluate(() => window.scrollTo(0, 560)); await pg.waitForTimeout(200); await shot(pg, 'edit'); await box(pg, 'edit', 'rate', pg.locator('input[inputmode=decimal]')); await box(pg, 'edit', 'save', pg.getByRole('button', { name: /Save changes/ }));
  await go(pg, '/events/new'); await shot(pg, 'event-new'); await box(pg, 'event-new', 'submit', pg.getByRole('button', { name: /Submit for review/ }));
  require('node:fs').writeFileSync('ui/coords.json', JSON.stringify(C, null, 1));
  await b.close(); srv.kill();
})().catch((e) => { console.error(e); process.exit(1); });
