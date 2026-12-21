/* Carewell visit tracking (29 Nov 2026). No cookies, no personal data, nothing sent anywhere new.
   - Works out where a visitor came from: the ?s= tag on our post links (e.g. ?s=fb-k3x9 = Facebook, post k3x9),
     else the site they came from (facebook.com -> fb, youtube.com -> yt, ...), else "direct".
     Remembered in this browser for 30 days (localStorage), so a sign-up days later still counts for the post.
   - Records an event by loading a tiny hidden page /t/<event>/<source>/ that carries the same Cloudflare
     Web Analytics beacon as every page, so the counts show up in the analytics we already have:
       v = arrived from a post or another site   s = sign-up form sent   c = sign-up confirmed (/free/)
       d = page downloaded without the email form   e = downloaded from the "check your inbox" message after the form
       b = clicked through to a shop (Payhip, Etsy, Lulu)
       21 Dec 2026: shop links now go via /go/?to=<shop link>&s=<source>, a real page that records b and moves on after 1.3 s
       (the old 0.6 s wait before leaving the site was too short: no shop click was ever recorded).
   The nightly scoreboard (carewell-agent/post_stats.py) turns these into visits, sign-ups and shop clicks per platform and post. */
(function () {
  if (location.pathname.indexOf('/t/') === 0) return;
  var KEY = 'cw_src', DAY = 864e5;
  var clean = function (x) { return String(x || '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 40); };
  function fromReferrer() {
    var r = document.referrer, h;
    if (!r) return '';
    try { h = new URL(r).hostname.toLowerCase(); } catch (e) { return ''; }
    if (/(^|\.)carewellkits\.com$/.test(h)) return '';
    var map = [[/facebook\.com$|^fb\.me$|messenger\.com$/, 'fb'], [/instagram\.com$/, 'ig'], [/youtube\.com$|youtu\.be$/, 'yt'],
               [/pinterest\./, 'pin'], [/tiktok\.com$/, 'tt'], [/google\./, 'google'], [/bing\.com$|duckduckgo\.com$|yahoo\./, 'search'],
               [/etsy\.com$/, 'etsy'], [/payhip\.com$/, 'payhip'], [/mail\.|outlook\.|brevo|sendibt|sibforms/, 'email']];
    for (var i = 0; i < map.length; i++) if (map[i][0].test(h)) return map[i][1];
    return 'other';
  }
  function ping(path) {
    var f = document.createElement('iframe');
    f.src = '/t/' + path + '/'; f.setAttribute('aria-hidden', 'true'); f.tabIndex = -1;
    f.style.cssText = 'position:absolute;width:1px;height:1px;left:-9999px;border:0;visibility:hidden';
    (document.body || document.documentElement).appendChild(f);
  }
  var q = new URLSearchParams(location.search);
  var tag = clean(q.get('s') || q.get('utm_source')), ref = fromReferrer(), now = Date.now(), saved = null;
  try { saved = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
  if (saved && now - saved.t > 30 * DAY) saved = null;
  var arrived = tag || ref;
  if (arrived) {
    saved = { s: arrived, t: now };
    try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) {}
  }
  var src = (saved && saved.s) || 'direct';
  // 13 Dec 2026: the /get/ download pages often open in a NEW browser (Facebook's in-app browser hands them to Chrome),
  // which doesn't share localStorage, so the source used to be lost (downloads showed as plain "fb" + a fake arrival).
  // Links to /get/ now carry the source as ?s= (see the click handler below); on /get/ that is not a new arrival.
  var onGet = /^\/(get|go)\//.test(location.pathname);
  var go = function () {
    if (arrived && !(onGet && q.get('s'))) ping('v/' + src);
    if (/^\/free\/?/.test(location.pathname)) ping('c/' + src);
    if (/^\/go\//.test(location.pathname)) {   // 21 Dec 2026: shop click counter page
      var sm = /^https:\/\/(?:[a-z0-9-]+\.)*(payhip|etsy|lulu)\.com\//i.exec(q.get('to') || '');
      if (sm) ping('b/' + src + '/' + sm[1].toLowerCase());
    }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();

  window.cwTrack = function (ev) { ping(clean(ev) + '/' + src); };

  // Shop click-throughs: record, then follow the link a moment later so the record has time to go out.
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || /^\/go\//.test(location.pathname)) return;   // the /go/ page's own link goes straight to the shop
    if (a.host === location.host && /^\/get\//.test(a.pathname) && src !== 'direct') {   // carry the source to the download page
      try { var u = new URL(a.href); u.searchParams.set('s', src); a.href = u.toString(); } catch (er) {}
      return;
    }
    var m = /^https?:\/\/(?:[a-z0-9-]+\.)*(payhip\.com|etsy\.com|lulu\.com)\//i.exec(a.href);
    if (!m) return;
    // Send the click through /go/, which records it while the visitor is still on our site, then opens the shop.
    a.href = '/go/?to=' + encodeURIComponent(a.href) + '&s=' + encodeURIComponent(src);
  }, true);
})();
