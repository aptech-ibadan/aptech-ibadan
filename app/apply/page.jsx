"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, Loader2, MapPin, Tag } from "lucide-react";
import { blackFriday, formatFriday, getBlackFridayState } from "@/data/blackFriday";
import {
  ALL_COURSES,
  CENTRES,
  COURSE_GROUPS,
  EDUCATION_LEVELS,
  GENDERS,
  REFERRAL_SOURCES,
  SCHEDULES,
} from "@/data/applyOptions";
import { validateApplication } from "@/lib/applications";

const STEPS = [
  { title: "Apply", text: "Tell us who you are and the course you want." },
  { title: "Talk to an advisor", text: "We call you to confirm your course, schedule and payment plan." },
  { title: "Start learning", text: "Secure your place and begin at your chosen centre." },
];

const emptyForm = {
  fullName: "",
  email: "",
  phone: "",
  gender: "",
  dateOfBirth: "",
  educationLevel: "",
  course: "",
  centre: "",
  schedule: "",
  referralSource: "",
  notes: "",
};

const inputClass =
  "w-full rounded-lg border border-white/15 bg-white/5 px-4 py-3 text-white placeholder:text-white/40 outline-none transition focus:border-[#FFC107] focus:ring-2 focus:ring-[#FFC107]/30";
const selectClass = `${inputClass} appearance-none bg-[#0b1a55] [&>optgroup]:bg-[#071347] [&_option]:bg-[#071347]`;

const Field = ({ id, label, error, children }) => (
  <div>
    <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-white">
      {label}
    </label>
    {children}
    {error && (
      <p id={`${id}-error`} role="alert" className="mt-1 text-sm text-red-300">
        {error}
      </p>
    )}
  </div>
);

// Sidebar card for "Black Friday Every Friday". Computed after mount so the
// static page never shows a stale state; renders nothing once December ends.
const BlackFridayNotice = () => {
  const [state, setState] = useState(null);
  useEffect(() => {
    const check = () => setState(getBlackFridayState());
    check();
    const id = setInterval(check, 60 * 1000);
    return () => clearInterval(id);
  }, []);
  if (!state || state.phase === "over") return null;
  const live = state.phase === "live";

  return (
    <div
      className={`rounded-2xl border p-6 ${
        live ? "border-[#FFC107] bg-[#FFC107] text-black" : "border-white/10 bg-black text-white"
      }`}
    >
      <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest">
        <Tag size={14} /> Black Friday Every Friday
      </p>
      <p className="mt-1 font-semibold">
        {live
          ? `It’s Black Friday. Apply today and lock in ${blackFriday.discount}% off any course.`
          : `Apply on ${formatFriday(state.window.date)} to get ${blackFriday.discount}% off any course.`}
      </p>
      <p className={`mt-1 text-sm ${live ? "text-black/70" : "text-gray-400"}`}>
        {live ? "Ends at midnight tonight." : "Every Friday in December, midnight to midnight."}
      </p>
    </div>
  );
};

