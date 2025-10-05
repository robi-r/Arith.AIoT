// --- Header Files ---
#include "DFRobot_AHT20.h"
#include <Wire.h>
#include <SPI.h>
#include <Adafruit_BMP280.h>
#include <MQUnifiedsensor.h>
#include <LiquidCrystal_I2C.h>

//for firebase connection
#include <Firebase_ESP_Client.h>
#include "addons/TokenHelper.h"
#include "addons/RTDBHelper.h"

#define WIFI_SSID "Airth.AIoT"
#define WIFI_PASS "Airth.AIoT"
#define API_KEY "AIzaSyD1tzyRe9V_uBUlqEeVk43SmN5NgjMs3q8"
#define DATABASE_URL "https://iaqms-89999-default-rtdb.asia-southeast1.firebasedatabase.app/"

FirebaseData fbdo;
FirebaseAuth auth;
FirebaseConfig config;
bool signUp = false;

// end firebase connections


// --- ESP32 Pin Declarations (38-pin DevKit v1) ---
#define RED_PIN 25     // GPIO25
#define GREEN_PIN 26   // GPIO26
#define BLUE_PIN 27    // GPIO27
#define BUZZER_PIN 14  // GPIO14
const int ILED_PIN = 13;  // GPIO13 for IR LED

// Analog Pins (ADC1 channels)
#define PIN_MQ2 34        // GPIO34 (ADC1_CH6) - Requires voltage divider
#define PIN_MQ135_SECONDARY 35  // GPIO35 (ADC1_CH7) - Requires voltage divider
#define PIN_MQ7 32        // GPIO32 (ADC1_CH4) - Requires voltage divider
#define PIN_MQ135_PRIMARY 33    // GPIO33 (ADC1_CH5) - Requires voltage divider
const int VOUT_PIN = 39;  // GPIO39 (ADC1_CH3) - Dust sensor (NO voltage divider)
#define FAN_PIN 18  // adjust fan activating

// --- Constant Declarations ---
#define VOLTAGE_RESOLUTION 3.3   // ESP32 operates at 3.3V logic
#define ADC_BIT_RESOLUTION 12    // ESP32 has 12-bit ADC
#define BOARD_TYPE "ESP32"

// MQ Sensor Parameters
#define TYPE_MQ7 "MQ-7"
#define RATIO_MQ7_CLEAN_AIR 27.5
#define TYPE_MQ2 "MQ-2"
#define RATIO_MQ2_CLEAN_AIR 9.83
#define TYPE_MQ135 "MQ-135"

// Dust Sensor Parameters
const float VOLTAGE_CLEAN = 0.6;  // Typical clean air voltage
const float SENSITIVITY = 50.0;  // ug/m3 per volt, previously it was 200
const int DUST_SAMPLE_INTERVAL_MS = 10;
const int DUST_AVERAGING_SAMPLES = 300;

// Global Variables
bool buzzerActivated = false;
float currentPM25 = -1.0;  // Stores last valid PM2.5 reading

// --- Object Initialization ---
LiquidCrystal_I2C lcd(0x27, 20, 4);
DFRobot_AHT20 aht20;
Adafruit_BMP280 bmp;
MQUnifiedsensor MQ7_sensor(BOARD_TYPE, VOLTAGE_RESOLUTION, ADC_BIT_RESOLUTION, PIN_MQ7, TYPE_MQ7);
MQUnifiedsensor MQ2_sensor(BOARD_TYPE, VOLTAGE_RESOLUTION, ADC_BIT_RESOLUTION, PIN_MQ2, TYPE_MQ2);
MQUnifiedsensor MQ135_primary(BOARD_TYPE, VOLTAGE_RESOLUTION, ADC_BIT_RESOLUTION, PIN_MQ135_PRIMARY, TYPE_MQ135);
MQUnifiedsensor MQ135_secondary(BOARD_TYPE, VOLTAGE_RESOLUTION, ADC_BIT_RESOLUTION, PIN_MQ135_SECONDARY, TYPE_MQ135);

// --- Function Definitions ---

//firebase connection

void initializeWifeRTDB(){
    WiFi.begin(WIFI_SSID, WIFI_PASS);
    Serial.print("Connecting to WiFi");
    while (WiFi.status() != WL_CONNECTED) {
        Serial.print(".");
        delay(300);
    }

    Serial.println();
    Serial.print("Connected with IP: ");
    Serial.print(WiFi.localIP());
    Serial.println();

    config.api_key = API_KEY;
    config.database_url = DATABASE_URL;

    if (Firebase.signUp(&config, &auth, "", "")) {
        Serial.println("SignUp Ok");
        signUp = true;
    } else {
        Serial.printf("%s\n", config.signer.signupError.message.c_str());
    }

    config.token_status_callback = tokenStatusCallback;
    Firebase.begin(&config, &auth);
    Firebase.reconnectWiFi(true);
}

