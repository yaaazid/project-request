"use client";

import { useRef, useState } from "react";
import styles from "@/styles/ProjectBrief.module.css";

/* ------------------------------------------------------------------
   Opsi pilihan — boleh dipindah ke constants.js kalau mau disatukan
------------------------------------------------------------------- */
const PROJECT_TYPES = [
  "Website company profile",
  "Landing page",
  "Toko online / e-commerce",
  "Web app / sistem internal",
  "Mobile app (Android/iOS)",
  "Redesign website lama",
  "Lainnya",
];

const FEATURES = [
  "Login & registrasi user",
  "Dashboard admin / CMS",
  "Payment gateway",
  "Multi-bahasa",
  "Notifikasi (email/WA/push)",
  "Laporan & export (PDF/Excel)",
  "Blog / artikel",
  "Form kontak / booking",
  "Integrasi API pihak ketiga",
  "Maps / lokasi",
];

const ASSETS = [
  "Logo",
  "Brand guideline (warna/font)",
  "Desain UI (Figma, dll.)",
  "Konten teks",
  "Foto / video",
];

const CONTENT_BY = ["Saya siapkan sendiri", "Minta dibantu", "Belum tahu"];

const HOSTING = [
  "Sudah punya domain & hosting",
  "Punya domain saja",
  "Belum punya",
  "Belum tahu",
];

const MAINTENANCE = [
  "Ya, butuh maintenance bulanan",
  "Tidak, diurus sendiri",
  "Belum tahu",
];

const TIMELINES = ["< 1 bulan", "1–2 bulan", "2–3 bulan", "> 3 bulan", "Fleksibel"];

const STEPS = ["Kontak", "Proyek", "Fitur & Desain", "Teknis", "Timeline"];

const INITIAL = {
  name: "",
  company: "",
  email: "",
  whatsapp: "",
  industry: "",
  projectType: "",
  goal: "",
  audience: "",
  features: [],
  otherFeatures: "",
  assets: [],
  references: "",
  contentBy: "",
  hosting: "",
  integrations: "",
  maintenance: "",
  timeline: "",
  deadline: "",
  attachments: "",
  notes: "",
  botcheck: "",
};

/* Field wajib per langkah */
const REQUIRED = {
  0: ["name", "email", "whatsapp"],
  1: ["projectType", "goal"],
  2: [],
  3: [],
  4: ["timeline"],
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(step, data) {
  const errors = {};
  REQUIRED[step].forEach((key) => {
    if (!String(data[key]).trim()) errors[key] = "Wajib diisi";
  });
  if (step === 0 && data.email && !EMAIL_RE.test(data.email)) {
    errors.email = "Format email tidak valid";
  }
  if (step === 0 && data.whatsapp && !/^[0-9+\-\s]{8,}$/.test(data.whatsapp)) {
    errors.whatsapp = "Nomor tidak valid";
  }
  return errors;
}

/* ------------------------------------------------------------------
   Sub-komponen kecil
------------------------------------------------------------------- */
function Field({ label, required, error, hint, children, htmlFor }) {
  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={htmlFor}>
        {label}
        {required && <span className={styles.req}>*</span>}
      </label>
      {hint && <p className={styles.hint}>{hint}</p>}
      {children}
      {error && <p className={styles.error}>{error}</p>}
    </div>
  );
}

function OptionGroup({ legend, name, options, value, onChange, multiple, required, error }) {
  const isChecked = (opt) => (multiple ? value.includes(opt) : value === opt);

  return (
    <fieldset className={styles.field}>
      <legend className={styles.label}>
        {legend}
        {required && <span className={styles.req}>*</span>}
        {multiple && <span className={styles.legendNote}>(boleh pilih lebih dari satu)</span>}
      </legend>
      <div className={styles.options}>
        {options.map((opt) => (
          <label
            key={opt}
            className={`${styles.option} ${isChecked(opt) ? styles.optionActive : ""}`}
          >
            <input
              type={multiple ? "checkbox" : "radio"}
              name={name}
              value={opt}
              checked={isChecked(opt)}
              onChange={() => onChange(opt)}
              className={styles.srOnly}
            />
            <span className={styles.optionMark} aria-hidden="true" />
            {opt}
          </label>
        ))}
      </div>
      {error && <p className={styles.error}>{error}</p>}
    </fieldset>
  );
}

