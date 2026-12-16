// CP5LabStudio · Mission « Circuit RC » · charge réelle d'un condensateur
// Câblage : D7 → R → C → GND ; le point commun R-C va sur A0.
// Valeurs conseillées : R = 100 kΩ, C = 1 µF, soit τ = 100 ms. Réglez le banc Web sur les mêmes valeurs.
// Liaison série 115 200 bauds. Le bouton « Lancer la mesure » envoie GO : décharge, puis charge mesurée.
// Chaque ligne envoyée : temps_ms;tension_V. Les lignes qui commencent par # sont des messages.

#if defined(ESP32)
const int PIN_CHARGE = 25;        // sortie numérique
const int PIN_MESURE = 34;        // entrée analogique
const float VREF = 3.3;
const float CAN_MAX = 4095.0;     // CAN 12 bits
#else
const int PIN_CHARGE = 7;
const int PIN_MESURE = A0;
const float VREF = 5.0;           // 3.3 sur une carte alimentée en 3,3 V
const float CAN_MAX = 1023.0;     // CAN 10 bits
#endif

const unsigned long PERIODE_US = 2000;   // une mesure toutes les 2 ms
const unsigned long DUREE_MS = 700;      // environ 7 τ pour τ = 100 ms

void mesurer() {
  digitalWrite(PIN_CHARGE, LOW);         // décharge complète avant l'essai
  delay(DUREE_MS);
  Serial.println(F("# start"));
  unsigned long t0 = micros();
  unsigned long prochain = t0;
  digitalWrite(PIN_CHARGE, HIGH);        // échelon de tension
  while (micros() - t0 < DUREE_MS * 1000UL) {
    if ((long)(micros() - prochain) >= 0) {
      unsigned long t = micros() - t0;
      int n = analogRead(PIN_MESURE);
      Serial.print(t / 1000.0, 1);
      Serial.print(';');
      Serial.println(n * VREF / CAN_MAX, 3);
      prochain += PERIODE_US;
    }
  }
  Serial.println(F("# end"));
}

void setup() {
  pinMode(PIN_CHARGE, OUTPUT);
  digitalWrite(PIN_CHARGE, LOW);
  Serial.begin(115200);
  Serial.println(F("# CP5LabStudio RC prêt : cliquez sur « Lancer la mesure »"));
}

void loop() {
  if (Serial.available()) {
    String c = Serial.readStringUntil('\n');
    c.trim();
    if (c.equalsIgnoreCase("GO")) mesurer();
  }
}
