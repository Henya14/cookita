// The level's vibration goes to the phone app (see app.js). In a browser the browser's own vibration stays: Android has one, iPhones don't.
try { if (parent.Capacitor?.isNativePlatform?.()) Object.defineProperty(navigator, 'vibrate', { configurable: true, value: ms => { parent.cookitaBuzz(ms); return true; } }); } catch {}
