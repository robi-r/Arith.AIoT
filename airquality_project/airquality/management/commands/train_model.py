import pandas as pd
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_squared_error
from sklearn.multioutput import MultiOutputRegressor
from django.core.management.base import BaseCommand
import joblib
from pathlib import Path

class Command(BaseCommand):
    help = "Train ML model on TEMPO satellite data (NO2 & HCHO)"

    def handle(self, *args, **options):
        raw_file = Path('data/dhaka_tempo_data.csv')
        processed_file = Path('data/satellite_processed.csv')
        model_file = Path('models/aq_model_v2.joblib')  # new model

        processed_file.parent.mkdir(parents=True, exist_ok=True)
        model_file.parent.mkdir(parents=True, exist_ok=True)

        df = pd.read_csv(raw_file)
        df.dropna(inplace=True)

        # Features: None here, we just predict both NO2 & HCHO from time index or past values
        X = df[['NO2_mean', 'HCHO_mean']]  # You can also add more features if available
        y = df[['NO2_mean', 'HCHO_mean']]  # predict both

        X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

        model = MultiOutputRegressor(RandomForestRegressor(n_estimators=100, random_state=42))
        model.fit(X_train, y_train)

        y_pred = model.predict(X_test)
        mse = mean_squared_error(y_test, y_pred)

        joblib.dump(model, model_file)
        df.to_csv(processed_file, index=False)

        self.stdout.write(self.style.SUCCESS(f"Model trained and saved to {model_file}"))
        self.stdout.write(self.style.SUCCESS(f"Processed data saved to {processed_file}"))
        self.stdout.write(self.style.SUCCESS(f"Test MSE: {mse}"))
