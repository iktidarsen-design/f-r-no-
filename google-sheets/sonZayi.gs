/**
 * Talep ekranındaki "3 günde zayi" bilgisi. YAYINDA DEĞİL: yeni arayüzle birlikte eklenecek.
 * Kurulum: doPost içindeki islem ayrımına şu satır eklenir:
 *   if (o.islem === 'sonZayi') return json_(sonZayi_(o));   // json_: mevcut yanıt işlevi
 * Yalnız ürün kodu ve toplam döner; ad, neden, not dönmez. Reddedilen zayi sayılmaz.
 */
function sonZayi_(o) {
  const bolum = String(o.bolum || ''), gun = Math.min(7, Math.max(1, Number(o.gun) || 3));
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Kayıtlar');
  if (!sh || !bolum || sh.getLastRow() < 2) return { ok: false };
  const son = sh.getLastRow(), ilk = Math.max(2, son - 1500 + 1);
  const bas = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0];
  const c = function (ad) { return bas.indexOf(ad); };
  const T = c('Tür'), B = c('Bölüm'), G = c('Gönderim'), K = c('Kod'), M = c('Ana birim miktar'), D = c('Durum');
  if ([T, B, G, K, M, D].some(function (x) { return x < 0; })) return { ok: false };
  const sinir = Date.now() - gun * 864e5, Z = {};
  sh.getRange(ilk, 1, son - ilk + 1, bas.length).getValues().forEach(function (r) {
    if (r[T] !== 'Zayi' || r[B] !== bolum || r[D] === 'Reddedildi') return;
    const t = r[G] instanceof Date ? r[G].getTime() : NaN;
    if (!(t >= sinir)) return;
    const m = Number(r[M]) || 0;
    if (m > 0 && r[K]) Z[r[K]] = Math.round(((Z[r[K]] || 0) + m) * 1000) / 1000;
  });
  return { ok: true, Z: Z };
}

/**
 * Üretim formundaki "Bugün yazıldı" bilgisi (Pastahane, Mutfak). YAYINDA DEĞİL.
 *   if (o.islem === 'bugunUretim') return json_(bugunUretim_(o));
 */
function bugunUretim_(o) {
  const bolum = String(o.bolum || '');
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Kayıtlar');
  if (!sh || !bolum || sh.getLastRow() < 2) return { ok: false };
  const son = sh.getLastRow(), ilk = Math.max(2, son - 400 + 1), tz = Session.getScriptTimeZone();
  const bas = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0], c = function (ad) { return bas.indexOf(ad); };
  const I = { no: c('Form no'), t: c('Tür'), b: c('Bölüm'), g: c('Gönderim'), h: c('Hazırlayan'), k: c('Kod'), m: c('Miktar'), u: c('Birim') };
  if (Object.keys(I).some(function (x) { return I[x] < 0; })) return { ok: false };
  const gun = Utilities.formatDate(new Date(), tz, 'yyyyMMdd');
  const L = sh.getRange(ilk, 1, son - ilk + 1, bas.length).getValues().filter(function (r) {
    return r[I.t] === 'Günlük üretim' && r[I.b] === bolum && r[I.g] instanceof Date && Utilities.formatDate(r[I.g], tz, 'yyyyMMdd') === gun && Number(r[I.m]) > 0;
  }).map(function (r) { return { no: r[I.no], k: r[I.k], q: Number(r[I.m]), u: r[I.u], s: Utilities.formatDate(r[I.g], tz, 'HH:mm'), ad: r[I.h] }; });
  return { ok: true, L: L };
}
