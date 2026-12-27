// In the phone app and in the browser version (web.html): added to the map page by build.py, before every other script.
// The level runs in a frame, where Capacitor is not available, so app-level.js there calls cookitaBuzz() here.
{
  // Play with the ringer switched off too. Without this an iPhone keeps web sound silent.
  try { navigator.audioSession.type = 'playback'; } catch {}
  let last = 0;
  // The game asks for 4 to 40 ms of vibration; an iPhone only knows three kinds of tap.
  window.cookitaBuzz = ms => {
    const now = performance.now(), cap = window.Capacitor;
    if (now - last < 35 || !cap?.isNativePlatform?.()) return; // many small ones at once feel like noise
    last = now;
    cap.nativePromise('Haptics', 'impact', { style: ms <= 8 ? 'LIGHT' : ms <= 20 ? 'MEDIUM' : 'HEAVY' }).catch(() => {});
  };
  // After a phone call or the home screen the sound is asleep: wake it.
  document.addEventListener('visibilitychange', () => { if (!document.hidden && window.audioContext && !window.cookitaPaused) audioContext.resume().catch(() => {}); });
  addEventListener('contextmenu', e => e.preventDefault());
}
