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

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const p = JSON.parse(e.postData.contents);
    if (!p || !p.no || !Array.isArray(p.satirlar)) return yanit({ ok: false, hata: 'bozuk veri' });
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sh = sayfa(ss, SAYFA, BASLIK);

    // Aynı form daha önce geldiyse eski satırlarını sil
    const son = sh.getLastRow();
    if (son > 1) {
      const nolar = sh.getRange(2, 2, son - 1, 1).getValues();
      for (let i = nolar.length - 1; i >= 0; i--) if (nolar[i][0] === p.no) sh.deleteRow(i + 2);
    }

    const zaman = p.gonderim ? new Date(p.gonderim) : new Date();
    const durum = p.tur === 'Zayi' ? 'Onay bekliyor' : '';
    const satirlar = p.satirlar.map(s => [zaman, p.no, p.tur, p.bolum, p.hazirlayan, p.tarih, p.vardiya || '', p.depo || '', s.nereden || '',
      s.kod, s.ad, s.miktar, s.birim, s.anaMiktar, s.anaBirim, s.neden || '', s.saat || '',
      s.kalealti || '', s.merkez || '', s.ozmenUn || '', s.hivahan || '', s.not || '', p.not || '', p.foto || '', durum]);
    if (satirlar.length) sh.getRange(sh.getLastRow() + 1, 1, satirlar.length, BASLIK.length).setValues(satirlar);

    // Listede olmayan (kodsuz) kalemler
    const kodsuz = p.satirlar.filter(s => s.kod === 'KODSUZ');
    if (kodsuz.length) {
      const ek = sayfa(ss, EKSIK, ['Gönderim', 'Form no', 'Tür', 'Bölüm', 'Hazırlayan', 'Yazılan ad', 'Miktar', 'Birim', 'Açılan Orion kodu']);
      ek.getRange(ek.getLastRow() + 1, 1, kodsuz.length, 9).setValues(
        kodsuz.map(s => [zaman, p.no, p.tur, p.bolum, p.hazirlayan, s.ad, s.miktar, s.birim, '']));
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
