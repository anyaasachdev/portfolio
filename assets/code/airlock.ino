#include <Adafruit_NeoPixel.h>
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include <Servo.h>
#include <Adafruit_VL53L1X.h>


// OLED Display Setup - 128x32
#define SCREEN_WIDTH 128
#define SCREEN_HEIGHT 32
#define OLED_RESET -1
Adafruit_SSD1306 display(SCREEN_WIDTH, SCREEN_HEIGHT, &Wire, OLED_RESET);


// NeoPixel Setup
#define NEOPIXEL_PIN 6
#define NUM_PIXELS 6
Adafruit_NeoPixel strip(NUM_PIXELS, NEOPIXEL_PIN, NEO_GRB + NEO_KHZ800);


// VL53L1X ToF Sensor
Adafruit_VL53L1X vl53 = Adafruit_VL53L1X();


// Servo Setup
Servo hatchServo;
const int servoPin = 9;
const int STOP = 90;
const int CW = 0;
const int CCW = 180;


// Pins
const int btnPin = 2;
const int limitSwitchPin = 4;


// Distance thresholds (in millimeters)
const int EMPTY_DISTANCE = 90;     // ~3.5 inches (no can)
const int CAN_PRESENT_THRESHOLD = 60;  // ~2.4 inches (can detected if less than this)


// State
int lastBtn = LOW;
bool trashPresent = false;
bool lastTrashState = false;
bool oledWorking = false;
bool tofWorking = false;
bool cycleAborted = false;


// Distance sensor filtering
const int NUM_READINGS = 5;
int distanceReadings[NUM_READINGS];
int distanceIndex = 0;


void setup() {
 Serial.begin(9600);
 delay(500);
 Serial.println(F("Starting initialization..."));
  pinMode(btnPin, INPUT);
 pinMode(limitSwitchPin, INPUT_PULLUP);
 Serial.println(F("Pins configured"));
  // Initialize distance readings array
 for (int i = 0; i < NUM_READINGS; i++) {
   distanceReadings[i] = EMPTY_DISTANCE;
 }
  // Initialize NeoPixels
 strip.begin();
 strip.setBrightness(50);
 strip.show();
 Serial.println(F("NeoPixels initialized"));
  // Test NeoPixels
 for(int i = 0; i < NUM_PIXELS; i++) {
   strip.setPixelColor(i, strip.Color(255, 255, 255));
 }
 strip.show();
 delay(500);
 setAllLEDs(strip.Color(0, 0, 0));
 Serial.println(F("NeoPixel test complete"));
  // Initialize I2C
 Wire.begin();
 Wire.setClock(400000L);
 delay(100);
 Serial.println(F("I2C initialized"));
  // Initialize VL53L1X ToF Sensor
 Serial.println(F("Initializing VL53L1X ToF sensor..."));
 if (!vl53.begin(0x29, &Wire)) {
   Serial.println(F("ERROR: VL53L1X not found!"));
   tofWorking = false;
   // Flash red to indicate sensor error
   for(int j = 0; j < 5; j++) {
     setAllLEDs(strip.Color(255, 0, 0));
     delay(300);
     setAllLEDs(strip.Color(0, 0, 0));
     delay(300);
   }
 } else {
   Serial.println(F("VL53L1X found!"));

   // Start ranging
   if (!vl53.startRanging()) {
     Serial.println(F("ERROR: Couldn't start ranging"));
     tofWorking = false;
   } else {
     Serial.println(F("VL53L1X ranging started"));
     tofWorking = true;

     // Set timing budget
     vl53.setTimingBudget(50);
     Serial.println(F("Timing budget: 50ms"));
   }
 }
  // Initialize OLED - 128x32
 Serial.println(F("Initializing 128x32 OLED at 0x3C..."));
 delay(100);
  if(display.begin(SSD1306_SWITCHCAPVCC, 0x3C)) {
   Serial.println(F("SUCCESS! OLED working"));
   oledWorking = true;
 } else {
   Serial.println(F("OLED init failed"));
   oledWorking = false;

   // Flash orange
   for(int j = 0; j < 5; j++) {
     setAllLEDs(strip.Color(255, 100, 0));
     delay(300);
     setAllLEDs(strip.Color(0, 0, 0));
     delay(300);
   }
 }
  // Initialize Servo
 hatchServo.attach(servoPin);
 hatchServo.write(STOP);
 delay(50);
 Serial.println(F("Servo initialized"));
  if (oledWorking) {
   // Startup screen
   display.clearDisplay();
   display.setTextSize(2);
   display.setTextColor(WHITE);
   display.setCursor(10, 8);
   display.print(F("TRASH"));
   display.display();
   delay(1000);

   display.clearDisplay();
   display.setTextSize(2);
   display.setCursor(5, 8);
   display.print(F("EJECTOR"));
   display.display();
   delay(1000);
 }
  // LEDs pulse
 for(int i = 0; i < 3; i++) {
   setAllLEDs(strip.Color(0, 0, 255));
   delay(300);
   setAllLEDs(strip.Color(0, 0, 0));
   delay(300);
 }
  Serial.println(F("========================="));
 Serial.println(F("System Ready!"));
 if (tofWorking) {
   Serial.print(F("Empty distance: ~"));
   Serial.print(EMPTY_DISTANCE);
   Serial.println(F("mm"));
   Serial.print(F("Can threshold: <"));
   Serial.print(CAN_PRESENT_THRESHOLD);
   Serial.println(F("mm"));
 }
 Serial.println(F("========================="));
  updateIdleDisplay();
}


