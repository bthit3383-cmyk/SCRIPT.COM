/* =========================================================
   script.js — Roblox Hub & GD Easy List
   ระบบจัดการหน้าเว็บ การคัดลอก และการตรวจสอบสคริปต์
   ========================================================= */

function switchPage(pageKey) {
  const pages = document.querySelectorAll(".page");
  const tabs = document.querySelectorAll(".tab-btn");

  pages.forEach((page) => page.classList.remove("active"));
  tabs.forEach((tab) => tab.classList.remove("active"));

  const targetPage = document.getElementById("page-" + pageKey);
  const targetTab = document.getElementById("tab-" + pageKey);

  if (targetPage) targetPage.classList.add("active");
  if (targetTab) targetTab.classList.add("active");

  window.scrollTo({ top: 0, behavior: "smooth" });
}

function fallbackCopy(text) {
  const helper = document.createElement("textarea");
  helper.value = text;
  helper.setAttribute("readonly", "");
  helper.style.position = "fixed";
  helper.style.opacity = "0";
  document.body.appendChild(helper);
  helper.select();
  try {
    document.execCommand("copy");
    return true;
  } catch (err) {
    return false;
  } finally {
    document.body.removeChild(helper);
  }
}

function writeClipboard(text) {
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
  }
  return Promise.resolve(fallbackCopy(text));
}

function showCopiedState(btnElement, labelText) {
  if (!btnElement) return;
  const originalText = btnElement.dataset.originalText || btnElement.innerText;
  btnElement.dataset.originalText = originalText;

  btnElement.innerText = labelText || "คัดลอกแล้ว!";
  btnElement.classList.add("copied");

  clearTimeout(btnElement._copyTimer);
  btnElement._copyTimer = setTimeout(() => {
    btnElement.innerText = originalText;
    btnElement.classList.remove("copied");
  }, 1600);
}

function copyText(elementId, btnElement) {
  const area = document.getElementById(elementId);
  if (!area) return;

  const text = area.value;
  writeClipboard(text).then(() => {
    showCopiedState(btnElement, "คัดลอกแล้ว!");
  });
}

function copyRaw(text, btnElement) {
  writeClipboard(text).then(() => {
    showCopiedState(btnElement, "ก๊อปแล้ว!");
  });
}

function analyzeScriptCode(rawCode) {
  const code = (rawCode || "").trim();
  const hasLoadstring = code.includes("loadstring");
  const hasHttpGet = code.includes("game:HttpGet");
  const isGithubRaw = code.includes("raw.githubusercontent.com");
  const isPastebinRaw = code.includes("pastebin.com/raw");
  const isGistRaw = code.includes("gist.githubusercontent.com");

  let hostLabel = "สคริปต์ตรง / แหล่งอื่น";
  let stability = "ต้องทดสอบในตัวรัน";

  if (isGithubRaw) {
    hostLabel = "GitHub Raw";
    stability = "เสถียรกว่าโฮสต์ชั่วคราว (ขึ้นกับไฟล์ต้นฉบับ)";
  } else if (isPastebinRaw) {
    hostLabel = "Pastebin Raw";
    stability = "อาจไม่เสถียร
