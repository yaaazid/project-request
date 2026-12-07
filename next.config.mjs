/** @type {import('next').NextConfig} */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

const nextConfig = {
  // Hasil build berupa HTML statis di folder `out/`
  output: "export",
  // Untuk GitHub Pages (yaaazid.github.io/project-request) — diisi otomatis oleh workflow
  basePath,
  assetPrefix: basePath || undefined,
  trailingSlash: true,
};

export default nextConfig;