void loop() {
 hatchServo.write(STOP);
  // Check limit switch
 int switchState = digitalRead(limitSwitchPin);
 bool innerHatchClosed = (switchState == LOW);
  // Read distance sensor with filtering
 if (tofWorking) {
   trashPresent = checkForCan();
 } else {
   trashPresent = false; // Can't detect without sensor
 }
  // Debug output
 static unsigned long lastDebug = 0;
 if (millis() - lastDebug > 2000) {
   lastDebug = millis();

   if (tofWorking && vl53.dataReady()) {
     int16_t distance = vl53.distance();
     if (distance != -1) {
       Serial.print(F("Distance: "));
       Serial.print(distance);
       Serial.print(F("mm (~"));
       Serial.print(distance / 25.4, 1);
       Serial.print(F("in) | "));
     }
   }

   Serial.print(F("Trash: "));
   Serial.print(trashPresent ? "YES" : "NO");
   Serial.print(F(" | Inner Hatch: "));
   Serial.print(innerHatchClosed ? "CLOSED" : "OPEN");
   Serial.print(F(" | OLED: "));
   Serial.print(oledWorking ? "OK" : "FAIL");
   Serial.print(F(" | ToF: "));
   Serial.println(tofWorking ? "OK" : "FAIL");
 }
  // Update display if trash state changed
 if (trashPresent != lastTrashState) {
   Serial.print(F(">>> Trash state changed: "));
   Serial.println(trashPresent ? "DETECTED" : "REMOVED");
   updateIdleDisplay();
 }
 lastTrashState = trashPresent;
  // Button check - only respond to button press (LOW to HIGH transition)
 int btn = digitalRead(btnPin);
 if (btn == HIGH && lastBtn == LOW) {
   Serial.println(F(">>> BUTTON PRESSED <<<"));
   delay(50); // Debounce

   // Re-check button after debounce to confirm it's still pressed
   if (digitalRead(btnPin) == HIGH) {
     // Check all conditions before starting cycle
     if (!tofWorking) {
       showError("SENSOR ERROR", "ToF not working");
       delay(3000);
       updateIdleDisplay();
     } else if (!trashPresent) {
       showError("NO TRASH", "Insert trash");
       delay(3000);
       updateIdleDisplay();
     } else if (!innerHatchClosed) {
       showError("HATCH OPEN", "Close inner hatch");
       delay(3000);
       updateIdleDisplay();
     } else {
       // All conditions met - start cycle
       runCycle();
     }
   }
 }
 lastBtn = btn;
 delay(50);
}


