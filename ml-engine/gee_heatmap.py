import ee
import os
from dotenv import load_dotenv

load_dotenv()
project_id = os.getenv('GEE_PROJECT_ID')

ee.Initialize(project=project_id)

# 1. Target Bellandur Lake again
roi = ee.Geometry.Point([77.6695, 12.9360]).buffer(3000)

# 2. Fetch the latest clear Landsat 8 image
image = ee.ImageCollection("LANDSAT/LC08/C02/T1_L2") \
    .filterBounds(roi) \
    .filterDate('2023-01-01', '2023-12-31') \
    .filter(ee.Filter.lt('CLOUD_COVER', 5)) \
    .first()

if image:
    # 3. Calculate NDCI: (B5 - B4) / (B5 + B4)
    # B5 is Near-Infrared, B4 is Red
    ndci = image.normalizedDifference(['SR_B5', 'SR_B4']).rename('NDCI')
    
    print("✅ NDCI Heatmap Calculated.")

    # 4. Generate a URL for the Heatmap
    # We use a color palette: Blue (Clean), Yellow (Low Algae), Red (High Algae)
    vis_params = {
        'min': -0.1,
        'max': 0.5,
        'palette': ['blue', 'cyan', 'green', 'yellow', 'red'],
        'region': roi,
        'dimensions': 800
    }
    
    heatmap_url = ndci.getThumbURL(vis_params)
    print(f"🌍 Click to view the Algae Heatmap: \n{heatmap_url}")
else:
    print("No image found.")