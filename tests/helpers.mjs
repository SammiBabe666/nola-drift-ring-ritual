// Synthetic test audio: a steady kick + hat pattern, so tempo and loop math have something real to chew on.
export function beatTrack(bpm, sampleRate, seconds, channels = 2) {
  const n = Math.round(sampleRate * seconds), per = sampleRate * 60 / bpm, out = Array.from({ length: channels }, () => new Float32Array(n));
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5);
  for (let b = 0; b * per < n; b++) {
    const s = Math.floor(b * per);
    for (let i = 0; i < sampleRate * 0.15 && s + i < n; i++) { const v = Math.sin(2 * Math.PI * 55 * i / sampleRate) * Math.exp(-i / (sampleRate * 0.05)) * 0.7; for (const c of out) c[s + i] += v; }
    const h = Math.floor(s + per / 2);
    for (let i = 0; i < sampleRate * 0.03 && h + i < n; i++) { const v = rnd() * 0.35 * Math.exp(-i / (sampleRate * 0.008)); for (const c of out) c[h + i] += v; }
  }
  return out;
}
export const tone = (sr, sec, hz = 440, amp = 0.5) => Float32Array.from({ length: Math.round(sr * sec) }, (_, i) => amp * Math.sin(2 * Math.PI * hz * i / sr));
export function aiffFile(channels, sampleRate, bits = 16) {
  // minimal big-endian AIFF writer for the importer test
  const ch = channels.length, n = channels[0].length, bytes = bits / 8, dataLen = n * ch * bytes;
  const buf = new ArrayBuffer(12 + 26 + 16 + dataLen), dv = new DataView(buf); let p = 0;
  const id = (s) => { for (const c of s) dv.setUint8(p++, c.charCodeAt(0)); };
  id('FORM'); dv.setUint32(p, buf.byteLength - 8); p += 4; id('AIFF');
  id('COMM'); dv.setUint32(p, 18); p += 4; dv.setUint16(p, ch); p += 2; dv.setUint32(p, n); p += 4; dv.setUint16(p, bits); p += 2;
  // 80-bit extended sample rate
  let e = 16383 + Math.floor(Math.log2(sampleRate)); const m = sampleRate / 2 ** (e - 16383);
  dv.setUint16(p, e); dv.setUint32(p + 2, Math.floor(m * 2 ** 31)); dv.setUint32(p + 6, 0); p += 10;
  id('SSND'); dv.setUint32(p, 8 + dataLen); p += 4; dv.setUint32(p, 0); dv.setUint32(p + 4, 0); p += 8;
  for (let i = 0; i < n; i++) for (let c = 0; c < ch; c++) {
    const v = Math.max(-1, Math.min(1, channels[c][i]));
    if (bits === 16) { dv.setInt16(p, Math.round(v * 32767)); p += 2; }
    else { const x = Math.round(v * 8388607); dv.setInt8(p, x >> 16); dv.setUint8(p + 1, (x >> 8) & 255); dv.setUint8(p + 2, x & 255); p += 3; }
  }
  return buf;
}
/** Adds a raw chunk after the fmt chunk of a WAV (for the "keep other chunks" test). */
export function withChunk(wav, idStr, body) {
  const src = new Uint8Array(wav), pad = body.length % 2, extra = new Uint8Array(8 + body.length + pad);
  for (let i = 0; i < 4; i++) extra[i] = idStr.charCodeAt(i);
  new DataView(extra.buffer).setUint32(4, body.length, true); extra.set(body, 8);
  const out = new Uint8Array(src.length + extra.length);
  out.set(src.subarray(0, 36)); out.set(extra, 36); out.set(src.subarray(36), 36 + extra.length);
  new DataView(out.buffer).setUint32(4, out.length - 8, true);
  return out.buffer;
}
