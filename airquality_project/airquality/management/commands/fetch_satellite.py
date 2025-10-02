import ee
import csv
from datetime import datetime, timedelta
from django.core.management.base import BaseCommand

class Command(BaseCommand):
    help = "Fetch TEMPO HCHO and NO2 satellite data for Dhaka and save to CSV"

    def add_arguments(self, parser):
        parser.add_argument(
            '--start', type=str, help='Start date (YYYY-MM-DD)', required=True
        )
        parser.add_argument(
            '--end', type=str, help='End date (YYYY-MM-DD)', required=True
        )
        parser.add_argument(
            '--output', type=str, help='Output CSV file path', default='dhaka_tempo_data.csv'
        )

    def handle(self, *args, **options):
        # Initialize Earth Engine
        ee.Initialize(project='airquality-project-473915')

        start_date = datetime.strptime(options['start'], '%Y-%m-%d')
        end_date = datetime.strptime(options['end'], '%Y-%m-%d')
        output_file = options['output']

        dhaka_point = ee.Geometry.Point([90.4125, 23.8103])

        # TEMPO dataset IDs (check Earth Engine catalog for updates)
        datasets = {
            "NO2": "NASA/TEMPO/NO2_L3",
            "HCHO": "NASA/TEMPO/HCHO_L3"
        }

        # Open CSV
        with open(output_file, mode='w', newline='') as csvfile:
            fieldnames = ['date', 'NO2_mean', 'HCHO_mean']
            writer = csv.DictWriter(csvfile, fieldnames=fieldnames)
            writer.writeheader()

            current_date = start_date
            while current_date <= end_date:
                next_date = current_date + timedelta(days=1)
                row = {'date': current_date.strftime('%Y-%m-%d')}

                for gas, asset_id in datasets.items():
                    collection = ee.ImageCollection(asset_id) \
                                   .filterDate(current_date.strftime('%Y-%m-%d'), next_date.strftime('%Y-%m-%d')) \
                                   .filterBounds(dhaka_point)
                    try:
                        mean_value = collection.mean().reduceRegion(
                            reducer=ee.Reducer.mean(),
                            geometry=dhaka_point,
                            scale=1000
                        ).getInfo()
                        row[f"{gas}_mean"] = list(mean_value.values())[0] if mean_value else None
                    except Exception as e:
                        self.stderr.write(self.style.ERROR(f"[{current_date}] Error fetching {gas}: {e}"))
                        row[f"{gas}_mean"] = None

                writer.writerow(row)
                self.stdout.write(self.style.SUCCESS(f"[{current_date}] Processed"))
                current_date = next_date

        self.stdout.write(self.style.SUCCESS(f"All data saved to {output_file}"))
