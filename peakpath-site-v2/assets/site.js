/* =========================================================
   PeakPath Coaching — 共用程式（導覽列、頁尾、語言切換、文章列表）
   一般情況下不需要修改這個檔案。
   文章、課表、聯絡連結都在後台（Pages CMS）編輯，
   資料存在 content/ 資料夾，建置時自動產生 posts.js / plans.js / settings.js
   ========================================================= */

// 聯絡連結由後台「網站設定」管理（建置時產生 assets/settings.js）
const SITE = Object.assign({
  formUrl: "#",
  email: "",
  line: "#",
  instagram: "#",
  facebook: "#",
  tpProfile: "#",
  showPlans: false
}, window.SITE_SETTINGS || {});
// 「訓練課表」開關：由後台「網站設定」的「在網站上顯示訓練課表」控制
const SHOW_PLANS = SITE.showPlans === true;

// 每個頁面的 <body data-root="..."> 告訴程式網站根目錄在哪
const ROOT = document.body.getAttribute("data-root") || "";
const PAGE = document.body.getAttribute("data-page") || "home";
const HOME = ROOT + "about/index.html"; // 原首頁搬到 /about/，網址根目錄直接進預約表單

// 英文版開關：目前先關閉（只顯示中文、隱藏 中文/EN 切換鈕）。
// 之後要恢復英文版，把 false 改成 true 即可，英文翻譯都還保留在下面。
const ENABLE_EN = false;

const SHARED_I18N = {
  zh: {
    brand_name: "PeakPath Coaching",
    nav_about: "關於我", nav_pricing: "一對一教練", nav_plans: "訓練課表", nav_blog: "每週文章", nav_podcast: "Podcast",
    nav_services: "企業合作", nav_faq: "常見問題", nav_contact: "聯絡我", nav_cta: "預約諮詢",
    foot_tag: "峰無止境，行者不息。", foot_line: "加入 LINE 官方帳號", foot_copy: "© 2026 PeakPath Coaching. All rights reserved.",
    foot_safety: "任何運動皆具風險，請依自身健康狀況評估參與；具心血管疾病或傷病未癒者，請先諮詢醫師。",
    read_more: "閱讀全文 →", all_topics: "全部主題", all: "全部", no_posts: "這個主題還沒有文章，敬請期待。",
    zh_only: "",
    sub_h: "不錯過每一篇新文章",
    sub_p: "加入 LINE 官方帳號，有新文章、新課表上架時我會第一時間通知你。訓練知識、比賽紀錄、數據分析，一次掌握。",
    sub_btn: "加入 LINE 收到通知", sub_note: "隨時可以封鎖或退出，不會洗版。"
  },
  en: {
    brand_name: "PeakPath Coaching",
    nav_about: "About", nav_pricing: "1:1 Coaching", nav_plans: "Training Plans", nav_blog: "Weekly Articles", nav_podcast: "Podcast",
    nav_services: "Corporate", nav_faq: "FAQ", nav_contact: "Contact", nav_cta: "Book a Call",
    foot_tag: "The peak has no limit. The path never stops.", foot_line: "Join my LINE Official Account", foot_copy: "© 2026 PeakPath Coaching. All rights reserved.",
    foot_safety: "All exercise carries risk. Assess your own health before training; consult a doctor if you have a heart condition or an unhealed injury.",
    read_more: "Read article →", all: "All", all_topics: "All topics", no_posts: "No articles in this category yet — stay tuned.",
    zh_only: "Articles are currently published in Chinese.",
    sub_h: "Never miss a new article",
    sub_p: "Join my LINE Official Account and I'll let you know whenever a new article or training plan goes live.",
    sub_btn: "Get Notified on LINE", sub_note: "Unsubscribe anytime. No spam."
  }
};

/* ---------- 導覽列與頁尾 ---------- */
function navHref(target) {
  // target: "#about" 之類的首頁區塊，或 "blog" / "plans"
  if (target === "blog") return ROOT + "blog/index.html";
  if (target === "plans") return ROOT + "plans/index.html";
  if (target === "podcast") return ROOT + "podcast/index.html";
  return (PAGE === "home" ? "" : HOME) + target;
}

