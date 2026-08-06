import sys
import json
import pandas as pd
import xgboost as xgb
import joblib
import warnings
import os

# Suppress warnings so they don't break the JSON output
warnings.filterwarnings("ignore")

def main():
    try:
        # 1. Read inputs from Node.js (passed as a JSON string in the command line argument)
        input_data = json.loads(sys.argv[1])
        
        # 2. Convert to DataFrame
        df = pd.DataFrame([input_data])
        features = df[['Month', 'Mean_Temp_C', 'Air_Temp_C', 'Wind_Speed_kmh']]
        
        base_dir = os.path.dirname(__file__)
        
        # 3. Load XGBoost (The Alarm)
        xgb_model = xgb.XGBClassifier()
        xgb_model.load_model(os.path.join(base_dir, 'xgboost_algae_model.json'))
        # Get the probability of Class 1 (Bloom)
        bloom_prob = xgb_model.predict_proba(features)[0][1] 
        
        # 4. Load SVR (The Severity Gauge)
        svr_scaler = joblib.load(os.path.join(base_dir, 'svr_scaler.pkl'))
        svr_model = joblib.load(os.path.join(base_dir, 'svr_algae_model.pkl'))
        
        features_scaled = svr_scaler.transform(features)
        ndci_severity = svr_model.predict(features_scaled)[0]
        
        # 5. Output the results strictly as JSON so Node.js can parse it
        result = {
            "bloom_probability": float(bloom_prob),
            "predicted_ndci": float(ndci_severity)
        }
        print(json.dumps(result))
        
    except Exception as e:
        # If anything goes wrong, send the error back to Node safely
        print(json.dumps({"error": str(e)}))

if __name__ == "__main__":
    main()