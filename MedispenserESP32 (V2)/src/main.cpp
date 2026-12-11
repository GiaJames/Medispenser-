#include <Arduino.h>
#include <ESP32Servo.h>

// Wokwi ESP32 DevKit V1 pin assignments.
constexpr uint8_t SERVO_PIN = 18;
constexpr uint8_t BUTTON_PIN = 4;
constexpr uint8_t LED_PIN = 2;  // ESP32 DevKit onboard LED on this board

constexpr int SERVO_CLOSED_ANGLE = 0;
constexpr int SERVO_OPEN_ANGLE = 90;
constexpr unsigned long BUTTON_DEBOUNCE_MS = 50;
constexpr unsigned long DISPENSE_OPEN_MS = 1200;

Servo dispenserServo;

enum class DispenserState {
  READY,
  DISPENSING
};

DispenserState state = DispenserState::READY;
unsigned long lastButtonChangeMs = 0;
int lastRawButtonState = HIGH;
int stableButtonState = HIGH;
String serialLine;

void printReady() {
  Serial.println("{\"type\":\"status\",\"state\":\"ready\"}");
}

void dispense() {
  // Do not start a second cycle while one is already running.
  if (state != DispenserState::READY) {
    Serial.println("{\"type\":\"status\",\"state\":\"busy\"}");
    return;
  }

  state = DispenserState::DISPENSING;
  Serial.println("{\"type\":\"status\",\"state\":\"dispensing\",\"slot\":1}");

  digitalWrite(LED_PIN, HIGH);
  dispenserServo.write(SERVO_OPEN_ANGLE);
  delay(DISPENSE_OPEN_MS);

  dispenserServo.write(SERVO_CLOSED_ANGLE);
  delay(400);
  digitalWrite(LED_PIN, LOW);

  Serial.println("{\"type\":\"event\",\"event\":\"dispense_complete\",\"slot\":1,\"success\":true}");
  state = DispenserState::READY;
  printReady();
}

void handleSerialInput() {
  while (Serial.available() > 0) {
    const char c = static_cast<char>(Serial.read());

    if (c == '\r') {
      continue;
    }

    if (c == '\n') {
      serialLine.trim();
      serialLine.toUpperCase();

      if (serialLine == "DISPENSE") {
        dispense();
      } else if (serialLine == "STATUS") {
        printReady();
      } else if (!serialLine.isEmpty()) {
        Serial.println("Unknown command. Use DISPENSE or STATUS.");
      }

      serialLine = "";
    } else if (serialLine.length() < 80) {
      serialLine += c;
    } else {
      serialLine = "";
      Serial.println("Input too long; command cleared.");
    }
  }
}

void handleButton() {
  const int rawState = digitalRead(BUTTON_PIN);

  if (rawState != lastRawButtonState) {
    lastButtonChangeMs = millis();
    lastRawButtonState = rawState;
  }

  if ((millis() - lastButtonChangeMs) >= BUTTON_DEBOUNCE_MS &&
      rawState != stableButtonState) {
    stableButtonState = rawState;

    // INPUT_PULLUP means LOW while the button is pressed.
    if (stableButtonState == LOW) {
      dispense();
    }
  }
}

void setup() {
  Serial.begin(115200);

  pinMode(BUTTON_PIN, INPUT_PULLUP);
  pinMode(LED_PIN, OUTPUT);
  digitalWrite(LED_PIN, LOW);

  dispenserServo.setPeriodHertz(50);
  dispenserServo.attach(SERVO_PIN, 500, 2400);
  dispenserServo.write(SERVO_CLOSED_ANGLE);

  delay(250);
  Serial.println();
  Serial.println("Medication dispenser prototype starting.");
  Serial.println("Commands: DISPENSE, STATUS");
  printReady();
}

void loop() {
  handleSerialInput();
  handleButton();
}
