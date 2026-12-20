(function () {
  'use strict';

  var pageLoadedAt = Date.now();

  function sendEvent(path, title) {
    if (!path) return;
    var attempts = 0;

    function dispatch() {
      if (window.goatcounter && typeof window.goatcounter.count === 'function') {
        window.goatcounter.count({
          path: path,
          title: title || path,
          event: true
        });
        return;
      }
      if (attempts < 15) {
        attempts += 1;
        setTimeout(dispatch, 200);
      }
    }

    dispatch();
  }

  function cleanSlug(str) {
    return (str || '')
      .toLowerCase()
      .replace(/^#?(tab-|panel-)/, '')
      .replace(/[^a-z0-9/_-]+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  function trimText(el, maxLen) {
    var txt = (el && (el.textContent || el.getAttribute('title') || el.getAttribute('aria-label')) || '')
      .replace(/\s+/g, ' ')
      .trim();
    if (!txt) return '';
    return txt.length > maxLen ? txt.slice(0, maxLen) : txt;
  }

  // 1. Click tracking (theme toggle, benchmark tabs, section nav, papers, CTAs, outbound links)
  document.addEventListener('click', function (e) {
    var target = e.target;
    if (!target || !target.closest) return;

    // Theme toggle button
    var themeBtn = target.closest('#theme-toggle');
    if (themeBtn) {
      // Inline script updates data-theme synchronously; defer a tick so we read the resulting theme
      setTimeout(function () {
        var theme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
        sendEvent('click/theme/' + theme, 'Theme: ' + theme);
      }, 0);
      return;
    }

    // Benchmark tabs
    var tabBtn = target.closest('.bench-tab');
    if (tabBtn) {
      var tabSlug = cleanSlug(tabBtn.id || trimText(tabBtn, 40)) || 'tab';
      sendEvent('click/tab/' + tabSlug, 'Benchmark tab: ' + (trimText(tabBtn, 60) || tabSlug));
      return;
    }

    var link = target.closest('a[href]');
    if (!link) return;

    var rawHref = link.getAttribute('href') || '';

    // Section navigation & brand link
    if (link.closest('.site-nav') || link.classList.contains('brand-mark')) {
      var hashPart = rawHref.indexOf('#') !== -1 ? rawHref.slice(rawHref.indexOf('#') + 1) : '';
      var navSlug = cleanSlug(hashPart) || 'home';
      sendEvent('click/nav/' + navSlug, 'Nav: ' + (trimText(link, 60) || navSlug));
      return;
    }

    // Email CTA
    if (rawHref.indexOf('mailto:') === 0) {
      sendEvent('click/cta/email', 'CTA: Email');
      return;
    }

    // Paper card outbound links
    if (link.classList.contains('paper-link')) {
      var card = link.closest('.paper-card');
      var titleEl = card ? card.querySelector('.paper-title') : null;
      var paperTitle = trimText(titleEl, 80) || trimText(link, 80);
      var paperSlug = cleanSlug(paperTitle) || 'paper';
      sendEvent('click/paper/' + paperSlug, 'Paper: ' + paperTitle);
      return;
    }

    // Other outbound links (e.g. dossier arXiv / Hugging Face links)
    if (/^https?:\/\//i.test(rawHref)) {
      try {
        var parsed = new URL(rawHref, window.location.href);
        if (parsed.hostname && parsed.hostname !== window.location.hostname) {
          var host = parsed.hostname.replace(/^www\./, '').toLowerCase();
          var label = trimText(link, 80) || parsed.href;
          sendEvent('click/outbound/' + host, 'Outbound: ' + label);
        }
      } catch (err) {
        // Ignore malformed URLs
      }
    }
  });

  // 2. Read-depth signal (75% of #main + at least 5s dwell)
  var isNotFound = !!document.getElementById('not-found-page');
  var mainEl = !isNotFound ? document.getElementById('main') : null;
  if (mainEl) {
    var readTracked = false;
    var minDwellMs = 5000;

    function checkReadDepth() {
      if (readTracked) return;
      if (Date.now() - pageLoadedAt < minDwellMs) return;

      var rect = mainEl.getBoundingClientRect();
      var bodyTop = rect.top + (window.scrollY || window.pageYOffset || 0);
      var bodyHeight = mainEl.offsetHeight || rect.height || 0;
      if (bodyHeight <= 0) return;

      var thresholdY = bodyTop + bodyHeight * 0.75;
      var viewportBottom = (window.scrollY || window.pageYOffset || 0) + (window.innerHeight || document.documentElement.clientHeight || 0);

      if (viewportBottom >= thresholdY) {
        readTracked = true;
        window.removeEventListener('scroll', checkReadDepth);
        var path = window.location.pathname || '/';
        if (path.charAt(0) !== '/') path = '/' + path;
        sendEvent('read/75' + path, 'Read 75%: ' + document.title);
      }
    }

    window.addEventListener('scroll', checkReadDepth, { passive: true });
    setTimeout(checkReadDepth, minDwellMs + 250);
  }

  // 3. 404 tracking (for broken external/internal links)
  if (isNotFound) {
    var missingPath = window.location.pathname || '/404';
    if (missingPath.charAt(0) !== '/') missingPath = '/' + missingPath;
    var ref = document.referrer ? ' (ref: ' + document.referrer + ')' : '';
    sendEvent('404' + missingPath, '404: ' + missingPath + ref);
  }
})();
