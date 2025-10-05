// Your main sketch file (e.g., my_slideshow.ino)
#include <TFT_eSPI.h>
#include <CustomImages_AB.h> // The IDE will now find this automatically

TFT_eSPI tft = TFT_eSPI();
CustomImage_AB myImages(&tft); // Pass the display object to your library

void setup() {
  tft.init();
  tft.setRotation(0);
  tft.setSwapBytes(true); // Important for correct colors on ESP32

  //myImages.showImageA(); // Show first image
  //delay(2000);
  //myImages.showImageB(); // Show second image after 2 seconds
  //delay(2000);
  //myImages.showImageC(); // Show second image after 2 seconds
}

void loop() {
  // Or, use the slideshow function for a continuous loop
   myImages.showSlideshow(3000); // Changes every 3 seconds

   //myImages.showImageA(); // Show first image
  //delay(2000);
  //myImages.showImageB(); // Show second image after 2 seconds
  //delay(2000);
  //myImages.showImageC(); // Show second image after 2 seconds
  //delay(2000);
}