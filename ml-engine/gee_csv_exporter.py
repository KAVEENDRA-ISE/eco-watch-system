import ee
import os
import csv
from dotenv import load_dotenv

# 1. Secure Initialization
load_dotenv()
project_id = os.getenv('GEE_PROJECT_ID')

try:
    ee.Initialize(project=project_id)
except Exception as e:
    print("Initialization failed. Check your .env file.")
    exit()

# 2. Target Bellandur Lake
roi = ee.Geometry.Point([77.6695, 12.9360]).buffer(3000)

print("Querying satellites for 5 YEARS of historical data (2020-2024)...")
print("This might take a minute or two, please wait...")

# 3. Define the calculation function
def extract_data(image):
    date = image.date().format('YYYY-MM-dd')
    ndci = image.normalizedDifference(['SR_B5', 'SR_B4']).rename('NDCI')
    temp_c = image.select('ST_B10').multiply(0.00341802).add(149.0).subtract(273.15).rename('Temp_C')
    combined = ee.Image([ndci, temp_c])
    
    stats = combined.reduceRegion(
        reducer=ee.Reducer.mean(),
        geometry=roi,
        scale=30,
        maxPixels=1e9
    )
    
    return ee.Feature(None, {
        'date': date,
        'ndci_mean': stats.get('NDCI'),
        'temp_c_mean': stats.get('Temp_C')
    })

# 4. Fetch the Image Collection (UPDATED DATES: 2020 to 2024)
dataset = ee.ImageCollection("LANDSAT/LC08/C02/T1_L2") \
    .filterBounds(roi) \
    .filterDate('2020-01-01', '2024-12-31') \
    .filter(ee.Filter.lt('CLOUD_COVER', 15))

# 5. Execute the extraction 
time_series = dataset.map(extract_data).getInfo()

# 6. Overwrite the CSV file with the new massive dataset
csv_file = "bellandur_algae_dataset.csv"
file_path = os.path.join(os.path.dirname(__file__), csv_file)

with open(file_path, mode='w', newline='') as file:
    writer = csv.writer(file)
    writer.writerow(['Date', 'Mean_NDCI', 'Mean_Temp_C'])
    
    for feature in time_series['features']:
        props = feature['properties']
        if props.get('ndci_mean') is not None:
            writer.writerow([props.get('date'), round(props.get('ndci_mean'), 4), round(props.get('temp_c_mean'), 2)])

print(f"✅ Success! 5-Year Training data exported to: {csv_file}")