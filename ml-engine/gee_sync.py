import sys
import json
import math
from datetime import datetime, timedelta

try:
    import ee
    # Initialize Earth Engine with your explicit Project ID
    ee.Initialize(project='algae-bloom-final')
except Exception as e:
    print(json.dumps({"error": f"Earth Engine Auth Failed: {str(e)}"}))
    sys.exit(1)

def fetch_live_satellite_data(lat, lon):
    try:
        poi = ee.Geometry.Point([lon, lat])
        end_date = datetime.now()
        start_date = end_date - timedelta(days=30) 
        
        # 1. Weather Data (ERA5 for Air Temp & Wind)
        weather = ee.ImageCollection('ECMWF/ERA5_LAND/HOURLY') \
            .filterBounds(poi) \
            .filterDate(start_date.strftime('%Y-%m-%d'), end_date.strftime('%Y-%m-%d')) \
            .sort('system:time_start', False) \
            .first()
            
        weather_stats = weather.reduceRegion(reducer=ee.Reducer.mean(), geometry=poi, scale=11132).getInfo()
        
        air_temp_c = weather_stats.get('temperature_2m') - 273.15 if weather_stats.get('temperature_2m') else 30.0
        u_wind = weather_stats.get('u_component_of_wind_10m') or 0
        v_wind = weather_stats.get('v_component_of_wind_10m') or 0
        wind_speed_kmh = math.sqrt(u_wind**2 + v_wind**2) * 3.6
        
        # 2. Water Surface Temp (Landsat 8)
        water_temp_k = None
        try:
            landsat = ee.ImageCollection('LANDSAT/LC08/C02/T1_L2') \
                .filterBounds(poi) \
                .filterDate(start_date.strftime('%Y-%m-%d'), end_date.strftime('%Y-%m-%d')) \
                .filter(ee.Filter.lt('CLOUD_COVER', 30)) \
                .sort('system:time_start', False) \
                .first()
            
            # This throws an exception if 'landsat' is null (no images found due to clouds)
            water_temp_k_obj = landsat.select('ST_B10').reduceRegion(reducer=ee.Reducer.mean(), geometry=poi, scale=30).getInfo()
            water_temp_k = water_temp_k_obj.get('ST_B10') if water_temp_k_obj else None
        except Exception:
            # Silently catch the null image error. The fallback math will handle it.
            pass
        
        # Convert Landsat Scale Factor to Celsius. Fallback to (Air Temp - 2) if cloud cover blocked the lake.
        if water_temp_k:
            water_temp_c = (water_temp_k * 0.003418 + 149.0) - 273.15
        else:
            water_temp_c = air_temp_c - 2.0 

        # 3. Compile and send back to Node.js
        result = {
            "Month": end_date.month,
            "Water_Temp_C": round(water_temp_c, 2),
            "Air_Temp_C": round(air_temp_c, 2),
            "Wind_Speed_kmh": round(wind_speed_kmh, 2),
            "source": "Google Earth Engine (Live API)"
        }
        
        print(json.dumps(result))

    except Exception as e:
        print(json.dumps({"error": str(e)}))

if __name__ == "__main__":
    if len(sys.argv) < 3:
        print(json.dumps({"error": "Missing coordinates"}))
        sys.exit(1)
        
    lat = float(sys.argv[1])
    lon = float(sys.argv[2])
    fetch_live_satellite_data(lat, lon)