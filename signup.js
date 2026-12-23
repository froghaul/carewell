/* Carewell email sign-up (Brevo form, NO confirm email since 2 Dec 2026 → list "Carewell free fridge page" → the welcome automation emails the page at once).
   Put <div data-cw-signup></div> where the form should go. Optional: data-cw-signup="compact" (no first-name field),
   Country question (30 Nov 2026): Brevo's form only keeps EMAIL + FIRSTNAME, so the answer goes on the end of the first
   name ("Pat ~US"; AU, US, XX = somewhere else) and ~/moneypot/carewell_people.py moves it to CARE_COUNTRY.
   data-direct="0" (hide the "just download it" links).
   10 Dec 2026 (Chris's yes, by email): DOWNLOAD FIRST. A big button downloads the page at once (no email); the email form
   below it is optional. Download clicks are still t.js event d, so the week before/after can be compared. Posts straight to Brevo's form endpoint (CORS allows this site).
   23 Dec 2026: boxes mention 30% off (code CAREWELL30, sent in the day-5 email; see Money pot/Carewell decisions.md). */
(function () {
  var ACTION = 'https://bf0543fd.sibforms.com/serve/MUIFAHeeQCWPRadox94sIWw_gXq8LrXmVdG5wOVy2DLdv8Gk9PmqAKCdpao-ryG52lQVoODGQ7elYdQsCZaDOCmPMOvThBQRTVHubEftaBI9m-d7Sn1GH39AV3cdRJ5Zwb8CbPC_y8vqWNenEiM49f1-jaIUhBnWxFeS93OmQBWufGWImxkurhgqObpzKwSphvknWGF1yw2kYsvcGg==';
  var css = '.cws{display:grid;gap:10px;max-width:520px;margin:14px 0 4px}' +
    '.cws .row{display:grid;gap:10px;grid-template-columns:1fr}' +
    '@media(min-width:560px){.cws .row.two{grid-template-columns:3fr 2fr}}' +
    '.cws label{display:grid;gap:4px;font-weight:700;font-size:.95rem}' +
    '.cws label i{font-style:normal;font-weight:400;color:var(--muted,#5d6b72)}' +
    '.cws input[type=email],.cws input[type=text],.cws select{font:inherit;padding:12px 14px;border-radius:12px;border:2px solid var(--line,#d9ddd5);background:var(--surface,#fff);color:var(--ink,#1d3236);width:100%;box-sizing:border-box}' +
    '.cws input:focus,.cws select:focus{outline:3px solid var(--sun,#f2b544);outline-offset:1px;border-color:var(--teal,#1f6f78)}' +
    '.cws button{font:inherit;font-weight:700;cursor:pointer;justify-self:start;background:var(--teal,#1f6f78);color:#fff;border:0;border-radius:999px;padding:13px 26px}' +
    '.cws button[disabled]{opacity:.6;cursor:wait}' +
    '.cws a.dl{display:inline-block;justify-self:start;background:var(--teal,#1f6f78);color:#fff;font-weight:800;font-size:1.1rem;text-decoration:none;border-radius:999px;padding:15px 30px}' +
    '.cws a.dl:hover{filter:brightness(1.08)}' +
    '.cws .opt{border-top:2px dashed var(--line,#d9ddd5);padding-top:12px;margin-top:6px;display:grid;gap:10px}' +
    '.cws .opt>p{margin:0;font-weight:700}' +
    '.cws.dlfirst button{background:var(--surface,#fff);color:var(--teal,#1f6f78);border:2px solid var(--teal,#1f6f78)}' +
    '.cws .fine{font-size:.9rem;color:var(--muted,#5d6b72);margin:0}' +
    '.cws .fine a{color:var(--teal,#1f6f78)}' +
    '.cws summary{cursor:pointer}' +
    '.cws .hp{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}' +
    '.cws .msg{border-radius:12px;padding:12px 14px;margin:0}' +
    '.cws .msg.err{background:#ffeded;color:#661d1d}' +
    '.cws-done{overflow-wrap:anywhere;background:var(--surface,#fff);border-radius:14px;padding:16px 18px;max-width:520px;margin:14px 0 4px;color:var(--ink,#1d3236)}' +
    '.cws-done b{color:var(--teal,#1f6f78)}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  // 2 Dec 2026: folded away so the email option is clearly the main one; clicks are counted (t.js event d, or e after sign-up).
  var direct = '<details class="fine"><summary>Can\'t use email? Download it instead</summary><p class="fine" style="margin-top:6px"><a href="/free-fridge-emergency-page.pdf" download>Australia (A4)</a> · <a href="/free-fridge-emergency-page-us.pdf" download>US (Letter)</a> · Other countries: <a href="/free-fridge-emergency-page-intl.pdf" download>A4</a> or <a href="/free-fridge-emergency-page-intl-letter.pdf" download>Letter</a></p></details>';

  // A guess from the device's time zone only (no location tracking); the person can change it.
  function guess() {
    var z = ''; try { z = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
    if (/^Australia\//.test(z)) return 'AU';
    if (/^(US\/|America\/(New_York|Detroit|Chicago|Denver|Boise|Phoenix|Los_Angeles|Anchorage|Juneau|Sitka|Nome|Adak|Metlakatla|Yakutat|Menominee|Indiana\/|Indianapolis|Kentucky\/|Louisville|North_Dakota\/)|Pacific\/Honolulu)/.test(z)) return 'US';
    return '';
  }

  // 14 Dec 2026 (Chris's yes, via Duet): optional "Email me a copy" box on the /get/<version>/ download pages.
  // <div data-cw-signup="get" data-country="AU|US|XX"></div>. Email only, same Brevo form and list (welcome + day 2 + day 5).
  // Source: "~GET" in the first name (carewell_people.tidy() turns it into SIGNUP_SOURCE=get) + t.js event g (not s),
  // so /get/ sign-ups are counted apart from the fridge page form.
  function buildGet(box, n) {
    var id = 'cwg' + n, c = (box.getAttribute('data-country') || '').toUpperCase(), btnText = 'Email me a copy';
    box.innerHTML =
      '<form class="cws" novalidate style="margin:0">' +
      '<label for="' + id + 'e">Your email<input id="' + id + 'e" type="email" name="EMAIL" autocomplete="email" required placeholder="you@example.com"></label>' +
      '<div class="hp" aria-hidden="true"><input type="text" name="email_address_check" tabindex="-1" autocomplete="off" value=""></div>' +
      '<input type="hidden" name="locale" value="en">' +
      '<button type="submit">' + btnText + '</button>' +
      '<p class="msg err" role="alert" hidden></p></form>';
    var f = box.querySelector('form'), err = f.querySelector('.msg'), btn = f.querySelector('button');
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var em = f.EMAIL.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) { err.textContent = 'Please check the email address.'; err.hidden = false; f.EMAIL.focus(); return; }
      err.hidden = true; btn.disabled = true; btn.textContent = 'Sending…';
      var fail = function () { btn.disabled = false; btn.textContent = btnText; err.textContent = 'Sorry, that didn\'t go through. Please try again.'; err.hidden = false; };
      var fd = new FormData(f);
      fd.set('FIRSTNAME', ('~GET' + (/^(AU|US|XX)$/.test(c) ? ' ~' + c : '')));
      fetch(ACTION + '?isAjax=1', { method: 'POST', body: fd })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          if (!j || !j.success) return fail();
          if (window.cwTrack) window.cwTrack('g');
          box.innerHTML = '<div class="cws-done" role="status" style="margin:0"><p style="margin:0">Done. It should arrive in a minute (check junk just in case).</p></div>';
        })
        .catch(fail);
    });
  }

  function build(box, n) {
    if (box.getAttribute('data-cw-signup') === 'get') return buildGet(box, n);
    var compact = box.getAttribute('data-cw-signup') === 'compact';
    var app = box.getAttribute('data-cw-signup') === 'app';  // 6 Dec 2026: app waiting list (/app), marks the name ~APP
    var btnText = app ? 'Tell me when it\'s ready' : 'Email me the page';
    var showDirect = box.getAttribute('data-direct') !== '0';
    var id = 'cws' + n;
    var dlFirst = showDirect && !app;
    var PDFS = { AU: ['', 'A4'], US: ['-us', 'US Letter'], XX: ['-intl', 'A4'], '': ['-intl', 'A4'] };
    var emailBits =
      '<div class="row' + (compact ? '' : ' two') + '">' +
      '<label for="' + id + 'e">Your email<input id="' + id + 'e" type="email" name="EMAIL" autocomplete="email" required placeholder="you@example.com"></label>' +
      (compact ? '' : '<label for="' + id + 'n"><span>First name <i>(optional)</i></span><input id="' + id + 'n" type="text" name="FIRSTNAME" maxlength="200" autocomplete="given-name"></label>') +
      '</div>';
    var countryQ = '<label for="' + id + 'c">Where does the person you care for live?<select id="' + id + 'c"><option value="">Please choose</option><option value="AU">Australia</option><option value="US">United States</option><option value="XX">Somewhere else</option></select></label>';
    var hidden = '<div class="hp" aria-hidden="true"><input type="text" name="email_address_check" tabindex="-1" autocomplete="off" value=""></div>' +
      '<input type="hidden" name="locale" value="en">';
    var fine = '<p class="fine">' + (app ? 'We\'ll email you when the app is ready. While you wait, we\'ll send our free fridge emergency page, plus' : 'We\'ll email you the page and a 30% off code for our kits, plus') + ' the odd short note from Ben with tips for carers and offers for our paid kits and printed logbook (posted in Australia only). Unsubscribe any time.</p>';
    if (dlFirst) {
      btnText = 'Email it to me';
      box.innerHTML =
        '<form class="cws dlfirst" novalidate>' + countryQ +
        '<a class="dl" href="/get/intl/">Download the free page</a>' +
        '<p class="fine">Free, no email needed. Other versions: <a href="/get/au/">Australia (A4)</a> · <a href="/get/us/">US (Letter)</a> · <a href="/get/intl/">other countries (A4)</a> or <a href="/get/intl-letter/">Letter</a></p>' +
        '<div class="opt"><p>Or have it emailed, plus a few carer tips and <b>30% off</b> our kits <i style="font-weight:400;font-style:normal;color:var(--muted,#5d6b72)">(optional)</i></p>' +
        emailBits + hidden + '<button type="submit">' + btnText + '</button>' +
        '<p class="msg err" role="alert" hidden></p>' + fine + '</div></form>';
    } else
    box.innerHTML =
      '<form class="cws" novalidate>' +
      '<div class="row' + (compact ? '' : ' two') + '">' +
      '<label for="' + id + 'e">Your email<input id="' + id + 'e" type="email" name="EMAIL" autocomplete="email" required placeholder="you@example.com"></label>' +
      (compact ? '' : '<label for="' + id + 'n"><span>First name <i>(optional)</i></span><input id="' + id + 'n" type="text" name="FIRSTNAME" maxlength="200" autocomplete="given-name"></label>') +
      '</div>' +
      '<label for="' + id + 'c">Where does the person you care for live?<select id="' + id + 'c"><option value="">Please choose</option><option value="AU">Australia</option><option value="US">United States</option><option value="XX">Somewhere else</option></select></label>' +
      '<div class="hp" aria-hidden="true"><input type="text" name="email_address_check" tabindex="-1" autocomplete="off" value=""></div>' +
      '<input type="hidden" name="locale" value="en">' +
      '<button type="submit">' + btnText + '</button>' +
      '<p class="msg err" role="alert" hidden></p>' +
      '<p class="fine">' + (app ? 'We\'ll email you when the app is ready. While you wait, we\'ll send our free fridge emergency page, plus' : 'We\'ll email you the page and a 30% off code for our kits, plus') + ' the odd short note from Ben with tips for carers and offers for our paid kits and printed logbook (posted in Australia only). Unsubscribe any time.</p>' +
      (showDirect ? direct : '') +
      '</form>';
    var sel = box.querySelector('select'); sel.value = guess();
    var dl = box.querySelector('a.dl');
    if (dl) {
      var setDl = function () { var p = PDFS[sel.value] || PDFS['']; dl.href = '/get/' + ({'': 'au', '-us': 'us', '-intl': 'intl'}[p[0]] || 'intl') + '/'; dl.textContent = 'Download the free page (' + p[1] + ')'; };
      sel.addEventListener('change', setDl); setDl();
      // 12 Dec 2026: Download now goes to the /get/<version>/ counter page (counts it, starts the PDF, shows phone tips + kit offer).
    }
    var f = box.querySelector('form'), err = f.querySelector('.msg'), btn = f.querySelector('button');
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var em = f.EMAIL.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) { err.textContent = 'Please check the email address.'; err.hidden = false; f.EMAIL.focus(); return; }
      err.hidden = true; btn.disabled = true; btn.textContent = 'Sending…';
      var fail = function () {
        btn.disabled = false; btn.textContent = btnText;
        err.innerHTML = 'Sorry, that didn\'t go through. Please try again, or <a href="/free-fridge-emergency-page' + pdf[0] + '.pdf" download>download the page here</a>.';
        err.hidden = false;
      };
      var fd = new FormData(f), c = sel.value, nm = String(fd.get('FIRSTNAME') || '').replace(/~/g, '').trim().slice(0, 190);
      var mark = (app ? ' ~APP' : '') + (c ? ' ~' + c : '');
      fd.set('FIRSTNAME', (nm + mark).trim());
      try { if (c) localStorage.setItem('cw_country', c); else localStorage.removeItem('cw_country'); } catch (x) {}
      var pdf = c === 'US' ? ['-us', 'US Letter'] : c === 'AU' ? ['', 'A4'] : ['-intl', 'A4'];
      fetch(ACTION + '?isAjax=1', { method: 'POST', body: fd })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          if (!j || !j.success) return fail();
          if (window.cwTrack) window.cwTrack('s');
          if (app) { box.innerHTML = '<div class="cws-done" role="status"><p style="margin:0 0 6px"><b>You\'re on the list.</b></p><p style="margin:0">We\'ll email ' + em.replace(/[<>&"]/g, '') + ' when the app is ready. Our free fridge emergency page is on its way now too (look in Spam or Promotions if it isn\'t there soon).</p></div>'; return; }
          box.innerHTML = '<div class="cws-done" role="status"><p style="margin:0 0 6px"><b>Done: it\'s on its way.</b></p>' +
            '<p style="margin:0">We\'ve emailed the fridge page to ' + em.replace(/[<>&"]/g, '') + '. ' +
            'If it isn\'t there in a few minutes, look in Spam or Promotions.</p>' + (showDirect ? '<p class="fine" style="margin-top:10px"><a href="/free-fridge-emergency-page' + pdf[0] + '.pdf" download>Download it now anyway (' + pdf[1] + ')</a></p>' : '') + '</div>';
        })
        .catch(fail);
    });
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('.cws a[href$=".pdf"], .cws-done a[href$=".pdf"]');
    if (a && window.cwTrack) window.cwTrack(a.closest('.cws-done') ? 'e' : 'd');
  });
  function init() { var b = document.querySelectorAll('[data-cw-signup]'); for (var i = 0; i < b.length; i++) build(b[i], i); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
