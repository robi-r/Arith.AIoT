export async function getPrediction(no2, hcho) {
    const res = await fetch("http://127.0.0.1:8000/airquality/predict/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ NO2: no2, HCHO: hcho }),
    });
    return await res.json();
}

