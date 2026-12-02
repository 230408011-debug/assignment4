# Furio FC 0.9.5 · Google Play hazırlığı

Android paket kimliği `com.furio.fc`. Varsayılan sürüm kodu 3, hedef API 36, minimum Android 7.0. Eski Android sürümlerinde güncel Android System WebView gerekir. İlk sürüm tek oyunculu, çevrimdışı ve reklamsızdır.

## Derleme ve imza

```bash
npm ci
npm test
npm run build
npx cap sync android
cd android
./gradlew :app:assembleDebug :app:bundleRelease
```

Windows’ta `gradlew.bat` kullanılır. Derleme JDK 21 ve Android SDK 36 gerektirir. APK `app/build/outputs/apk/debug/app-debug.apk`, AAB `app/build/outputs/bundle/release/app-release.aab` altında oluşur.

Play Console’a yüklenecek AAB için yayıncının yükleme anahtarını yerel olarak yapılandırın. Gradle, `FURIO_KEYSTORE`, `FURIO_STORE_PASSWORD`, `FURIO_KEY_ALIAS` ve `FURIO_KEY_PASSWORD` değişkenlerinin tümü varsa AAB’yi imzalar. Değişkenler yoksa yapısal doğrulamada kullanılabilen imzasız AAB üretir. Mevcut Play kaydında son yüklenen kod 3 veya üzerindeyse, Gradle’a `-PfurioVersionCode=<daha-yüksek-kod>` verin. [Android uygulama imzalama](https://developer.android.com/studio/publish/app-signing) · [Hedef API gereksinimi](https://support.google.com/googleplay/android-developer/answer/11926878)

## Türkçe mağaza metni

**Uygulama adı**
Furio FC

**Kısa açıklama**
90 saniyelik 3’e 3 futbol. Kulübünü seç ve çevrimdışı kariyerine başla.

**Tam açıklama**
Kulübünü seç, sahaya çık ve 90 saniyelik 3’e 3 futbol maçlarında kendi kariyerini yaz. Dokunmatik kontrollerle pas ver, şut gücünü ayarla ve doğru zamanda hızlan.

Maç görevlerini tamamla, görev serilerini ilerlet ve kazandığın EZ ile oyuncunu geliştir. Son 20 saniyede skora göre taktiğini seç. Rakip aynı kanattan gelen hücumlara uyum sağladığında paslarla diğer kanadı aç.

Fikstür, lig tablosu ve transferlerle sezonunu takip et. Son maçın hikâyesi cihazdaki kariyer kaydında kalır. Furio FC tek oyunculudur ve internet bağlantısı gerektirmez.

**Sürüm notu**
Daha kısa kariyer başlangıcı, maç görev serileri, sol el dokunmatik düzeni ve Android WebView uyumluluk düzeltmesi.

## Play Console’da tamamlanacaklar

- Play Console’da yayıncı adını seçin ve destek e-postası olarak `ozturkozcan838@gmail.com` adresini girin. [Gizlilik politikasını](PLAY_PRIVACY_095.md) herkese açık bir HTTPS sayfası olarak yayımlayın ve URL’yi Play Console’a ekleyin. Uygulamada yerel gizlilik metni Ayarlar → Gizlilik altında bulunur. [Kullanıcı Verileri politikası](https://support.google.com/googleplay/android-developer/answer/10144311)
- Uygulama içeriği, hedef kitle, IARC içerik derecelendirmesi, reklam beyanı ve Veri Güvenliği formlarını doğrulayın. Bu adayda reklam SDK’sı, Firebase, hesap açma, ödeme ve uygulama içi sunucu aktarımı bulunmuyor. Kariyer ve takma ad cihazda saklanıyor.
- Görsel ve seslerin yayın hakkını teyit edin. 512 × 512 simge, 1024 × 500 tanıtım görseli ve en az iki gerçek oyun ekran görüntüsünü mağaza kaydına ekleyin. [Mağaza görselleri](https://support.google.com/googleplay/android-developer/answer/9866151)
- İmzalı AAB’yi test kanalına yükleyin. Play ön lansman raporunu, gerçek Android telefonlarda kontrol ergonomisini, performansı, ilk maç ve kayıt yükseltme akışlarını inceleyin. Kapsama giren yeni kişisel geliştirici hesaplarında üretim erişiminden önce en az 12 test kullanıcısının 14 gün boyunca kesintisiz katıldığı kapalı test gerekir. [Yeni kişisel hesaplar için test şartı](https://support.google.com/googleplay/android-developer/answer/14151465)
