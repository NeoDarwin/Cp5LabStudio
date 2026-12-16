// CP5LabStudio · Mission « Chambre froide » · relevé réel de température
// Capteur LM35 (10 mV/°C) : +Vs sur 5V (VIN, le LM35 demande au moins 4 V), sortie sur GPIO34, masse sur GND.
// La sortie du LM35 (0 à 1,5 V) reste compatible avec le CAN 3,3 V de l'ESP32.
// Liaison série 115 200 bauds. Chaque ligne : temps_ms;temperature_°C, toutes les 500 ms.
// Le banc Web calcule la moyenne, l'écart-type, uA = s/√n, uB de la sonde et le résultat T ± U.

const int PIN_LM35 = 34;
const int MOYENNE = 16;           // 16 conversions moyennées par mesure : réduit le bruit du CAN
unsigned long t0;

void setup() {
  Serial.begin(115200);
  analogReadResolution(12);
  t0 = millis();
  Serial.println("# CP5LabStudio LM35 prêt");
}

void loop() {
  uint32_t mv = 0;
  for (int i = 0; i < MOYENNE; i++) mv += analogReadMilliVolts(PIN_LM35);   // tension étalonnée en mV
  float temperature = mv / (float)MOYENNE / 10.0;                          // 10 mV par °C
  Serial.printf("%lu;%.2f\n", millis() - t0, temperature);
  delay(500);
}
