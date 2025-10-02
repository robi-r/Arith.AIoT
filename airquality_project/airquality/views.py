from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.shortcuts import render
from pathlib import Path
import joblib
import json
import numpy as np
from datetime import datetime

# Load model at startup
model_file = Path('models/aq_model_v2.joblib')
model = joblib.load(model_file)

# In-memory storage to simulate IoT device live readings
live_data_history = []

@csrf_exempt
def predict_page(request):
    """
    Renders the professional model prediction page with charts and health insights.
    """
    return render(request, 'predict.html')


@csrf_exempt
def predict_air_quality(request):
    """
    Receives POST data for NO2 and HCHO, makes prediction, calculates health advice,
    and returns JSON for frontend visualization.
    """
    if request.method != 'POST':
        return JsonResponse({
            "status": "error",
            "message": "Only POST requests allowed."
        }, status=405)

    try:
        data = json.loads(request.body)
        NO2_input = float(data.get('NO2', 0))
        HCHO_input = float(data.get('HCHO', 0))
    except (ValueError, json.JSONDecodeError):
        return JsonResponse({
            "status": "error",
            "message": "Invalid JSON or missing values."
        }, status=400)

    # Ensure correct input format for sklearn model
    X_input = np.array([[NO2_input, HCHO_input]])

    try:
        # Predict NO2 and HCHO levels
        predicted_array = model.predict(X_input)
        predicted_NO2 = float(predicted_array[0][0]) if predicted_array.ndim > 1 else float(predicted_array[0])
        predicted_HCHO = float(predicted_array[0][1]) if predicted_array.ndim > 1 else 0.053 * predicted_NO2  # fallback
    except Exception as e:
        return JsonResponse({
            "status": "error",
            "message": f"Prediction failed: {str(e)}"
        }, status=500)

    # Calculate Air Quality Index (simplified for demo)
    AQI_NO2 = min(max(predicted_NO2 / 200 * 500, 0), 500)  # scale to 0-500
    AQI_HCHO = min(max(predicted_HCHO / 10 * 500, 0), 500)
    AQI_overall = round(max(AQI_NO2, AQI_HCHO), 2)

    # Generate health suggestions
    if AQI_overall <= 50:
        health_msg = "Air quality is good. Safe to go outside!"
        badge = "green"
    elif AQI_overall <= 100:
        health_msg = "Moderate air quality. Sensitive groups should reduce prolonged outdoor exertion."
        badge = "yellow"
    elif AQI_overall <= 200:
        health_msg = "Unhealthy for sensitive groups. Limit outdoor activity and wear masks."
        badge = "orange"
    else:
        health_msg = "High pollution alert! Avoid outdoor exposure and use air purifiers."
        badge = "red"

    # Store data in history (simulate IoT live feed)
    timestamp = datetime.now().strftime('%H:%M:%S')
    live_data_history.append({
        "time": timestamp,
        "NO2": predicted_NO2,
        "HCHO": predicted_HCHO,
        "AQI": AQI_overall
    })
    # Keep last 20 records for trend chart
    live_data_history[:] = live_data_history[-20:]

    return JsonResponse({
        "status": "success",
        "message": "Prediction generated successfully.",
        "data": {
            "input_NO2": NO2_input,
            "input_HCHO": HCHO_input,
            "predicted_NO2": round(predicted_NO2, 2),
            "predicted_HCHO": round(predicted_HCHO, 2),
            "AQI": AQI_overall,
            "health_msg": health_msg,
            "badge": badge,
            "timestamp": timestamp,
            "history": live_data_history
        }
    })
