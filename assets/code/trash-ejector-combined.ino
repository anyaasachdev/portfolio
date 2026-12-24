#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include <Adafruit_NeoPixel.h>
#include <Servo.h>
#include <Stepper.h>

// oled variables
#define SCREEN_WIDTH 128
#define SCREEN_HEIGHT 32
#define OLED_RESET -1
Adafruit_SSD1306 display(SCREEN_WIDTH, SCREEN_HEIGHT, &Wire, OLED_RESET);
bool oledWorking = false;

// pins
const int NEOPIXEL_PIN     = 12;
const int LIMIT_SWITCH_PIN = 9;
const int BUTTON_PIN       = 4;
const int SERVO_PIN        = 8;
const int STBY_PIN         = 5;

const int STEPPER_PIN_1 = 2;
const int STEPPER_PIN_2 = 3;
const int STEPPER_PIN_3 = 6;
const int STEPPER_PIN_4 = 7;

// neo pixel object
const int NUM_PIXELS = 4;
Adafruit_NeoPixel strip(NUM_PIXELS, NEOPIXEL_PIN, NEO_GRB + NEO_KHZ800);

// servo object
Servo hatchServo;

const int SERVO_CLOSED_ANGLE = 0;
const int SERVO_OPEN_ANGLE   = 120;
const unsigned long SERVO_MOVE_MS = 1000;

// stepper object
const int MOTOR_STEPS_PER_REV = 200;
Stepper ejectStepper(MOTOR_STEPS_PER_REV, STEPPER_PIN_1, STEPPER_PIN_2, STEPPER_PIN_3, STEPPER_PIN_4);

const int STEPPER_RPM = 30;
const long EJECT_STEPS = 2500;
const int STEP_CHUNK = 10;

// phase timing in ms
const unsigned long T_DEPRESSURIZE = 2000;
const unsigned long T_EJECT_PAUSE  = 1000;
const unsigned long T_REPRESSURIZE = 8000;

// button
bool buttonPressed() {
  return digitalRead(BUTTON_PIN) == LOW;
}

void waitForButtonRelease() {
  while (buttonPressed()) {
    delay(10);
  }
}


bool hatchClosed() {
  return digitalRead(LIMIT_SWITCH_PIN) == HIGH;
}

void setAllLEDs(uint32_t color) {
  for (int i = 0; i < NUM_PIXELS; i++) {
    strip.setPixelColor(i, color);
  }
  strip.show();
}

void showText(const char* a, const char* b = "", const char* c = "") {
  if (!oledWorking) return;

  display.clearDisplay();
  display.setTextSize(1);
  display.setTextColor(SSD1306_WHITE, SSD1306_BLACK);
  display.setCursor(0, 0);

  display.println(a);
  display.println(b);
  display.println(c);

  display.display();
}

// servo helpers
void moveServo(int angle) {
  hatchServo.attach(SERVO_PIN);
  delay(50);

  hatchServo.write(angle);
  delay(SERVO_MOVE_MS);

  hatchServo.detach();
}

void openHatchServo() {
  moveServo(SERVO_OPEN_ANGLE);
}

void closeHatchServo() {
  moveServo(SERVO_CLOSED_ANGLE);
}

// stepper driver on and off
void stepperEnable() {
  digitalWrite(STBY_PIN, HIGH);
  delay(5);
}

void stepperDisable() {
  digitalWrite(STBY_PIN, LOW);
}

// abort if the hatch opens or the button is pressed
bool abortRequested() {
  if (!hatchClosed()) return true;
  if (buttonPressed()) return true;
  return false;
}

void abortCycleUI() {
  stepperDisable();

  setAllLEDs(strip.Color(255, 0, 0));
  closeHatchServo();
  showText("CYCLE ABORTED", "Button pressed or", "hatch opened");


  delay(1500);
  waitForButtonRelease();
}

bool safeDelay(unsigned long ms, bool checkHatch) {
  unsigned long start = millis();

  while (millis() - start < ms) {
    if (buttonPressed()) return false;
    if (checkHatch && !hatchClosed()) return false;
    delay(10);
  }

  return true;
}

