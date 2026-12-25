/* R-OUTFIT shared client code */
const SB_URL = "https://bojrytpnbazjjllqtiev.supabase.co";
const SB_KEY = "sb_publishable_pS2pr9skVja4ZB6yz1w0fQ_XTUEF-dy";
// Each app keeps its own login: the shop and the staff app run on the same origin,
// so they need different storage keys or a login in one would show up in the other.
const APP_AUTH_KEY = /\/staff\//.test(location.pathname) ? "ro-staff-auth" : "ro-shop-auth";
const sb = window.supabase.createClient(SB_URL, SB_KEY, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storageKey: APP_AUTH_KEY }
});

const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const money = n => "৳" + Number(n || 0).toLocaleString("en-US", { maximumFractionDigits: 2 });
const fmtTime = t => new Date(t).toLocaleString("bn-BD", { dateStyle: "medium", timeStyle: "short" });
const dayStart = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d.toISOString(); };
const monthStart = () => { const d = new Date(); d.setDate(1); d.setHours(0, 0, 0, 0); return d.toISOString(); };
const sum = (a, k) => (a || []).reduce((s, x) => s + Number(x[k] || 0), 0);

const PAY_LABEL = { bkash: "bKash", nagad: "Nagad", rocket: "Rocket", bank: "ব্যাংক", cash: "ক্যাশ", card: "কার্ড", online: "অনলাইন", cod: "ক্যাশ অন ডেলিভারি" };
const PAY_NAME = { bkash: "bKash", nagad: "Nagad", rocket: "Rocket", bank: "ব্যাংক একাউন্ট" };

function toast(msg, type = "ok") {
  let box = $("#toasts");
  if (!box) { box = document.createElement("div"); box.id = "toasts"; document.body.appendChild(box); }
  const el = document.createElement("div");
  el.className = `toast ${type}`;
  el.textContent = msg;
  box.appendChild(el);
  setTimeout(() => el.remove(), 3200);
}

function openSheet(html) {
  closeSheet();
  const wrap = document.createElement("div");
  wrap.className = "sheet-wrap";
  wrap.id = "sheetwrap";
  wrap.innerHTML = `<div class="sheet">${html}</div>`;
  wrap.addEventListener("click", e => { if (e.target === wrap) closeSheet(); });
  document.body.appendChild(wrap);
  return wrap.querySelector(".sheet");
}
function closeSheet() { const w = $("#sheetwrap"); if (w) w.remove(); }

function copyText(t) {
  if (navigator.clipboard) navigator.clipboard.writeText(t).then(() => toast("নম্বর কপি হয়েছে"));
  else toast("কপি করা যায়নি", "bad");
}

function statusBadge(s) {
  const map = { new: ["warn", "যাচাই চলছে"], confirmed: ["ok", "নিশ্চিত হয়েছে"], cancelled: ["bad", "বাতিল"] };
  const [cls, label] = map[s] || ["", s];
  return `<span class="badge ${cls}">${label}</span>`;
}

/* Supabase may hand the recovery token back in the URL; the page handles it. */
function isRecoveryLink() { return location.hash.includes("type=recovery"); }

/* Bangladesh country code: any number is stored as 880XXXXXXXXXX */
const CC_PREFIX = "+880 ";
function normPhone(v){
  let d = String(v || "").replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  if (!d.startsWith("880")) d = "880" + d.replace(/^0/, "");
  return d.length >= 13 ? d : "";
}