//end firebase conncetion

void initializeDisplay() {
  lcd.init();
  lcd.backlight();
  lcd.setCursor(0, 0);
  lcd.print("IAQMS - ESP32");
  lcd.setCursor(0, 1);
  lcd.print("AirSense v1.0");
  delay(2000);
}

void initializeAHT20() {
  uint8_t status;
  Serial.print(F("Initializing AHT20... "));
  while ((status = aht20.begin()) != 0) {
    Serial.print(F("Failed: "));
    Serial.println(status);
    delay(500);
  }
  Serial.println(F("OK"));
}

void initializeBMP280() {
  unsigned status;
  Serial.print(F("Initializing BMP280... "));
  status = bmp.begin(0x76);  // Try 0x76 first
  if (!status) {
    status = bmp.begin(0x77);  // Try 0x77 if first fails
  }
  if (!status) {
    Serial.println(F("Not found! Check wiring."));
    while (1) delay(10);
  }
  bmp.setSampling(Adafruit_BMP280::MODE_NORMAL,
                  Adafruit_BMP280::SAMPLING_X2,
                  Adafruit_BMP280::SAMPLING_X16,
                  Adafruit_BMP280::FILTER_X16,
                  Adafruit_BMP280::STANDBY_MS_500);
  Serial.println(F("OK"));
}

void initializeMQ7() {
  MQ7_sensor.setRegressionMethod(1);
  MQ7_sensor.setA(99.042);
  MQ7_sensor.setB(-1.518);
  MQ7_sensor.init();
  
  Serial.print(F("Calibrating MQ7... "));
  float calcR0 = 0;
  for (int i = 1; i <= 10; i++) {
    MQ7_sensor.update();
    calcR0 += MQ7_sensor.calibrate(RATIO_MQ7_CLEAN_AIR);
    delay(500);
    Serial.print(F("."));
  }
  MQ7_sensor.setR0(calcR0 / 10.0);
  Serial.println(F(" done!"));
}

void initializeMQ2() {
  MQ2_sensor.setRegressionMethod(1);
  MQ2_sensor.setA(574.25);
  MQ2_sensor.setB(-2.222);
  MQ2_sensor.init();
  MQ2_sensor.setRL(10);  // Adjusted for 3.3V operation
  
  Serial.print(F("Calibrating MQ2... "));
  float calcR0 = 0;
  for (int i = 1; i <= 10; i++) {
    MQ2_sensor.update();
    calcR0 += MQ2_sensor.calibrate(RATIO_MQ2_CLEAN_AIR);
    Serial.print(F("."));
    delay(500);
  }
  MQ2_sensor.setR0(calcR0 / 10);
  Serial.println(F(" done!"));
}

void initializeMQ135(MQUnifiedsensor& sensor, float ratioCleanAir) {
  sensor.setRegressionMethod(1);
  sensor.setA(110.47);   // CO2 parameters
  sensor.setB(-2.862);
  sensor.init();
  
  Serial.print(F("Calibrating MQ135... "));
  float calcR0 = 0;
  for (int i = 1; i <= 10; i++) {
    sensor.update();
    calcR0 += sensor.calibrate(ratioCleanAir);
    Serial.print(F("."));
    delay(500);
  }
  sensor.setR0(calcR0 / 10);
  Serial.println(F(" done!"));
}

float getTemperatureAHT20() {
  if (aht20.startMeasurementReady(true)) {
    return aht20.getTemperature_C();
  }
  return -999.0;
}

float getHumidityAHT20() {
  if (aht20.startMeasurementReady(true)) {
    return aht20.getHumidity_RH();
  }
  return -999.0;
}

// Dust sensor reading - NO VOLTAGE DIVIDER NEEDED
float getPM25() {
  static unsigned long last_cycle = 0;
  static float total_voltage = 0;
  static int sample_count = 0;

  if (millis() - last_cycle >= DUST_SAMPLE_INTERVAL_MS) {
    last_cycle = millis();

    // Pulse IR LED
    digitalWrite(ILED_PIN, LOW);
    delayMicroseconds(280);
    int raw = analogRead(VOUT_PIN);
    digitalWrite(ILED_PIN, HIGH);

    // Convert ADC reading to voltage (0-3.3V)
    float voltage = raw * (3.3 / 4095.0);

    total_voltage += voltage;
    sample_count++;
  }

  if (sample_count >= DUST_AVERAGING_SAMPLES) {
    float avg_voltage = total_voltage / sample_count;
    float pm25 = (avg_voltage - VOLTAGE_CLEAN) * SENSITIVITY;
    pm25 = constrain(pm25, 0, 500);

    // Reset for next cycle
    total_voltage = 0;
    sample_count = 0;

    return pm25;
  }
  return -1.0;  // Not ready yet
}

