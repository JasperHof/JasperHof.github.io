/* Additions for www.ldak-kvik.com
   1. A "Copy" button on every code block
   2. Linux / Mac tabs
   3. Google Analytics events when code is copied:
        copy_download_command  (a wget / curl / docker / conda line that obtains LDAK)
        copy_citation          (the BibTeX entry)
        copy_command           (any other code block)
   4. The button that opens the left menu on phones
*/
(function () {
  'use strict';

  var ICON_COPY = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M0 6.75C0 5.784.784 5 1.75 5h1.5a.75.75 0 0 1 0 1.5h-1.5a.25.25 0 0 0-.25.25v7.5c0 .138.112.25.25.25h7.5a.25.25 0 0 0 .25-.25v-1.5a.75.75 0 0 1 1.5 0v1.5A1.75 1.75 0 0 1 9.25 16h-7.5A1.75 1.75 0 0 1 0 14.25Z"/><path d="M5 1.75C5 .784 5.784 0 6.75 0h7.5C15.216 0 16 .784 16 1.75v7.5A1.75 1.75 0 0 1 14.25 11h-7.5A1.75 1.75 0 0 1 5 9.25Zm1.75-.25a.25.25 0 0 0-.25.25v7.5c0 .138.112.25.25.25h7.5a.25.25 0 0 0 .25-.25v-7.5a.25.25 0 0 0-.25-.25Z"/></svg>';
  var ICON_DONE = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M13.78 4.22a.75.75 0 0 1 0 1.06l-7.25 7.25a.75.75 0 0 1-1.06 0L2.22 9.28a.751.751 0 0 1 1.06-1.06L6 10.94l6.72-6.72a.75.75 0 0 1 1.06 0Z"/></svg>';

  var suppressCopyEvent = false;

  function track(name, method) {
    if (typeof window.gtag !== 'function') { return; }
    try { window.gtag('event', name, { copy_method: method }); } catch (e) {}
  }

  function eventName(text) {
    if (/@article\s*\{/.test(text)) { return 'copy_citation'; }
    if (/(wget|curl|docker pull|conda (create|install))[^\n]*ldak/i.test(text)) { return 'copy_download_command'; }
    return 'copy_command';
  }

  function codeText(pre) {
    var code = pre.querySelector('code');
    return (code || pre).textContent.replace(/\n+$/, '');
  }

  function fallbackCopy(text) {
    var area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.top = '-1000px';
    document.body.appendChild(area);
    area.select();
    var ok = false;
    suppressCopyEvent = true;
    try { ok = document.execCommand('copy'); } catch (e) {}
    suppressCopyEvent = false;
    document.body.removeChild(area);
    return ok;
  }

  function copyText(text, done) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(fallbackCopy(text)); });
    } else {
      done(fallbackCopy(text));
    }
  }

  function setLabel(button, copied) {
    button.innerHTML = (copied ? ICON_DONE : ICON_COPY) + '<span>' + (copied ? 'Copied' : 'Copy') + '</span>';
    button.classList.toggle('is-copied', copied);
  }

  function addCopyButtons() {
    var blocks = document.querySelectorAll('.td-content pre');
    Array.prototype.forEach.call(blocks, function (pre) {
      if (pre.parentNode.classList.contains('code-wrap')) { return; }
      var wrap = document.createElement('div');
      wrap.className = 'code-wrap';
      pre.parentNode.insertBefore(wrap, pre);
      wrap.appendChild(pre);

      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'code-copy';
      button.setAttribute('aria-label', 'Copy code to clipboard');
      setLabel(button, false);
      button.addEventListener('click', function () {
        var text = codeText(pre);
        copyText(text, function (ok) {
          if (!ok) { return; }
          track(eventName(text), 'button');
          setLabel(button, true);
          window.setTimeout(function () { setLabel(button, false); }, 2000);
        });
      });
      wrap.appendChild(button);
    });
  }

  /* Also count code that is selected and copied by hand */
  function trackManualCopies() {
    document.addEventListener('copy', function () {
      if (suppressCopyEvent) { return; }
      var selection = window.getSelection ? window.getSelection() : null;
      if (!selection || selection.isCollapsed || !selection.anchorNode) { return; }
      var node = selection.anchorNode;
      var element = node.nodeType === 1 ? node : node.parentElement;
      if (!element || !element.closest || !element.closest('.td-content pre')) { return; }
      track(eventName(selection.toString()), 'selection');
    });
  }

  /* Linux / Mac tabs: all tab groups on a page switch together */
  var OS_KEY = 'ldak-kvik-os';

  function showOS(os) {
    var groups = document.querySelectorAll('.os-tabs');
    Array.prototype.forEach.call(groups, function (group) {
      if (!group.querySelector('.os-tabs__panel[data-os="' + os + '"]')) { return; }
      Array.prototype.forEach.call(group.querySelectorAll('.os-tabs__btn'), function (button) {
        var active = button.getAttribute('data-os') === os;
        button.classList.toggle('is-active', active);
        button.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      Array.prototype.forEach.call(group.querySelectorAll('.os-tabs__panel'), function (panel) {
        panel.classList.toggle('is-active', panel.getAttribute('data-os') === os);
      });
    });
  }

  function setupTabs() {
    var groups = document.querySelectorAll('.os-tabs');
    if (!groups.length) { return; }
    Array.prototype.forEach.call(groups, function (group) {
      group.classList.add('is-ready');
      Array.prototype.forEach.call(group.querySelectorAll('.os-tabs__btn'), function (button) {
        button.addEventListener('click', function () {
          var os = button.getAttribute('data-os');
          showOS(os);
          try { window.localStorage.setItem(OS_KEY, os); } catch (e) {}
        });
      });
    });
    var saved = null;
    try { saved = window.localStorage.getItem(OS_KEY); } catch (e) {}
    showOS(saved === 'mac' ? 'mac' : 'linux');
  }

  /* Button that opens and closes the left menu on phones */
  function setupMenu() {
    var button = document.querySelector('.menu-toggle');
    var nav = document.getElementById('td-section-nav');
    if (!button || !nav) { return; }
    button.addEventListener('click', function () {
      var open = nav.classList.toggle('show');
      button.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  function init() {
    setupMenu();
    setupTabs();
    addCopyButtons();
    trackManualCopies();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
}());