function buildNav() {
  const items = [
    ["#about", "nav_about", "about"],
    ["#pricing", "nav_pricing", "pricing"],
    ["plans", "nav_plans", "plans"],
    ["blog", "nav_blog", "blog"],
    ["podcast", "nav_podcast", "podcast"],
    ["#faq", "nav_faq", "faq"]
  ].filter(([t]) => SHOW_PLANS || t !== "plans");
  const links = items.map(([t, k, id]) =>
    `<li><a href="${navHref(t)}" data-i18n="${k}" class="${PAGE === id ? "active" : ""}"></a></li>`).join("");
  const mobile = items.concat([["#contact", "nav_contact", "contact"]]).map(([t, k]) =>
    `<a href="${navHref(t)}" data-i18n="${k}" onclick="this.closest('nav').classList.remove('open')"></a>`).join("");
  const nav = document.createElement("nav");
  nav.innerHTML = `
  <div class="nav-inner">
    <a class="brand" href="${HOME}">
      <img src="${ROOT}assets/img/logo.png" alt="PeakPath Coaching" height="28">
      <span data-i18n="brand_name">PeakPath Coaching</span>
    </a>
    <ul class="nav-links">${links}</ul>
    <div class="nav-right">
      ${ENABLE_EN ? `<div class="lang-toggle">
        <button id="btn-zh" class="active" onclick="setLang('zh')">中文</button>
        <button id="btn-en" onclick="setLang('en')">EN</button>
      </div>` : ""}
      <a href="${SITE.formUrl}" data-link="form" class="btn" data-i18n="nav_cta">預約諮詢</a>
      <button class="menu-toggle" aria-label="Menu" onclick="this.closest('nav').classList.toggle('open')">☰</button>
    </div>
  </div>
  <div class="mobile-menu">${mobile}</div>`;
  document.body.prepend(nav);
}

function buildFooter() {
  const f = document.createElement("footer");
  f.innerHTML = `
  <div class="wrap">
    <div class="foot-grid">
      <div>
        <div class="foot-brand">
          <img src="${ROOT}assets/img/logo.png" alt="PeakPath Coaching" height="24">
          <span data-i18n="brand_name">PeakPath Coaching</span>
        </div>
        <div class="foot-tag" data-i18n="foot_tag"></div>
        <a class="foot-line" data-link="line" href="${SITE.line}" target="_blank" rel="noopener">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3C6.48 3 2 6.58 2 11c0 3.95 3.58 7.26 8.42 7.9.33.07.78.22.89.5.1.26.07.66.03.92l-.14.87c-.04.26-.2 1 .87.55 1.08-.46 5.8-3.42 7.92-5.85C21.34 13.85 22 12.5 22 11c0-4.42-4.48-8-10-8z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>
          <span data-i18n="foot_line">加入 LINE 官方帳號</span>
        </a>
      </div>
      <div class="foot-links">
        <a href="${navHref("#about")}" data-i18n="nav_about"></a>
        <a href="${navHref("#pricing")}" data-i18n="nav_pricing"></a>
        ${SHOW_PLANS ? `<a href="${navHref("plans")}" data-i18n="nav_plans"></a>` : ""}
        <a href="${navHref("blog")}" data-i18n="nav_blog"></a>
        <a href="${navHref("podcast")}" data-i18n="nav_podcast"></a>
        <a href="${navHref("#services")}" data-i18n="nav_services"></a>
        <a href="${navHref("#faq")}" data-i18n="nav_faq"></a>
        <a href="${navHref("#contact")}" data-i18n="nav_contact"></a>
      </div>
    </div>
    <div class="foot-bottom">
      <div data-i18n="foot_safety" style="margin-bottom:10px;"></div>
      <div data-i18n="foot_copy"></div>
    </div>
  </div>`;
  document.body.append(f);
}

/* ---------- 語言切換（記住訪客的選擇，跨頁面一致） ---------- */
let CURRENT_LANG = "zh";
function savedLang() {
  if (!ENABLE_EN) return "zh";
  try { return localStorage.getItem("pp_lang") || "zh"; } catch (e) { return "zh"; }
}
function setLang(lang) {
  CURRENT_LANG = lang;
  try { localStorage.setItem("pp_lang", lang); } catch (e) {}
  document.documentElement.lang = lang === "zh" ? "zh-Hant" : "en";
  const page = window.PAGE_I18N || { zh: {}, en: {} };
  const dict = Object.assign({}, SHARED_I18N[lang], page[lang] || {});
  if (dict.page_title) document.title = dict.page_title;
  const bz = document.getElementById("btn-zh"), be = document.getElementById("btn-en");
  if (bz) bz.classList.toggle("active", lang === "zh");
  if (be) be.classList.toggle("active", lang === "en");
  document.querySelectorAll("[data-i18n]").forEach(el => {
    const key = el.getAttribute("data-i18n");
    if (dict[key] !== undefined) el.innerHTML = dict[key];
  });
  document.dispatchEvent(new CustomEvent("langchange", { detail: lang }));
}
function t(key) {
  const page = window.PAGE_I18N || { zh: {}, en: {} };
  const v = (page[CURRENT_LANG] || {})[key];
  return v !== undefined ? v : SHARED_I18N[CURRENT_LANG][key];
}