float getCO_MQ7() {
  MQ7_sensor.update();
  MQ7_sensor.readSensor();
  return MQ7_sensor.getPPM();
}

float getLPG_MQ2() {
  MQ2_sensor.update();
  MQ2_sensor.readSensor();
  return MQ2_sensor.getPPM();
}

float getCO2MQ135() {
  MQ135_primary.update();
  MQ135_primary.readSensor();
  return MQ135_primary.getPPM();
}

float getVOCsMQ135() {
  MQ135_secondary.update();
  MQ135_secondary.readSensor();
  return MQ135_secondary.getPPM();
}

void setLEDColor(int red, int green, int blue) {
  analogWrite(RED_PIN, red);
  analogWrite(GREEN_PIN, green);
  analogWrite(BLUE_PIN, blue);
}

void playFireAlarmSound() {
  for (int i = 0; i < 15; i++) {
    tone(BUZZER_PIN, 800);
    delay(100);
    tone(BUZZER_PIN, 500);
    delay(100);
  }
  noTone(BUZZER_PIN);
}

void handleDangerIndicator() {

  analogWrite(FAN_PIN,255);

  for (int i = 0; i < 3; i++) {
    setLEDColor(255, 0, 0);
    delay(300);
    setLEDColor(100, 0, 0);
    delay(300);
  }

  if (!buzzerActivated) {
    playFireAlarmSound();
    buzzerActivated = true;
  }

  delay(60000);
}

void handleAlarmingSituation() {

  analogWrite(FAN_PIN,122);

  for (int i = 0; i < 3; i++) {
    setLEDColor(255, 165, 0);
    delay(300);
    setLEDColor(100, 65, 0);
    delay(300);
  }
  buzzerActivated = false;

  delay(60000);
}

void handleSafeSituation() {
  digitalWrite(FAN_PIN,LOW);
  setLEDColor(0, 255, 0);
  buzzerActivated = false;
}

void displayData(float temp=0.0, int hum=0, float co2=0.0, float pm25=0.0, float co=0.0, float lpg=0.0, float vocs=0.0) {
  static unsigned long lastUpdate = 0;
  if (millis() - lastUpdate >= 10000) {
    lastUpdate = millis();
    
    // First screen
    lcd.clear();
    lcd.setCursor(0, 0);
    lcd.print("T:");
    lcd.print(temp, 1);
    lcd.print("C H:");
    lcd.print(hum, 1);
    lcd.print("%");
    
    lcd.setCursor(0, 1);
    lcd.print("CO2:");
    lcd.print(co2, 0);
    lcd.print("ppm");

    //second screen
    delay(1000);
    lcd.clear();
    lcd.setCursor(0, 0);
    lcd.print("PM2.5:");
    lcd.print(pm25, 1);
    lcd.print("ug/m3");

    lcd.setCursor(0, 1);
    lcd.print("CO:");
    lcd.print(co, 1);
    lcd.print(" LPG:");
    lcd.print(lpg, 1);

    delay(1000);
    
    // Second screen
    lcd.clear();
    lcd.setCursor(0, 0);
    lcd.print("VOCs:");
    lcd.print(vocs, 1);
    lcd.print("ppm");

    lcd.setCursor(0,1);
    lcd.print("Thank You");
    
    // Air quality status
    // lcd.setCursor(0, 1);
    // lcd.print("Status: ");
    // if (vocs > 100) {
    //   lcd.print("DANGER");
    // } else if (vocs > 50) {
    //   lcd.print("WARNING");
    // } else {
    //   lcd.print("GOOD");
    // }
  }

}


