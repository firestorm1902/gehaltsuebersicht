// Aus gezeichneten Bildern ein Video machen, komplett auf dem Gerät. Bevorzugt H.264 über WebCodecs und ein kleiner MP4-Schreiber.
// Kann der Browser das nicht, wird die Leinwand in Echtzeit aufgenommen (MP4 oder WebM).
"use strict";
const u8 = (...n) => Uint8Array.from(n), u32 = (...n) => { const a = new Uint8Array(n.length * 4), v = new DataView(a.buffer); n.forEach((x, k) => v.setUint32(k * 4, x)); return a; }, u16 = (...n) => { const a = new Uint8Array(n.length * 2), v = new DataView(a.buffer); n.forEach((x, k) => v.setUint16(k * 2, x)); return a; };
const zeichenFolge = s => Uint8Array.from(s, c => c.charCodeAt(0)), kasten = (typ, ...teile) => { const n = teile.reduce((s, t) => s + t.length, 8), a = new Uint8Array(n); a.set(u32(n)); a.set(zeichenFolge(typ), 4); let o = 8; for (const t of teile) { a.set(t, o); o += t.length; } return a; };
const MATRIX = u32(0x10000, 0, 0, 0, 0x10000, 0, 0, 0, 0x40000000);
// bilder: [{d:Uint8Array, key}], alle gleich lang, in Anzeigereihenfolge
function mp4Datei(bilder, {w, h, fps, avcC}) {
  const n = bilder.length, takt = fps * 1000, dauer = n * 1000, STUECK = 30, stuecke = Math.ceil(n / STUECK), rest = n - (stuecke - 1) * STUECK;
  const kopf = kasten("ftyp", zeichenFolge("isom"), u32(512), zeichenFolge("isomiso2avc1mp41"));
  const moov = start => {
    const orte = []; let o = start; bilder.forEach((b, k) => { if (k % STUECK === 0) orte.push(o); o += b.d.length; });
    const avc1 = kasten("avc1", u8(0, 0, 0, 0, 0, 0), u16(1), new Uint8Array(16), u16(w, h), u32(0x480000, 0x480000, 0), u16(1), new Uint8Array(32), u16(24, 0xffff), kasten("avcC", avcC));
    const stbl = kasten("stbl", kasten("stsd", u32(0, 1), avc1), kasten("stts", u32(0, 1, n, 1000)), kasten("stss", u32(0, bilder.filter(b => b.key).length, ...bilder.flatMap((b, k) => b.key ? [k + 1] : []))),
      kasten("stsc", rest === STUECK || stuecke === 1 ? u32(0, 1, 1, stuecke === 1 ? n : STUECK, 1) : u32(0, 2, 1, STUECK, 1, stuecke, rest, 1)), kasten("stsz", u32(0, 0, n, ...bilder.map(b => b.d.length))), kasten("stco", u32(0, orte.length, ...orte)));
    return kasten("moov", kasten("mvhd", u32(0, 0, 0, takt, dauer, 0x10000), u16(0x100, 0), u32(0, 0), MATRIX, new Uint8Array(24), u32(2)),
      kasten("trak", kasten("tkhd", u32(3, 0, 0, 1, 0, dauer, 0, 0, 0, 0), MATRIX, u32(w * 65536, h * 65536)),
        kasten("mdia", kasten("mdhd", u32(0, 0, 0, takt, dauer), u16(0x55c4, 0)), kasten("hdlr", u32(0, 0), zeichenFolge("vide"), u32(0, 0, 0), zeichenFolge("unfld\0")),
          kasten("minf", kasten("vmhd", u32(1, 0, 0)), kasten("dinf", kasten("dref", u32(0, 1), kasten("url ", u32(1)))), stbl))));
  };
  const lang = moov(0).length, summe = bilder.reduce((s, b) => s + b.d.length, 0);
  return new Blob([kopf, moov(kopf.length + lang + 8), u32(summe + 8), zeichenFolge("mdat"), ...bilder.map(b => b.d)], {type:"video/mp4"});
}
const pause = ms => new Promise(r => setTimeout(r, ms));
// Schnell: jedes Bild einzeln zeichnen und verdichten. Gibt null zurück, wenn der Browser kein H.264 schreiben kann.
async function videoSchnell(cv, {fps, sek, zeichne, fortschritt, weg}) {
  if (typeof VideoEncoder !== "function" || typeof VideoFrame !== "function") return null;
  let ein = null; for (const codec of ["avc1.42E028", "avc1.4D0028", "avc1.640028"]) { const c = {codec, width:cv.width, height:cv.height, framerate:fps, bitrate:4e6, avc:{format:"avc"}}; try { if ((await VideoEncoder.isConfigSupported(c)).supported) { ein = c; break; } } catch (e) {} }
  if (!ein) return null;
  const bilder = [], n = Math.round(fps * sek); let avcC = null, fehler = null, zuletzt = -1;
  const enc = new VideoEncoder({error(e) { fehler = e; }, output(b, meta) {
    const d = new Uint8Array(b.byteLength); b.copyTo(d); if (b.timestamp <= zuletzt) fehler = new Error("Reihenfolge"); zuletzt = b.timestamp; bilder.push({d, key:b.type === "key"});
    const x = meta?.decoderConfig?.description; if (x && !avcC) avcC = ArrayBuffer.isView(x) ? new Uint8Array(x.buffer, x.byteOffset, x.byteLength).slice() : new Uint8Array(x).slice();
  }});
  try {
    enc.configure(ein); let ruhe = performance.now();
    for (let k = 0; k < n; k++) {
      if (weg()) return null; if (fehler) throw fehler;
      zeichne(k / fps); const f = new VideoFrame(cv, {timestamp:Math.round(k * 1e6 / fps), duration:Math.round(1e6 / fps)}); enc.encode(f, {keyFrame:k % (fps * 2) === 0}); f.close();
      while (enc.encodeQueueSize > 3 && !fehler) await pause(4);
      if (performance.now() - ruhe > 24) { fortschritt((k + 1) / n); await pause(0); ruhe = performance.now(); }
    }
    await enc.flush(); if (fehler) throw fehler; if (!avcC || bilder.length !== n) throw new Error("unvollständig");
    return mp4Datei(bilder, {w:cv.width, h:cv.height, fps, avcC});
  } finally { if (enc.state !== "closed") enc.close(); }
}
// Ersatzweg: läuft in Echtzeit mit
async function videoEcht(cv, {fps, sek, zeichne, fortschritt, weg}) {
  if (typeof MediaRecorder !== "function" || !cv.captureStream) return null;
  const typ = ["video/mp4;codecs=avc1.42E028", "video/mp4", "video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"].find(t => MediaRecorder.isTypeSupported(t)); if (!typ) return null;
  zeichne(0); const strom = cv.captureStream(fps), rec = new MediaRecorder(strom, {mimeType:typ, videoBitsPerSecond:4e6}), teile = [], ende = new Promise((ok, no) => { rec.onstop = ok; rec.onerror = e => no(e.error || new Error("Aufnahme")); });
  rec.ondataavailable = e => { if (e.data.size) teile.push(e.data); }; rec.start(1000); const los = performance.now();
  await new Promise(fertig => { const schritt = () => { const t = (performance.now() - los) / 1000; if (weg() || t >= sek || rec.state !== "recording") return fertig(); zeichne(t); fortschritt(t / sek); requestAnimationFrame(schritt); }; schritt(); });
  if (rec.state !== "inactive") rec.stop(); await ende; strom.getTracks().forEach(t => t.stop()); return weg() || !teile.length ? null : new Blob(teile, {type:typ.split(";")[0]});
}
async function videoMachen(cv, o) {
  try { const b = await videoSchnell(cv, o); if (b || o.weg()) return b; } catch (e) { console.warn("Schnelles Video nicht möglich", e); }
  o.echtzeit?.(); return videoEcht(cv, o);
}
