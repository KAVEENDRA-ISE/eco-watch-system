import pandas as pd
import tensorflow as tf
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import Dense, Dropout, Input
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import train_test_split
from imblearn.over_sampling import SMOTE
import joblib
import os
import numpy as np

print("Initializing Upgraded ANN Engine (No Data Leakage)...")
file_path = os.path.join(os.path.dirname(__file__), 'bellandur_algae_dataset_v2.csv')
df = pd.read_csv(file_path)

df['Date'] = pd.to_datetime(df['Date'])
df['Month'] = df['Date'].dt.month
df['Bloom_Status'] = (df['Mean_NDCI'] > 0.2).astype(int)

X = df[['Month', 'Mean_Temp_C', 'Air_Temp_C', 'Wind_Speed_kmh']]
y = df['Bloom_Status']

# Fix: Stratified Split BEFORE scaling and SMOTE
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, stratify=y, random_state=42)

# Fix: Scale the data
scaler = StandardScaler()
X_train_scaled = scaler.fit_transform(X_train)
X_test_scaled = scaler.transform(X_test)

# Fix: Save the scaler so the Node.js backend can use it later
joblib.dump(scaler, os.path.join(os.path.dirname(__file__), 'ann_scaler.pkl'))

# Fix: Apply SMOTE ONLY on the training fold
smote = SMOTE(random_state=42)
X_train_resampled, y_train_resampled = smote.fit_resample(X_train_scaled, y_train)

# Build the Neural Network Architecture
model = Sequential([
    Input(shape=(4,)),
    Dense(16, activation='relu'),
    Dropout(0.2),
    Dense(8, activation='relu'),
    Dense(1, activation='sigmoid')
])

model.compile(optimizer='adam', loss='binary_crossentropy', metrics=['accuracy'])
model.fit(X_train_resampled, y_train_resampled, epochs=100, batch_size=4, verbose=0)

# Evaluate on the untouched test data
loss, accuracy = model.evaluate(X_test_scaled, y_test, verbose=0)

print("\n--- Final Results ---")
print(f"Neural Network Accuracy: {accuracy * 100:.2f}%")
print(f"Log-Loss (Error Rate): {loss:.4f}")

# Retrain on all data and save
X_all_scaled = scaler.fit_transform(X)
X_all_resampled, y_all_resampled = smote.fit_resample(X_all_scaled, y)
model.fit(X_all_resampled, y_all_resampled, epochs=100, batch_size=4, verbose=0)

model.save(os.path.join(os.path.dirname(__file__), 'ann_algae_model.keras'))
print("\n✅ Success! Leakage-free ANN Model & Scaler saved.")