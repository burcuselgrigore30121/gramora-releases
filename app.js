(function () {
  "use strict";

  var RELEASES_BASE = "https://github.com/burcuselgrigore30121/gramora-releases/releases";
  var APK_URL = RELEASES_BASE + "/latest/download/Gramora.apk";
  var WIN_URL = RELEASES_BASE + "/latest/download/Gramora-Setup-x64.exe";
  var DEB_URL = RELEASES_BASE + "/latest/download/gramora_amd64.deb";
  var LINUX_URL = RELEASES_BASE + "/latest/download/Gramora-x86_64.AppImage";
  var SHA_URL = RELEASES_BASE + "/latest/download/SHA256SUMS.txt";

  var ASSET_MAP = {
    "Gramora-Setup-x64.exe": { sizeId: "size-windows", shaId: "sha-windows" },
    "gramora_amd64.deb": { sizeId: "size-linux-deb", shaId: "sha-linux-deb" },
    "Gramora-x86_64.AppImage": { sizeId: "size-linux-appimage", shaId: "sha-linux-appimage" },
    "Gramora.apk": { sizeId: "size-android", shaId: "sha-android" },
  };

  var ALLOWED_KEYS = { server: true, ticket: true, mode: true };
  var SAFE_TICKET_RE = /^[A-Za-z0-9._~+/=-]{4,512}$/;

  var COPY = {
    en: {
      earlyAccessNote: "Early access — this is an early beta.",
      heroTitle: "Find out what every print really costs.",
      heroSub: "Manage your printer, filaments, projects and money, effortlessly. Gramora tracks Bambu Lab printers (plus Klipper, PrusaLink, and OctoPrint), AMS slots, filament spools, multi-plate projects, client quotes, and finances across Windows, Linux, and Android.",
      heroDownloadCta: "Download Gramora",
      pairEyebrow: "CONNECT PHONE VIA QR",
      pairHeading: "Connect your phone to Gramora",
      pairDesc: "Follow the two steps below to link the Android app to your Gramora desktop.",
      pairServerLabel: "Server address",
      pairStep1: "1. Download the app",
      pairStep2: "2. Open Gramora and connect",
      pairDownloadAndroid: "1. Download Gramora for Android",
      pairOpenConnect: "2. Open Gramora and connect",
      pairAlreadyNote: "The pairing ticket stays strictly inside your browser URL fragment (#) and is never sent to any external service.",
      pairInvalid: "The pairing link is incomplete or invalid. Generate a fresh QR code from Gramora desktop.",
      androidEyebrow: "ANDROID · APK",
      androidHeading: "Gramora for Android",
      androidDesc: "Download the latest Android APK, install it, then connect in one tap.",
      downloadAndroid: "Download Gramora for Android",
      openConnect: "Open Gramora and connect",
      step1: "Tap “Download Gramora for Android” and open the downloaded Gramora.apk file.",
      step2: "If Android prompts you, enable “Install unknown apps” for your browser.",
      step3: "After installation, open Gramora — or return here and tap “Open Gramora and connect”.",
      allReleases: "All GitHub Releases",
    },
    ro: {
      earlyAccessNote: "Acces timpuriu — versiune beta.",
      heroTitle: "Află cât te costă fiecare print.",
      heroSub: "Gestionează imprimanta, filamentele, proiectele și banii, fără efort. Gramora urmărește imprimantele Bambu Lab (plus Klipper, PrusaLink și OctoPrint), sloturile AMS, rolele de filament, proiectele multi-placă, ofertele și finanțele pe Windows, Linux și Android.",
      heroDownloadCta: "Descarcă Gramora",
      pairEyebrow: "CONECTARE TELEFON PRIN COD QR",
      pairHeading: "Conectează telefonul la Gramora",
      pairDesc: "Urmează cei doi pași de mai jos pentru a lega aplicația Android de Gramora desktop.",
      pairServerLabel: "Adresă server",
      pairStep1: "1. Descarcă aplicația",
      pairStep2: "2. Deschide Gramora și conectează-te",
      pairDownloadAndroid: "1. Descarcă Gramora pentru Android",
      pairOpenConnect: "2. Deschide Gramora și conectează-te",
      pairAlreadyNote: "Biletul de conectare este de unică folosință și rămâne strict în fragmentul URL (#) din browser.",
      pairInvalid: "Linkul de conectare este incomplet sau invalid. Generează un cod QR nou din aplicația desktop Gramora.",
      androidEyebrow: "ANDROID · APK",
      androidHeading: "Gramora pentru Android",
      androidDesc: "Descarcă ultima versiune APK, instaleaz-o, apoi conectează-te printr-o singură atingere.",
      downloadAndroid: "Descarcă Gramora pentru Android",
      openConnect: "Deschide Gramora și conectează-te",
      step1: "Apasă «Descarcă Gramora pentru Android» și deschide fișierul Gramora.apk.",
      step2: "Dacă Android cere permisiunea, activează «Instalare aplicații necunoscute» pentru browser.",
      step3: "După instalare, revino aici și apasă «Deschide Gramora și conectează-te».",
      allReleases: "Toate versiunile",
    },
  };

  function isPrivateOrLocalHost(hostname) {
    var host = String(hostname || "").trim().toLowerCase().replace(/^\[|\]$/g, "");
    if (!host) return false;
    if (host === "localhost" || host === "127.0.0.1" || host === "::1") return true;
    var m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(host);
    if (!m) return false;
    var a = Number(m[1]);
    var b = Number(m[2]);
    var c = Number(m[3]);
    var d = Number(m[4]);
    if ([a, b, c, d].some(function (n) { return n < 0 || n > 255; })) return false;
    if (a === 10 || a === 127) return true;
    if (a === 192 && b === 168) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    return false;
  }

  function validateServerUrl(raw) {
    var trimmed = String(raw || "").trim();
    if (!trimmed || /[\s\r\n\0]/.test(trimmed)) return { ok: false };
    var parsed;
    try {
      parsed = new URL(trimmed);
    } catch (_e) {
      return { ok: false };
    }
    if (parsed.username || parsed.password) return { ok: false };
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return { ok: false };
    if (!parsed.hostname) return { ok: false };
    if (parsed.protocol === "http:" && !isPrivateOrLocalHost(parsed.hostname)) {
      return { ok: false };
    }
    return { ok: true, url: parsed.origin };
  }

  function parseHashPayload(rawHash) {
    var hash = String(rawHash || "").replace(/^#/, "").trim();
    if (!hash) return { ok: false, empty: true };

    // Ignore regular section anchor links like #download, #privacy, #terms
    if (hash.indexOf("=") === -1) return { ok: false, empty: true };

    var params = new URLSearchParams(hash);
    var keys = [];
    params.forEach(function (_v, k) { keys.push(k); });
    for (var i = 0; i < keys.length; i += 1) {
      if (!ALLOWED_KEYS[keys[i]]) return { ok: false, reason: "unexpected_param" };
    }

    var ticket = (params.get("ticket") || "").trim();
    if (!ticket || !SAFE_TICKET_RE.test(ticket)) return { ok: false, reason: "invalid_ticket" };

    var srv = validateServerUrl(params.get("server") || "");
    if (!srv.ok) return { ok: false, reason: "invalid_server" };

    var modeRaw = (params.get("mode") || "local").trim().toLowerCase();
    var mode = modeRaw === "clerk" ? "clerk" : "local";

    var out = new URLSearchParams();
    out.set("server", srv.url);
    out.set("ticket", ticket);
    out.set("mode", mode);

    return {
      ok: true,
      serverUrl: srv.url,
      mode: mode,
      deepLink: "gramora://connect#" + out.toString(),
    };
  }

  function parseSha256Sums(text) {
    var out = {};
    var lines = String(text || "").split(/\r?\n/);
    for (var i = 0; i < lines.length; i += 1) {
      var line = lines[i].trim();
      if (!line) continue;
      var m = /^([0-9a-fA-F]{64})\s+\*?(.+)$/.exec(line);
      if (!m) continue;
      var hash = m[1].toLowerCase();
      var name = m[2].trim().replace(/^\.\//, "");
      out[name] = hash;
    }
    return out;
  }

  function formatBytes(bytes) {
    var n = Number(bytes);
    if (!isFinite(n) || n <= 0) return "";
    if (n >= 1024 * 1024) return (n / (1024 * 1024)).toFixed(1) + " MB";
    if (n >= 1024) return Math.round(n / 1024) + " KB";
    return n + " B";
  }

  function detectPlatform(userAgent) {
    var ua = String(userAgent || "").toLowerCase();
    var isAndroid = ua.indexOf("android") !== -1;
    var os = "other";
    if (isAndroid) os = "android";
    else if (ua.indexOf("windows") !== -1) os = "windows";
    else if (ua.indexOf("linux") !== -1) os = "linux";
    else if (ua.indexOf("mac os") !== -1 || ua.indexOf("macintosh") !== -1) os = "macos";
    return { isAndroid: isAndroid, os: os };
  }

  function setText(id, text) {
    var el = document.getElementById(id);
    if (el) el.textContent = text;
  }

  function applyReleaseMetadata(meta) {
    if (!meta || typeof meta !== "object") return;
    if (meta.version) {
      setText(
        "release-version-line",
        "Version " + String(meta.version) + " (Early Beta) · Verify downloads with SHA256SUMS.txt."
      );
    }
    var files = meta.files && typeof meta.files === "object" ? meta.files : {};
    Object.keys(ASSET_MAP).forEach(function (filename) {
      var info = files[filename];
      if (!info) return;
      var ids = ASSET_MAP[filename];
      if (info.size_human || info.size) {
        setText(ids.sizeId, info.size_human || formatBytes(info.size));
      }
      if (info.sha256 && /^[0-9a-fA-F]{64}$/.test(String(info.sha256))) {
        setText(ids.shaId, String(info.sha256).toLowerCase());
      }
    });
  }

  function loadSameOriginChecksums() {
    if (typeof fetch !== "function") return;
    fetch("./release-meta.json", { credentials: "omit", referrerPolicy: "no-referrer" })
      .then(function (res) {
        if (!res.ok) throw new Error("no_meta");
        return res.json();
      })
      .then(function (meta) {
        applyReleaseMetadata(meta);
      })
      .catch(function () {
        return fetch("./SHA256SUMS.txt", { credentials: "omit", referrerPolicy: "no-referrer" })
          .then(function (res) {
            if (!res.ok) return "";
            return res.text();
          })
          .then(function (text) {
            if (!text) return;
            var sums = parseSha256Sums(text);
            var files = {};
            Object.keys(ASSET_MAP).forEach(function (name) {
              if (sums[name]) files[name] = { sha256: sums[name] };
            });
            applyReleaseMetadata({ files: files });
          })
          .catch(function () {
            /* Keep static fallback text when SHA256SUMS.txt is not co-hosted locally */
          });
      });
  }

  function initBrowser() {
    if (typeof document === "undefined" || typeof window === "undefined") return;

    var lang = "en";
    var plat = detectPlatform(navigator.userAgent);
    var pairing = parseHashPayload(window.location.hash);

    var androidSection = document.getElementById("android-section");
    var pairBanner = document.getElementById("pair-banner");
    var pairInvalid = document.getElementById("pair-invalid");
    var openTop = document.getElementById("btn-open-connect-top");
    var openAfter = document.getElementById("btn-open-connect-after");
    var dlAndroid = document.getElementById("btn-download-android");
    var dlAndroidPair = document.getElementById("btn-download-android-pair");
    var linkWin = document.getElementById("link-windows");
    var linkDeb = document.getElementById("link-linux-deb");
    var linkLinux = document.getElementById("link-linux");
    var linkAndroidAlt = document.getElementById("link-android-alt");
    var linkSha = document.getElementById("link-sha256");
    var linkReleases = document.getElementById("link-releases");

    if (dlAndroid) dlAndroid.href = APK_URL;
    if (dlAndroidPair) dlAndroidPair.href = APK_URL;
    if (linkWin) linkWin.href = WIN_URL;
    if (linkDeb) linkDeb.href = DEB_URL;
    if (linkLinux) linkLinux.href = LINUX_URL;
    if (linkAndroidAlt) linkAndroidAlt.href = APK_URL;
    if (linkSha) linkSha.href = SHA_URL;
    if (linkReleases) linkReleases.href = RELEASES_BASE;

    var cardWin = document.getElementById("card-windows");
    var cardDeb = document.getElementById("card-linux-deb");
    var cardAndroid = document.getElementById("card-android");

    if (plat.isAndroid) {
      if (androidSection) androidSection.classList.remove("hidden");
      if (cardAndroid) cardAndroid.classList.add("recommended");
    } else if (plat.os === "windows") {
      if (cardWin) cardWin.classList.add("recommended");
    } else if (plat.os === "linux") {
      if (cardDeb) cardDeb.classList.add("recommended");
    }

    if (pairing.ok) {
      if (pairBanner) pairBanner.classList.remove("hidden");
      if (openTop) openTop.href = pairing.deepLink;
      if (openAfter) {
        openAfter.href = pairing.deepLink;
        openAfter.classList.remove("hidden");
      }
      setText("pair-server-url", pairing.serverUrl);
    } else if (!pairing.empty) {
      if (pairInvalid) pairInvalid.classList.remove("hidden");
    }

    if (dlAndroid && openAfter && pairing.ok) {
      dlAndroid.addEventListener("click", function () {
        openAfter.classList.remove("secondary");
        openAfter.classList.add("primary");
      });
    }

    function applyLang(nextLang) {
      lang = nextLang === "ro" ? "ro" : "en";
      document.documentElement.lang = lang;
      var c = COPY[lang];
      setText("early-access-note", c.earlyAccessNote);
      setText("hero-title", c.heroTitle);
      setText("hero-sub", c.heroSub);
      setText("hero-download-cta", c.heroDownloadCta);
      setText("pair-eyebrow", c.pairEyebrow);
      setText("pair-heading", c.pairHeading);
      setText("pair-desc", c.pairDesc);
      setText("pair-server-label", c.pairServerLabel);
      setText("pair-step-1", c.pairStep1);
      setText("pair-step-2", c.pairStep2);
      setText("btn-download-android-pair", c.pairDownloadAndroid);
      setText("btn-open-connect-top", c.pairOpenConnect);
      setText("pair-already-note", c.pairAlreadyNote);
      setText("pair-invalid-text", c.pairInvalid);
      setText("android-eyebrow", c.androidEyebrow);
      setText("android-heading", c.androidHeading);
      setText("android-desc", c.androidDesc);
      setText("btn-download-android", c.downloadAndroid);
      setText("btn-open-connect-after", c.openConnect);
      setText("step-1", c.step1);
      setText("step-2", c.step2);
      setText("step-3", c.step3);
      setText("link-releases", c.allReleases);

      var btnRo = document.getElementById("lang-ro");
      var btnEn = document.getElementById("lang-en");
      if (btnRo) btnRo.classList.toggle("on", lang === "ro");
      if (btnEn) btnEn.classList.toggle("on", lang === "en");
    }

    var btnRo = document.getElementById("lang-ro");
    var btnEn = document.getElementById("lang-en");
    if (btnRo) btnRo.addEventListener("click", function () { applyLang("ro"); });
    if (btnEn) btnEn.addEventListener("click", function () { applyLang("en"); });

    applyLang(lang);
    loadSameOriginChecksums();
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = {
      RELEASES_BASE: RELEASES_BASE,
      APK_URL: APK_URL,
      WIN_URL: WIN_URL,
      DEB_URL: DEB_URL,
      LINUX_URL: LINUX_URL,
      SHA_URL: SHA_URL,
      parseHashPayload: parseHashPayload,
      parseSha256Sums: parseSha256Sums,
      formatBytes: formatBytes,
      detectPlatform: detectPlatform,
      validateServerUrl: validateServerUrl,
    };
  } else if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", initBrowser);
    } else {
      initBrowser();
    }
  }
})();
