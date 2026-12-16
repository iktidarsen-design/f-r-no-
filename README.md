# FIRIN'O form uygulaması

Sipariş, zayi ve üretim formu. Android uygulaması (FIRIN'O APK) içeriğini bu sayfadan alır:
https://iktidarsen-design.github.io/f-r-no-/

Bu klasördeki dosyalar güncellenince uygulama bir sonraki açılışta yeni sürümü gösterir.

## Ayarlar (`config.json`)
- `duyurular`: formun üstünde çıkan duyurular (`id`, `baslik`, `metin`, isteğe bağlı `bitis` tarihi ve `bolumler` listesi).
- `sheets`: Google Sheets kayıt adresi (kurulum: `google-sheets/KURULUM.md`). Boşken kayıt gönderilmez, telefonda bekletilir.
- `personel`: bölüm bölüm personel adları (yalnız ilk ad). Formu açan kişi adını bu listeden seçer; listede yoksa yazar. Listeye yeni ad Sinan Süme onaylamadan eklenmez.
- Ekranın sol üstünde "Sürüm … · Uygulama/Tarayıcı" yazar. APK ve tarayıcı aynı sayfayı açtığı için ikisinde de aynı sürüm görünmelidir.
