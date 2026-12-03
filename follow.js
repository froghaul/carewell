// "Follow Carewell" row at the top of the site footer (3 Dec 2026, Chris: "Yes make the links on the page").
// One file for every page: add or remove an account here. Instagram left out (account disabled 2 Dec 2026).
(function () {
  var L = [
    ['Facebook', 'https://www.facebook.com/carewellkits', '<path d="M14 8h3V4h-3c-2.8 0-4 1.8-4 4.2V10H7v4h3v7h4v-7h3l1-4h-4V8.6c0-.4.2-.6.6-.6z"/>'],
    ['YouTube', 'https://www.youtube.com/@carewellkits', '<path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8zM10 15V9l5.2 3z"/>'],
    ['TikTok', 'https://www.tiktok.com/@carewellkits', '<path d="M16.5 3c.4 2.3 1.8 3.8 4 4v3.3c-1.5 0-2.9-.4-4-1.1v6.3A5.5 5.5 0 1 1 11 10v3.4a2.2 2.2 0 1 0 2.2 2.2V3z"/>'],
    ['Pinterest', 'https://www.pinterest.com/carewellkits/', '<path d="M12 2a10 10 0 0 0-3.6 19.3c-.1-.8-.2-2 0-2.9l1.2-5s-.3-.6-.3-1.5c0-1.4.8-2.4 1.8-2.4.9 0 1.3.6 1.3 1.4 0 .9-.5 2.1-.8 3.3-.2 1 .5 1.8 1.5 1.8 1.8 0 3.1-1.9 3.1-4.6 0-2.4-1.7-4.1-4.2-4.1-2.9 0-4.6 2.2-4.6 4.4 0 .9.3 1.8.8 2.3.1.1.1.2.1.3l-.3 1.2c0 .2-.2.2-.4.1-1.3-.6-2.1-2.5-2.1-4 0-3.3 2.4-6.3 6.9-6.3 3.6 0 6.4 2.6 6.4 6 0 3.6-2.2 6.4-5.4 6.4-1 0-2-.5-2.4-1.2l-.6 2.5c-.2.9-.9 2.1-1.3 2.8A10 10 0 1 0 12 2z"/>']
  ];
  function add() {
    var f = document.querySelector('footer.site') || [].slice.call(document.querySelectorAll('footer')).pop();
    if (!f || f.querySelector('.cw-follow')) return;
    var d = document.createElement('div');
    d.className = 'cw-follow';
    d.style.cssText = 'display:flex;flex-wrap:wrap;align-items:center;gap:10px 14px;margin:0 0 14px';
    var h = '<b style="margin-right:2px">Follow Carewell:</b>';
    L.forEach(function (x) {
      h += '<a href="' + x[1] + '" target="_blank" rel="noopener" aria-label="Carewell Kits on ' + x[0] + '" ' +
        'style="display:inline-flex;align-items:center;gap:6px;color:#1f6f78;text-decoration:none;font-weight:600">' +
        '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">' + x[2] + '</svg>' + x[0] + '</a>';
    });
    d.innerHTML = h;
    f.insertBefore(d, f.firstChild);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', add); else add();
})();
