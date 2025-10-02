from django.db import models

class SatelliteData(models.Model):
    date = models.DateField()
    no2_mean = models.FloatField(null=True, blank=True)
    hcho_mean = models.FloatField(null=True, blank=True)

    def __str__(self):
        return f"{self.date}: NO2={self.no2_mean}, HCHO={self.hcho_mean}"
