import ee
import os
from dotenv import load_dotenv

# 1. Load the hidden variables from your .env file
load_dotenv()

# Securely fetch the project ID
project_id = os.getenv('GEE_PROJECT_ID')

if not project_id:
    print("Error: GEE_PROJECT_ID not found. Please check your .env file.")
    exit()

# 2. Initialize using the secure variable
try:
    ee.Initialize(project=project_id)
    print(f"Earth Engine Initialized Successfully.\n")
except Exception as e:
    print("Failed to initialize.")
    print(e)
    exit()

# --- FIX 1: Zoom in on Bellandur Lake ---
# Format: [Longitude, Latitude]
roi = ee.Geometry.Point([77.6695, 12.9360]).buffer(3000) # 3km radius

print("Searching satellites for Bellandur Lake data...")

# 3. Query the Landsat 8 Image Collection
dataset = ee.ImageCollection("LANDSAT/LC08/C02/T1_L2") \
    .filterBounds(roi) \
    .filterDate('2023-01-01', '2023-12-31') \
    .filter(ee.Filter.lt('CLOUD_COVER', 5)) 

# 4. Get the most recent clear image
latest_image = dataset.first()

# 5. Extract and print the data
if latest_image:
    image_id = latest_image.id().getInfo()
    print(f"✅ Success! Satellite Image Found.")
    print(f"Image ID: {image_id}")
    
    # --- FIX 2: Crop the image and fix the contrast ---
    print("\nGenerating zoomed-in visual thumbnail...")
    
    vis_params = {
        'bands': ['SR_B4', 'SR_B3', 'SR_B2'], 
        'min': 7500,   # Deepened the shadows
        'max': 11000,  # Lowered the max brightness so the water pops
        'dimensions': 800,
        'region': roi  # THIS IS THE MAGIC LINE THAT CROPS THE IMAGE!
    }
    
    image_url = latest_image.getThumbURL(vis_params)
    print(f"🌍 Click this link to view Bellandur Lake: \n{image_url}")
else:
    print("No cloud-free images found for this location and time period.")