/* ---------- FAQ 展開 ---------- */
function toggleFaq(el) {
  const item = el.parentElement;
  const answer = item.querySelector(".faq-a");
  const isOpen = item.classList.contains("open");
  document.querySelectorAll(".faq-item.open").forEach(i => {
    i.classList.remove("open");
    i.querySelector(".faq-a").style.maxHeight = null;
  });
  if (!isOpen) {
    item.classList.add("open");
    answer.style.maxHeight = answer.scrollHeight + "px";
  }
}

/* ---------- 文章 ---------- */
function catName(id) {
  const c = (window.CATEGORIES || []).find(c => c.id === id);
  return c ? (CURRENT_LANG === "en" ? c.en : c.zh) : id;
}
function topicName(id) {
  const c = (window.TOPICS || []).find(c => c.id === id);
  return c ? (CURRENT_LANG === "en" ? c.en : c.zh) : "";
}
// 卡片上的標籤：有主題就顯示主題，沒有才顯示舊分類
function postLabel(p) {
  return p.topic ? topicName(p.topic) : catName(p.category);
}
function fmtDate(d) {
  const [y, m, day] = d.split("-").map(Number);
  if (CURRENT_LANG === "en") {
    return new Date(y, m - 1, day).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
  }
  return `${y} 年 ${m} 月 ${day} 日`;
}
function sortedPosts() {
  return (window.POSTS || []).slice().sort((a, b) => b.date.localeCompare(a.date));
}
function postUrl(p) { return ROOT + "blog/posts/" + p.slug + ".html"; }

// 列表樣式（文章頁）
function postRow(p) {
  return `<a class="post-card" href="${postUrl(p)}">
    <div class="post-meta"><span class="post-cat">${p.topic ? topicName(p.topic) : catName(p.category)}</span><span>${fmtDate(p.date)}</span></div>
    <div>
      <div class="post-title">${p.title}</div>
      ${p.subtitle ? `<div class="post-sub">${p.subtitle}</div>` : ""}
      <div class="post-excerpt">${p.excerpt}</div>
      <div class="post-read">${t("read_more")}</div>
    </div></a>`;
}
// 卡片樣式（首頁、相關文章）
function postCard(p) {
  return `<a class="teaser-card" href="${postUrl(p)}">
    <span class="post-cat">${postLabel(p)} · ${fmtDate(p.date)}</span>
    <div class="post-title">${p.title}</div>
    <div class="post-excerpt">${p.excerpt}</div>
    <div class="post-read" style="margin-top:auto;">${t("read_more")}</div></a>`;
}

function renderPostCards(el, { limit = 3, exclude = null, preferCategory = null } = {}) {
  if (!el) return;
  let list = sortedPosts().filter(p => p.slug !== exclude);
  if (preferCategory) {
    list = list.filter(p => p.category === preferCategory).concat(list.filter(p => p.category !== preferCategory));
  }
  list = list.slice(0, limit);
  const wrap = el.closest("[data-hide-if-empty]");
  if (!list.length) { if (wrap) wrap.style.display = "none"; return; }
  el.innerHTML = list.map(postCard).join("");
}

// 文章頁：一排主題按鈕篩選全部文章（舊的分類不再顯示在列表上）
const DEFAULT_CAT = "podcast-notes";
let ACTIVE_TOPIC = "all";
function renderBlogIndex() {
  const listEl = document.getElementById("post-list");
  const filterEl = document.getElementById("filter-row");
  if (!listEl) return;
  const posts = sortedPosts();
  const topics = (window.TOPICS || []).filter(tp => posts.some(p => p.topic === tp.id));
  if (filterEl) {
    filterEl.innerHTML = [{ id: "all" }].concat(topics).map(tp => {
      const n = tp.id === "all" ? posts.length : posts.filter(p => p.topic === tp.id).length;
      const label = tp.id === "all" ? t("all_topics") : topicName(tp.id);
      return `<button class="chip ${ACTIVE_TOPIC === tp.id ? "active" : ""}" data-topic="${tp.id}">${label} <span style="opacity:.6">${n}</span></button>`;
    }).join("");
    filterEl.querySelectorAll(".chip").forEach(b => b.onclick = () => {
      ACTIVE_TOPIC = b.dataset.topic;
      try { history.replaceState(null, "", ACTIVE_TOPIC === "all" ? location.pathname : "?topic=" + ACTIVE_TOPIC); } catch (e) {}
      renderBlogIndex();
    });
  }
  const shown = ACTIVE_TOPIC === "all" ? posts : posts.filter(p => p.topic === ACTIVE_TOPIC);
  listEl.innerHTML = shown.length ? shown.map(postRow).join("") : `<p class="empty-note">${t("no_posts")}</p>`;
}

