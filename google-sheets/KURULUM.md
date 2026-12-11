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