const Apply = () => {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | sending | sent | failed
  const [failMessage, setFailMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [lockedOffer, setLockedOffer] = useState("");

  // Preselect a course from links like /apply?course=Diploma%20in%20Network%20Administration
  // (read after mount so the page itself stays statically rendered).
  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get("course");
    if (wanted && ALL_COURSES.includes(wanted)) {
      setForm((f) => ({ ...f, course: wanted }));
    }
  }, []);

  const update = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
    if (errors[field]) setErrors((er) => ({ ...er, [field]: undefined }));
  };

  // Shared props for a text-like input bound to `field`.
  const bind = (field) => ({
    id: field,
    name: field,
    value: form[field],
    onChange: update(field),
    "aria-invalid": !!errors[field],
    "aria-describedby": errors[field] ? `${field}-error` : undefined,
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (honeypot) return; // bots fill hidden fields

    const { errors: found } = validateApplication(form);
    setErrors(found);
    if (Object.keys(found).length) {
      document.getElementById(Object.keys(found)[0])?.focus();
      return;
    }

    setStatus("sending");
    setFailMessage("");
    try {
      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, company: honeypot }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.errors) {
          setErrors(data.errors);
          setFailMessage("Please fix the highlighted fields and submit again.");
        } else {
          setFailMessage("");
        }
        setStatus("failed");
        return;
      }
      setLockedOffer(data.offer || "");
      setStatus("sent");
      setForm(emptyForm);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      console.error(err);
      setStatus("failed");
    }
  };

  const sending = status === "sending";

  return (
    <main className="min-h-screen bg-[#040d2e] text-white">
      {/* Intro */}
      <section className="relative isolate overflow-hidden">
        <div className="pointer-events-none absolute -top-24 left-1/2 h-72 w-[40rem] -translate-x-1/2 rounded-full bg-[#FFC107]/10 blur-3xl" />
        <div className="relative mx-auto max-w-5xl px-6 pb-10 pt-16 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#FFC107]">
            Admissions
          </p>
          <h1 className="mt-3 text-3xl font-extrabold leading-tight sm:text-5xl">
            Start your application at Aptech Ibadan
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-gray-200">
            Tell us the course you want and the centre closest to you. An
            advisor will reach out to guide you through the next steps.
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-8 px-6 pb-20 lg:grid-cols-[1fr_1.4fr]">
        {/* Side panel */}
        <aside className="space-y-6">
          <ol className="space-y-4 rounded-2xl border border-white/10 bg-white/5 p-6">
            {STEPS.map((s, i) => (
              <li key={s.title} className="flex gap-4">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#FFC107] text-sm font-bold text-black">
                  {i + 1}
                </span>
                <div>
                  <p className="font-semibold">{s.title}</p>
                  <p className="text-sm text-gray-300">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>

          <BlackFridayNotice />

          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <p className="flex items-center gap-2 font-semibold">
              <MapPin size={16} className="text-[#FFC107]" /> Our centres
            </p>
            <p className="mt-1 text-sm text-gray-300">{CENTRES.join(" · ")}</p>
          </div>
        </aside>

        {/* Form */}
        <div className="rounded-2xl border border-white/10 bg-[#071347] p-6 sm:p-8">
          {status === "sent" ? (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="py-10 text-center"
              role="status"
            >
              <CheckCircle2 className="mx-auto text-green-400" size={56} />
              <h2 className="mt-4 text-2xl font-bold">Application received</h2>
              <p className="mx-auto mt-2 max-w-sm text-gray-200">
                Thank you. An advisor will contact you shortly to confirm your
                course and next steps.
              </p>
              {lockedOffer && (
                <p className="mx-auto mt-4 w-fit rounded-full bg-[#FFC107] px-4 py-1.5 text-sm font-bold text-black">
                  {lockedOffer} locked in
                </p>
              )}
              <button
                type="button"
                onClick={() => setStatus("idle")}
                className="mt-6 rounded-full border border-white/30 px-6 py-2.5 font-semibold transition hover:bg-white/10"
              >
                Submit another application
              </button>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-6">
              <h2 className="text-xl font-bold">Your details</h2>

              <div className="grid gap-5 sm:grid-cols-2">
                <Field id="fullName" label="Full name" error={errors.fullName}>
                  <input {...bind("fullName")} autoComplete="name" placeholder="e.g. Ayo Adeyemi" className={inputClass} />
                </Field>
                <Field id="phone" label="Phone / WhatsApp" error={errors.phone}>
                  <input {...bind("phone")} type="tel" autoComplete="tel" placeholder="e.g. 0803 000 0000" className={inputClass} />
                </Field>
                <Field id="email" label="Email address" error={errors.email}>
                  <input {...bind("email")} type="email" autoComplete="email" placeholder="you@example.com" className={inputClass} />
                </Field>
                <Field id="dateOfBirth" label="Date of birth (optional)" error={errors.dateOfBirth}>
                  <input {...bind("dateOfBirth")} type="date" autoComplete="bday" className={`${inputClass} [color-scheme:dark]`} />
                </Field>
                <Field id="gender" label="Gender (optional)" error={errors.gender}>
                  <select {...bind("gender")} className={selectClass}>
                    <option value="">Select…</option>
                    {GENDERS.map((g) => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                </Field>
                <Field id="educationLevel" label="Highest qualification" error={errors.educationLevel}>
                  <select {...bind("educationLevel")} className={selectClass}>
                    <option value="">Select…</option>
                    {EDUCATION_LEVELS.map((l) => (
                      <option key={l} value={l}>{l}</option>
                    ))}
                  </select>
                </Field>
              </div>

              <h2 className="border-t border-white/10 pt-6 text-xl font-bold">Your course</h2>

              <Field id="course" label="Course of interest" error={errors.course}>
                <select {...bind("course")} className={selectClass}>
                  <option value="">Choose a course…</option>
                  {COURSE_GROUPS.map((group) => (
                    <optgroup key={group.label} label={group.label}>
                      {group.courses.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </Field>

              <fieldset>
                <legend className="mb-1.5 block text-sm font-semibold">Preferred centre</legend>
                <div className="flex flex-wrap gap-3">
                  {CENTRES.map((c) => (
                    <label
                      key={c}
                      className={`cursor-pointer rounded-full border px-5 py-2 text-sm font-semibold transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[#FFC107]/50 ${
                        form.centre === c
                          ? "border-[#FFC107] bg-[#FFC107] text-black"
                          : "border-white/20 bg-white/5 text-white hover:border-white/50"
                      }`}
                    >
                      <input
                        type="radio"
                        id={c === CENTRES[0] ? "centre" : undefined}
                        name="centre"
                        value={c}
                        checked={form.centre === c}
                        onChange={update("centre")}
                        className="sr-only"
                      />
                      {c}
                    </label>
                  ))}
                </div>
                {errors.centre && (
                  <p role="alert" className="mt-1 text-sm text-red-300">{errors.centre}</p>
                )}
              </fieldset>

              <fieldset>
                <legend className="mb-1.5 block text-sm font-semibold">Preferred class schedule</legend>
                <div className="flex flex-wrap gap-3">
                  {SCHEDULES.map((s) => (
                    <label
                      key={s}
                      className={`cursor-pointer rounded-full border px-5 py-2 text-sm font-semibold transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[#FFC107]/50 ${
                        form.schedule === s
                          ? "border-[#FFC107] bg-[#FFC107] text-black"
                          : "border-white/20 bg-white/5 text-white hover:border-white/50"
                      }`}
                    >
                      <input
                        type="radio"
                        id={s === SCHEDULES[0] ? "schedule" : undefined}
                        name="schedule"
                        value={s}
                        checked={form.schedule === s}
                        onChange={update("schedule")}
                        className="sr-only"
                      />
                      {s}
                    </label>
                  ))}
                </div>
                {errors.schedule && (
                  <p role="alert" className="mt-1 text-sm text-red-300">{errors.schedule}</p>
                )}
              </fieldset>

              <Field id="referralSource" label="How did you hear about us? (optional)">
                <select {...bind("referralSource")} className={selectClass}>
                  <option value="">Select…</option>
                  {REFERRAL_SOURCES.map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </Field>

              <Field id="notes" label="Anything we should know? (optional)">
                <textarea
                  {...bind("notes")}
                  rows={3}
                  maxLength={2000}
                  placeholder="Questions about fees, start dates, payment plans, etc."
                  className={inputClass}
                />
              </Field>

              {/* Honeypot: hidden from people, filled by bots */}
              <input
                type="text"
                name="company"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                className="absolute -left-[9999px] h-0 w-0 opacity-0"
              />

              {status === "failed" && (
                <p role="alert" className="rounded-lg border border-red-400/40 bg-red-500/10 p-3 text-sm text-red-200">
                  {failMessage || (
                    <>
                      We couldn’t send your application. Please try again, or{" "}
                      <Link href="/contact" className="underline">contact a centre</Link> directly.
                    </>
                  )}
                </p>
              )}

              <button
                type="submit"
                disabled={sending}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#FFC107] px-6 py-3.5 font-bold text-black transition hover:bg-yellow-300 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {sending ? (
                  <>
                    <Loader2 size={18} className="animate-spin" /> Sending…
                  </>
                ) : (
                  "Submit application"
                )}
              </button>
              <p className="text-center text-xs text-gray-400">
                We only use your details to contact you about your application.
              </p>
            </form>
          )}
        </div>
      </section>
    </main>
  );
};

export default Apply;