/* ---------- 單篇文章：自動填入標題資訊與相關文章 ---------- */
function renderArticleMeta() {
  const slug = document.body.getAttribute("data-slug");
  if (!slug) return;
  const p = (window.POSTS || []).find(x => x.slug === slug);
  if (!p) return;
  const set = (id, v) => { const e = document.getElementById(id); if (e) e.innerHTML = v; };
  set("a-cat", p.topic
    ? `<a href="${ROOT}blog/index.html?topic=${p.topic}">${topicName(p.topic)}</a>`
    : catName(p.category));
  set("a-date", fmtDate(p.date));
  renderPostCards(document.getElementById("related-list"), { limit: 3, exclude: slug, preferCategory: p.category });
}

/* ---------- 課表 ---------- */
function L(obj) { // 取目前語言的欄位
  if (obj == null) return "";
  if (typeof obj === "string" || typeof obj === "number") return obj;
  return obj[CURRENT_LANG] !== undefined ? obj[CURRENT_LANG] : obj.zh;
}
function planCard(p, { full = true } = {}) {
  const en = CURRENT_LANG === "en";
  const buy = p.buyUrl
    ? `<a class="btn" href="${p.buyUrl}" target="_blank" rel="noopener">${en ? "Get this plan" : "購買課表"} →</a>`
    : `<a class="btn btn-ghost" href="${SITE.line}" target="_blank" rel="noopener">${en ? "Coming soon · Notify me" : "即將推出｜LINE 搶先通知"}</a>`;
  const phases = (p.phases || []).map(ph => `<div class="phase"><b>${L(ph.name)}</b><span>${L(ph.desc)}</span></div>`).join("");
  return `<div class="tp-plan" id="${p.id}">
    <div class="top"><h3>${L(p.name)}</h3><span class="level">${L(p.level)}</span></div>
    <p class="for">${L(p.for)}</p>
    <div class="spec">
      <div><b>${p.weeks}</b><span>${en ? "weeks" : "週"}</span></div>
      <div><b>${L(p.hours)}</b><span>${en ? "hrs / week" : "小時 / 週"}</span></div>
      <div><b>${L(p.sessions)}</b><span>${en ? "sessions / wk" : "堂 / 週"}</span></div>
    </div>
    ${full ? `<ul>${(p.includes || []).map(i => `<li>${L(i)}</li>`).join("")}</ul>` : ""}
    ${full && phases ? `<details><summary>${en ? "See the phase breakdown" : "查看週期安排"}</summary>${phases}</details>` : ""}
    <div class="buy-row">
      <div class="buy-price">${L(p.price)}<small>${en ? "One-time · delivered in TrainingPeaks" : "一次購買・課表直接匯入 TrainingPeaks"}</small></div>
      ${full ? buy : `<a class="btn btn-ghost" href="${ROOT}plans/index.html#${p.id}">${en ? "Details" : "查看內容"} →</a>`}
    </div>
  </div>`;
}
function renderPlans(el, opts = {}) {
  if (!el) return;
  let list = (window.PLANS || []);
  if (opts.limit) list = list.slice(0, opts.limit);
  const wrap = el.closest("[data-hide-if-empty]");
  if (!list.length) { if (wrap) wrap.style.display = "none"; return; }
  el.innerHTML = list.map(p => planCard(p, opts)).join("");
  if (location.hash && opts.full !== false) {
    const target = document.querySelector(location.hash);
    if (target) setTimeout(() => target.scrollIntoView(), 50);
  }
}

/* ---------- 套用聯絡連結 ---------- */
function applyLinks() {
  const map = { form: SITE.formUrl, line: SITE.line, instagram: SITE.instagram, facebook: SITE.facebook, tp_profile: SITE.tpProfile };
  document.querySelectorAll("[data-link]").forEach(a => {
    const k = a.getAttribute("data-link");
    if (k === "email") {
      if (SITE.email) { a.href = "mailto:" + SITE.email; a.textContent = SITE.email; }
      return;
    }
    if (map[k] && map[k] !== "#") {
      a.href = map[k];
      if (/^https?:/.test(map[k])) {
        a.target = "_blank";
        a.rel = "noopener";
      } else {
        a.removeAttribute("target");
      }
    }
  });
}

/* ---------- 啟動 ---------- */
function renderDynamic() {
  applyLinks();
  renderBlogIndex();
  renderArticleMeta();
  renderPostCards(document.getElementById("latest-posts"), { limit: 3, preferCategory: "podcast-notes" });
  renderPlans(document.getElementById("plans-list"), { full: true });
  renderPlans(document.getElementById("plans-teaser"), { full: false, limit: 2 });
}
buildNav();
buildFooter();
if (!SHOW_PLANS) document.querySelectorAll("[data-plans-only]").forEach(el => el.remove());
try { const tp = new URLSearchParams(location.search).get("topic"); if (tp) ACTIVE_TOPIC = tp; } catch (e) {}
document.addEventListener("langchange", renderDynamic);
setLang(savedLang());
