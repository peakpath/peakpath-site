// =========================================================
// PeakPath 網站建置腳本
// Cloudflare Pages 每次偵測到 GitHub 有更新時會自動執行：npm run build
// 讀取 content/ 裡的文章、課表、網站設定 → 產生完整網站到 dist/
// 一般情況下不需要修改這個檔案。
// =========================================================
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { marked } from "marked";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const OUT = path.join(ROOT, "dist");
const r = (...p) => path.join(ROOT, ...p);

const CATEGORIES = [
  { id: "podcast-notes", zh: "每週文章", en: "Weekly Articles" },
  { id: "gear", zh: "器材與數據", en: "Gear & Data" },
  { id: "racing", zh: "賽事記錄", en: "Race Reports" },
  { id: "training-log", zh: "訓練記錄", en: "Training Log" },
  { id: "training", zh: "訓練知識", en: "Training" }
];

const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const fmtDate = d => {
  if (d instanceof Date) return d.toISOString().slice(0, 10);
  return String(d || "").slice(0, 10);
};
const slugify = s => String(s || "").toLowerCase().trim()
  .replace(/\.md$/, "").replace(/^\d{4}-\d{2}-\d{2}-/, "")
  .replace(/[^a-z0-9一-鿿-]+/g, "-").replace(/^-+|-+$/g, "");

function copyDir(src, dest) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, { recursive: true });
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, e.name), d = path.join(dest, e.name);
    if (e.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}
function write(rel, content) {
  const f = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, content);
}

