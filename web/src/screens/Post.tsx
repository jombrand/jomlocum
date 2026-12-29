import { useEffect, useState } from "react";
import { api } from "../api";
import { Chip, Field, Notice, useRegions } from "../ui";
import { toSen, rm } from "../format";
import type { Session } from "../App";

type SlotIn = { date: string; part: string; start: string; end: string };
const blank = (): SlotIn => ({ date: "", part: "custom", start: "09:00", end: "18:00" });

export default function Post({ s, editRef }: { s: Session; editRef?: string }) {
  const me = s.me!;
  const { states, districts } = useRegions();
  // D-45: jobs = clinic / supplier / event organiser; dentists & DSA post only their own availability
  const has = (r: string) => me.role === r || me.roles.some((x) => x.role === r);
  const canJobs = has("clinic") || has("supplier");
  const canAvail = has("dentist") || has("dsa");
  const [kind, setKind] = useState(canJobs ? "locum_vacancy" : "available");
  const [role, setRole] = useState(me.role === "dsa" ? "dsa" : "dentist");
  const [f, setF] = useState({ clinic_name: me.org?.name ?? "", contact_name: me.display_name ?? "", state_id: me.home_region_id ? String(me.home_region_id) : "",
    district_id: "", area: "", rate_rm: "", rate_unit: "hour", rate_percent: "", rate_note: "", specialty: "", requirements: "", notes: "" });
  const [slots, setSlots] = useState<SlotIn[]>([blank()]);
  const [err, setErr] = useState("");
  const [ok, setOk] = useState<{ ref: string; status: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState<string[] | null>(null);
  const [loaded, setLoaded] = useState(!editRef);
  // F0009: edit mode loads the post into the same form
  useEffect(() => {
    if (!editRef) return;
    api<any>(`/me/listings/${editRef}`).then((l) => {
      setKind(l.kind); setRole(l.role_needed);
      setF({ clinic_name: l.clinic_name ?? "", contact_name: l.contact_name ?? "", state_id: l.state_id ? String(l.state_id) : "", district_id: l.district_id ? String(l.district_id) : "",
        area: l.area ?? "", rate_rm: l.rate_rm ? String(Number(l.rate_rm)) : "", rate_unit: l.rate_unit ?? "hour", rate_percent: l.rate_percent ? String(Number(l.rate_percent)) : "",
        rate_note: l.rate_note ?? "", specialty: l.specialty ?? "", requirements: l.requirements ?? "", notes: l.notes ?? "" });
      setSlots(l.slots?.length ? l.slots.map((x: any) => ({ date: x.date, part: x.part, start: x.start ?? "09:00", end: x.end ?? "18:00" })) : [blank()]);
      setLoaded(true);
    }).catch((e) => { setErr(e.message); setLoaded(true); });
  }, [editRef]);
  const set = (p: Partial<typeof f>) => setF((x) => ({ ...x, ...p }));

  if (!loaded) return <div className="spinner" aria-label="Loading" />;
  const clinicReady = has("supplier") || (me.org?.kind === "clinic" && !!me.org.name && !!me.org.phone && !!me.org.email);
  if (!editRef && canJobs && !clinicReady && !canAvail) return <Notice>Add your clinic details (name, phone, email) in <a href="#/details">My details</a> to post jobs.</Notice>;
  if (!editRef && !canJobs && !canAvail) return <Notice>Only clinics, suppliers and event organisers can post jobs. Add <b>Clinic</b> or <b>Supplier</b> as a role in <a href="#/details">My details</a>.</Notice>;
  const sen = f.rate_rm ? toSen(f.rate_rm) : null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setErr("");
    if (!f.rate_rm && !f.rate_percent) return setErr("Please add the rate as a number (RM or %). The amount is your choice.");
    if (f.rate_rm && sen === null) return setErr("Rate must be a number, e.g. 40 or 350.50");
    if (kind !== "permanent" && !slots.some((x) => x.date)) return setErr("Please add at least one date.");
    setBusy(true);
    try {
      const body = { ...f, kind, role_needed: role, state_id: Number(f.state_id) || null, district_id: Number(f.district_id) || null,
        rate_unit: f.rate_rm ? f.rate_unit : undefined,
        slots: slots.filter((x) => x.date).map((x) => x.part === "custom" ? x : { date: x.date, part: x.part }) };
      if (editRef) {
        const r = await api<{ changed: string[] }>(`/listings/${editRef}`, { method: "PATCH", body: {
          clinic_name: f.clinic_name, contact_name: f.contact_name, state_id: Number(f.state_id) || null, district_id: Number(f.district_id) || null, area: f.area,
          specialty: f.specialty, rate_rm: f.rate_rm, rate_unit: f.rate_rm ? f.rate_unit : undefined, rate_percent: f.rate_percent, rate_note: f.rate_note,
          requirements: f.requirements, notes: f.notes, slots: kind === "permanent" ? [] : body.slots } });
        setSaved(r.changed);
      } else setOk(await api("/listings", { method: "POST", body }));
    } catch (e) { setErr((e as Error).message); }
    setBusy(false);
  };

  if (saved) return (
    <section className="card">
      <h2>{saved.length ? "✅ Saved" : "Nothing changed"}</h2>
      <p>{saved.length ? <>The card in the Telegram group and on LocumJom is updated. Anyone who already applied is told about the change.</> : "No changes were made."}</p>
      <div className="actions"><a className="btn" href="#/my">Back to My jobs</a></div>
    </section>
  );
  if (ok) return (
    <section className="card">
      <h2>{ok.status === "open" ? "✅ Your listing is live" : "🟡 Sent for a quick admin check"}</h2>
      <p>Reference <code>{ok.ref}</code>. {ok.status === "open" ? "It is now in the Telegram group and on LocumJom. Applicants appear in 📋 My jobs and by Telegram DM." : "We will post it once approved."}</p>
      <div className="actions"><a className="btn" href="#/my">Go to My jobs</a><button className="btn ghost" onClick={() => setOk(null)}>Post another</button></div>
    </section>
  );

  return (
    <form className="card form" onSubmit={submit}>
      <h2>{editRef ? `Edit ${editRef}` : "Post a listing"}</h2>
      {editRef ? <p className="muted small">Change anything and save. The Telegram card is edited in place; it is not posted again.</p>
        : <p className="muted small">Tip: you can also just send your job text to the bot in Telegram, in any format.</p>}
      {canJobs && !clinicReady && <p className="muted small">Add your clinic details (name, phone, email) in <a href="#/details">My details</a> to post jobs.</p>}
      {!canJobs && <p className="muted small">Posting a job for a clinic? Add <b>Clinic</b> as a role in <a href="#/details">My details</a> first.</p>}
      {!editRef && <Field label="Type">
        <div className="row chips">
          {canAvail && <Chip on={kind === "available"} onClick={() => setKind("available")}>🙋 I am available</Chip>}
          {canJobs && clinicReady && <><Chip on={kind === "locum_vacancy"} onClick={() => setKind("locum_vacancy")}>Locum needed</Chip>
          <Chip on={kind === "permanent"} onClick={() => setKind("permanent")}>Hiring (permanent / part-time)</Chip></>}
        </div>
      </Field>}
      {!editRef && kind !== "available" && (
        <Field label="Who do you need?">
          <div className="row chips"><Chip on={role === "dentist"} onClick={() => setRole("dentist")}>🦷 Dentist</Chip><Chip on={role === "dsa"} onClick={() => setRole("dsa")}>🧑‍⚕️ DSA</Chip></div>
        </Field>
      )}
      {kind !== "available" && <Field label="Clinic name"><input required value={f.clinic_name} onChange={(e) => set({ clinic_name: e.target.value })} maxLength={60} /></Field>}
      <div className="grid2">
        <Field label="State"><select required value={f.state_id} onChange={(e) => set({ state_id: e.target.value, district_id: "" })}>
          <option value="">Choose…</option>{states.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select></Field>
        <Field label="District"><select value={f.district_id} onChange={(e) => set({ district_id: e.target.value })} disabled={!f.state_id}>
          <option value="">Choose…</option>{districts(f.state_id).map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select></Field>
      </div>
      <Field label="Area / town" hint="e.g. Puchong, Bangsar, Taman Desa"><input value={f.area} onChange={(e) => set({ area: e.target.value })} maxLength={40} /></Field>

      {kind !== "permanent" && (
        <fieldset className="slots"><legend>Dates</legend>
          {slots.map((x, i) => (
            <div className="slot" key={i}>
              <input type="date" aria-label="Date" value={x.date} onChange={(e) => setSlots(slots.map((y, j) => j === i ? { ...y, date: e.target.value } : y))} />
              <select aria-label="Time" value={x.part} onChange={(e) => setSlots(slots.map((y, j) => j === i ? { ...y, part: e.target.value } : y))}>
                <option value="custom">Set time</option><option value="full_day">Full day</option><option value="morning">Morning</option>
                <option value="afternoon">Afternoon</option><option value="evening">Evening</option>
              </select>
              {x.part === "custom" && <>
                <input type="time" aria-label="Start" value={x.start} onChange={(e) => setSlots(slots.map((y, j) => j === i ? { ...y, start: e.target.value } : y))} />
                <input type="time" aria-label="End" value={x.end} onChange={(e) => setSlots(slots.map((y, j) => j === i ? { ...y, end: e.target.value } : y))} />
              </>}
              {slots.length > 1 && <button type="button" className="icon" aria-label="Remove date" onClick={() => setSlots(slots.filter((_, j) => j !== i))}>✕</button>}
            </div>
          ))}
          {slots.length < 14 && <button type="button" className="btn ghost small" onClick={() => setSlots([...slots, { ...slots[slots.length - 1], date: "" }])}>+ Add date</button>}
        </fieldset>
      )}

      <fieldset><legend>Rate</legend>
        <div className="grid3">
          <Field label="RM"><input inputMode="decimal" placeholder="40" value={f.rate_rm} onChange={(e) => set({ rate_rm: e.target.value })} /></Field>
          <Field label="Per"><select value={f.rate_unit} onChange={(e) => set({ rate_unit: e.target.value })}>
            <option value="hour">hour</option><option value="day">day</option><option value="session">session</option><option value="month">month</option></select></Field>
          <Field label="or %"><input inputMode="decimal" placeholder="35" value={f.rate_percent} onChange={(e) => set({ rate_percent: e.target.value })} /></Field>
        </div>
        <Field label="Rate note (optional)" hint="Common in the group: dentist RM35/hr or 35% whichever higher · DSA RM12/hr or RM100/day. The amount is your choice.">
          <input placeholder="whichever is higher" value={f.rate_note} onChange={(e) => set({ rate_note: e.target.value })} maxLength={60} /></Field>
        {sen !== null && <p className="small muted">Shows as {rm(sen)}{{ hour: "/hr", day: "/day", session: "/session", month: "/month" }[f.rate_unit]}</p>}
      </fieldset>

      <Field label="Contact name" hint="Shown on the card. Your phone number is never shown publicly."><input value={f.contact_name} onChange={(e) => set({ contact_name: e.target.value })} maxLength={40} /></Field>
      {role === "dentist" && <Field label="Specialty (optional)"><input value={f.specialty} onChange={(e) => set({ specialty: e.target.value })} maxLength={40} /></Field>}
      <Field label="Requirements (optional)" hint="Language requirements are fine. Race, religion, gender or marital-status requirements are not allowed.">
        <input value={f.requirements} onChange={(e) => set({ requirements: e.target.value })} maxLength={200} /></Field>
      <Field label="Notes (optional)"><textarea rows={2} value={f.notes} onChange={(e) => set({ notes: e.target.value })} maxLength={500} /></Field>
      {err && <Notice kind="error">{err}</Notice>}
      <button className="btn wide" disabled={busy}>{busy ? (editRef ? "Saving…" : "Posting…") : editRef ? "Save changes" : "Post listing"}</button>
    </form>
  );
}
