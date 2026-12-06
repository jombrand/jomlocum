import { useState } from "react";
import { api } from "../api";
import { Field, Notice, useRegions } from "../ui";
import type { Session } from "../App";

const SEGMENTS = [
  ["gdp", "🦷 Dentist (GDP)"], ["specialist", "🎓 Dental specialist"], ["locum_dsa", "🧑‍⚕️ Dental surgery assistant"],
  ["clinic_provider", "🏥 Clinic owner"], ["clinic_manager", "🗂 Clinic manager"], ["dental_student", "📚 Dental student"],
  ["gap_ndop", "📘 GAP / NDOP graduate"], ["supplier", "📦 Supplier / solution provider"], ["event_organiser", "🎤 Event organiser"],
];
const VERIF: Record<string, [string, string][]> = {
  dentist: [["apc", "APC number (Annual Practising Certificate)"], ["mdc", "MDC full registration number"]],
  dsa: [["dsa_cert", "DSA certificate number"]],
  clinic: [["kkm_reg", "KKM registration (Act 586)"], ["ssm", "SSM number"]],
  supplier: [["ssm", "SSM number"]],
};

export default function Profile({ s, onboarding }: { s: Session; onboarding?: boolean }) {
  const me = s.me!;
  const { states } = useRegions();
  const [f, setF] = useState({ segment: me.segment ?? "", display_name: me.display_name ?? "", full_name: me.full_name ?? "", phone: me.phone ?? "",
    email: me.email ?? "", home_region_id: me.home_region_id ? String(me.home_region_id) : "", specialty: me.specialty ?? "",
    years_experience: me.years_experience != null ? String(me.years_experience) : "", apc_expiry: me.apc_expiry?.slice(0, 10) ?? "", bio: me.bio ?? "" });
  const [org, setOrg] = useState({ name: me.org?.name ?? "", ssm_no: me.org?.ssm_no ?? "", kkm_reg_no: me.org?.kkm_reg_no ?? "", supplier_category: me.org?.supplier_category ?? "",
    address: me.org?.address ?? "", website: me.org?.website ?? "" });
  const [consent, setConsent] = useState({ platform_use: !!me.consent.platform_use, marketing: !!me.consent.marketing, third_party_sharing: !!me.consent.third_party_sharing });
  const [v, setV] = useState({ kind: "", number: "", expiry: "" });
  const [msg, setMsg] = useState<{ k: "ok" | "error"; t: string } | null>(null);
  const set = (p: Partial<typeof f>) => setF((x) => ({ ...x, ...p }));
  const role = SEGMENTS.find(([k]) => k === f.segment) ? ({ gdp: "dentist", specialist: "dentist", dental_student: "dentist", gap_ndop: "dentist", locum_dsa: "dsa",
    clinic_provider: "clinic", clinic_manager: "clinic", supplier: "supplier", event_organiser: "supplier" } as Record<string, string>)[f.segment] : "";

  const save = async (e: React.FormEvent) => {
    e.preventDefault(); setMsg(null);
    try {
      if (onboarding && !consent.platform_use) throw new Error("Please accept the privacy notice to continue.");
      await api("/me/consent", { method: "POST", body: consent });
      await api("/me", { method: "PATCH", body: { ...f, home_region_id: Number(f.home_region_id) || null, years_experience: f.years_experience === "" ? null : Number(f.years_experience),
        apc_expiry: f.apc_expiry || null, complete: true, ...(["clinic", "supplier"].includes(role) && org.name ? { org } : {}) } });
      await s.refresh();
      setMsg({ k: "ok", t: "Saved." });
      if (onboarding) location.hash = "/jobs";
    } catch (e) { setMsg({ k: "error", t: (e as Error).message }); }
  };
  const verify = async () => {
    setMsg(null);
    try { await api("/verifications", { method: "POST", body: v }); await s.refresh(); setMsg({ k: "ok", t: "Submitted. Our admin checks it against the official register (usually within 2 working days)." }); }
    catch (e) { setMsg({ k: "error", t: (e as Error).message }); }
  };

  return (
    <form className="card form" onSubmit={save}>
      <h2>{onboarding ? "Welcome! Set up your free account" : "Your profile"}</h2>
      {!onboarding && <p className="muted small">Signed in as {me.display_name}{me.tg_username ? ` (@${me.tg_username})` : ""} · Verification: <b>{me.verification_status}</b>
        {me.rating_count ? ` · ⭐ ${Number(me.rating_avg).toFixed(1)} (${me.rating_count})` : ""}</p>}
      <Field label="Who are you?">
        <select required value={f.segment} disabled={me.onboarded && !!me.segment} onChange={(e) => set({ segment: e.target.value })}>
          <option value="">Choose…</option>{SEGMENTS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
        </select>
      </Field>
      <div className="grid2">
        <Field label="Name shown to others" hint='e.g. "Dr Aisyah"'><input required maxLength={60} value={f.display_name} onChange={(e) => set({ display_name: e.target.value })} /></Field>
        <Field label="Home state"><select required value={f.home_region_id} onChange={(e) => set({ home_region_id: e.target.value })}><option value="">Choose…</option>{states.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select></Field>
      </div>
      <div className="grid2">
        <Field label="Phone" hint="Shared only after an application is accepted."><input type="tel" placeholder="+60…" value={f.phone} onChange={(e) => set({ phone: e.target.value })} /></Field>
        <Field label="Email (optional)"><input type="email" value={f.email} onChange={(e) => set({ email: e.target.value })} /></Field>
      </div>
      {(role === "dentist" || role === "dsa") && <>
        <div className="grid2">
          <Field label="Full name (as registered)" hint="Used only for verification."><input value={f.full_name} onChange={(e) => set({ full_name: e.target.value })} /></Field>
          <Field label="Years of experience"><input type="number" min={0} max={60} value={f.years_experience} onChange={(e) => set({ years_experience: e.target.value })} /></Field>
        </div>
        {role === "dentist" && <div className="grid2">
          <Field label="Specialty (optional)"><input value={f.specialty} onChange={(e) => set({ specialty: e.target.value })} /></Field>
          <Field label="APC valid until" hint="Required to apply for dentist locums (Dental Act 2018)."><input type="date" value={f.apc_expiry} onChange={(e) => set({ apc_expiry: e.target.value })} /></Field>
        </div>}
      </>}
      {["clinic", "supplier"].includes(role) && <fieldset><legend>{role === "clinic" ? "Clinic" : "Company"}</legend>
        <Field label="Name"><input value={org.name} onChange={(e) => setOrg({ ...org, name: e.target.value })} /></Field>
        <div className="grid2">
          {role === "clinic" && <Field label="KKM registration no. (Act 586)"><input value={org.kkm_reg_no} onChange={(e) => setOrg({ ...org, kkm_reg_no: e.target.value })} /></Field>}
          <Field label="SSM no."><input value={org.ssm_no} onChange={(e) => setOrg({ ...org, ssm_no: e.target.value })} /></Field>
          {role === "supplier" && <Field label="Category"><select value={org.supplier_category} onChange={(e) => setOrg({ ...org, supplier_category: e.target.value })}>
            <option value="">Choose…</option>{["Equipment", "Consumables", "Software", "Dental lab", "Education & events", "Financing", "Recruitment", "Other"].map((c) => <option key={c}>{c}</option>)}</select></Field>}
        </div>
        <Field label="Address"><input value={org.address} onChange={(e) => setOrg({ ...org, address: e.target.value })} /></Field>
        <Field label="Website"><input type="url" value={org.website} onChange={(e) => setOrg({ ...org, website: e.target.value })} /></Field>
      </fieldset>}
      <Field label="Short bio (optional)"><textarea rows={2} maxLength={600} value={f.bio} onChange={(e) => set({ bio: e.target.value })} /></Field>

      <fieldset><legend>Privacy choices</legend>
        <label className="check"><input type="checkbox" checked={consent.platform_use} onChange={(e) => setConsent({ ...consent, platform_use: e.target.checked })} /> I agree to the <a href="#/privacy">privacy notice</a> (required)</label>
        <label className="check"><input type="checkbox" checked={consent.marketing} onChange={(e) => setConsent({ ...consent, marketing: e.target.checked })} /> Send me news about dental events and offers (optional)</label>
        <label className="check"><input type="checkbox" checked={consent.third_party_sharing} onChange={(e) => setConsent({ ...consent, third_party_sharing: e.target.checked })} /> Share my name, role and area with verified dental suppliers and event organisers. Never my phone. (optional)</label>
      </fieldset>
      {msg && <Notice kind={msg.k}>{msg.t}</Notice>}
      <button className="btn wide">{onboarding ? "Create my account" : "Save"}</button>

      {!onboarding && role && VERIF[role] && me.verification_status !== "verified" && (
        <fieldset><legend>Get verified ✓</legend>
          <p className="muted small">Verified members get a ✓ badge and are shown first to clinics.</p>
          <div className="grid3">
            <select value={v.kind} onChange={(e) => setV({ ...v, kind: e.target.value })}><option value="">Document…</option>{VERIF[role].map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
            <input placeholder="Number" value={v.number} onChange={(e) => setV({ ...v, number: e.target.value })} />
            {v.kind === "apc" && <input type="date" aria-label="APC expiry" value={v.expiry} onChange={(e) => setV({ ...v, expiry: e.target.value })} />}
          </div>
          <button type="button" className="btn ghost" disabled={!v.kind || !v.number} onClick={verify}>Submit for verification</button>
        </fieldset>
      )}
      {!onboarding && <p className="small"><a href="#/privacy">Download or delete my data</a> · <button type="button" className="link" onClick={s.signOut}>Sign out</button></p>}
    </form>
  );
}
