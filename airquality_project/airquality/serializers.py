from rest_framework import serializers
from .models import SatelliteData

class SatelliteDataSerializer(serializers.ModelSerializer):
    class Meta:
        model = SatelliteData
        fields = ['date', 'no2_mean', 'hcho_mean']