// Check if can is present using ToF sensor
bool checkForCan() {
 if (!tofWorking) return false;
  // Check if data is ready
 if (vl53.dataReady()) {
   int16_t distance = vl53.distance();

   // Clear the interrupt
   vl53.clearInterrupt();

   // Check for valid reading
   if (distance == -1) {
     return trashPresent; // Keep previous state if reading failed
   }

   // Add to rolling average
   distanceReadings[distanceIndex] = distance;
   distanceIndex = (distanceIndex + 1) % NUM_READINGS;

   // Calculate average
   int sum = 0;
   for (int i = 0; i < NUM_READINGS; i++) {
     sum += distanceReadings[i];
   }
   int avgDistance = sum / NUM_READINGS;

   // Can is present if distance is less than threshold
   return (avgDistance < CAN_PRESENT_THRESHOLD);
 }
  return trashPresent; // Keep previous state if no new data
}


// Check limit switch during cycle - returns false if opened (abort condition)
bool checkLimitSwitch() {
 int switchState = digitalRead(limitSwitchPin);
 bool innerHatchClosed = (switchState == LOW);
  if (!innerHatchClosed) {
   Serial.println(F("!!!!! LIMIT SWITCH OPEN - ABORTING CYCLE !!!!!"));
   cycleAborted = true;

   // EMERGENCY STOP
   hatchServo.write(STOP);

   showError("CYCLE ABORTED", "Hatch opened!");

   delay(5000);

   // Reset and return to idle
   updateIdleDisplay();
   return false;
 }
  return true;
}


// Delay function that monitors limit switch
bool safeDelay(unsigned long ms) {
 unsigned long startTime = millis();
 while (millis() - startTime < ms) {
   if (!checkLimitSwitch()) {
     return false; // Abort
   }
   delay(10); // Check every 10ms
 }
 return true; // Completed successfully
}


void updateIdleDisplay() {
 if (trashPresent) {
   setAllLEDs(strip.Color(0, 255, 255)); // CYAN - Ready

   if (oledWorking) {
     display.clearDisplay();
     display.setTextSize(1);
     display.setTextColor(WHITE);
     display.setCursor(0, 0);
     display.println(F("TRASH DETECTED"));
     display.println(F("Ready to eject"));
     display.println(F("Press button"));
     display.display();
   }
 } else {
   setAllLEDs(strip.Color(0, 100, 255)); // BLUE - Waiting

   if (oledWorking) {
     display.clearDisplay();
     display.setTextSize(1);
     display.setTextColor(WHITE);
     display.setCursor(0, 0);
     display.println(F("WAITING"));
     display.println(F("Insert trash"));
     display.display();
   }
 }
}


void showError(const char* title, const char* msg) {
 Serial.print(F("ERROR: "));
 Serial.println(title);
  // Red pulse
 for(int i = 0; i < 3; i++) {
   setAllLEDs(strip.Color(255, 0, 0));
   delay(200);
   setAllLEDs(strip.Color(0, 0, 0));
   delay(200);
 }
 setAllLEDs(strip.Color(255, 0, 0));
  if (oledWorking) {
   display.clearDisplay();
   display.setTextSize(1);
   display.setTextColor(WHITE);
   display.setCursor(0, 0);
   display.println(F("ERROR"));
   display.println(title);
   display.println(msg);
   display.display();
 }
}


void showPhase(const char* phase, const char* msg, uint32_t color) {
 Serial.print(F(">>> "));
 Serial.print(phase);
 Serial.println(F(" <<<"));
  setAllLEDs(color);
  if (oledWorking) {
   display.clearDisplay();
   display.setTextSize(1);
   display.setTextColor(WHITE);
   display.setCursor(0, 0);
   display.println(phase);
   display.println(msg);
   display.println(F("DO NOT OPEN HATCH"));
   display.display();
 }
}


void setAllLEDs(uint32_t color) {
 for(int i = 0; i < NUM_PIXELS; i++) {
   strip.setPixelColor(i, color);
 }
 strip.show();
}


