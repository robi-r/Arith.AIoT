from django.urls import path
from .views import predict_air_quality, predict_page

app_name = "airquality"

urlpatterns = [
    path('predict/', predict_air_quality, name='predict'),
    path('predict_page/', predict_page, name='predict_page'),
]
