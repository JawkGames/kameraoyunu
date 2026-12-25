// Android / iOS derlemesi için hazırlık (GitHub Actions çalıştırır):
//   node scripts/hazirla.js www      -> oyun dosyalarını www/ klasörüne kopyalar
//   node scripts/hazirla.js config   -> capacitor.config.json oluşturur
//   node scripts/hazirla.js android  -> yatay ekran, kamera izni, sürüm numarası, imza ayarlarını ekler
//   node scripts/hazirla.js ios      -> Info.plist izinleri, yatay ekran, tam ekran, AdMob, simge, sürüm (macOS'ta çalışır)
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const kok = path.join(__dirname, "..");
const PAKET = "com.jawk.kameraoyunu";      // YER TUTUCU: Play / App Store kaydı açılınca kesinleşecek
const AD = "Kamera Oyunu";      // YER TUTUCU ad
const adim = process.argv[2];

if (adim === "www") {
  const www = path.join(kok, "www");
  fs.rmSync(www, { recursive: true, force: true });
  fs.mkdirSync(www);
  // Kök klasördeki bütün oyun modülleri (*.js) kendiliğinden paketlenir: yeni dosya için liste tutmak gerekmez
  for (const f of ["index.html", ...fs.readdirSync(kok).filter(f => f.endsWith(".js"))]) fs.copyFileSync(path.join(kok, f), path.join(www, f));
  fs.cpSync(path.join(kok, "lib3"), path.join(www, "lib3"), { recursive: true });      // three.js ek yükleyicileri (GLB, meshopt, iskelet kopyası)
  const eski = ["ikon", "hdr"].map(k => path.join(kok, "assets", k));
  fs.cpSync(path.join(kok, "assets"), path.join(www, "assets"), { recursive: true, filter: dosya => !eski.includes(dosya) });      // eski kart resimleri ve eski gök kullanılmıyor
  fs.cpSync(path.join(kok, "dil"), path.join(www, "dil"), { recursive: true });      // dil çevirileri (dil/<kod>.js)
  fs.cpSync(path.join(kok, "karakterler"), path.join(www, "karakterler"), { recursive: true, filter: k => !k.endsWith(".md") });      // çocuk karakter tanımları
  // Telefon eklentileri (Capacitor, AdMob, Google Play satın alma): sadece uygulamaya eklenir, web sürümünü etkilemez
  const lib = path.join(www, "lib"); fs.mkdirSync(lib);
  const nm = path.join(kok, "node_modules");
  fs.copyFileSync(path.join(nm, "@capacitor/core/dist/capacitor.js"), path.join(lib, "capacitor.js"));
  fs.copyFileSync(path.join(nm, "@capacitor-community/admob/dist/plugin.js"), path.join(lib, "admob.js"));
  fs.copyFileSync(path.join(nm, "@capgo/native-purchases/dist/plugin.js"), path.join(lib, "satin.js"));
  fs.copyFileSync(path.join(nm, "@capacitor/share/dist/plugin.js"), path.join(lib, "paylas.js"));
  fs.copyFileSync(path.join(nm, "@capacitor/app/dist/plugin.js"), path.join(lib, "uygulama.js"));      // Android geri tuşu
  // İnternetsiz çalışsın: 3B motor, hareket algılama kütüphanesi ve modeli uygulamanın içine gömülür (CDN'e gerek kalmaz)
  fs.copyFileSync(path.join(nm, "three/build/three.module.min.js"), path.join(lib, "three.module.min.js"));
  const mp = path.join(lib, "mp"), mpw = path.join(mp, "wasm"); fs.mkdirSync(mpw, { recursive: true });
  const tv = path.join(nm, "@mediapipe/tasks-vision");
  fs.copyFileSync(path.join(tv, "vision_bundle.mjs"), path.join(mp, "vision_bundle.mjs"));
  for (const f of fs.readdirSync(path.join(tv, "wasm"))) fs.copyFileSync(path.join(tv, "wasm", f), path.join(mpw, f));
  const lt = path.join(lib, "litert"); fs.mkdirSync(lt);      // hızlı algılama (WebGPU): yalnız kullanılan sürüm; eski cihazda bulunamazsa oyun bugünkü yolla sürer
  for (const f of ["litert_wasm_internal.js", "litert_wasm_internal.wasm"]) fs.copyFileSync(path.join(nm, "@litertjs/core/wasm", f), path.join(lt, f));
  const model = path.join(kok, "model/pose_landmarker_lite.task");
  if (!fs.existsSync(model) || fs.statSync(model).size < 1e6) { console.error("HATA: model/pose_landmarker_lite.task yok (derleme adımı indirmeli)"); process.exit(1); }
  fs.copyFileSync(model, path.join(mp, "pose_landmarker_lite.task"));
  const elModel = path.join(kok, "model/hand_landmarker.task");      // el modeli (Kovboy: parmakla ateş)
  if (!fs.existsSync(elModel) || fs.statSync(elModel).size < 1e6) { console.error("HATA: model/hand_landmarker.task yok (derleme adımı indirmeli)"); process.exit(1); }
  fs.copyFileSync(elModel, path.join(mp, "hand_landmarker.task"));
  const ix = path.join(www, "index.html");
  let h = fs.readFileSync(ix, "utf8");
  const degis = (a, b) => { if (!h.includes(a)) { console.error("HATA: bulunamadı " + a); process.exit(1); } h = h.split(a).join(b); };
  degis('"https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js"', '"./lib/three.module.min.js"');
  degis('"https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.3.0/vision_bundle.mjs"', 'new URL("lib/mp/vision_bundle.mjs", location.href).href');
  degis('"https://cdn.jsdelivr.net/npm/@litertjs/core@2.6.0/wasm"', 'new URL("lib/litert", location.href).href');
  degis('"https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.3.0/wasm"', 'new URL("lib/mp/wasm", location.href).href');
  degis('"https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task"', 'new URL("lib/mp/pose_landmarker_lite.task", location.href).href');
  degis('"https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task"', 'new URL("lib/mp/hand_landmarker.task", location.href).href');
  h = h.replace("<script type=\"module\">",
    '<script src="lib/capacitor.js"></script>\n<script src="lib/admob.js"></script>\n<script src="lib/satin.js"></script>\n<script src="lib/paylas.js"></script>\n<script src="lib/uygulama.js"></script>\n<script type="module">');
  fs.writeFileSync(ix, h);
  for (const f of fs.readdirSync(path.join(www, "lib3"))) if (f.endsWith(".js")) { const y = path.join(www, "lib3", f), k = fs.readFileSync(y, "utf8"); fs.writeFileSync(y, k.split("https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js").join("../lib/three.module.min.js")); }
  console.log("www hazır");
}