bool safeStepperMove(long totalSteps) {
  stepperEnable();

  long moved = 0;

  while (moved < totalSteps) {
    if (abortRequested()) {
      stepperDisable();
      return false;
    }

    long remaining = totalSteps - moved;
    int thisChunk = remaining >= STEP_CHUNK ? STEP_CHUNK : remaining;

    ejectStepper.step(thisChunk);
    moved += thisChunk;
  }

  stepperDisable();
  return true;
}

// startup splash
void startupSplash() {
  if (!oledWorking) return;

  display.clearDisplay();
  display.display();
  delay(100);

  display.clearDisplay();
  display.setTextSize(2);
  display.setTextColor(SSD1306_WHITE, SSD1306_BLACK);
  display.setCursor(10, 8);
  display.print("TRASH");
  display.display();

  delay(900);

  display.clearDisplay();
  display.display();
  delay(50);

  display.clearDisplay();
  display.setTextSize(2);
  display.setTextColor(SSD1306_WHITE, SSD1306_BLACK);
  display.setCursor(5, 8);
  display.print("EJECTOR");
  display.display();

  delay(900);

  display.clearDisplay();
  display.display();
}


void idleScreen() {
  if (!hatchClosed()) {
    setAllLEDs(strip.Color(255, 80, 0));
    showText("CLOSE HATCH", "Limit not pressed", "Then press button");
  } else {
    setAllLEDs(strip.Color(0, 0, 255));
    showText("READY", "Hatch closed OK", "Press button");
  }
}

// full ejection cycle
void runCycle() {
  if (!hatchClosed()) return;

  waitForButtonRelease();

  setAllLEDs(strip.Color(255, 165, 0));
  showText("PHASE 1", "DEPRESSURIZING", "Do not open hatch");

  if (!safeDelay(T_DEPRESSURIZE, true)) {
    abortCycleUI();
    return;
  }

  setAllLEDs(strip.Color(255, 255, 0));
  showText("PHASE 2", "OPENING HATCH", "");

  openHatchServo();

  if (!safeDelay(500, false)) {
    abortCycleUI();
    return;
  }

  setAllLEDs(strip.Color(255, 120, 0));
  showText("PHASE 3", "EJECTING TRASH");

  if (!safeStepperMove(EJECT_STEPS)) {
    abortCycleUI();
    return;
  }

  if (!safeDelay(T_EJECT_PAUSE, false)) {
    abortCycleUI();
    return;
  }

  setAllLEDs(strip.Color(255, 255, 0));
  showText("PHASE 4", "CLOSING HATCH", "");

  closeHatchServo();

  if (!safeDelay(500, false)) {
    abortCycleUI();
    return;
  }

  setAllLEDs(strip.Color(0, 255, 255));
  showText("PHASE 5", "REPRESSURIZING", "");

  if (!safeDelay(T_REPRESSURIZE, false)) {
    abortCycleUI();
    return;
  }

  setAllLEDs(strip.Color(0, 255, 0));
  showText("CYCLE COMPLETE", "Safe to open", "");

  delay(2000);
  waitForButtonRelease();
}

// setup
void setup() {
  Serial.begin(9600);

  pinMode(BUTTON_PIN, INPUT_PULLUP);
  pinMode(LIMIT_SWITCH_PIN, INPUT_PULLUP);
  pinMode(STBY_PIN, OUTPUT);

  stepperDisable();

  strip.begin();
  strip.setBrightness(40);
  strip.show();

  Wire.begin();
  Wire.setClock(100000L);

  oledWorking = display.begin(SSD1306_SWITCHCAPVCC, 0x3C);

  if (oledWorking) {
    display.clearDisplay();
    display.display();
    delay(200);
  }

  ejectStepper.setSpeed(STEPPER_RPM);

  closeHatchServo();

  startupSplash();
}

void loop() {
  idleScreen();

  if (buttonPressed() && hatchClosed()) {
    runCycle();
  }

  delay(100);
}
