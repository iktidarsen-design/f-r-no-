/**
 * FIRIN'O Form → Google Sheets kaydı
 * Telefondan gönderilen her form bu tabloya satır satır yazılır.
 * Aynı form numarası tekrar gelirse eski satırları silinip yenisi yazılır (düzeltme).
 *
 * Kurulum: google-sheets/KURULUM.md dosyasına bakın.
 */

const SAYFA = 'Kayıtlar';
const EKSIK = 'Eksik Kodlar';
const BASLIK = ['Gönderim', 'Form no', 'Tür', 'Bölüm', 'Hazırlayan', 'Form tarihi', 'Vardiya', 'Depo', 'Nereden',
  'Kod', 'Ad', 'Miktar', 'Birim', 'Ana birim miktar', 'Ana birim', 'Zayi nedeni', 'Saat',
  'Kalealtı', 'Merkez', 'Özmen Un', 'Hıvahan', 'Satır notu', 'Genel not', 'Fotoğraf', 'Durum'];
const ONAY_SECENEK = ['Onay bekliyor', 'Onaylandı', 'Reddedildi'];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const p = JSON.parse(e.postData.contents);
    if (!p || !p.no || !Array.isArray(p.satirlar)) return yanit({ ok: false, hata: 'bozuk veri' });
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sh = sayfa(ss, SAYFA, BASLIK);

    // Aynı form aynı gün daha önce geldiyse eski satırlarını sil (düzeltme).
    // Başka günün aynı numaralı kaydı silinmez (eski telefonlarda kalan numaraya karşı koruma).
    const son = sh.getLastRow();
    if (son > 1) {
      const eski = sh.getRange(2, 2, son - 1, 5).getValues(); // Form no … Form tarihi
      const yeniGun = gun(p.tarih);
      for (let i = eski.length - 1; i >= 0; i--) if (eski[i][0] === p.no && gun(eski[i][4]) === yeniGun) sh.deleteRow(i + 2);
    }

    const zaman = p.gonderim ? new Date(p.gonderim) : new Date();
    const durum = p.tur === 'Zayi' ? 'Onay bekliyor' : '';
    const satirlar = p.satirlar.map(s => [zaman, p.no, p.tur, p.bolum, p.hazirlayan, p.tarih, p.vardiya || '', p.depo || '', s.nereden || '',
      s.kod, s.ad, s.miktar, s.birim, s.anaMiktar, s.anaBirim, s.neden || '', s.saat || '',
      s.kalealti || '', s.merkez || '', s.ozmenUn || '', s.hivahan || '', s.not || '', p.not || '', p.foto || '', durum]);
    if (satirlar.length) {
      const ilk = sh.getLastRow() + 1;
      sh.getRange(ilk, 1, satirlar.length, BASLIK.length).setValues(satirlar);
      if (p.tur === 'Zayi') sh.getRange(ilk, BASLIK.indexOf('Durum') + 1, satirlar.length, 1).setDataValidation(onayKurali());
      // Hangi sürümle ve nereden (Uygulama/Tarayıcı) gönderildi: "Sürüm" başlığı varsa yazılır
      const bas = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0], sc = bas.indexOf('Sürüm');
      if (sc >= 0) sh.getRange(ilk, sc + 1, satirlar.length, 1).setValue((p.surum || '?') + ' · ' + (p.cihaz || 'eski sürüm'));
    }

    // Listede olmayan (kodsuz) kalemler
    const kodsuz = p.satirlar.filter(s => s.kod === 'KODSUZ');
    if (kodsuz.length) {
      const ek = sayfa(ss, EKSIK, ['Gönderim', 'Form no', 'Tür', 'Bölüm', 'Hazırlayan', 'Yazılan ad', 'Miktar', 'Birim', 'Açılan Orion kodu']);
      // Aynı form tekrar gönderilince aynı kalem ikinci kez yazılmaz (eski satırlara dokunulmaz)
      const var_ = new Set();
      if (ek.getLastRow() > 1) ek.getRange(2, 1, ek.getLastRow() - 1, 8).getValues()
        .forEach(r => var_.add([r[1], r[5], r[6], r[7]].map(String).join('|')));
      const yeni = kodsuz.filter(s => !var_.has([p.no, s.ad, s.miktar, s.birim].map(String).join('|')));
      if (yeni.length) ek.getRange(ek.getLastRow() + 1, 1, yeni.length, 9).setValues(
        yeni.map(s => [zaman, p.no, p.tur, p.bolum, p.hazirlayan, s.ad, s.miktar, s.birim, '']));
    }
    return yanit({ ok: true, satir: satirlar.length });
  } catch (err) {
    return yanit({ ok: false, hata: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return yanit({ ok: true, mesaj: "FIRIN'O form kaydı çalışıyor." });
}

function sayfa(ss, ad, baslik) {
  let sh = ss.getSheetByName(ad);
  if (!sh) {
    sh = ss.insertSheet(ad);
    sh.getRange(1, 1, 1, baslik.length).setValues([baslik]).setFontWeight('bold').setBackground('#f1e7dc');
    sh.setFrozenRows(1);
  }
  // Eski tabloda Özmen Un / Hıvahan sütunları yoksa Merkez'in yanına ekle
  if (ad === SAYFA) {
    const bas = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0];
    const m = bas.indexOf('Merkez');
    if (m >= 0 && bas.indexOf('Özmen Un') < 0) {
      sh.insertColumnsAfter(m + 1, 2);
      sh.getRange(1, m + 2, 1, 2).setValues([['Özmen Un', 'Hıvahan']]).setFontWeight('bold').setBackground('#f1e7dc');
    }
  }
  return sh;
}

function yanit(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

/** Apps Script düzenleyicisinde bu fonksiyonu seçip "Çalıştır"a basınca
 *  Özmen Un / Hıvahan sütunları hemen eklenir (form beklemeye gerek kalmaz). */
function sutunlariEkle() {
  sayfa(SpreadsheetApp.getActiveSpreadsheet(), SAYFA, BASLIK);
}

/* ------------------------------------------------------------------
 * 17.12.2026 eklemeleri
 * ------------------------------------------------------------------ */

/** "11.12.2026 14:49" ya da tarih nesnesi → "11.12.2026" */
function gun(v) {
  if (v instanceof Date) return Utilities.formatDate(v, Session.getScriptTimeZone(), 'dd.MM.yyyy');
  return String(v || '').trim().slice(0, 10);
}

/* ---------- Zayi onayı ---------- */
function onayKurali() {
  return SpreadsheetApp.newDataValidation().requireValueInList(ONAY_SECENEK, true).setAllowInvalid(true).build();
}

/** Bir kez çalıştırın: Durum sütununa açılır liste, sonuna "Onay tarihi" ve "Sürüm" başlıkları eklenir.
 *  Var olan satırların yazısı değişmez; sadece Durum hücresine seçim listesi gelir. */
function onayKur() {
  const sh = sayfa(SpreadsheetApp.getActiveSpreadsheet(), SAYFA, BASLIK);
  const bas = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0];
  const d = bas.indexOf('Durum');
  if (d < 0) throw new Error('Durum sütunu bulunamadı');
  if (bas.indexOf('Onay tarihi') < 0) {
    const bos = bas.indexOf('', d + 1);           // Durum'dan sonraki ilk boş başlık
    const c = bos < 0 ? bas.length + 1 : bos + 1;
    sh.getRange(1, c).setValue('Onay tarihi').setFontWeight('bold').setBackground('#f1e7dc');
  }
  {
    const b2 = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0];
    if (b2.indexOf('Sürüm') < 0) {
      const t = b2.indexOf('Onay tarihi'), bos = b2.indexOf('', t + 1);
      sh.getRange(1, bos < 0 ? b2.length + 1 : bos + 1).setValue('Sürüm').setFontWeight('bold').setBackground('#f1e7dc');
    }
  }
  // Sadece zayi satırlarına liste konur
  const son = sh.getLastRow();
  if (son > 1) {
    const tur = sh.getRange(2, 3, son - 1, 1).getValues();
    const kural = onayKurali();
    tur.forEach((t, i) => { if (t[0] === 'Zayi') sh.getRange(i + 2, d + 1).setDataValidation(kural); });
  }
}