if (adim === "config") {
  fs.writeFileSync(path.join(kok, "capacitor.config.json"), JSON.stringify({
    appId: PAKET,
    appName: AD,
    webDir: "www",
    android: { backgroundColor: "#d9eeff" },
    ios: { backgroundColor: "#d9eeff", contentInset: "never", scrollEnabled: false },
    // Gerçek tam ekran: saat / bildirim çubuğu ve gezinme çubuğu gizli, kenarlarda boşluk yok
    plugins: { SystemBars: { hidden: true, insetsHandling: "disable" } }
  }, null, 2));
  console.log("capacitor.config.json yazıldı");
}

if (adim === "android") {
  const app = path.join(kok, "android/app");

  // AndroidManifest: kamera izni (hareket algılama), kamera zorunlu değil (yoksa dokunmatikle oynanır), yatay ekran
  const man = path.join(app, "src/main/AndroidManifest.xml");
  let m = fs.readFileSync(man, "utf8");
  if (!m.includes("permission.CAMERA")) m = m.replace("<application", '<uses-permission android:name="android.permission.CAMERA" />\n    <uses-feature android:name="android.hardware.camera.front" android:required="false" />\n    <uses-feature android:name="android.hardware.camera" android:required="false" />\n    <application');
  // AdMob uygulama kimliği, reklam kimliği izni, Google Play satın alma izni
  const ADMOB = "ca-app-pub-3940256099942544~3347511713";      // YER TUTUCU: Google test uygulama kimliği, AdMob uygulaması açılınca değişecek
  if (!m.includes("gms.ads.APPLICATION_ID")) m = m.replace(/<application([^>]*)>/, `<application$1>\n        <meta-data android:name="com.google.android.gms.ads.APPLICATION_ID" android:value="${ADMOB}" />`);
  if (!m.includes("permission.AD_ID")) m = m.replace("<application", '<uses-permission android:name="com.google.android.gms.permission.AD_ID" />\n    <application');
  if (!m.includes("vending.BILLING")) m = m.replace("<application", '<uses-permission android:name="com.android.vending.BILLING" />\n    <application');
  if (!m.includes("screenOrientation")) m = m.replace("<activity", '<activity\n            android:screenOrientation="sensorLandscape"');
  // Donanım özellikleri zorunlu değil (Play Console "gerekli donanım özellikleri cihazları kısıtlıyor" uyarısı çıkmasın)
  if (!m.includes("hardware.screen.landscape")) m = m.replace("<application", '<uses-feature android:name="android.hardware.screen.landscape" android:required="false" />\n    <uses-feature android:name="android.hardware.screen.portrait" android:required="false" />\n    <uses-feature android:name="android.hardware.touchscreen" android:required="false" />\n    <application');
  fs.writeFileSync(man, m);

  // MainActivity: açılışta ve her geri dönüşte tam ekran (immersive), çentikli ekranlarda da kenarda boşluk yok
  const akt = path.join(app, "src/main/java", ...PAKET.split("."), "MainActivity.java");
  fs.mkdirSync(path.dirname(akt), { recursive: true });
  fs.writeFileSync(akt, `package ${PAKET};

import android.os.Build;
import android.os.Bundle;
import android.view.WindowManager;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override public void onCreate(Bundle b) { super.onCreate(b); tamEkran(); }
    @Override public void onResume() { super.onResume(); tamEkran(); }
    @Override public void onWindowFocusChanged(boolean odak) { super.onWindowFocusChanged(odak); if (odak) tamEkran(); }

    private void tamEkran() {
        WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
        if (Build.VERSION.SDK_INT >= 28) {
            WindowManager.LayoutParams lp = getWindow().getAttributes();
            lp.layoutInDisplayCutoutMode = Build.VERSION.SDK_INT >= 30 ? WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS : WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(lp);
        }
        WindowInsetsControllerCompat c = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        c.hide(WindowInsetsCompat.Type.systemBars());
        c.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
    }
}
`);

  // Sürüm numarası (her derlemede artar, Play Console bunu ister)
  const gradle = path.join(app, "build.gradle");
  const no = process.env.GITHUB_RUN_NUMBER || "1";
  let g = fs.readFileSync(gradle, "utf8");
  g = g.replace(/versionCode \d+/, `versionCode ${no}`).replace(/versionName "[^"]*"/, `versionName "1.0.${no}"`);
  // Yayın imzası (GitHub Secrets'ta keystore varsa)
  if (process.env.KEYSTORE_PATH && !g.includes("signingConfigs")) {
    g = g.replace("    buildTypes {", `    signingConfigs {
        release {
            storeFile file(System.getenv("KEYSTORE_PATH"))
            storePassword System.getenv("KEYSTORE_PASSWORD")
            keyAlias System.getenv("KEY_ALIAS")
            keyPassword System.getenv("KEY_PASSWORD")
        }
    }
    buildTypes {`).replace("minifyEnabled false", "minifyEnabled false\n            signingConfig signingConfigs.release");
  }
  // Küçültme: R8 kod + kaynak küçültme (yayın sürümünde)
  g = g.replace(/(release\s*\{[^}]*?)minifyEnabled false/, "$1minifyEnabled true\n            shrinkResources true");
  fs.writeFileSync(gradle, g);
  const pro = path.join(app, "proguard-rules.pro");
  let pr = fs.existsSync(pro) ? fs.readFileSync(pro, "utf8") : "";
  if (!pr.includes("com.getcapacitor")) fs.writeFileSync(pro, pr + `
# Capacitor ve eklentiler (JS köprüsü yansıma kullanır, isimler korunmalı)
-keep class com.getcapacitor.** { *; }
-keep @com.getcapacitor.annotation.CapacitorPlugin public class * { *; }
-keepclassmembers class * { @com.getcapacitor.PluginMethod public <methods>; }
-keepclassmembers class * { @android.webkit.JavascriptInterface <methods>; }
-keep class com.getcapacitor.community.admob.** { *; }
-keep class ee.forgr.nativepurchases.** { *; }
-keep class com.capacitorjs.plugins.** { *; }
-keep class com.google.android.gms.ads.** { *; }
-keep class com.android.billingclient.** { *; }
-keep class ${PAKET}.** { *; }
-dontwarn com.google.android.gms.**
-dontwarn com.android.billingclient.**
`);

  // Simgeler: android-res/ varsa projenin res klasörüne kopyalanır
  const kaynak = path.join(kok, "android-res");
  if (fs.existsSync(kaynak)) fs.cpSync(kaynak, path.join(app, "src/main/res"), { recursive: true });

  console.log("Android ayarlandı. Paket:", PAKET, "sürüm:", no);
}

