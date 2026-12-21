import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';
const html = readFileSync(new URL('../zoom_meeting_overlay_v2.html', import.meta.url), 'utf8');
const script = html.slice(html.indexOf('/* VIP music response:'), html.lastIndexOf('</script>'));
function setup({ denied = false, reduced = false } = {}) {
  const elements = {};
  for (const id of ['vip-music-toggle','vip-music-source','vip-music-strength','vip-music-band','vip-music-status','vip-music-meter']) {
    elements[id] = { value:id === 'vip-music-source' ? 'default' : id === 'vip-music-band' ? 'low' : 1.5, textContent:'', disabled:false, handlers:{}, addEventListener(n, fn) { this.handlers[n] = fn; }, setAttribute() {}, querySelectorAll() { return []; }, appendChild() {} };
  }
  let frame, level = 0, stopped = false, closed = false, otherTheme = false;
  const animation = { rate:1, updatePlaybackRate(value) { this.rate = value; } };
  const line = { style:{ filter:'', removeProperty() { this.filter = ''; } }, getAnimations() { return [animation]; } };
  const variables = {};
  const scene = { style:{ setProperty(name, value) { variables[name] = value; }, removeProperty(name) { delete variables[name]; } } };
  const rotorAnimation = { rate:1, updatePlaybackRate(value) { this.rate = value; } };
  const rotor = { getAnimations() { return [rotorAnimation]; } };
  const bars = ['Y','X'].map(axis => ({ dataset:{ axis }, style:{ removeProperty(name) { delete this[name]; } } }));
  const analyser = { fftSize:1024, frequencyBinCount:512, getByteFrequencyData(bins) { bins.fill(level); } };
  const track = { stop() { stopped = true; }, addEventListener() {} };
  const stream = { getTracks:() => [track], getAudioTracks:() => [track] };
  class AudioContext {
    sampleRate = 48000;
    resume() { return Promise.resolve(); }
    close() { closed = true; return Promise.resolve(); }
    createAnalyser() { return analyser; }
    createMediaStreamSource() { return { connect() {} }; }
  }
  const scope = { console, Uint8Array, document:{ getElementById:id => elements[id], querySelector:selector => selector === '.vip-scene' ? scene : null, querySelectorAll:selector => selector === '.vip-hud .vip-scan' ? [line] : selector === '.vip-music-bar' ? bars : [rotor], body:{ classList:{ contains:() => !otherTheme } } }, getComputedStyle:() => ({ filter:'drop-shadow(0px 0px 3px purple)' }), matchMedia:() => ({ matches:reduced }), window:{ AudioContext, addEventListener() {} }, navigator:{ mediaDevices:{ async getUserMedia() { if (denied) throw Object.assign(new Error(), { name:'NotAllowedError' }); return stream; }, enumerateDevices:async () => [] } }, requestAnimationFrame(fn) { frame = fn; return 1; }, cancelAnimationFrame() { frame = null; } };
  vm.createContext(scope); vm.runInContext(script, scope);
  return { elements, animation, line, scope, variables, rotorAnimation, bars, start:() => elements['vip-music-toggle'].handlers.click(), tick(now) { frame(now); }, setLevel(v) { level = v; }, leaveTheme() { otherTheme = true; }, closed:() => closed, stopped:() => stopped && closed };
}
test('beat hits increase speed and colour immediately, sustained notes fade, stop releases capture', async () => {
  const s = setup(); await s.start(); s.tick(40);
  assert.equal(s.animation.rate, 1);
  s.setLevel(220); s.tick(80);
  assert.ok(s.animation.rate > 2 && s.animation.rate <= 3.4);
  assert.match(s.line.style.filter, /brightness\(2\./);
  assert.match(s.line.style.filter, /saturate\(2\./);
  for (let t = 120; t < 800; t += 40) s.tick(t);
  assert.ok(s.animation.rate < 1.2, 'sustained bass should not hold a beat flash');
  s.setLevel(0); for (let t = 800; t < 4000; t += 40) s.tick(t);
  assert.ok(s.animation.rate < 1.01);
  await s.start(); assert.ok(s.stopped()); assert.equal(s.animation.rate, 1); assert.equal(s.line.style.filter, '');
});
test('denied input returns a retryable idle state', async () => {
  const s = setup({ denied:true }); await s.start();
  assert.match(s.elements['vip-music-status'].textContent, /not granted/);
  assert.equal(s.elements['vip-music-toggle'].disabled, false); assert.ok(s.closed());
});
test('reduced motion preserves speed; leaving VIP stops capture', async () => {
  const s = setup({ reduced:true }); await s.start(); s.setLevel(255); s.tick(40); s.tick(80);
  assert.equal(s.animation.rate, 1); assert.notEqual(s.line.style.filter, '');
  s.leaveTheme(); s.tick(120); assert.ok(s.stopped()); assert.equal(s.line.style.filter, '');
});

test('frequency selection isolates bass, mids and highs rather than mixing them', () => {
  const { scope } = setup();
  const bass = new Uint8Array(1024);
  for (let i = 1; i < 8; i++) bass[i] = 255;
  assert.ok(scope.vipMusicBandLevel(bass, 48000, 2048, 'low') > .99);
  assert.equal(scope.vipMusicBandLevel(bass, 48000, 2048, 'mid'), 0);
  assert.equal(scope.vipMusicBandLevel(bass, 48000, 2048, 'high'), 0);
  const highs = new Uint8Array(1024);
  for (let i = 86; i <= 512; i++) highs[i] = 255;
  assert.equal(scope.vipMusicBandLevel(highs, 48000, 2048, 'low'), 0);
  assert.equal(scope.vipMusicBandLevel(highs, 48000, 2048, 'mid'), 0);
  assert.ok(scope.vipMusicBandLevel(highs, 48000, 2048, 'high') > .99);
  assert.ok(scope.vipMusicBandLevel(highs, 48000, 2048, 'full') > 0);
  assert.equal(scope.vipMusicBandLevel(new Uint8Array(1), 48000, 2048, 'high'), 0);
});

test('separate kick hits retrigger a sharp envelope without reacting to silence', () => {
  const { scope } = setup();
  const beat = scope.vipMusicBeatState();
  assert.equal(scope.vipMusicBeatStep(beat, 0, 0), 0);
  const first = scope.vipMusicBeatStep(beat, .6, 32);
  assert.ok(first > .9);
  let between;
  for (let t = 48; t < 480; t += 16) between = scope.vipMusicBeatStep(beat, 0, t);
  assert.ok(between < .05);
  const second = scope.vipMusicBeatStep(beat, .6, 500);
  assert.ok(second > .9);
  const held = scope.vipMusicBeatStep(beat, .6, 516);
  assert.ok(held < second);
});

test('new instruments follow music and all return to idle when stopped', async () => {
  const s = setup(); await s.start(); s.tick(32);
  assert.equal(s.variables['--vip-beat'], '0.000');
  s.setLevel(220); s.tick(64);
  assert.ok(Number(s.variables['--vip-beat']) > .9);
  assert.ok(s.rotorAnimation.rate > 4);
  assert.ok(Number(s.bars[0].style.transform.match(/[0-9.]+/)[0]) > .6);
  assert.match(s.bars[1].style.transform, /^scaleX/);
  s.setLevel(0); for (let t = 96; t < 1600; t += 32) s.tick(t);
  assert.ok(s.rotorAnimation.rate < 1.01);
  await s.start();
  assert.equal(s.rotorAnimation.rate, 1);
  assert.deepEqual(s.variables, {});
  assert.equal(s.bars[0].style.transform, undefined);
});
test('reduced motion keeps reactive instruments stationary while allowing a soft glow', async () => {
  const s = setup({ reduced:true }); await s.start(); s.tick(32); s.setLevel(220); s.tick(64);
  assert.equal(s.rotorAnimation.rate, 1);
  assert.equal(s.variables['--vip-motion-beat'], '0');
  assert.ok(Number(s.variables['--vip-beat']) > 0);
  assert.equal(s.bars[0].style.transform, 'scaleY(0.4)');
});
