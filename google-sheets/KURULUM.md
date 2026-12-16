# Google Sheets kaydı – kurulum (bir kez, ~5 dakika)

1. Google Drive'da yeni bir tablo açın, adı: **FIRIN'O Form Kayıtları**.
2. Menüden **Uzantılar → Apps Script**'i açın.
3. Açılan sayfadaki kodu silin, bu klasördeki `Kod.gs` dosyasının tamamını yapıştırın, **Kaydet**'e basın.
4. Sağ üstte **Dağıt → Yeni dağıtım**:
   - Tür: **Web uygulaması**
   - Şu kullanıcı olarak çalıştır: **Ben**
   - Erişimi olanlar: **Herkes**
   - **Dağıt** → Google izin ister → hesabınızı seçip **İzin ver** (uyarı çıkarsa "Gelişmiş → Güvenli olmayan sayfaya git").
5. Çıkan **Web uygulaması URL'sini** (…/exec ile biter) kopyalayıp Claude'a gönderin. Claude bu adresi `config.json` dosyasındaki `"sheets"` alanına yazar; telefonlar bir sonraki açılışta tabloya kayıt göndermeye başlar.

## Tabloda ne olur
- **Kayıtlar** sayfası: her form satırı bir satır (form no, tür, bölüm, hazırlayan, kod, miktar, birim, zayi nedeni, depo…). Zayi satırlarında "Durum" sütunu **Onay bekliyor** yazılı gelir; onaylayınca değiştirebilirsiniz.
- **Eksik Kodlar** sayfası: "Listede yok, elle yaz" ile girilen kalemler. Orion'da kodu açınca son sütuna yazabilirsiniz.
- Aynı form tekrar gönderilirse (düzeltme) eski satırları silinir, yenisi yazılır.

## Kodu değiştirirseniz
Dağıt → Dağıtımları yönet → kalem simgesi → Sürüm: **Yeni sürüm** → Dağıt. (URL aynı kalır.)

## 17.12.2026 eklemeleri (bir kez yapılır)
1. Tablo › **Uzantılar → Apps Script** › kodu silip yeni `Kod.gs`'yi yapıştırın › **Kaydet**.
2. Üstteki işlev listesinden **onayKur**'u seçip **Çalıştır**. Zayi satırlarının Durum hücresine Onay bekliyor / Onaylandı / Reddedildi listesi gelir, yanına **Onay tarihi** ve **Sürüm** sütunları açılır. Var olan yazılar değişmez. Sürüm sütununa bundan sonra gelen her satırda formun sürümü ve nereden gönderildiği (Uygulama ya da Tarayıcı) yazılır; eski sürümde kalan telefon "eski sürüm" diye görünür.
3. **Dağıt → Dağıtımları yönet → kalem → Yeni sürüm → Dağıt** (adres aynı kalır).
4. Akşam özeti: koddaki `OZET_ALICI` adresi sinansume@firinobakery.com olarak yazılı (16.12'de Sinan seçti). Önce **ozetiDene**'yi çalıştırıp Günlük ekranında metni görün. Uygunsa **ozetiKur**'u bir kez çalıştırın: her akşam 21:00'de özet gelir. `OZET_ALICI` boşken hiçbir e-posta gitmez.

### Ne değişti
- Aynı form numarası **başka bir günden** gelirse eski satırlar artık silinmez. Aynı gün gelirse (düzeltme) eskisi yenisiyle değişir.
- Aynı form tekrar gönderilince **Eksik Kodlar**'a aynı kalem ikinci kez yazılmaz.
- Durum "Onaylandı" ya da "Reddedildi" yapılınca **Onay tarihi** kendiliğinden yazılır.
