/* Aditya Transport website chat assistant. Talks to the LR Desk script (action "chat"). No keys here. */
(function () {
  "use strict";
  if (window.__atChat) return; window.__atChat = 1;
  var API = "https://script.google.com/macros/s/AKfycbzSpHDJ2-i3b35geMmvIl3z8ZbAuBX0q1aK67kpYssWdmNwEsm7xXbnmhusUfHM33Ae/exec";
  var WA = "918007500060";
  /* Google reCAPTCHA v3 site key (public). The secret key stays in the LR Desk script. */
  var RC_SITE = "6Lfi2UAuAAAAANin1NaG7kan-qmaR9_Gv2otRGXy", rcLoaded = false;
  function rcLoad() { if (!RC_SITE || rcLoaded) return; rcLoaded = true; var s = document.createElement("script"); s.src = "https://www.google.com/recaptcha/api.js?render=" + encodeURIComponent(RC_SITE); s.async = true; document.head.appendChild(s); }
  function rcToken(action) {
    return new Promise(function (res) {
      if (!RC_SITE) return res(""); rcLoad(); var n = 0;
      function run() { try { grecaptcha.ready(function () { grecaptcha.execute(RC_SITE, { action: action }).then(res, function () { res(""); }); }); } catch (e) { res(""); } }
      var t = setInterval(function () { if (window.grecaptcha && grecaptcha.ready) { clearInterval(t); run(); } else if (++n > 40) { clearInterval(t); res(""); } }, 100);
    });
  }
  var MR = /^mr/i.test(document.documentElement.lang || "");
  var T = MR ? {
    title: "आदित्य ट्रान्सपोर्ट", sub: "ऑनलाइन", help: "मदत हवी आहे का?", open: "चॅट उघडा", close: "बंद करा",
    hi: "नमस्कार! मी आदित्य ट्रान्सपोर्टचा सहाय्यक आहे. बुकिंग, ट्रॅकिंग, वाहने आणि मालाबद्दल विचारा.",
    ph: "तुमचा प्रश्न लिहा", send: "पाठवा", wa: "WhatsApp वर बोला", wait: "लिहीत आहे",
    note: "मी AI आहे आणि माझ्याकडून चुका होऊ शकतात.",
    err: "माफ करा, आत्ता उत्तर देता आले नाही. कृपया WhatsApp वर संपर्क साधा.",
    wamsg: "नमस्कार, मला आदित्य ट्रान्सपोर्टकडून माहिती हवी आहे.",
    leadT:"चॅट सुरू करण्यापूर्वी",leadP:"आवश्यक असल्यास आम्ही तुमच्याशी संपर्क साधू. तुमचा ईमेल किंवा मोबाईल नंबर द्या.",lname:"नाव (ऐच्छिक)",lcon:"ईमेल किंवा मोबाईल नंबर",start:"चॅट सुरू करा",bad:"कृपया योग्य ईमेल किंवा 10 अंकी मोबाईल नंबर टाका.",lnote:"ही माहिती फक्त तुमच्या चौकशीला उत्तर देण्यासाठी वापरली जाईल.",
    chips: ["भाड्याचा अंदाज कसा मिळेल?", "माझा माल कसा ट्रॅक करायचा?", "कोणती वाहने उपलब्ध आहेत?", "पार्ट लोडची चौकशी"]
  } : {
    title: "Aditya Transport", sub: "Online", help: "Do you need help?", open: "Open chat", close: "Close chat",
    hi: "Hello! I am the Aditya Transport assistant. Ask me about booking, tracking, vehicles and materials.",
    ph: "Type your question", send: "Send", wa: "Talk to us on WhatsApp", wait: "Typing",
    note: "I am an AI and I can make mistakes.",
    err: "Sorry, I cannot answer right now. Please contact us on WhatsApp.",
    wamsg: "Hello, I would like some information from Aditya Transport.",
    leadT:"Before we start",leadP:"So that we can reach you if needed, please share your email or mobile number.",lname:"Name (optional)",lcon:"Email or mobile number",start:"Start chat",bad:"Please enter a valid email or a 10-digit mobile number.",lnote:"We use this only to reply about your enquiry.",
    chips: ["How do I get a rate estimate?", "How do I track my shipment?", "Which vehicles do you have?", "Part load enquiry"]
  };
  var sid = "";
  try { sid = sessionStorage.getItem("at-chat-sid") || ""; } catch (e) {}
  if (!sid) { sid = "s" + Math.random().toString(36).slice(2, 12) + Date.now().toString(36); try { sessionStorage.setItem("at-chat-sid", sid); } catch (e) {} }
  var hasLead = false; try { hasLead = !!(localStorage.getItem("at-chat-lead") || sessionStorage.getItem("at-chat-lead")); } catch (e) {}
  var hist = [];
  try { hist = JSON.parse(sessionStorage.getItem("at-chat-h") || "[]") || []; } catch (e) { hist = []; }
  function save() { try { sessionStorage.setItem("at-chat-h", JSON.stringify(hist.slice(-20))); } catch (e) {} }

  var css = ".atc,.atc *{box-sizing:border-box}" +
    ".atc{--c-ac:#1f7fc0;--c-bg:#fff;--c-ink:#0b1f3a;--c-mut:#5a6b82;--c-line:#dce6f2;--c-me:#1f7fc0;--c-bot:#eef4fb;position:fixed;right:18px;bottom:18px;z-index:70;font-family:Inter,system-ui,-apple-system,'Segoe UI',Roboto,'Noto Sans Devanagari',sans-serif;font-size:15px;line-height:1.45;color:var(--c-ink)}" +
    "html[data-theme=dark] .atc{--c-bg:#0f2a4a;--c-ink:#e9f1fa;--c-mut:#a9bcd3;--c-line:rgba(159,214,245,.2);--c-me:#2a8fd6;--c-bot:#173a63}" +
    ".atc-fab{height:58px;border-radius:999px;border:0;background:var(--c-ac);color:#fff;cursor:pointer;display:flex;align-items:center;gap:10px;padding:0 20px 0 9px;font:inherit;font-weight:700;font-size:15px;box-shadow:0 8px 24px rgba(11,31,58,.35);transition:transform .2s}" +
    ".atc-fab .av{position:relative;width:40px;height:40px;border-radius:50%;background:#fff;color:var(--c-ac);display:flex;align-items:center;justify-content:center;flex:none}.atc-fab .av svg{width:26px;height:26px}.atc-fab .av:after{content:\"\";position:absolute;right:-1px;bottom:0;width:12px;height:12px;border-radius:50%;background:#25d366;border:2px solid var(--c-ac)}" +
    ".atc.open .atc-fab{padding:0 9px}.atc.open .atc-fab .tx{display:none}" +
    ".atc-fab:hover{transform:scale(1.07)}.atc-fab:focus-visible,.atc button:focus-visible,.atc a:focus-visible,.atc textarea:focus-visible{outline:3px solid #f5b324;outline-offset:2px}" +
    "" +
    ".atc-p{position:absolute;right:0;bottom:70px;width:370px;max-width:calc(100vw - 24px);height:min(560px,calc(100vh - 110px));display:none;flex-direction:column;background:var(--c-bg);border:1px solid var(--c-line);border-radius:18px;box-shadow:0 18px 50px rgba(11,31,58,.35);overflow:hidden}" +
    ".atc.open .atc-p{display:flex;animation:atcin .22s ease-out}@keyframes atcin{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}" +
    ".atc-h{display:flex;align-items:center;gap:10px;padding:12px 14px;background:#0b1f3a;color:#fff}" +
    ".atc-on{display:inline-block;width:9px;height:9px;border-radius:50%;background:#25d366;margin-right:6px;box-shadow:0 0 0 0 rgba(37,211,102,.6);animation:atcp 2s infinite;vertical-align:baseline}@keyframes atcp{0%{box-shadow:0 0 0 0 rgba(37,211,102,.6)}70%{box-shadow:0 0 0 7px rgba(37,211,102,0)}100%{box-shadow:0 0 0 0 rgba(37,211,102,0)}}" +
    ".atc-lg{height:38px;width:auto;flex:none;display:block}" +
    ".atc-av{width:36px;height:36px;border-radius:50%;background:#1f7fc0;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:13px;flex:none}" +
    ".atc-h b{display:block;font-size:15px;line-height:1.2}.atc-h span.s{display:block;font-size:12px;color:#9fd6f5}" +
    ".atc-h .sp{flex:1}.atc-x{background:transparent;border:0;color:#fff;cursor:pointer;font-size:24px;line-height:1;padding:4px 8px;border-radius:8px}.atc-x:hover{background:rgba(255,255,255,.12)}" +
    ".atc-m{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:10px;scroll-behavior:smooth}" +
    ".atc-b{max-width:86%;padding:9px 12px;border-radius:14px;white-space:pre-wrap;word-wrap:break-word;overflow-wrap:anywhere}" +
    ".atc-b.bot{background:var(--c-bot);align-self:flex-start;border-bottom-left-radius:4px}.atc-b.me{background:var(--c-me);color:#fff;align-self:flex-end;border-bottom-right-radius:4px}" +
    ".atc-b a{color:inherit;text-decoration:underline;font-weight:600}" +
    ".atc-ch{display:flex;flex-wrap:wrap;gap:7px;padding:0 14px 10px}.atc-ch button{border:1px solid var(--c-ac);background:transparent;color:var(--c-ac);border-radius:999px;padding:6px 12px;font:inherit;font-size:13.5px;cursor:pointer}.atc-ch button:hover{background:var(--c-ac);color:#fff}" +
    ".atc-dots{display:inline-flex;gap:4px;align-items:center;height:14px}.atc-dots i{width:6px;height:6px;border-radius:50%;background:var(--c-mut);animation:atcd 1s infinite}.atc-dots i:nth-child(2){animation-delay:.15s}.atc-dots i:nth-child(3){animation-delay:.3s}@keyframes atcd{0%,60%,100%{opacity:.3;transform:none}30%{opacity:1;transform:translateY(-3px)}}" +
    ".atc-wa{display:none;align-items:center;justify-content:center;gap:8px;margin:0 14px 8px;padding:9px 12px;border-radius:12px;background:#25d366;color:#073b1a;font-weight:700;text-decoration:none;font-size:14.5px}.atc.wa .atc-wa{display:flex}.atc.lead .atc-wa{display:none!important}.atc-wa:hover{filter:brightness(.95)}.atc-wa svg{width:18px;height:18px}" +
    ".atc-f{display:flex;gap:8px;padding:0 14px 8px;align-items:flex-end}.atc-f textarea{flex:1;resize:none;border:1px solid var(--c-line);background:var(--c-bg);color:var(--c-ink);border-radius:12px;padding:9px 11px;font:inherit;max-height:96px;min-height:40px}" +
    ".atc-f button{border:0;background:var(--c-ac);color:#fff;border-radius:12px;padding:0 16px;height:40px;font:inherit;font-weight:700;cursor:pointer}.atc-f button:disabled{opacity:.5;cursor:default}" +
    ".atc-lead{flex:1;overflow-y:auto;padding:18px 16px;display:none;flex-direction:column;gap:10px}.atc.lead .atc-lead{display:flex}.atc.lead .atc-m,.atc.lead .atc-ch,.atc.lead .atc-f,.atc.lead .atc-n{display:none}" +
    ".atc-lead h3{margin:0;font-size:17px}.atc-lead p{margin:0;color:var(--c-mut);font-size:14px}.atc-lead label{font-size:13px;color:var(--c-mut);font-weight:600;display:block;margin-bottom:4px}.atc-lead input{width:100%;border:1px solid var(--c-line);background:var(--c-bg);color:var(--c-ink);border-radius:12px;padding:10px 12px;font:inherit}.atc-lead .hp{position:absolute;left:-9999px;width:1px;height:1px;opacity:0}.atc-lead button{border:0;background:var(--c-ac);color:#fff;border-radius:12px;height:44px;font:inherit;font-weight:700;cursor:pointer}.atc-lead .er{color:#c0392b;font-size:13px;min-height:18px}.atc-lead small{color:var(--c-mut);font-size:12px}" +
    ".atc-n{padding:0 14px 10px;font-size:11.5px;color:var(--c-mut)}" +
    "@media(max-width:520px){.atc-fab{padding:0 9px}.atc-fab .tx{display:none}.atc{right:12px;bottom:12px}.atc-p{position:fixed;right:8px;left:8px;bottom:8px;width:auto;max-width:none;height:calc(100dvh - 24px);max-height:640px}.atc.open .atc-fab{display:none}}" +
    "@media(prefers-reduced-motion:reduce){.atc *{animation:none!important;transition:none!important}}";
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  var WAICON = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.2 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.6-4-4.7-4.2-.1-.2-1.100-1.500-1.100-2.800 0-1.400.7-2 1-2.300.2-.3.500-.3.700-.3h.5c.2 0 .4 0 .6.500l.8 2c.1.200.1.300 0 .5l-.3.400-.4.400c-.1.200-.3.300-.1.600.2.300.8 1.300 1.700 2 1.100 1 2.100 1.300 2.400 1.400.3.100.5.100.6-.1l.9-1.100c.2-.3.400-.2.700-.1l1.900.9c.3.100.5.200.5.300.1.200.1.800-.100 1.400z"/></svg>';
  var root = document.createElement("div"); root.className = "atc";
  root.innerHTML = '<div class="atc-p" role="dialog" aria-label="' + T.title + '"><div class="atc-h"><img class="atc-lg" src="/images/logo-white.png" alt="" width="46" height="38"><div><b>' + T.title + '</b><span class="s"><i class="atc-on"></i>' + T.sub + '</span></div><span class="sp"></span><button class="atc-x" type="button" aria-label="' + T.close + '">&times;</button></div>' +
    '<form class="atc-lead" novalidate><h3>' + T.leadT + '</h3><p>' + T.leadP + '</p><div><label for="atc-n">' + T.lname + '</label><input id="atc-n" name="name" maxlength="60" autocomplete="name"></div><div><label for="atc-c">' + T.lcon + '</label><input id="atc-c" name="contact" maxlength="120" autocomplete="email tel" required></div><input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true"><div class="er" role="alert"></div><button type="submit">' + T.start + '</button><small>' + T.lnote + '</small></form>' +
    '<div class="atc-m" aria-live="polite"></div><div class="atc-ch"></div>' +
    '<a class="atc-wa" target="_blank" rel="noopener" href="https://wa.me/' + WA + '?text=' + encodeURIComponent(T.wamsg) + '">' + WAICON + T.wa + '</a>' +
    '<form class="atc-f"><textarea rows="1" maxlength="500" placeholder="' + T.ph + '" aria-label="' + T.ph + '"></textarea><button type="submit">' + T.send + '</button></form><div class="atc-n">' + T.note + '</div></div>' +
    '<button class="atc-fab" type="button" aria-label="' + T.open + '"><span class="av"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v2.5"/><circle cx="12" cy="2.6" r="1" fill="currentColor"/><rect x="5" y="5.5" width="14" height="11" rx="4"/><path d="M3 10v3M21 10v3"/><circle cx="9.2" cy="10.2" r="1.1" fill="currentColor" stroke="none"/><circle cx="14.8" cy="10.2" r="1.1" fill="currentColor" stroke="none"/><path d="M9.3 13.2c1.6 1.3 3.8 1.3 5.4 0"/><path d="M8 16.5v2.2c0 .8.7 1.3 1.4 1.1L12 18.7l2.600 1.100c.7.200 1.400-.300 1.400-1.100v-2.200"/></svg></span><span class="tx">' + T.help + '</span></button>';
  document.body.appendChild(root);
  var lead = root.querySelector(".atc-lead"), box = root.querySelector(".atc-m"), chips = root.querySelector(".atc-ch"), form = root.querySelector(".atc-f"), ta = form.querySelector("textarea"), btn = form.querySelector("button"), fab = root.querySelector(".atc-fab");
  var busy = false, waOn = false;
  function showWa() { waOn = true; root.classList.add("wa"); box.scrollTop = box.scrollHeight; }

  function linkify(el, text) {
    var re = /((?:https?:\/\/)?(?:www\.)?adityatransport\.com[^\s)]*|\b[\w.+-]+@adityatransport\.com\b|\b8007500060\b)/g, last = 0, m;
    while ((m = re.exec(text))) {
      el.appendChild(document.createTextNode(text.slice(last, m.index)));
      var s = m[0].replace(/[.,;:!?]+$/, ""), a = document.createElement("a");
      if (/@/.test(s)) a.href = "mailto:" + s; else if (/^\d+$/.test(s)) a.href = "tel:+91" + s; else { a.href = /^https?:/.test(s) ? s : "https://" + s.replace(/^\/+/, ""); if (!/adityatransport\.com\/?[#\/]/.test(a.href) && !/adityatransport\.com\/?$/.test(a.href)) a.target = "_blank"; }
      a.rel = "noopener"; a.textContent = s; el.appendChild(a);
      last = m.index + s.length; re.lastIndex = last;
    }
    el.appendChild(document.createTextNode(text.slice(last)));
  }
  function add(role, text) {
    var d = document.createElement("div"); d.className = "atc-b " + (role === "user" ? "me" : "bot");
    if (role === "user") d.textContent = text; else linkify(d, text);
    box.appendChild(d); box.scrollTop = box.scrollHeight; return d;
  }
  function render() { box.innerHTML = ""; add("assistant", T.hi); hist.forEach(function (h) { add(h.role, h.text); }); chips.style.display = hist.length ? "none" : "flex"; }
  T.chips.forEach(function (c) { var b = document.createElement("button"); b.type = "button"; b.textContent = c; b.onclick = function () { ask(c); }; chips.appendChild(b); });

  function ask(text) {
    text = String(text || "").replace(/\s+/g, " ").trim().slice(0, 500);
    if (!text || busy) return;
    busy = true; btn.disabled = true; chips.style.display = "none";
    hist.push({ role: "user", text: text }); save(); add("user", text); ta.value = ""; ta.style.height = "auto";
    var wait = document.createElement("div"); wait.className = "atc-b bot"; wait.setAttribute("aria-label", T.wait); wait.innerHTML = '<span class="atc-dots"><i></i><i></i><i></i></span>'; box.appendChild(wait); box.scrollTop = box.scrollHeight;
    var ctl = window.AbortController ? new AbortController() : null, to = setTimeout(function () { if (ctl) ctl.abort(); }, 30000);
    rcToken("chat").then(function (rc) {
      return fetch(API, { method: "POST", body: JSON.stringify({ action: "chat", sid: sid, rc: rc, lang: MR ? "mr" : "en", messages: hist.slice(-8) }), signal: ctl ? ctl.signal : undefined });
    })
      .then(function (r) { return r.json(); })
      .then(function (j) { var ok = j && j.ok && j.reply; done(ok ? j.reply : T.err, ok, !ok || j.wa); })
      .catch(function () { done(T.err, false, true); });
    function done(reply, ok, wa) {
      clearTimeout(to); wait.remove(); add("assistant", reply); if (wa) showWa();
      if (ok) { hist.push({ role: "assistant", text: reply }); save(); } else { hist.pop(); save(); }
      busy = false; btn.disabled = false; ta.focus();
    }
  }
  function startChat() { root.classList.remove("lead"); render(); setTimeout(function () { ta.focus(); }, 60); }
  lead.addEventListener("submit", function (e) {
    e.preventDefault();
    var v = lead.elements.contact.value.trim(), er = lead.querySelector(".er"), digits = v.replace(/\D/g, "");
    if (digits.length === 12 && digits.indexOf("91") === 0) digits = digits.slice(2); else if (digits.length === 11 && digits.charAt(0) === "0") digits = digits.slice(1);
    var isMail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v), isMob = !isMail && /^[6-9]\d{9}$/.test(digits);
    if (!isMail && !isMob) { er.textContent = T.bad; lead.elements.contact.focus(); return; }
    er.textContent = ""; var b = lead.querySelector("button"); b.disabled = true;
    var ctl = window.AbortController ? new AbortController() : null, to = setTimeout(function () { if (ctl) ctl.abort(); }, 12000);
    function go() { clearTimeout(to); try { localStorage.setItem("at-chat-lead", "1"); } catch (e) { try { sessionStorage.setItem("at-chat-lead", "1"); } catch (e2) {} } hasLead = true; b.disabled = false; startChat(); }
    rcToken("chat_lead").then(function (rc) {
      fetch(API, { method: "POST", body: JSON.stringify({ action: "chatLead", sid: sid, rc: rc, lang: MR ? "mr" : "en", name: lead.elements.name.value.trim(), email: isMail ? v : "", mobile: isMob ? digits : "", website: lead.elements.website.value }), signal: ctl ? ctl.signal : undefined }).then(go, go);
    });
  });
  form.addEventListener("submit", function (e) { e.preventDefault(); ask(ta.value); });
  ta.addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); ask(ta.value); } });
  ta.addEventListener("input", function () { ta.style.height = "auto"; ta.style.height = Math.min(96, ta.scrollHeight) + "px"; });
  function open(v) { root.classList.toggle("open", v); if (v) rcLoad(); fab.setAttribute("aria-expanded", v ? "true" : "false"); if (v) { if (!hasLead) { root.classList.add("lead"); setTimeout(function () { lead.elements.contact.focus(); }, 60); return; } if (!box.children.length) render(); setTimeout(function () { ta.focus(); box.scrollTop = box.scrollHeight; }, 60); } else fab.focus(); }
  fab.onclick = function () { open(true); };
  root.querySelector(".atc-x").onclick = function () { open(false); };
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && root.classList.contains("open")) open(false); });
  window.addEventListener("at-open-chat", function () { open(true); });
})();
