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
