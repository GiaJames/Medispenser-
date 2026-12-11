#include <WiFi.h>
#include <HTTPClient.h>
#include <WiFiClientSecure.h>
#include <ESP32Servo.h>

const char* WIFI_SSID     = "Wokwi-GUEST";
const char* WIFI_PASSWORD = "";
const char* BASE_URL      = "https://medispenser-api-latest.onrender.com";
const char* DEVICE_SERIAL = "DISPENSER001";

const int SERVO_PIN  = 18;
const int BUTTON_PIN = 4;

Servo dispenserServo;
bool lastButtonState = HIGH;

void dispense() {
  dispenserServo.write(90);
  delay(500);
  dispenserServo.write(0);
}

void fetchCommandOnce() {
  Serial.println("Fetching command from Render...");

  WiFiClientSecure client;
  client.setInsecure();
  client.setTimeout(60);

  HTTPClient http;
  http.setTimeout(60000);
  http.setFollowRedirects(HTTPC_STRICT_FOLLOW_REDIRECTS);

  String url = String(BASE_URL) + "/device/" + DEVICE_SERIAL + "/commands";
  if (!http.begin(client, url)) {
    Serial.println("http.begin failed");
    return;
  }

  int code = http.GET();
  Serial.printf("HTTP Status: %d\n", code);

  if (code == 200) {
    String resp = http.getString();
    Serial.println("Response: " + resp);

    if (resp.indexOf("\"command\":null") >= 0) {
      Serial.println("No command queued.");
    } else if (resp.indexOf("\"action\":\"dispense\"") >= 0) {
      Serial.println("Dispense command received — activating servo.");
      dispense();
    } else {
      Serial.println("Unknown command type.");
    }
  } else {
    Serial.print("Request failed: ");
    Serial.println(http.errorToString(code));
  }

  http.end();
}

void setup() {
  Serial.begin(115200);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD, 6);
  while (WiFi.status() != WL_CONNECTED) { delay(500); Serial.print("."); }
  Serial.println("\nWiFi connected!");

  dispenserServo.attach(SERVO_PIN);
  dispenserServo.write(0);

  pinMode(BUTTON_PIN, INPUT_PULLUP);
  Serial.println("Ready — press the button to fetch a command.");
}

void loop() {
  bool state = digitalRead(BUTTON_PIN);

  // Detect button press (HIGH -> LOW transition)
  if (lastButtonState == HIGH && state == LOW) {
    fetchCommandOnce();
    delay(300);   // debounce
  }

  lastButtonState = state;
}