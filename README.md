# Project Brief Form

Form brief proyek untuk calon klien (Next.js, tanpa backend).

## Jalankan

```bash
npm install
cp .env.example .env.local   # lalu isi access key dari web3forms.com
npm run dev
```

Buka http://localhost:3000

## Build & deploy

```bash
npm run build
```

Hasilnya ada di folder `out/` — upload ke Netlify, Vercel, GitHub Pages, atau hosting biasa.
Jangan lupa set `NEXT_PUBLIC_WEB3FORMS_KEY` di environment variables hosting sebelum build.
