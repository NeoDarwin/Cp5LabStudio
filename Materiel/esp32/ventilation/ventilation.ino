// CP5LabStudio · Mission « Baie ventilée » · régulation proportionnelle réelle
// LM35 : +Vs sur 5V (VIN), sortie sur GPIO34. Ventilateur 12 V : MOSFET logique (IRLZ44N) commandé par GPIO25,
// diode de roue libre (1N4007) en parallèle sur le ventilateur, masses communes.
// Commande : α = Kp·(T − Tc), limité entre αmin et 1, MLI à 25 kHz.
// Le bouton « Lancer la mesure » du banc Web envoie la consigne et le gain : « TC 35 » puis « KP 0.05 ».
// Chaque ligne : temps_ms;temperature_°C;rapport_cyclique_%.

const int PIN_LM35 = 34;
const int PIN_FAN = 25;
const int FREQ = 25000;           // 25 kHz : au-dessus de l'audible
const int RESOLUTION = 10;        // rapport cyclique codé sur 10 bits (0 à 1023)

float Tc = 35.0;                  // consigne en °C
float Kp = 0.1;                   // gain proportionnel en /°C
float alphaMin = 0.2;             // ventilation minimale
unsigned long t0;

void lireCommande() {
  while (Serial.available()) {
    String c = Serial.readStringUntil('\n');
    c.trim();
    c.replace(',', '.');
    if (c.startsWith("TC ")) Tc = c.substring(3).toFloat();
    else if (c.startsWith("KP ")) Kp = c.substring(3).toFloat();
    else if (c.startsWith("AMIN ")) alphaMin = c.substring(5).toFloat();
    Serial.printf("# Tc = %.1f °C · Kp = %.3f /°C · αmin = %.2f\n", Tc, Kp, alphaMin);
  }
}

void setup() {
  Serial.begin(115200);
  analogReadResolution(12);
#if ESP_ARDUINO_VERSION_MAJOR >= 3
  ledcAttach(PIN_FAN, FREQ, RESOLUTION);
#else
  ledcSetup(0, FREQ, RESOLUTION);
  ledcAttachPin(PIN_FAN, 0);
#endif
  t0 = millis();
  Serial.println("# CP5LabStudio ventilation prête");
}

void loop() {
  lireCommande();
  uint32_t mv = 0;
  for (int i = 0; i < 16; i++) mv += analogReadMilliVolts(PIN_LM35);
  float T = mv / 16.0 / 10.0;
  float alpha = constrain(Kp * (T - Tc), alphaMin, 1.0);
  uint32_t duty = (uint32_t)(alpha * ((1 << RESOLUTION) - 1));
#if ESP_ARDUINO_VERSION_MAJOR >= 3
  ledcWrite(PIN_FAN, duty);
#else
  ledcWrite(0, duty);
#endif
  Serial.printf("%lu;%.2f;%.1f\n", millis() - t0, T, alpha * 100.0);
  delay(500);
}
