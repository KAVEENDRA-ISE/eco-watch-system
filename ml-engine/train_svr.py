import pandas as pd
from sklearn.svm import SVR
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import cross_val_score
import joblib
import os
import numpy as np

print("Initializing Upgraded SVR Engine...")
file_path = os.path.join(os.path.dirname(__file__), 'bellandur_algae_dataset_v2.csv')
df = pd.read_csv(file_path)

df['Date'] = pd.to_datetime(df['Date'])
df['Month'] = df['Date'].dt.month

# 1. Update to 4 Features
X = df[['Month', 'Mean_Temp_C', 'Air_Temp_C', 'Wind_Speed_kmh']]
y = df['Mean_NDCI']

# 2. Scale the Data (Crucial for SVR)
scaler = StandardScaler()
X_scaled = scaler.fit_transform(X)
joblib.dump(scaler, os.path.join(os.path.dirname(__file__), 'svr_scaler.pkl'))

# 3. Initialize Model
model = SVR(kernel='rbf', C=1.0, epsilon=0.01)

# 4. Perform Cross-Validation to get Metrics
print("Performing 5-Fold Cross-Validation for Regression. Please wait...")
# Get Negative Mean Squared Error, convert to positive, then take Square Root
mse_scores = cross_val_score(model, X_scaled, y, cv=5, scoring='neg_mean_squared_error')
rmse_scores = np.sqrt(-mse_scores)

# R-squared score (How well the model fits the trend)
r2_scores = cross_val_score(model, X_scaled, y, cv=5, scoring='r2')

print("\n--- Final Results ---")
print(f"Average RMSE (Error Margin): {rmse_scores.mean():.4f} NDCI")
print(f"R² Score (Trend Fit): {r2_scores.mean() * 100:.2f}%")

# 5. Train and Save
model.fit(X_scaled, y)
joblib.dump(model, os.path.join(os.path.dirname(__file__), 'svr_algae_model.pkl'))

print("\n✅ Success! Upgraded SVR Model & Scaler saved.")