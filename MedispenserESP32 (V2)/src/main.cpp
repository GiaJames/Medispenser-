#include <WiFi.h>
#include <HTTPClient.h>
#include <WiFiClientSecure.h>

const char* ssid = "Wokwi-GUEST";
const char* password = "";
const char* serverUrl = "https://medispenser-api-latest.onrender.com/auth/register";

void setup() {
  Serial.begin(115200);
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) { delay(500); Serial.print("."); }
  Serial.println("\nWiFi Connected!");

  String jsonPayload = "{";
  jsonPayload += "\"name\":\"Auto Patient\",";
  jsonPayload += "\"email\":\"auto-patient@example.com\",";
  jsonPayload += "\"password\":\"autopass123\",";
  jsonPayload += "\"role\":\"PATIENT\"";
  jsonPayload += "}";

  WiFiClientSecure client;
  client.setInsecure();
  HTTPClient https;
  https.setTimeout(60000);
  https.begin(client, serverUrl);
  https.addHeader("Content-Type", "application/json");

  int code = https.POST(jsonPayload);
  Serial.printf("HTTP %d\n", code);
  if (code > 0) Serial.println(https.getString());
  else Serial.println(https.errorToString(code));
  https.end();
}

void loop() { delay(10000); }