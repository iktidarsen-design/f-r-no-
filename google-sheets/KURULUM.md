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

## Yönetici paneli (yalnız Sinan Süme'nin iki hesabı)
Panel aynı Apps Script projesinde durur, ama **ayrı bir adresle** açılır. Yalnız iktidar.sen@gmail.com ve sinansume@firinobakery.com açabilir; Google hesabı kimin olduğunu kendisi doğrular, kod her işlemde bunu yeniden kontrol eder.

1. Apps Script'te yeni `Kod.gs`'yi yapıştırın (yukarıdaki 1. adım). Sonra sol tarafta **Dosyalar +** › **HTML** › adı **Panel** › içine `Panel.html`'yi yapıştırın › **Kaydet**.
2. Formun kullandığı dağıtımı güncelleyin: **Dağıt → Dağıtımları yönet → kalem → Yeni sürüm → Dağıt**. Erişim **Herkes** olarak kalmalı (formlar buraya gönderiyor).
3. Panel için **yeni** dağıtım: **Dağıt → Yeni dağıtım → Web uygulaması**
   - Açıklama: Yönetim paneli
   - **Yürüten: Web uygulamasına erişen kullanıcı**
   - **Erişimi olanlar: Google hesabı olan herkes**
   - Dağıt › çıkan …/exec adresi panelin adresidir.
4. Tabloyu sinansume@firinobakery.com ile **Düzenleyici** olarak paylaşın (şu an yalnız görüntüleyici). Panel, açan hesabın yetkisiyle çalışır; düzenleme yetkisi olmayan hesap zayi onaylayamaz.
5. Panel adresini önce iktidar.sen@gmail.com, sonra sinansume@firinobakery.com ile açın. Her hesap ilk açılışta izin ister: tabloyu okuma/yazma, form listesini okuma (internet), e-posta gönderme. "Google bu uygulamayı doğrulamadı" çıkarsa **Gelişmiş → (güvenli değil) sayfasına git** ile devam edilir; uygulama sizin kendi kodunuzdur.
6. Adresi Claude'a gönderin: formun ana ekranına **Yönetim** düğmesi bu adresle eklenir (düğmeyi herkes görür ama panel yalnız sizin iki hesabınızla açılır).

### Panelde ne var
- **Zayi onayı:** bekleyen zayi formları, form başına Onayla / Reddet. Formun bütün satırları değişir, Onay tarihi yazılır.
- **Bugünün formları:** bugün kim hangi formu gönderdi; beklenen günlük üretim formlarından gelmeyenler.
- **Kontrol edilecek:** son 7 günde 100 KG/LT ve üstü (siparişte 1000) miktarlar, kodu açılmamış elle yazılan ürünler.
- **Yeni isimler:** son 30 günde formda yazılan ama listede olmayan isimler. Doğru/Yanlış kararı **Yönetim** sayfasına yazılır; forma eklemek için Claude'a söylenir.
- **Eski sürüm:** son 7 günde eski sürümle gönderen telefonlar.
- **Akşam özeti:** bugünün özeti ve "Şimdi gönder" (yalnız OZET_ALICI adresine, paneli açan hesaptan gider).

### Koruma
- Panel adresini başkası açarsa "giriş izniniz yok" görür; hiçbir veri gönderilmez, hiçbir işlem yapılamaz.
- Formun genel adresi (Herkes) panel olarak açılmaz.
- Panel korumalı ama **tablonun kendisi** ayrıdır: tablo "bağlantıya sahip herkes görüntüleyebilir" ve Şahin düzenleyici olarak paylaşılı. Panel bunları değiştirmez.
- İş hesabında (firinobakery.com) yönetici doğrulanmamış uygulamaları engellediyse o hesap paneli açamaz; Gmail hesabıyla açılır.
