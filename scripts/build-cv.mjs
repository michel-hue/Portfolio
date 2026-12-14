/*
 * Génère le CV en PDF à partir de cv/cv.html + cv/cv.css, avec Chrome ou Edge sans interface.
 *
 *   npm run cv            → cv/out/CV-Archange-Yebouet.pdf (public) + …-complet.pdf
 *   npm run cv -- --draft → adresse du portfolio provisoire, PDF marqués « BROUILLON »
 *
 * Variables (.env.local, jamais versionné) :
 *   CV_SITE_URL      adresse en ligne du portfolio (lien + QR code) — obligatoire hors brouillon
 *   CV_PHONE         téléphone            } version complète uniquement
 *   CV_ADDRESS_FULL  adresse avec quartier }
 *   CV_BROWSER       chemin de Chrome/Edge (facultatif, détecté sinon)
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import nextEnv from "@next/env";
import QRCode from "qrcode";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
nextEnv.loadEnvConfig(root);

const draft = process.argv.includes("--draft");
const cvDir = join(root, "cv");
const outDir = join(cvDir, "out");
const PUBLIC_ADDRESS = "Abidjan, Côte d’Ivoire";

function fail(message) {
  console.error(`✗ ${message}`);
  process.exit(1);
}

const escapeHtml = (value) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function findBrowser() {
  const candidates = [
    process.env.CV_BROWSER,
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
  ].filter(Boolean);
  const found = candidates.find((path) => existsSync(path));
  if (!found) fail("Chrome ou Edge introuvable : indique son chemin dans CV_BROWSER.");
  return found;
}

// ---- Adresse du portfolio ----
let siteUrl = process.env.CV_SITE_URL?.trim();
if (!siteUrl) {
  if (!draft) fail("CV_SITE_URL manquante dans .env.local (adresse en ligne du portfolio). Pour un essai : npm run cv -- --draft");
  siteUrl = "https://adresse-du-portfolio.dev";
}
if (!/^https:\/\//.test(siteUrl)) fail("CV_SITE_URL doit commencer par https://");
const siteLabel = siteUrl.replace(/^https:\/\//, "").replace(/\/$/, "");

// ---- Gabarit ----
const template = readFileSync(join(cvDir, "cv.html"), "utf8");
const qrSvg = await QRCode.toString(siteUrl, {
  type: "svg",
  margin: 0,
  errorCorrectionLevel: "M",
  color: { dark: "#0b0b0cff", light: "#00000000" },
});

function render({ address, phone }) {
  const html = template
    .replace("{{CSS_HREF}}", pathToFileURL(join(cvDir, "cv.css")).href)
    .replace("{{DRAFT}}", draft ? '<p class="draft">BROUILLON</p>' : "")
    .replace("{{ADDRESS}}", escapeHtml(address))
    .replace("{{PHONE}}", phone ? `<li class="phone">${escapeHtml(phone)}</li>` : "")
    .replaceAll("{{SITE_LABEL}}", escapeHtml(siteLabel))
    .replace("{{QR_SVG}}", qrSvg);
  const leftover = html.match(/\{\{[A-Z_]+\}\}/);
  if (leftover) fail(`Marqueur non remplacé : ${leftover[0]}`);
  return html;
}

// ---- Impression ----
const browser = findBrowser();
mkdirSync(outDir, { recursive: true });

function printPdf(name, html) {
  const htmlPath = join(outDir, `${name}.html`);
  const pdfPath = join(outDir, `${name}.pdf`);
  writeFileSync(htmlPath, html);
  rmSync(pdfPath, { force: true });
  execFileSync(
    browser,
    [
      "--headless=new",
      "--disable-gpu",
      "--no-first-run",
      "--no-pdf-header-footer",
      // Laisse le temps aux polices Google de se charger avant l'impression.
      "--virtual-time-budget=15000",
      `--print-to-pdf=${pdfPath}`,
      pathToFileURL(htmlPath).href,
    ],
    { stdio: "ignore", timeout: 120_000 },
  );
  rmSync(htmlPath, { force: true });
  if (!existsSync(pdfPath)) fail(`Impression échouée : ${name}.pdf`);

  const pages = (readFileSync(pdfPath, "latin1").match(/\/Type\s*\/Page(?!s)/g) ?? []).length;
  if (pages !== 1) fail(`${name}.pdf fait ${pages} pages au lieu d'une : raccourcir le contenu de cv/cv.html.`);
  console.log(`✓ cv/out/${name}.pdf (1 page)`);
}

printPdf("CV-Archange-Yebouet", render({ address: PUBLIC_ADDRESS, phone: null }));

const phone = process.env.CV_PHONE?.trim();
const fullAddress = process.env.CV_ADDRESS_FULL?.trim();
if (phone && fullAddress) {
  printPdf("CV-Archange-Yebouet-complet", render({ address: fullAddress, phone }));
} else if (draft) {
  console.warn("! Version complète non générée : CV_PHONE et CV_ADDRESS_FULL absents de .env.local.");
} else {
  fail("Version complète impossible : ajoute CV_PHONE et CV_ADDRESS_FULL dans .env.local.");
}

if (draft) console.log("Brouillon : adresse du portfolio provisoire, à refaire avec CV_SITE_URL.");