/** Tabloda Durum "Onaylandı" ya da "Reddedildi" yapılınca Onay tarihi kendiliğinden yazılır. */
function onEdit(e) {
  try {
    const sh = e.range.getSheet();
    if (sh.getName() !== SAYFA || e.range.getRow() < 2 || e.range.getNumRows() !== 1 || e.range.getNumColumns() !== 1) return;
    const bas = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0];
    if (e.range.getColumn() !== bas.indexOf('Durum') + 1) return;
    const t = bas.indexOf('Onay tarihi');
    if (t < 0) return;
    const v = String(e.value || '');
    sh.getRange(e.range.getRow(), t + 1).setValue(v === 'Onaylandı' || v === 'Reddedildi' ? new Date() : '');
  } catch (err) { /* sessiz geç */ }
}

/* ---------- Akşam özeti e-postası ---------- */
// Özet kime gidecek: Sinan onaylayınca yazılır. Boşken e-posta GÖNDERİLMEZ.
const OZET_ALICI = 'sinansume@firinobakery.com';
const OZET_SAAT = 21;
// Her gün gelmesi beklenen formlar (tür → bölümler)
const BEKLENEN = { 'Günlük üretim': ['Pastahane', 'Mutfak', 'Ekmek'] };
const BOLUMLER = ['Pastahane', 'Mutfak', 'Bar', 'Ekmek', 'Salon', 'Kalealtı', 'HK (Temizlik)'];