void runCycle() {
 Serial.println(F(""));
 Serial.println(F("================================"));
 Serial.println(F("  EJECTION CYCLE STARTING"));
 Serial.println(F("================================"));
  cycleAborted = false;
  // Double-check conditions before starting
 if (!checkLimitSwitch()) {
   Serial.println(F("ABORT: Limit switch not closed at start"));
   return;
 }
  if (!trashPresent) {
   showError("NO TRASH", "Can not detected");
   delay(3000);
   updateIdleDisplay();
   return;
 }
  // PHASE 1 - DEPRESSURIZING
 showPhase("PHASE 1", "DEPRESSURIZING", strip.Color(255, 165, 0));
 if (!safeDelay(8000)) return;
  // PHASE 2 - OPENING HATCH
 showPhase("PHASE 2", "OPENING HATCH", strip.Color(255, 255, 0));
 hatchServo.write(CCW);
 if (!safeDelay(560)) {
   hatchServo.write(STOP);
   return;
 }
 hatchServo.write(STOP);
 if (!safeDelay(7440)) return;
  // PHASE 3 - EJECTING
 showPhase("PHASE 3", "EJECTING TRASH", strip.Color(255, 100, 0));
 if (!safeDelay(6250)) return;
  // Check if trash was ejected - take multiple readings
 Serial.println(F("Checking if trash was ejected..."));
 if (!safeDelay(500)) return; // Give time for can to clear
  if (tofWorking) {
   // Clear old readings and take fresh ones
   for (int i = 0; i < NUM_READINGS; i++) {
     distanceReadings[i] = EMPTY_DISTANCE;
   }
   distanceIndex = 0;

   // Take multiple fresh readings
   for (int i = 0; i < NUM_READINGS * 2; i++) {
     checkForCan();
     if (!safeDelay(100)) return;
   }

   // Check current state
   bool canStillPresent = checkForCan();

   if (vl53.dataReady()) {
     int16_t distance = vl53.distance();
     vl53.clearInterrupt();

     Serial.print(F("Post-ejection distance: "));
     Serial.print(distance);
     Serial.print(F("mm (~"));
     Serial.print(distance / 25.4, 1);
     Serial.println(F("in)"));
   }

   if (canStillPresent) {
     showError("EJECT FAILED", "Can still there");
     Serial.println(F("WARNING: Trash not ejected!"));
     if (!safeDelay(3000)) return;

     // Continue to close hatch for safety
     Serial.println(F("Continuing to close hatch..."));
   } else {
     Serial.println(F("SUCCESS: Trash ejected!"));
   }
 }
  // PHASE 4 - CLOSING HATCH
 showPhase("PHASE 4", "CLOSING HATCH", strip.Color(255, 255, 0));
 hatchServo.write(CW);
 if (!safeDelay(610)) {
   hatchServo.write(STOP);
   return;
 }
 hatchServo.write(STOP);
 if (!safeDelay(7390)) return;
  // Verify hatch is closed
 int timeout = 0;
 while(digitalRead(limitSwitchPin) != LOW && timeout < 50) {
   if (!safeDelay(100)) return;
   timeout++;
 }
  if (digitalRead(limitSwitchPin) != LOW) {
   showError("HATCH ERROR", "Not closed");
   Serial.println(F("WARNING: Hatch not secured!"));
   delay(5000);
   updateIdleDisplay();
   return;
 } else {
   Serial.println(F("Hatch secured"));
 }
  // PHASE 5 - REPRESSURIZING
 showPhase("PHASE 5", "REPRESSURIZING", strip.Color(0, 255, 255));
 if (!safeDelay(8000)) return;
  // COMPLETE
 setAllLEDs(strip.Color(0, 255, 0)); // GREEN
  if (oledWorking) {
   display.clearDisplay();
   display.setTextSize(1);
   display.setTextColor(WHITE);
   display.setCursor(0, 0);
   display.println(F("CYCLE COMPLETE"));
   display.println(F("Trash ejected"));
   display.println(F("Safe to open"));
   display.display();
 }
  Serial.println(F("================================"));
 Serial.println(F("  CYCLE COMPLETE"));
 Serial.println(F("================================"));
 Serial.println(F(""));
  delay(5000);
 hatchServo.write(STOP);
  // Reset state
 delay(1000);
  // Clear the averaging buffer
 for (int i = 0; i < NUM_READINGS; i++) {
   distanceReadings[i] = EMPTY_DISTANCE;
 }
 distanceIndex = 0;
  trashPresent = false;
 lastTrashState = false;
 updateIdleDisplay();
}
