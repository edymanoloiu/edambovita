import { useEffect, useState } from "react";

const COOKIE_NAME = "trConsent";
const GA_ID = "G-HY8QSX61C4";
const ADS_ID = "ca-pub-8393185642530610";
const PREF_KEY = `${COOKIE_NAME}:preferences`;

function legacyConsent() {
  return document.cookie.split("; ").some((item) => item === `${COOKIE_NAME}=true`);
}

export function getConsentPreferences() {
  let stored;
  try { stored = JSON.parse(localStorage.getItem(PREF_KEY)); } catch (_) { /* invalid preference */ }
  if (stored && typeof stored.analytics === "boolean" && typeof stored.marketing === "boolean") return stored;
  if (!legacyConsent()) return null;

  const accepted = { analytics: true, marketing: true };
  try { localStorage.setItem(PREF_KEY, JSON.stringify(accepted)); } catch (_) { /* legacy cookie remains authoritative */ }
  return accepted;
}

function loadOptionalScripts({ analytics, marketing }) {
  if (analytics && GA_ID && !document.getElementById("consent-analytics-script")) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function gtag() { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("consent", "default", {
      ad_storage: marketing ? "granted" : "denied",
      analytics_storage: "granted",
      ad_user_data: marketing ? "granted" : "denied",
      ad_personalization: marketing ? "granted" : "denied"
    });
    window.gtag("config", GA_ID, { page_path: window.location.pathname });
    const script = document.createElement("script");
    script.id = "consent-analytics-script";
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
    document.head.appendChild(script);
  }
  if (marketing && ADS_ID && !document.getElementById("consent-ads-script")) {
    const script = document.createElement("script");
    script.id = "consent-ads-script";
    script.async = true;
    script.crossOrigin = "anonymous";
    script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADS_ID}`;
    document.head.appendChild(script);
  }
}

function theme() {
  const root = getComputedStyle(document.documentElement);
  const body = getComputedStyle(document.body);
  const value = (name) => root.getPropertyValue(name).trim() || body.getPropertyValue(name).trim();
  const background = value("--weboratory-bg") || body.backgroundColor;
  const hex = background.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  const expanded = hex && (hex[1].length === 3 ? hex[1].split("").map((part) => part + part).join("") : hex[1]);
  const rgb = expanded ? [0, 2, 4].map((at) => parseInt(expanded.slice(at, at + 2), 16)) : (background.match(/\d+(?:\.\d+)?/g)?.slice(0, 3).map(Number) || [255, 255, 255]);
  const dark = (background === "rgba(0, 0, 0, 0)" || background === "transparent" || background === "rgba(0,0,0,0)") ? (document.documentElement.classList.contains("dark") || document.documentElement.getAttribute("data-theme") === "dark") : rgb.length === 3 && (rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722) < 140;
  const button = document.querySelector(".btn-primary");
  const accent = value("--weboratory-accent") || value("--primary-color") || value("--theme-color") || (button && getComputedStyle(button).backgroundColor) || "#e63946";
  const accentHex = accent.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  const accentExpanded = accentHex && (accentHex[1].length === 3 ? accentHex[1].split("").map((part) => part + part).join("") : accentHex[1]);
  const match = accentExpanded ? [0, 2, 4].map((at) => parseInt(accentExpanded.slice(at, at + 2), 16)) : (accent.match(/\d+(?:\.\d+)?/g)?.slice(0, 3).map(Number) || []);
  const accentText = match.length === 3 && (match[0] * 0.2126 + match[1] * 0.7152 + match[2] * 0.0722) > 160 ? "#161616" : "#ffffff";
  return { "--consent-accent-text": accentText, "--consent-accent": accent, "--consent-bg": dark ? "#181818" : "#ffffff", "--consent-card": dark ? "#242424" : "#f6f6f6", "--consent-text": dark ? "#f7f7f7" : "#161616", "--consent-muted": dark ? "#b3b3b3" : "#5d5d5d", "--consent-border": dark ? "#494949" : "#d8d8d8" };
}

export default function ConsentFooter({ onAccept }) {
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [choices, setChoices] = useState({ analytics: false, marketing: false });
  const [colors, setColors] = useState({});

  useEffect(() => {
    setColors(theme());
    setReady(true);
    const stored = getConsentPreferences();
    if (stored) {
      setChoices(stored);
      if (!stored.analytics || !stored.marketing) loadOptionalScripts(stored);
    } else {
      setOpen(true);
    }
  }, []);

  function save(next) {
    localStorage.setItem(PREF_KEY, JSON.stringify(next));
    document.cookie = `${COOKIE_NAME}=${next.analytics && next.marketing ? "true" : "false"}; path=/; max-age=31536000; SameSite=Lax`;
    setChoices(next);
    setOpen(false);
    if (next.analytics && next.marketing && onAccept) onAccept();
    window.location.reload();
  }

  return <>
    {ready && !open && <button className="network-consent-reopen" type="button" onClick={() => setOpen(true)} style={colors}>Preferințe cookie</button>}
    {ready && open && <div className="network-consent-overlay" style={colors}>
      <section className="network-consent-dialog" role="dialog" aria-modal="true" aria-labelledby="network-consent-title">
        <button className="network-consent-close" type="button" aria-label="Închide" onClick={() => setOpen(false)}>×</button>
        <p className="network-consent-label">COOKIE-URI</p>
        <h2 id="network-consent-title">Preferințele tale pentru cookie-uri</h2>
        <p className="network-consent-intro">Alege ce tehnologii opționale permiți. Poți schimba oricând selecția din „Preferințe cookie”.</p>
        <div className="network-consent-options">
          <div className="network-consent-option">
            <div><strong>Necesare</strong><p>Mențin funcțiile de bază și salvează această alegere.</p><details><summary>Detalii</summary><p>Preferința de consimțământ este stocată în browser.</p></details></div>
            <span className="network-consent-switch network-consent-switch-on" aria-label="Cookie-uri necesare active permanent"><span /></span>
          </div>
          <div className="network-consent-option">
            <div><strong>Analytics</strong><p>Ne arată cum este folosit site-ul, prin Google Analytics.</p><details><summary>Detalii</summary><p>Google Analytics poate stoca identificatori și măsura paginile vizitate.</p></details></div>
            <button type="button" role="switch" aria-label="Permite Analytics" aria-checked={choices.analytics} className={`network-consent-switch ${choices.analytics ? "network-consent-switch-on" : ""}`} onClick={() => setChoices({ ...choices, analytics: !choices.analytics })}><span /></button>
          </div>
          <div className="network-consent-option">
            <div><strong>Marketing</strong><p>Permite încărcarea reclamelor prin Google AdSense.</p><details><summary>Detalii</summary><p>Google și partenerii săi pot folosi identificatori pentru afișarea și măsurarea reclamelor.</p></details></div>
            <button type="button" role="switch" aria-label="Permite Marketing" aria-checked={choices.marketing} className={`network-consent-switch ${choices.marketing ? "network-consent-switch-on" : ""}`} onClick={() => setChoices({ ...choices, marketing: !choices.marketing })}><span /></button>
          </div>
        </div>
        <div className="network-consent-actions">
          <button type="button" className="network-consent-all" onClick={() => save({ analytics: true, marketing: true })}>Acceptă toate</button>
          <button type="button" className="network-consent-selected" onClick={() => save(choices)}>Acceptă selecția</button>
          <button type="button" className="network-consent-reject" onClick={() => save({ analytics: false, marketing: false })}>Refuză opționale</button>
        </div>
        <a className="network-consent-privacy" href="/gdpr">Politica de confidențialitate</a>
      </section>
    </div>}
    <style jsx global>{`
      .network-consent-overlay { position:fixed; inset:0; z-index:200000; display:grid; place-items:center; padding:24px; background:rgba(0,0,0,.68); }
      .network-consent-dialog { position:relative; box-sizing:border-box; width:min(660px,100%); max-height:min(90vh,850px); overflow:auto; background:var(--consent-bg); color:var(--consent-text); border:1px solid var(--consent-border); border-top:4px solid var(--consent-accent); padding:28px 30px 24px; box-shadow:0 20px 70px rgba(0,0,0,.35); font-family:inherit; }
      .network-consent-dialog * { box-sizing:border-box; }
      .network-consent-close { position:absolute; right:22px; top:18px; border:0; background:none; color:var(--consent-muted); font:32px/1 Arial,sans-serif; cursor:pointer; }
      .network-consent-label { color:var(--consent-accent); font:700 12px/1.3 Arial,sans-serif; letter-spacing:.16em; margin:0 0 10px; }
      .network-consent-dialog h2 { color:var(--consent-text); font-size:clamp(25px,4vw,34px); line-height:1.15; margin:0 35px 14px 0; }
      .network-consent-intro { color:var(--consent-muted); font-size:15px; line-height:1.55; margin:0 0 22px; }
      .network-consent-options { display:grid; gap:10px; }
      .network-consent-option { display:flex; align-items:flex-start; justify-content:space-between; gap:14px; padding:15px 16px; border:1px solid var(--consent-border); background:var(--consent-card); }
      .network-consent-option strong { color:var(--consent-text); font-size:16px; }
      .network-consent-option p { color:var(--consent-muted); font-size:13px; line-height:1.45; margin:4px 0 0; }
      .network-consent-option details { margin-top:9px; color:var(--consent-accent); font-size:12px; }
      .network-consent-option summary { cursor:pointer; }
      .network-consent-option details p { margin-top:6px; }
      .network-consent-switch { flex:none; position:relative; display:block; width:44px; height:26px; border:0; border-radius:20px; background:#777; padding:3px; cursor:pointer; }
      .network-consent-switch span { display:block; width:20px; height:20px; border-radius:50%; background:#fff; transition:transform .15s ease; }
      .network-consent-switch-on { background:var(--consent-accent); }
      .network-consent-switch-on span { transform:translateX(18px); }
      .network-consent-option > span.network-consent-switch { cursor:default; }
      .network-consent-actions { display:grid; grid-template-columns:repeat(3,1fr); gap:9px; margin-top:22px; }
      .network-consent-actions button { min-height:48px; padding:10px 8px; font:700 12px/1.3 Arial,sans-serif; letter-spacing:.04em; cursor:pointer; }
      .network-consent-all { border:1px solid var(--consent-accent); background:var(--consent-accent); color:var(--consent-accent-text); }
      .network-consent-selected { border:1px solid var(--consent-text); background:transparent; color:var(--consent-text); }
      .network-consent-reject { border:1px solid transparent; background:transparent; color:var(--consent-muted); }
      .network-consent-privacy { display:block; width:fit-content; color:var(--consent-muted); font-size:13px; text-decoration:underline; margin:20px auto 0; }
      .network-consent-reopen { position:fixed; bottom:10px; left:10px; z-index:1000; border:1px solid var(--consent-border); background:var(--consent-bg); color:var(--consent-text); box-shadow:0 2px 10px rgba(0,0,0,.18); padding:6px 9px; font:12px Arial,sans-serif; cursor:pointer; }
      .network-consent-dialog button:focus-visible, .network-consent-dialog summary:focus-visible, .network-consent-reopen:focus-visible { outline:3px solid var(--consent-accent); outline-offset:3px; }
      @media(max-width:600px) { .network-consent-overlay { padding:10px; } .network-consent-dialog { max-height:96vh; padding:22px 18px 18px; } .network-consent-actions { grid-template-columns:1fr; } }
      @media(prefers-reduced-motion:reduce) { .network-consent-switch span { transition:none; } }
    `}</style>
  </>;
}
