/* Pilot Life v2 sound: three tiny WebAudio cues synthesized in code (no files). Off by default; the choice persists through `store`.
   Browsers need a user gesture before audio, so the context is made on the first toggle click, or on the first tap or key when a saved "on" loads. */
(function () {
  "use strict";
  function createSound(store, AudioCtx) {
    let ctx = null, on = store.get("sound", false) === true;
    const make = () => { if (!ctx && AudioCtx) { try { ctx = new AudioCtx(); } catch (e) { ctx = null; } } if (ctx && ctx.state === "suspended") ctx.resume().catch(() => {}); return ctx; };
    /** One oscillator note: `from` to `to` Hz over `ms`, peak `gain`. */
    function note(type, from, to, ms, gain) {
      if (!on || !ctx) return;
      const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(from, t);
      o.frequency.exponentialRampToValueAtTime(to, t + ms / 1000);
      g.gain.setValueAtTime(gain, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + ms / 1000);
      o.connect(g); g.connect(ctx.destination);
      o.start(t); o.stop(t + ms / 1000 + 0.02);
    }
    const CUES = { tick: () => note("square", 1900, 1500, 28, 0.025), thunk: () => { note("sine", 140, 48, 160, 0.16); note("square", 400, 90, 40, 0.04); }, low: () => note("triangle", 110, 62, 380, 0.14) };
    return {
      get on() { return on; },
      /** Flips the setting. Called from a click, so it may create the AudioContext. */
      toggle() { on = !on; store.set("sound", on); if (on) { make(); CUES.tick(); } return on; },
      /** Makes or resumes the context from a gesture when a saved "on" loaded without one. True once it runs (or when there is nothing to unlock). */
      unlock() { if (!on) return false; const c = make(); return !!c && c.state === "running"; },
      play(cue) { if (ctx && ctx.state === "suspended") ctx.resume().catch(() => {}); if (CUES[cue]) CUES[cue](); },
    };
  }
  const api = { createSound };
  if (typeof module === "object" && module.exports) module.exports = api;
  else (globalThis.PL2 = globalThis.PL2 || {}).sound = api;
})();
