"use client";

import { useEffect, useMemo, useRef, useState } from "react";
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

/* Kelengkapan brief (untuk meter %) */
const COMPLETION_KEYS = [
  "name", "company", "email", "whatsapp", "industry", "projectType", "goal", "audience",
  "features", "otherFeatures", "assets", "references", "contentBy", "hosting",
  "integrations", "maintenance", "timeline", "deadline", "attachments", "notes",
];
const completionOf = (data) => {
  const filled = COMPLETION_KEYS.filter((k) =>
    Array.isArray(data[k]) ? data[k].length : String(data[k]).trim()
  ).length;
  return Math.round((filled / COMPLETION_KEYS.length) * 100);
};

/* Contoh yang diketik otomatis di placeholder "tujuan proyek" */
const GOAL_EXAMPLES = [
  "Contoh: jualan produk secara online dan terima pembayaran otomatis…",
  "Contoh: sistem absensi & penggajian untuk 50 karyawan…",
  "Contoh: website company profile supaya lebih dipercaya klien…",
  "Contoh: aplikasi booking jadwal untuk klinik atau salon…",
];

function goalFeedback(len) {
  if (len === 0) return null;
  if (len < 40) return { tone: "low", text: "Ceritakan sedikit lagi…" };
  if (len < 120) return { tone: "mid", text: "Bagus — makin detail, makin akurat" };
  return { tone: "high", text: "Detail banget, mantap!" };
}

/* Efek riak saat pilihan diklik */
function ripple(e) {
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  if (e.pointerType === "touch") navigator.vibrate?.(8); // getaran halus di HP
  const s = document.createElement("span");
  s.className = styles.ripple;
  s.style.left = `${e.clientX - r.left}px`;
  s.style.top = `${e.clientY - r.top}px`;
  el.appendChild(s);
  s.addEventListener("animationend", () => s.remove());
}

/* Judul muncul huruf per huruf */
function SplitText({ text, className, as: Tag = "h1" }) {
  let i = 0;
  const words = text.split(" ");
  return (
    <Tag className={className} aria-label={text}>
      {words.map((word, w) => (
        <span key={w}>
          <span className={styles.word} aria-hidden="true">
            {word.split("").map((ch) => (
              <span key={i} className={styles.char} style={{ "--i": i++ }}>
                {ch}
              </span>
            ))}
          </span>
          {w < words.length - 1 && " "}
        </span>
      ))}
    </Tag>
  );
}

/* Konfeti di layar sukses */
const CONFETTI_COLORS = ["#ededec", "#d6b98c", "#5bd18b", "#8fb3d9", "#f2c5a0"];
function Confetti() {
  const pieces = useMemo(
    () =>
      Array.from({ length: 44 }, (_, i) => ({
        x: (Math.random() * 2 - 1) * 280,
        y: -(Math.random() * 220 + 90),
        r: Math.random() * 720 - 360,
        d: Math.random() * 0.25,
        c: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        s: 0.6 + Math.random() * 0.8,
      })),
    []
  );
  return (
    <div className={styles.confetti} aria-hidden="true">
      {pieces.map((p, i) => (
        <span
          key={i}
          style={{
            "--x": `${p.x}px`,
            "--y": `${p.y}px`,
            "--r": `${p.r}deg`,
            "--d": `${p.d}s`,
            "--c": p.c,
            "--s": p.s,
          }}
        />
      ))}
    </div>
  );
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
            onPointerDown={ripple}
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
  const [goalPh, setGoalPh] = useState("");
  const rootRef = useRef(null);
  const cardRef = useRef(null);
  const formRef = useRef(null);

  const completion = completionOf(data);
  const feedback = goalFeedback(data.goal.trim().length);

  // Placeholder "tujuan proyek" mengetik sendiri sampai user mulai mengisi
  useEffect(() => {
    if (step !== 1 || data.goal) return;
    let ex = 0;
    let pos = 0;
    let deleting = false;
    let t;
    const tick = () => {
      const full = GOAL_EXAMPLES[ex];
      pos += deleting ? -1 : 1;
      setGoalPh(full.slice(0, pos));
      let delay = deleting ? 16 : 36;
      if (!deleting && pos >= full.length) {
        deleting = true;
        delay = 1700;
      } else if (deleting && pos <= 0) {
        deleting = false;
        ex = (ex + 1) % GOAL_EXAMPLES.length;
        delay = 300;
      }
      t = setTimeout(tick, delay);
    };
    t = setTimeout(tick, 500);
    return () => clearTimeout(t);
  }, [step, data.goal]);

  // Ctrl/Cmd + Enter = lanjut / kirim dari mana saja
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        formRef.current?.requestSubmit();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Klik langkah yang sudah selesai untuk kembali ke sana
  const jumpTo = (i) => {
    if (i >= step) return;
    setErrors({});
    setDir("prev");
    setStep(i);
  };

  /* ---------- Efek interaktif ---------- */
  const triggerShake = () => {
    navigator.vibrate?.([30, 40, 30]); // getar saat ada field kosong (HP)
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
            <Confetti />
            <div className={styles.successIcon} aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none">
                <path d="M5 12.5l4.5 4.5L19 7.5" />
              </svg>
            </div>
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
          <div className={styles.headerTop}>
            <p className={styles.eyebrow}>Mulai Proyek</p>
            <div
              className={styles.meter}
              style={{ "--p": completion }}
              role="img"
              aria-label={`Brief ${completion}% lengkap`}
            >
              <svg viewBox="0 0 36 36" aria-hidden="true">
                <circle className={styles.meterTrack} cx="18" cy="18" r="15.5" />
                <circle className={styles.meterBar} cx="18" cy="18" r="15.5" pathLength="100" />
              </svg>
              <span className={styles.meterNum}>{completion}%</span>
              <span className={styles.meterLabel}>lengkap</span>
            </div>
          </div>
          <SplitText text="Ceritakan proyekmu" className={styles.title} />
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
              <button
                type="button"
                className={styles.stepBtn}
                onClick={() => jumpTo(i)}
                disabled={i >= step}
                title={i < step ? `Kembali ke ${label}` : undefined}
              >
                <span className={styles.stepNum}>{i < step ? "✓" : i + 1}</span>
                <span className={styles.stepLabel}>{label}</span>
              </button>
            </li>
          ))}
        </ol>
        <div className={styles.progress}>
          <div
            className={styles.progressBar}
            style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
          />
        </div>

        <form ref={formRef} onSubmit={handleSubmit} noValidate>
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
                  <textarea id="pb-goal" rows={4} className={styles.textarea} value={data.goal} onChange={set("goal")} placeholder={goalPh} aria-invalid={!!errors.goal} />
                  {feedback && (
                    <div className={`${styles.feedback} ${styles[`fb_${feedback.tone}`]}`}>
                      <span className={styles.fbBar}>
                        <span style={{ width: `${Math.min(100, (data.goal.trim().length / 120) * 100)}%` }} />
                      </span>
                      <span className={styles.fbText}>{feedback.text}</span>
                    </div>
                  )}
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
            <span className={styles.kbdHint} aria-hidden="true">
              <kbd>Ctrl</kbd> + <kbd>Enter</kbd>
            </span>
            <button
              type="submit"
              className={styles.btnPrimary}
              disabled={status === "sending"}
              onPointerMove={magnet}
              onPointerLeave={unmagnet}
            >
              {status === "sending" && <span className={styles.spinner} aria-hidden="true" />}
              {isLast ? (status === "sending" ? "Mengirim…" : "Kirim Brief") : "Lanjut →"}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}