/* ------------------------------------------------------------------
   Komponen utama
------------------------------------------------------------------- */
export default function ProjectBrief() {
  const [step, setStep] = useState(0);
  const [data, setData] = useState(INITIAL);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | sending | success | error
  const [dir, setDir] = useState("next"); // arah animasi antar langkah
  const [shake, setShake] = useState(false);
  const rootRef = useRef(null);
  const cardRef = useRef(null);

  /* ---------- Efek interaktif ---------- */
  const triggerShake = () => {
    setShake(false);
    requestAnimationFrame(() => setShake(true));
    setTimeout(() => setShake(false), 500);
  };

  // Spotlight mengikuti kursor di kartu + parallax latar
  const handlePointerMove = (e) => {
    const root = rootRef.current;
    const card = cardRef.current;
    if (!root || !card) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty("--mx", `${e.clientX - r.left}px`);
    card.style.setProperty("--my", `${e.clientY - r.top}px`);
    root.style.setProperty("--px", ((e.clientX / window.innerWidth - 0.5) * 2).toFixed(3));
    root.style.setProperty("--py", ((e.clientY / window.innerHeight - 0.5) * 2).toFixed(3));
  };

  // Tombol magnetik
  const magnet = (e) => {
    const b = e.currentTarget;
    const r = b.getBoundingClientRect();
    b.style.setProperty("--bx", `${(e.clientX - r.left - r.width / 2) * 0.25}px`);
    b.style.setProperty("--by", `${(e.clientY - r.top - r.height / 2) * 0.35}px`);
  };
  const unmagnet = (e) => {
    e.currentTarget.style.setProperty("--bx", "0px");
    e.currentTarget.style.setProperty("--by", "0px");
  };

  const set = (key) => (e) => setData((d) => ({ ...d, [key]: e.target.value }));
  const pick = (key) => (opt) => setData((d) => ({ ...d, [key]: opt }));
  const toggle = (key) => (opt) =>
    setData((d) => ({
      ...d,
      [key]: d[key].includes(opt) ? d[key].filter((o) => o !== opt) : [...d[key], opt],
    }));

  const isLast = step === STEPS.length - 1;

  const goNext = () => {
    const errs = validate(step, data);
    setErrors(errs);
    if (Object.keys(errs).length) {
      triggerShake();
      return false;
    }
    setDir("next");
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
    return true;
  };

  const goBack = () => {
    setErrors({});
    setDir("prev");
    setStep((s) => Math.max(s - 1, 0));
  };

  const submit = async () => {
    const errs = validate(step, data);
    setErrors(errs);
    if (Object.keys(errs).length) {
      triggerShake();
      return;
    }

    // Honeypot: kalau terisi, anggap bot — pura-pura sukses
    if (data.botcheck) {
      setStatus("success");
      return;
    }

    setStatus("sending");

    const list = (arr) => (arr.length ? arr.join(", ") : "-");
    const val = (v) => (String(v).trim() ? v : "-");

    const payload = {
      access_key: process.env.NEXT_PUBLIC_WEB3FORMS_KEY,
      subject: `Project Brief Baru — ${data.name}${data.company ? ` (${data.company})` : ""}`,
      from_name: "Project Brief Form",
      replyto: data.email,
      "Nama": data.name,
      "Perusahaan": val(data.company),
      "Email": data.email,
      "WhatsApp": data.whatsapp,
      "Bidang usaha": val(data.industry),
      "Jenis proyek": data.projectType,
      "Tujuan proyek": data.goal,
      "Target pengguna": val(data.audience),
      "Fitur": list(data.features),
      "Fitur lain": val(data.otherFeatures),
      "Aset yang sudah ada": list(data.assets),
      "Referensi": val(data.references),
      "Konten disiapkan oleh": val(data.contentBy),
      "Domain & hosting": val(data.hosting),
      "Integrasi / sistem lama": val(data.integrations),
      "Maintenance": val(data.maintenance),
      "Timeline": data.timeline,
      "Target launch": val(data.deadline),
      "Link file pendukung": val(data.attachments),
      "Catatan": val(data.notes),
    };

    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      setStatus(json.success ? "success" : "error");
    } catch {
      setStatus("error");
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isLast) submit();
    else goNext();
  };

  /* ---------------- Layar sukses ---------------- */
  if (status === "success") {
    return (
      <section className={styles.root} ref={rootRef} onPointerMove={handlePointerMove}>
        <div className={styles.card} ref={cardRef}>
          <div className={styles.success}>
            <div className={styles.successIcon} aria-hidden="true">✓</div>
            <h2 className={styles.title}>Terima kasih, {data.name.split(" ")[0] || "kak"}!</h2>
            <p className={styles.subtitle}>
              Brief proyekmu sudah saya terima dan akan dibalas secepatnya.
            </p>
          </div>
        </div>
      </section>
    );
  }

  /* ---------------- Form ---------------- */
  return (
    <section className={styles.root} ref={rootRef} onPointerMove={handlePointerMove}>
      <div className={styles.card} ref={cardRef}>
        <header className={styles.header}>
          <p className={styles.eyebrow}>Mulai Proyek</p>
          <h1 className={styles.title}>Ceritakan proyekmu</h1>
          <p className={styles.subtitle}>
            Sekitar 5 menit. Semakin jelas jawabannya, semakin akurat penawaran yang bisa saya
            berikan.
          </p>
        </header>

        {/* Progress */}
        <ol className={styles.steps} aria-label="Langkah">
          {STEPS.map((label, i) => (
            <li
              key={label}
              className={`${styles.step} ${i === step ? styles.stepActive : ""} ${
                i < step ? styles.stepDone : ""
              }`}
              aria-current={i === step ? "step" : undefined}
            >
              <span className={styles.stepNum}>{i < step ? "✓" : i + 1}</span>
              <span className={styles.stepLabel}>{label}</span>
            </li>
          ))}
        </ol>
        <div className={styles.progress}>
          <div
            className={styles.progressBar}
            style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
          />
        </div>

        <form onSubmit={handleSubmit} noValidate>
          {/* Honeypot anti-spam */}
          <input
            type="text"
            name="botcheck"
            value={data.botcheck}
            onChange={set("botcheck")}
            className={styles.honeypot}
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
          />

          <div
            key={step}
            data-dir={dir}
            className={`${styles.panel} ${shake ? styles.shake : ""}`}
          >
            {step === 0 && (
              <>
                <div className={styles.grid2}>
                  <Field label="Nama" required error={errors.name} htmlFor="pb-name">
                    <input id="pb-name" className={styles.input} value={data.name} onChange={set("name")} aria-invalid={!!errors.name} />
                  </Field>
                  <Field label="Perusahaan / brand" htmlFor="pb-company">
                    <input id="pb-company" className={styles.input} value={data.company} onChange={set("company")} />
                  </Field>
                  <Field label="Email" required error={errors.email} htmlFor="pb-email">
                    <input id="pb-email" type="email" className={styles.input} value={data.email} onChange={set("email")} aria-invalid={!!errors.email} />
                  </Field>
                  <Field label="WhatsApp" required error={errors.whatsapp} htmlFor="pb-wa">
                    <input id="pb-wa" type="tel" inputMode="tel" placeholder="08xx xxxx xxxx" className={styles.input} value={data.whatsapp} onChange={set("whatsapp")} aria-invalid={!!errors.whatsapp} />
                  </Field>
                </div>
                <Field label="Bidang usaha" htmlFor="pb-industry">
                  <input id="pb-industry" placeholder="mis. kuliner, pendidikan, properti" className={styles.input} value={data.industry} onChange={set("industry")} />
                </Field>
              </>
            )}

            {step === 1 && (
              <>
                <OptionGroup
                  legend="Jenis proyek"
                  name="projectType"
                  options={PROJECT_TYPES}
                  value={data.projectType}
                  onChange={pick("projectType")}
                  required
                  error={errors.projectType}
                />
                <Field
                  label="Apa tujuan utama proyek ini?"
                  required
                  error={errors.goal}
                  hint="mis. menambah penjualan online, mempermudah pencatatan stok, membangun kredibilitas brand"
                  htmlFor="pb-goal"
                >
                  <textarea id="pb-goal" rows={4} className={styles.textarea} value={data.goal} onChange={set("goal")} aria-invalid={!!errors.goal} />
                </Field>
                <Field label="Siapa target penggunanya?" htmlFor="pb-audience">
                  <input id="pb-audience" placeholder="mis. pelanggan umum, staf internal, siswa" className={styles.input} value={data.audience} onChange={set("audience")} />
                </Field>
              </>
            )}

            {step === 2 && (
              <>
                <OptionGroup
                  legend="Fitur yang dibutuhkan"
                  name="features"
                  options={FEATURES}
                  value={data.features}
                  onChange={toggle("features")}
                  multiple
                />
                <Field label="Fitur lain / penjelasan tambahan" htmlFor="pb-otherfeat">
                  <textarea id="pb-otherfeat" rows={3} className={styles.textarea} value={data.otherFeatures} onChange={set("otherFeatures")} />
                </Field>
                <OptionGroup
                  legend="Yang sudah kamu punya"
                  name="assets"
                  options={ASSETS}
                  value={data.assets}
                  onChange={toggle("assets")}
                  multiple
                />
                <Field
                  label="Website / aplikasi referensi yang kamu suka"
                  hint="Tempel link-nya dan sebutkan apa yang kamu suka dari masing-masing"
                  htmlFor="pb-ref"
                >
                  <textarea id="pb-ref" rows={3} className={styles.textarea} value={data.references} onChange={set("references")} />
                </Field>
                <OptionGroup
                  legend="Konten (teks & foto) disiapkan oleh"
                  name="contentBy"
                  options={CONTENT_BY}
                  value={data.contentBy}
                  onChange={pick("contentBy")}
                />
              </>
            )}

            {step === 3 && (
              <>
                <OptionGroup
                  legend="Domain & hosting"
                  name="hosting"
                  options={HOSTING}
                  value={data.hosting}
                  onChange={pick("hosting")}
                />
                <Field
                  label="Ada sistem lama atau integrasi yang perlu disambungkan?"
                  hint="mis. API marketplace, sistem kasir, Google Sheets, data dari website lama"
                  htmlFor="pb-integrations"
                >
                  <textarea id="pb-integrations" rows={3} className={styles.textarea} value={data.integrations} onChange={set("integrations")} />
                </Field>
                <OptionGroup
                  legend="Butuh maintenance setelah proyek selesai?"
                  name="maintenance"
                  options={MAINTENANCE}
                  value={data.maintenance}
                  onChange={pick("maintenance")}
                />
              </>
            )}

            {step === 4 && (
              <>
                <OptionGroup
                  legend="Target waktu pengerjaan"
                  name="timeline"
                  options={TIMELINES}
                  value={data.timeline}
                  onChange={pick("timeline")}
                  required
                  error={errors.timeline}
                />
                <div className={styles.grid2}>
                  <Field label="Target tanggal launch" hint="Opsional" htmlFor="pb-deadline">
                    <input id="pb-deadline" type="date" className={styles.input} value={data.deadline} onChange={set("deadline")} />
                  </Field>
                  <Field label="Link file pendukung" hint="Google Drive, Figma, dll." htmlFor="pb-attach">
                    <input id="pb-attach" type="url" placeholder="https://" className={styles.input} value={data.attachments} onChange={set("attachments")} />
                  </Field>
                </div>
                <Field label="Catatan tambahan" htmlFor="pb-notes">
                  <textarea id="pb-notes" rows={3} className={styles.textarea} value={data.notes} onChange={set("notes")} />
                </Field>
              </>
            )}
          </div>

          {status === "error" && (
            <p className={styles.formError} role="alert">
              Gagal mengirim. Coba lagi, atau hubungi saya langsung lewat WhatsApp/email.
            </p>
          )}

          <div className={styles.actions}>
            {step > 0 ? (
              <button type="button" className={styles.btnGhost} onClick={goBack}>
                ← Kembali
              </button>
            ) : (
              <span />
            )}
            <button
              type="submit"
              className={styles.btnPrimary}
              disabled={status === "sending"}
              onPointerMove={magnet}
              onPointerLeave={unmagnet}
            >
              {isLast ? (status === "sending" ? "Mengirim…" : "Kirim Brief") : "Lanjut →"}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}