/** Tablo satırlarından bir günün özet metnini hazırlar (e-posta göndermez). */
function ozetMetni(degerler, tarih) {
  const bas = degerler[0], ix = n => bas.indexOf(n);
  const G = ix('Gönderim'), NO = ix('Form no'), TUR = ix('Tür'), BOL = ix('Bölüm'), HAZ = ix('Hazırlayan'), KOD = ix('Kod'), AD = ix('Ad'),
    MIK = ix('Miktar'), BIR = ix('Birim'), NED = ix('Zayi nedeni'), DUR = ix('Durum');
  const satir = degerler.slice(1);
  const bugun = satir.filter(r => gun(r[G]) === tarih);
  const formlar = {};
  bugun.forEach(r => {
    const k = r[BOL] + '|' + r[TUR];
    (formlar[k] = formlar[k] || { no: new Set(), kim: new Set(), satir: 0 });
    formlar[k].no.add(r[NO]); formlar[k].kim.add(r[HAZ]); formlar[k].satir++;
  });
  const sayi = v => { const x = parseFloat(String(v).replace(',', '.')); return isFinite(x) ? x : 0; };
  const L = [];
  L.push("FIRIN'O form özeti · " + tarih, '');
  const formSay = new Set(bugun.map(r => r[NO])).size;
  L.push('Bugün ' + formSay + ' form, ' + bugun.length + ' satır geldi.', '');

  // Gelmeyen formlar
  const eksik = [];
  Object.keys(BEKLENEN).forEach(t => BEKLENEN[t].forEach(b => { if (!formlar[b + '|' + t]) eksik.push(b + ' ' + t.toLocaleLowerCase('tr-TR')); }));
  const d = tarih.split('.'), dt = new Date(+d[2], +d[1] - 1, +d[0]);
  const aySonu = new Date(dt.getFullYear(), dt.getMonth(), dt.getDate() + 1).getDate() === 1;
  if (aySonu) BOLUMLER.forEach(b => { if (!formlar[b + '|Sayım']) eksik.push(b + ' sayım (ay sonu)'); });
  L.push('GELMEYEN FORMLAR');
  L.push(eksik.length ? eksik.map(x => '- ' + x).join('\n') : '- Yok, beklenenlerin hepsi geldi.');
  L.push('');

  // Bölüm bölüm gelenler
  L.push('GELEN FORMLAR');
  BOLUMLER.forEach(b => {
    const parca = Object.keys(formlar).filter(k => k.split('|')[0] === b)
      .map(k => { const f = formlar[k]; return k.split('|')[1] + ' ' + f.no.size + ' form (' + [...f.kim].join(', ') + ')'; });
    if (parca.length) L.push('- ' + b + ': ' + parca.join(' · '));
  });
  if (!Object.keys(formlar).length) L.push('- Bugün form gelmedi.');
  L.push('');

  // Zayi
  const zayi = bugun.filter(r => r[TUR] === 'Zayi');
  const bekleyen = satir.filter(r => r[TUR] === 'Zayi' && String(r[DUR]) === 'Onay bekliyor').length;
  L.push('ZAYİ (bugün ' + zayi.length + ' satır · toplam onay bekleyen ' + bekleyen + ')');
  zayi.slice(0, 30).forEach(r => L.push('- ' + r[BOL] + ': ' + r[AD] + ' ' + r[MIK] + ' ' + r[BIR] + (r[NED] ? ' · ' + r[NED] : '')));
  if (zayi.length > 30) L.push('- … ve ' + (zayi.length - 30) + ' satır daha');
  L.push('');

  // Kontrol edilecekler
  const kontrol = [];
  bugun.forEach(r => {
    const q = sayi(r[MIK]), u = String(r[BIR]);
    const sinir = r[TUR] === 'Sipariş' ? 1000 : 100;
    if ((u === 'KG' || u === 'LT') && q >= sinir) kontrol.push(r[BOL] + ': ' + r[AD] + ' ' + r[MIK] + ' ' + u + ' (gram mı yazıldı?)');
  });
  const kodsuz = bugun.filter(r => r[KOD] === 'KODSUZ');
  if (kodsuz.length) kontrol.push(kodsuz.length + ' kalem listede yoktu, elle yazıldı (Eksik Kodlar sayfası)');
  L.push('KONTROL EDİLECEKLER');
  L.push(kontrol.length ? kontrol.map(x => '- ' + x).join('\n') : '- Yok.');
  return L.join('\n');
}

/** Zamanlayıcı bunu çalıştırır. OZET_ALICI boşsa hiçbir şey göndermez. */
function aksamOzeti() {
  if (!OZET_ALICI) { Logger.log('OZET_ALICI boş, e-posta gönderilmedi.'); return; }
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const tarih = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'dd.MM.yyyy');
  const metin = ozetMetni(ss.getSheetByName(SAYFA).getDataRange().getValues(), tarih);
  MailApp.sendEmail(OZET_ALICI, "FIRIN'O form özeti · " + tarih, metin + '\n\nTablo: ' + ss.getUrl());
}

/** Göndermeden dene: bugünün özetini Günlük (Logs) ekranına yazar. */
function ozetiDene() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const tarih = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'dd.MM.yyyy');
  Logger.log(ozetMetni(ss.getSheetByName(SAYFA).getDataRange().getValues(), tarih));
}

/** Bir kez çalıştırın: her akşam OZET_SAAT'te aksamOzeti çalışır. Tekrar çalıştırmak eskisini siler. */
function ozetiKur() {
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'aksamOzeti').forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('aksamOzeti').timeBased().everyDays(1).atHour(OZET_SAAT).create();
}