if (adim === "ios") {
  const app = path.join(kok, "ios/App/App");
  const no = process.env.GITHUB_RUN_NUMBER || "1";

  // Info.plist (macOS plutil ile): izin metinleri, yatay ekran, gizli durum çubuğu, AdMob, şifreleme beyanı
  const plist = path.join(app, "Info.plist");
  const yaz = (anahtar, tur, deger) => {
    try { execFileSync("plutil", ["-remove", anahtar, plist], { stdio: "ignore" }); } catch (e) {}
    execFileSync("plutil", ["-insert", anahtar, "-" + tur, deger, plist]);
  };
  const YATAY = JSON.stringify(["UIInterfaceOrientationLandscapeLeft", "UIInterfaceOrientationLandscapeRight"]);
  yaz("NSCameraUsageDescription", "string", "The camera detects your body movements so you can control the games. Images are processed only on your device and are never saved or sent.");
  yaz("NSUserTrackingUsageDescription", "string", "This identifier is used to show you more relevant ads. The games stay free thanks to ads.");
  const ADMOB_IOS = "ca-app-pub-3940256099942544~1458002511";      // YER TUTUCU: Google test uygulama kimliği
  yaz("GADApplicationIdentifier", "string", ADMOB_IOS);
  yaz("SKAdNetworkItems", "json", JSON.stringify([{ SKAdNetworkIdentifier: "cstr6suwn9.skadnetwork" }]));      // Google
  yaz("ITSAppUsesNonExemptEncryption", "bool", "false");      // App Store şifreleme sorusu her yüklemede sorulmasın
  yaz("UIStatusBarHidden", "bool", "true");
  yaz("UIRequiresFullScreen", "bool", "true");
  yaz("UISupportedInterfaceOrientations", "json", YATAY);
  yaz("UISupportedInterfaceOrientations~ipad", "json", YATAY);
  yaz("CFBundleDisplayName", "string", AD);

  // Tam ekran: durum çubuğu her zaman gizli (iOS 26 SDK'da ana ekran çizgisi/kenar hareketi özellikleri geçersiz kılınamıyor)
  const del = path.join(app, "AppDelegate.swift");
  let d = fs.readFileSync(del, "utf8");
  if (!d.includes("OyunViewController")) fs.writeFileSync(del, d + `

class OyunViewController: CAPBridgeViewController {
    override open var prefersStatusBarHidden: Bool { true }
}
`);
  const sb = path.join(app, "Base.lproj/Main.storyboard");
  let st = fs.readFileSync(sb, "utf8");
  if (!st.includes("OyunViewController")) {
    const yeni = st.replace(/customClass="CAPBridgeViewController" customModule="Capacitor"/, 'customClass="OyunViewController" customModule="App" customModuleProvider="target"');
    if (yeni === st) { console.error("HATA: Main.storyboard içinde CAPBridgeViewController bulunamadı"); process.exit(1); }
    fs.writeFileSync(sb, yeni);
  }

  // Simge (1024, saydamsız) ve açılış ekranı (oyun arka plan rengi, Capacitor logosu kalmasın)
  const res = path.join(kok, "ios-res"), xa = path.join(app, "Assets.xcassets");
  const kopyala = (kaynak, klasor) => { for (const f of fs.readdirSync(klasor)) if (f.endsWith(".png")) fs.copyFileSync(kaynak, path.join(klasor, f)); };
  kopyala(path.join(res, "AppIcon-1024.png"), path.join(xa, "AppIcon.appiconset"));
  kopyala(path.join(res, "splash.png"), path.join(xa, "Splash.imageset"));

  // Proje: sadece iPhone (iPad'de iPhone uygulaması olarak açılır), sürüm 1.0, derleme numarası her derlemede artar
  const pbx = path.join(kok, "ios/App/App.xcodeproj/project.pbxproj");
  let p = fs.readFileSync(pbx, "utf8");
  p = p.replace(/TARGETED_DEVICE_FAMILY = "?[0-9,]+"?;/g, "TARGETED_DEVICE_FAMILY = 1;")
       .replace(/CURRENT_PROJECT_VERSION = [^;]+;/g, `CURRENT_PROJECT_VERSION = ${no};`)
       .replace(/MARKETING_VERSION = [^;]+;/g, `MARKETING_VERSION = ${process.env.IOS_SURUM || "1.0"};`);      // IOS_SURUM: asc-gonder.py surum (App Store sürümü)
  // App Store imzası (scripts/ios-imza.py profil oluşturduysa): sadece App hedefine elle imza ayarı
  if (process.env.IOS_PROFIL_ADI) {
    p = p.replace(/CODE_SIGN_STYLE = Automatic;/g, `CODE_SIGN_STYLE = Manual;
				CODE_SIGN_IDENTITY = "Apple Distribution";
				"CODE_SIGN_IDENTITY[sdk=iphoneos*]" = "Apple Distribution";
				DEVELOPMENT_TEAM = ${process.env.APPLE_TEAM_ID};
				PROVISIONING_PROFILE_SPECIFIER = "${process.env.IOS_PROFIL_ADI}";`);
  }
  fs.writeFileSync(pbx, p);

  console.log("iOS ayarlandı. Paket:", PAKET, "derleme:", no);
}
