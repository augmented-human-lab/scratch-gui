/* Kiwrious Play demos: full-screen picker opened by the "Demos" button.
   Lists the demo projects from the CDN's index.json; "Open" loads one into
   the editor through the editor's own File > Load from your computer path
   (so the title and loading state behave as for a picked file): the .sb3 is
   fetched, the menu item is triggered, and the hidden file input it creates
   is handed the fetched file instead of opening the file chooser. */
(function () {
  // cdn.kiwrious.com no longer serves Kiwrious; the demos live on .info
  var BASE = 'https://cdn.kiwrious.info/play/demos/';
  var SB3_ACCEPT = '.sb,.sb2,.sb3';

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  function menuItem(label) {
    var items = document.querySelectorAll('[class*="menu-bar_menu-bar-item"]');
    for (var i = 0; i < items.length; i++) if (items[i].textContent.trim() === label) return items[i];
    return null;
  }
  function loadItem() {
    var lis = document.querySelectorAll('li');
    for (var i = 0; i < lis.length; i++) if (/Load from your computer/i.test(lis[i].textContent)) return lis[i];
    return null;
  }

  // Load an .sb3 File into the editor via File > Load from your computer
  function loadIntoEditor(file) {
    return new Promise(function (resolve, reject) {
      var fileMenu = menuItem('File');
      if (!fileMenu) return reject(new Error('File menu not found'));
      var origClick = HTMLInputElement.prototype.click;
      var origConfirm = window.confirm;
      var done = false;
      function restore() {
        HTMLInputElement.prototype.click = origClick;
        window.confirm = origConfirm;
      }
      HTMLInputElement.prototype.click = function () {
        if (this.accept !== SB3_ACCEPT) return origClick.call(this);
        done = true;
        var dt = new DataTransfer();
        dt.items.add(file);
        this.files = dt.files;
        this.dispatchEvent(new Event('change', { bubbles: true }));
      };
      // The user already agreed in the Demos view that the demo replaces
      // the current project, so skip the editor's "replace?" confirm.
      window.confirm = function () { return true; };
      fileMenu.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
      wait(150).then(function () {
        var li = loadItem();
        if (!li) { restore(); return reject(new Error('Load item not found')); }
        li.click();
        return wait(300);
      }).then(function () {
        restore();
        if (done) resolve(); else reject(new Error('Editor did not ask for a file'));
      });
    });
  }

  function card(demo, onOpen) {
    var c = el('article', 'kp-demo');
    c.appendChild(el('h2', 'kp-demo__title', demo.title));
    var chips = el('div', 'kp-demo__sensors');
    (demo.sensors || []).forEach(function (s) { chips.appendChild(el('span', 'kp-demo__chip', s)); });
    if (demo.demoMode) {
      var b = el('span', 'kp-demo__chip kp-demo__chip--demo', 'No sensor needed');
      b.title = 'Has a Demo mode: press D and drag the slider to fake a reading';
      chips.appendChild(b);
    }
    c.appendChild(chips);
    c.appendChild(el('p', 'kp-demo__desc', demo.description));
    var btn = el('button', 'kp-demo__open', 'Open');
    btn.type = 'button';
    btn.addEventListener('click', function () { onOpen(demo, btn); });
    c.appendChild(btn);
    return c;
  }

  function init() {
    var openBtn = document.getElementById('kp-demos-btn');
    var dlg = document.getElementById('kp-demos');
    if (!openBtn || !dlg) return;
    var grid = dlg.querySelector('.kp-demos__grid');
    var status = dlg.querySelector('.kp-demos__status');
    var loaded = false;
    var busy = false;

    function setStatus(text, isError) {
      status.textContent = text || '';
      status.classList.toggle('is-error', !!isError);
    }

    function open(demo, btn) {
      if (busy) return;
      busy = true;
      btn.disabled = true;
      btn.textContent = 'Opening…';
      setStatus('');
      fetch(BASE + demo.file)
        .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.blob(); })
        .then(function (blob) {
          dlg.close();
          return loadIntoEditor(new File([blob], demo.file, { type: 'application/x.scratch.sb3' }));
        })
        .catch(function (err) {
          console.warn('[kp-demos] could not open', demo.file, err);
          if (!dlg.open) dlg.showModal();
          setStatus('Could not open “' + demo.title + '”. Check your connection and try again.', true);
        })
        .then(function () {
          busy = false;
          btn.disabled = false;
          btn.textContent = 'Open';
        });
    }

    function render() {
      if (loaded) return;
      setStatus('Loading demos…');
      fetch(BASE + 'index.json')
        .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
        .then(function (data) {
          loaded = true;
          setStatus('');
          grid.textContent = '';
          (data.demos || []).forEach(function (d) { grid.appendChild(card(d, open)); });
        })
        .catch(function (err) {
          console.warn('[kp-demos] index failed', err);
          setStatus('Could not load the demo list. Check your connection and try again.', true);
        });
    }

    openBtn.addEventListener('click', function () {
      render();
      if (typeof dlg.showModal === 'function') dlg.showModal();
      else dlg.setAttribute('open', '');
      openBtn.setAttribute('aria-expanded', 'true');
    });
    dlg.querySelector('.kp-about__close').addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('close', function () { openBtn.setAttribute('aria-expanded', 'false'); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
