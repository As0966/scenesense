// The device's fault codes, in the same order as esp32/scenesense_esp32/faults.h
// (bit i of the status "f" mask = fault i). The device screen shows a short
// title and fix; here each code gets the full explanation and the steps to fix it.
const FAULTS = [
  { code: "F01", sev: "error",
    en: ["The microphone hears nothing", "The sound level stayed below -95 dBFS for 3 seconds while listening. A working microphone never reads that low, so it is most likely not connected.", "Check the 5 microphone wires (VDD, GND, SCK, WS, SD) and that the mic's L/R pin goes to GND. Then restart the device."],
    tr: ["Mikrofon hiçbir şey duymuyor", "Dinlerken ses seviyesi 3 saniye boyunca -95 dBFS’nin altında kaldı. Çalışan bir mikrofon bu kadar düşük okumaz; büyük olasılıkla bağlı değil.", "Mikrofonun 5 kablosunu (VDD, GND, SCK, WS, SD) ve L/R ucunun GND’ye bağlı olduğunu kontrol edin. Sonra cihazı yeniden başlatın."] },
  { code: "F02", sev: "warning",
    en: ["The sound is too loud", "More than 50 samples per second hit full scale (clipping). Answers are less reliable while this lasts.", "Move away from the loudest source, or make sure nothing touches the microphone hole."],
    tr: ["Ses çok yüksek", "Saniyede 50’den fazla örnek tam ölçeğe ulaştı (kırpılma). Bu sürerken yanıtlar daha az güvenilirdir.", "En gürültülü kaynaktan uzaklaşın ya da mikrofon deliğine hiçbir şeyin değmediğinden emin olun."] },
  { code: "F03", sev: "error",
    en: ["Audio read errors", "The microphone interface returned short or failed reads.", "Restart the device. If it comes back, check the SCK and WS wires and the solder joints."],
    tr: ["Ses okuma hatası", "Mikrofon arayüzü eksik ya da hatalı okuma döndürdü.", "Cihazı yeniden başlatın. Tekrar olursa SCK ve WS kablolarını ve lehim noktalarını kontrol edin."] },
  { code: "F04", sev: "warning",
    en: ["Battery low", "The battery is under 15%.", "Charge it with any USB-C phone charger. The power switch must be ON to charge."],
    tr: ["Pil zayıf", "Pil %15’in altında.", "Herhangi bir USB-C telefon şarj cihazıyla şarj edin. Şarj için güç anahtarı AÇIK olmalı."] },
  { code: "F05", sev: "error",
    en: ["Battery empty", "The battery is under 3%. The device goes to deep sleep to protect the battery.", "Charge it now. Press the button to wake it up after charging."],
    tr: ["Pil bitti", "Pil %3’ün altında. Pili korumak için cihaz derin uykuya geçer.", "Hemen şarj edin. Şarjdan sonra uyandırmak için butona basın."] },
  { code: "F06", sev: "warning",
    en: ["Device too hot", "The chip is above 70 °C.", "Take it out of direct sun or a tight pocket and let it cool down. The case vents must stay open."],
    tr: ["Cihaz çok sıcak", "Çip 70 °C’nin üzerinde.", "Doğrudan güneşten ya da dar bir cepten çıkarıp soğumasını bekleyin. Kasa havalandırma delikleri açık kalmalı."] },
  { code: "F07", sev: "warning",
    en: ["Low memory", "Less than 30 KB of internal memory is free.", "Restart the device. If it keeps happening, send the device messages (Device tab) to the developer."],
    tr: ["Bellek az", "30 KB’tan az iç bellek boş.", "Cihazı yeniden başlatın. Sürekli olursa cihaz mesajlarını (Cihaz sekmesi) geliştiriciye gönderin."] },
  { code: "F08", sev: "error",
    en: ["Self-test failed", "At start-up the device compares its own results on built-in test sounds with the answers computed on the PC. They did not match.", "Re-install the firmware and the file system (runbook, Stage 9). Until then, answers may be wrong."],
    tr: ["Öz test başarısız", "Açılışta cihaz, yerleşik test seslerindeki sonuçlarını bilgisayarda hesaplanan yanıtlarla karşılaştırır. Eşleşmediler.", "Yazılımı ve dosya sistemini yeniden yükleyin (çalıştırma kılavuzu, 9. aşama). O zamana kadar yanıtlar yanlış olabilir."] },
  { code: "F09", sev: "error",
    en: ["Model error", "The neural network could not run.", "In Settings choose “Back to factory model”. If it was the factory model, re-install the firmware."],
    tr: ["Model hatası", "Sinir ağı çalıştırılamadı.", "Ayarlar’da “Fabrika modeline dön”ü seçin. Zaten fabrika modeliyse yazılımı yeniden yükleyin."] },
  { code: "F10", sev: "warning",
    en: ["Battery gauge missing", "The MAX17048 fuel gauge does not answer, so battery level is unknown.", "Check the I2C wires on D4 (SDA) and D5 (SCL) and the gauge's power."],
    tr: ["Pil ölçer yok", "MAX17048 pil ölçer yanıt vermiyor; pil seviyesi bilinmiyor.", "D4 (SDA) ve D5 (SCL) üzerindeki I2C kablolarını ve ölçerin beslemesini kontrol edin."] },
  { code: "F11", sev: "info",
    en: ["Vibration motor missing", "The DRV2605L haptic driver does not answer.", "Check the I2C wires on D4/D5 and the driver's 3V3 and GND."],
    tr: ["Titreşim yok", "DRV2605L titreşim sürücüsü yanıt vermiyor.", "D4/D5 üzerindeki I2C kablolarını ve sürücünün 3V3 ile GND bağlantısını kontrol edin."] },
  { code: "F12", sev: "warning",
    en: ["Voice files missing", "The spoken clips are not in the device's file system, so it cannot speak.", "Flash the file system once: scripts/esp32_make_fs.py --port <port> (runbook, Stage 9)."],
    tr: ["Ses dosyaları yok", "Konuşma kayıtları cihazın dosya sisteminde değil; konuşamaz.", "Dosya sistemini bir kez yükleyin: scripts/esp32_make_fs.py --port <port> (çalıştırma kılavuzu, 9. aşama)."] },
  { code: "F13", sev: "info",
    en: ["Microphone not calibrated", "Every microphone colours sound a little. Without calibration accuracy drops a lot (42% instead of 58% on TAU).", "Hold the button for 5 seconds, or use Device > Calibrate. Do it in 2-3 different places for the best result."],
    tr: ["Mikrofon ayarsız", "Her mikrofon sesi biraz renklendirir. Ayar yapılmazsa doğruluk çok düşer (TAU’da %58 yerine %42).", "Butona 5 saniye basılı tutun ya da Cihaz > Mikrofonu ayarla’yı kullanın. En iyi sonuç için 2-3 farklı yerde yapın."] },
  { code: "F14", sev: "info",
    en: ["Phone not connected", "The phone was connected earlier and the link dropped (out of range, or the app closed).", "Keep the phone within about 10 m and open the app; it reconnects by itself."],
    tr: ["Telefon bağlı değil", "Telefon daha önce bağlıydı ve bağlantı koptu (menzil dışı ya da uygulama kapandı).", "Telefonu yaklaşık 10 m içinde tutun ve uygulamayı açın; kendiliğinden yeniden bağlanır."] },
  { code: "F15", sev: "info",
    en: ["No screen", "The OLED display does not answer. Everything else still works.", "Check the display's 4 wires: VCC, GND, SDA (D4), SCL (D5)."],
    tr: ["Ekran yok", "OLED ekran yanıt vermiyor. Geri kalan her şey çalışır.", "Ekranın 4 kablosunu kontrol edin: VCC, GND, SDA (D4), SCL (D5)."] },
  { code: "F16", sev: "warning",
    en: ["The power dipped and the device restarted", "The supply voltage fell so low that the chip reset itself (a brown-out). Usually a nearly empty battery, or the 220 uF capacitor at the amplifier is missing or badly soldered.", "Charge the battery. If it happens with a full battery, check the capacitors at the amplifier and the battery wires (26 AWG)."],
    tr: ["Güç düştü ve cihaz yeniden başladı", "Besleme gerilimi çip kendini sıfırlayacak kadar düştü. Genellikle pil neredeyse boştur ya da amfideki 220 uF kondansatör eksik veya kötü lehimlenmiştir.", "Pili şarj edin. Pil doluyken de oluyorsa amfideki kondansatörlere ve pil kablolarına (26 AWG) bakın."] },
];

// Active faults from the status mask, most serious first.
function activeFaults(mask) {
  const order = { error: 0, warning: 1, info: 2 };
  return FAULTS.filter((_, i) => (mask >>> i) & 1).sort((a, b) => order[a.sev] - order[b.sev]);
}

function faultText(f) {
  const [title, what, fix] = f[LANG] || f.en;
  return { title, what, fix };
}