// ---------- 0. 清空並複製靜態檔案 ----------
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
copyDir(r("assets"), path.join(OUT, "assets"));
// 首頁設定：首頁內容放在 /about/（關於我），打開網站時轉到 ENTRY
// 想改成先進預約表單，把 ENTRY 改成 "/apply/"
// 想讓首頁直接放在 /、不用 /about/，把 HOME_AT_ABOUT 改成 false
const HOME_AT_ABOUT = true;
const ENTRY = "/about/";
for (const f of [HOME_AT_ABOUT ? null : "index.html", "blog/index.html", "podcast/index.html", "plans/index.html", "apply/index.html", "apply/thanks.html", "404.html"]) {
  if (!f) continue;
  fs.mkdirSync(path.dirname(path.join(OUT, f)), { recursive: true });
  fs.copyFileSync(r(f), path.join(OUT, f));
}
const redirects = [];
if (HOME_AT_ABOUT) {
  // 原首頁搬到 about/：相對路徑多一層 ../
  const home = fs.readFileSync(r("index.html"), "utf8")
    .replace('data-root=""', 'data-root="../"')
    .replace(/(href|src|content)="(assets|blog|plans|apply)\//g, '$1="../$2/');
  write("about/index.html", home);
  write("index.html", `<!DOCTYPE html><html lang="zh-Hant"><head><meta charset="UTF-8"><meta http-equiv="refresh" content="0; url=${ENTRY}"><link rel="canonical" href="${ENTRY}"><title>峰行訓練｜PeakPath Coaching</title></head><body><a href="${ENTRY}">前往峰行訓練網站</a></body></html>\n`);
  // Cloudflare Pages 的轉址一律優先於檔案，不需要（也不支援）Netlify 的「!」
  redirects.push(`/  ${ENTRY}  302`, `/index.html  ${ENTRY}  302`);
}

// ---------- 1. 網站設定 ----------
const settings = JSON.parse(fs.readFileSync(r("content/settings.json"), "utf8"));
const SITE_URL = (settings.siteUrl || "").replace(/\/+$/, "");
const SHOW_PLANS = settings.showPlans === true;
if (!SHOW_PLANS) {
  // 課表先不上架：拿掉課表頁，舊連結轉回首頁
  fs.rmSync(path.join(OUT, "plans"), { recursive: true, force: true });
  redirects.push(`/plans  ${HOME_AT_ABOUT ? "/about/" : "/"}  302`, `/plans/*  ${HOME_AT_ABOUT ? "/about/" : "/"}  302`);
  console.log("  (訓練課表未開放，略過課表頁)");
}
write("assets/settings.js", `window.SITE_SETTINGS = ${JSON.stringify(settings, null, 2)};\n`);

// ---------- 2. 課表 ----------
const rawPlans = JSON.parse(fs.readFileSync(r("content/plans.json"), "utf8"));
const bi = (zh, en) => ({ zh: zh ?? "", en: en || zh || "" });
const plans = rawPlans.filter(p => !p.hidden).map((p, i) => ({
  id: p.id || slugify(p.name_en || p.name) || "plan-" + (i + 1),
  name: bi(p.name, p.name_en),
  level: bi(p.level, p.level_en),
  for: bi(p.for, p.for_en),
  weeks: p.weeks ?? "",
  hours: p.hours ?? "",
  sessions: p.sessions ?? "",
  price: bi(p.price, p.price_en),
  buyUrl: p.buyUrl || "",
  includes: (p.includes || []).map(x => bi(x.zh, x.en)),
  phases: (p.phases || []).map(x => ({ name: bi(x.name, x.name_en), desc: bi(x.desc, x.desc_en) }))
}));
write("assets/plans.js", `window.PLANS = ${JSON.stringify(plans, null, 2)};\n`);

// PODCAST 筆記的主題：content/topics/ 每個檔案一個主題（在 Pages CMS「PODCAST 筆記主題」新增）
const topicsDir = r("content/topics");
const TOPICS = (fs.existsSync(topicsDir) ? fs.readdirSync(topicsDir).filter(f => f.endsWith(".md")) : [])
  .map(f => {
    const { data } = matter(fs.readFileSync(path.join(topicsDir, f), "utf8"));
    return { id: slugify(data.slug) || slugify(f), zh: data.title || f, en: data.title_en || data.title || f, order: Number(data.order) || 99 };
  })
  .sort((a, b) => a.order - b.order || a.zh.localeCompare(b.zh))
  .map(({ id, zh, en }) => ({ id, zh, en }));
// 文章裡的主題可能存成 id、檔案路徑或中文名稱，統一轉成 id
const topicId = v => {
  if (!v) return "";
  const s = String(v).trim();
  const base = slugify(path.basename(s).replace(/\.md$/, ""));
  const hit = TOPICS.find(t => t.id === s || t.id === base || t.zh === s);
  return hit ? hit.id : "";
};

// ---------- 3. 文章 ----------
const tpl = fs.readFileSync(r("templates/post.html"), "utf8");
const postsDir = r("content/posts");
const posts = [];
const seen = new Set();

// 中文粗體常見問題：**文字**後面緊接中文時 Markdown 不會轉粗體，先自行處理
const fixBold = md => md.replace(/\*\*([^*\n]+?)\*\*/g, "<strong>$1</strong>");

for (const file of fs.existsSync(postsDir) ? fs.readdirSync(postsDir).filter(f => f.endsWith(".md")) : []) {
  const { data, content } = matter(fs.readFileSync(path.join(postsDir, file), "utf8"));
  if (data.draft) {
    console.log("  (草稿，略過) " + file);
    // 下架的文章可能還留在 Cloudflare 快取裡，草稿的網址先導回文章列表；重新發布後會自動取消
    const s = slugify(data.slug) || slugify(file);
    redirects.push(`/blog/posts/${s}  /blog/  302`, `/blog/posts/${s}.html  /blog/  302`);
    continue;
  }
  if (!data.title) { console.warn("  ⚠ 沒有標題，略過 " + file); continue; }

  if (data.category === "podcast-notes" && !topicId(data.topic)) console.warn("  ⚠ 文章沒有選主題：" + file);
  let slug = slugify(data.slug) || slugify(file);
  while (seen.has(slug)) slug += "-2";
  seen.add(slug);

  // 內文：Markdown 或 HTML 都可以
  let html = marked.parse(fixBold(content || ""), { gfm: true });
  // 大標題加上 id，產生目錄
  const heads = [];
  html = html.replace(/<h2>(.*?)<\/h2>/g, (_, inner) => {
    const id = "s" + (heads.length + 1);
    heads.push({ id, text: inner.replace(/<[^>]+>/g, "") });
    return `<h2 id="${id}">${inner}</h2>`;
  });
  // 表格包一層，手機可以左右滑
  html = html.replace(/<table>/g, '<div class="table-scroll"><table>').replace(/<\/table>/g, "</table></div>");
  // 外部連結開新分頁
  html = html.replace(/<a href="(https?:\/\/[^"]+)"/g, '<a href="$1" target="_blank" rel="noopener"');

  const toc = data.toc && heads.length >= 3
    ? `<nav class="toc"><b>這篇會談到</b><ol>${heads.map(h => `<li><a href="#${h.id}">${esc(h.text)}</a></li>`).join("")}</ol></nav>`
    : "";

  const date = fmtDate(data.date) || new Date().toISOString().slice(0, 10);
  const excerpt = data.excerpt || content.replace(/[#>*|`\-\n]/g, " ").replace(/\s+/g, " ").trim().slice(0, 120) + "…";
  const url = `${SITE_URL}/blog/posts/${slug}.html`;
  const cover = data.cover ? (data.cover.startsWith("http") ? data.cover : SITE_URL + "/" + data.cover.replace(/^\/+/, "")) : SITE_URL + "/assets/img/hero.jpg";

  const page = tpl
    .replaceAll("{{title}}", esc(data.title))
    .replaceAll("{{description}}", esc(excerpt))
    .replaceAll("{{url}}", esc(url))
    .replaceAll("{{image}}", esc(cover))
    .replaceAll("{{slug}}", esc(slug))
    .replaceAll("{{dek}}", data.subtitle ? `<p class="dek">${esc(data.subtitle)}</p>` : "")
    .replace("{{toc}}", toc)
    .replace("{{body}}", html);
  write(`blog/posts/${slug}.html`, page);

  posts.push({
    slug,
    category: CATEGORIES.some(c => c.id === data.category) ? data.category : "training",
    topic: topicId(data.topic),
    date,
    title: data.title,
    subtitle: data.subtitle || "",
    excerpt
  });
  console.log("  ✓ " + slug);
}
if (redirects.length) write("_redirects", redirects.join("\n") + "\n");
posts.sort((a, b) => b.date.localeCompare(a.date));
write("assets/posts.js",
  `window.CATEGORIES = ${JSON.stringify(CATEGORIES, null, 2)};\nwindow.TOPICS = ${JSON.stringify(TOPICS, null, 2)};\nwindow.POSTS = ${JSON.stringify(posts, null, 2)};\n`);

// ---------- 4. SEO：sitemap 與 robots ----------
if (SITE_URL) {
  const urls = [...(HOME_AT_ABOUT ? ["/about/"] : ["/"]), "/blog/index.html", "/podcast/index.html", ...(SHOW_PLANS ? ["/plans/index.html"] : []), "/apply/", ...posts.map(p => `/blog/posts/${p.slug}.html`)];
  write("sitemap.xml",
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    urls.map(u => `  <url><loc>${SITE_URL}${u}</loc></url>`).join("\n") + "\n</urlset>\n");
  write("robots.txt", `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}/sitemap.xml\n`);
}

console.log(`\n完成：${posts.length} 篇文章、${plans.length} 份課表 → dist/`);
