#include <WiFi.h>
#include <HTTPClient.h>
#include <ESP32Servo.h>

const char* SSID          = "Wokwi-GUEST";
const char* PASS          = "";
const char* BASE          = "http://host.wokwi.internal:8080";
const char* DEVICE_SERIAL = "DISPENSER001";

const int SERVO_PIN  = 18;
const int BUTTON_PIN = 4;

const int SLOT_COUNT = 4;
const int SLOT_ANGLES[4] = {0, 45, 90, 135};
const int HOME_ANGLE = 0;

Servo dispenserServo;
bool lastButton = HIGH;

int angleForSlot(int slot) {
  if (slot < 1 || slot > SLOT_COUNT) return -1;
  return SLOT_ANGLES[slot - 1];
}

void dispenseFromSlot(int slot) {
  int angle = angleForSlot(slot);
  if (angle < 0) {
    Serial.printf("Invalid cartridgeSlot: %d\n", slot);
    return;
  }
  Serial.printf("Dispensing from slot %d (angle %d)\n", slot, angle);
  dispenserServo.write(angle);
  delay(700);
  dispenserServo.write(HOME_ANGLE);
  delay(300);
}

int extractInt(const String& json, const char* key) {
  String needle = String("\"") + key + "\":";
  int p = json.indexOf(needle);
  if (p < 0) return -1;
  p += needle.length();
  int end = p;
  while (end < (int)json.length() && (isdigit(json[end]) || json[end] == '-')) end++;
  return json.substring(p, end).toInt();
}

void reportEvent(int slot, int medicationId) {
  HTTPClient ev;
  ev.setTimeout(60000);
  String url = String(BASE) + "/device/" + DEVICE_SERIAL + "/events";
  Serial.println("Reporting to " + url);

  if (!ev.begin(url)) { Serial.println("events begin failed"); return; }
  ev.addHeader("Content-Type", "application/json");

  String body = String("{\"state\":\"dispensed\",\"cartridgeSlot\":") + slot +
                ",\"medicationId\":" + medicationId + "}";
  Serial.println("Event body: " + body);

  int code = ev.POST(body);
  Serial.printf("Events HTTP %d\n", code);
  if (code > 0) Serial.println("Events resp: " + ev.getString());
  else Serial.println(ev.errorToString(code));
  ev.end();
}

void pollAndDispense() {
  HTTPClient http;
  http.setTimeout(60000);
  String url = String(BASE) + "/device/" + DEVICE_SERIAL + "/commands";
  if (!http.begin(url)) { Serial.println("begin failed"); return; }

  int code = http.GET();
  Serial.printf("Poll HTTP %d\n", code);

  if (code == 200) {
    String resp = http.getString();
    Serial.println("Response: " + resp);

    if (resp.indexOf("\"command\":null") >= 0) {
      Serial.println("No command queued.");
    } else if (resp.indexOf("\"action\":\"dispense\"") >= 0) {
      int slot   = extractInt(resp, "cartridgeSlot");
      int medId  = extractInt(resp, "medicationId");
      Serial.printf("Parsed slot=%d medicationId=%d\n", slot, medId);
      dispenseFromSlot(slot);
      reportEvent(slot, medId);
    } else {
      Serial.println("Unknown command.");
    }
  } else {
    Serial.println(http.errorToString(code));
  }
  http.end();
}

void setup() {
  Serial.begin(115200);
  WiFi.begin(SSID, PASS, 6);
  while (WiFi.status() != WL_CONNECTED) delay(500);
  Serial.println("\nWiFi up");

  dispenserServo.attach(SERVO_PIN);
  dispenserServo.write(HOME_ANGLE);
  pinMode(BUTTON_PIN, INPUT_PULLUP);
  Serial.println("Ready — press the button to poll for a dispense command.");
}

void loop() {
  bool state = digitalRead(BUTTON_PIN);
  if (lastButton == HIGH && state == LOW) {
    pollAndDispense();
    delay(300);
  }
  lastButton = state;
}