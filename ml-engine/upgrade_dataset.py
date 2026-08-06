import pandas as pd
import requests
import os

print("Starting Data Upgrade Process (REAL Historical Data)...")

file_path = os.path.join(os.path.dirname(__file__), 'bellandur_algae_dataset.csv')
df = pd.read_csv(file_path)
df['Date'] = pd.to_datetime(df['Date'])

start_date = df['Date'].min().strftime('%Y-%m-%d')
end_date = df['Date'].max().strftime('%Y-%m-%d')

print(f"Fetching real weather data from {start_date} to {end_date}...")

url = "https://archive-api.open-meteo.com/v1/archive"
params = {
    "latitude": 12.9279,
    "longitude": 77.6685,
    "start_date": start_date,
    "end_date": end_date,
    "daily": "temperature_2m_mean,windspeed_10m_max",
    "timezone": "Asia/Kolkata"
}

# Fix: Exception Handling for API Calls
try:
    response = requests.get(url, params=params)
    response.raise_for_status()
    data = response.json()
    
    weather_df = pd.DataFrame({
        'Date': pd.to_datetime(data['daily']['time']),
        'Air_Temp_C': data['daily']['temperature_2m_mean'],
        'Wind_Speed_kmh': data['daily']['windspeed_10m_max']
    })

    upgraded_df = pd.merge(df, weather_df, on='Date', how='left')
    
    # Fix: Check for Missing Values
    print("\nMissing Values Check:")
    print(upgraded_df.isnull().sum())
    
    upgraded_path = os.path.join(os.path.dirname(__file__), 'bellandur_algae_dataset_v2.csv')
    upgraded_df.to_csv(upgraded_path, index=False)
    print(f"\n✅ Success! Dataset upgraded and saved.")

except Exception as e:
    print(f"❌ Error fetching weather data: {e}")