void sendFireBaseData(float temp=0.0, int hum=0, float co2=0.0, float pm25=0.0, float co=0.0, float lpg=0.0, float vocs=0.0){

if (Firebase.ready() && signUp) {
    // Create JSON object with sensor data
    FirebaseJson json;
    
    // Add all sensor parameters
    json.set("co2", co2);          // Replace with your CO2 variable
    json.set("co", co);            // Replace with your CO variable
    json.set("lpg", lpg);          // Replace with your LPG variable
    json.set("pm2_5", pm25);       // Replace with your PM2.5 variable
    json.set("temp", temp);  // Replace with your temperature variable
    json.set("hum", hum);      // Replace with your humidity variable
    json.set("vocs", vocs);        // Replace with your VOCs variable

      FirebaseJson timestamp;
    timestamp.set(".sv", "timestamp");  // Note the dot before "sv"
    json.add("timestamp", timestamp);


    // Push JSON data to Firebase
    if (Firebase.RTDB.pushJSON(&fbdo, "/HomeAQI", &json)) {
        Serial.println("All sensor data with timestamp stored successfully");
    } else {
        Serial.printf("Firebase push failed: %s\n", fbdo.errorReason().c_str());
    }
}

}

// --- Setup Function ---
void setup() {
  // Initialize control pins
  pinMode(FAN_PIN, OUTPUT);
  pinMode(ILED_PIN, OUTPUT);
  digitalWrite(ILED_PIN, HIGH);  // Start with IR LED off
  
  // Set RGB pins as outputs
  pinMode(RED_PIN, OUTPUT);
  pinMode(GREEN_PIN, OUTPUT);
  pinMode(BLUE_PIN, OUTPUT);
  
  // Initialize buzzer
  pinMode(BUZZER_PIN, OUTPUT);
  digitalWrite(BUZZER_PIN, LOW);

  // Start serial communication
  Serial.begin(115200);
  delay(1000);  // Allow time for serial monitor to open
  
  //initialize firebase
  initializeWifeRTDB();
  // Initialize display
  initializeDisplay();
  
  // Initialize sensors
  initializeAHT20();
  initializeBMP280();
  initializeMQ7();
  initializeMQ2();
  initializeMQ135(MQ135_primary, 0.7);     // Primary for CO2// less value less co2
  initializeMQ135(MQ135_secondary, 15.0);   // Secondary for VOCs

  // Configure ADC
  analogReadResolution(12);  // Set ADC to 12-bit resolution
  analogSetAttenuation(ADC_11db);  // 0-3.3V range
  
  Serial.println(F("--- System Initialized ---"));
  Serial.println(F("Dust sensor connected directly to GPIO39"));
  Serial.println(F("MQ sensors require voltage dividers"));
}

// --- Main Loop ---
void loop() {
  // Continuously sample dust sensor (non-blocking)
  float pm25Reading = getPM25();
  if (pm25Reading >= 0) {
    currentPM25 = pm25Reading;
  }

  // Non-blocking 1-second timer for other sensors
  static unsigned long lastUpdate = 0;
  if (millis() - lastUpdate >= 1000) {
    lastUpdate = millis();

    // Read sensors
    float aht_temp = getTemperatureAHT20();
    float aht_humi = getHumidityAHT20();
    float co_concentration = getCO_MQ7();
    float lpg_concentration = getLPG_MQ2();
    float co2 = getCO2MQ135();
    float vocs = getVOCsMQ135();

    // Print sensor values to serial
    Serial.print(F("Temp: ")); Serial.print(aht_temp); Serial.print(F("C\t"));
    Serial.print(F("Hum: ")); Serial.print(aht_humi); Serial.print(F("%\t"));
    Serial.print(F("PM2.5: ")); Serial.print(currentPM25); Serial.println(F("µg/m³"));
    Serial.print(F("CO: ")); Serial.print(co_concentration); Serial.print(F("ppm\t"));
    Serial.print(F("LPG: ")); Serial.print(lpg_concentration); Serial.println(F("ppm"));
    Serial.print(F("CO2: ")); Serial.print(co2); Serial.print(F("ppm\t"));
    Serial.print(F("VOCs: ")); Serial.print(vocs); Serial.println(F("ppm"));
    Serial.println();

    // Update display
    displayData(aht_temp, aht_humi, co2, currentPM25, co_concentration, lpg_concentration, vocs);

    // Air quality indication

    if (co2 > 2000 || currentPM25 > 100 || co_concentration > 25 || vocs > 1000 || lpg_concentration > 1500){

      handleDangerIndicator();//hazardous
     
    }else if (co2 > 1000 || currentPM25 > 35 || co_concentration > 9 || vocs > 300 || lpg_concentration > 500){

       handleAlarmingSituation();//poor

    }else{

     handleSafeSituation();//normal situation

    }
   

    sendFireBaseData(aht_temp, aht_humi, co2, currentPM25, co_concentration, lpg_concentration, vocs);
    
  }
}