/* About Kiwrious Play: full-screen overlay with the teaser video and the
   description. Opened by the "About Kiwrious Play" button (top right).
   The video is virtually cropped to the app window (see kp-about.css),
   starts paused under frosted glass with a centre play button, and has
   pause, sound and full-screen controls. No glass in full screen. */
(function () {
  var ICONS = {
    play: '<path d="M8 5v14l11-7z"/>',
    pause: '<path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>',
    volOn: '<path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 7.97v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/>',
    volOff: '<path d="M16.5 12A4.5 4.5 0 0 0 14 7.97v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51A8.8 8.8 0 0 0 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3 3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06a8.99 8.99 0 0 0 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4 9.91 6.09 12 8.18V4z"/>',
    full: '<path d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z"/>',
    fullExit: '<path d="M5 16h3v3h2v-5H5v2zm3-8H5v2h5V5H8v3zm6 11h2v-3h3v-2h-5v5zm2-11V5h-2v5h5V8h-3z"/>'
  };
  function svg(name) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICONS[name] + '</svg>'; }

  function init() {
    var btn = document.getElementById('kp-about-btn');
    var dlg = document.getElementById('kp-about');
    if (!btn || !dlg) return;
    var root = dlg.querySelector('.kp-teaser');
    var video = root.querySelector('video');
    var glass = root.querySelector('.kp-teaser__glass');
    var bigPlay = root.querySelector('.kp-teaser__play');
    var btnPlay = root.querySelector('[data-teaser="play"]');
    var btnMute = root.querySelector('[data-teaser="mute"]');
    var btnFull = root.querySelector('[data-teaser="full"]');
    var started = false;

    function isFull() { return document.fullscreenElement === root; }
    function sync() {
      var playing = !video.paused && !video.ended;
      glass.classList.toggle('is-hidden', playing || isFull());
      bigPlay.hidden = playing;
      bigPlay.setAttribute('aria-label', started ? 'Resume video' : 'Play video');
      btnPlay.hidden = !started;
      btnPlay.innerHTML = svg(playing ? 'pause' : 'play');
      btnPlay.setAttribute('aria-label', playing ? 'Pause video' : 'Play video');
      btnPlay.title = playing ? 'Pause' : 'Play';
      btnMute.innerHTML = svg(video.muted ? 'volOff' : 'volOn');
      btnMute.setAttribute('aria-label', video.muted ? 'Turn sound on' : 'Turn sound off');
      btnMute.title = video.muted ? 'Sound on' : 'Sound off';
      btnFull.innerHTML = svg(isFull() ? 'fullExit' : 'full');
      btnFull.setAttribute('aria-label', isFull() ? 'Exit full screen' : 'Full screen');
      btnFull.title = isFull() ? 'Exit full screen' : 'Full screen';
    }
    function togglePlay() {
      if (video.paused) { var p = video.play(); if (p && p.catch) p.catch(function () {}); }
      else video.pause();
    }

    video.addEventListener('play', function () { started = true; sync(); });
    video.addEventListener('pause', sync);
    video.addEventListener('ended', function () { started = false; video.load(); sync(); });
    video.addEventListener('volumechange', sync);
    document.addEventListener('fullscreenchange', sync);
    video.addEventListener('click', togglePlay);
    glass.addEventListener('click', togglePlay);
    bigPlay.addEventListener('click', togglePlay);
    btnPlay.addEventListener('click', togglePlay);
    btnMute.addEventListener('click', function () { video.muted = !video.muted; });
    btnFull.addEventListener('click', function () {
      if (document.fullscreenElement) {
        document.exitFullscreen();
      } else if (root.requestFullscreen) {
        root.requestFullscreen().catch(function () {});
        if (video.paused) togglePlay();
      } else if (video.webkitEnterFullscreen) {
        // iPhone Safari: only the video element itself can go full screen
        video.webkitEnterFullscreen();
        if (video.paused) togglePlay();
      }
    });

    btn.addEventListener('click', function () {
      if (typeof dlg.showModal === 'function') dlg.showModal();
      else dlg.setAttribute('open', '');
      btn.setAttribute('aria-expanded', 'true');
    });
    dlg.querySelector('.kp-about__close').addEventListener('click', function () { dlg.close(); });
    // Closing (× or Esc) stops the video
    dlg.addEventListener('close', function () {
      video.pause();
      btn.setAttribute('aria-expanded', 'false');
    });

    sync();
  }

  // Share beside Demos: forwards the click to the editor's own Share button
  // (hidden by kp-about.css), so sharing keeps working exactly as before.
  function initShare() {
    var btn = document.getElementById('kp-share-btn');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var orig = document.querySelector('[class*="share-button_share-button_"]');
      if (orig) orig.click();
      else console.warn('[kp-about] editor Share button not found');
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initShare);
  else initShare();

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
