import pandas as pd
import xgboost as xgb
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, confusion_matrix
from imblearn.over_sampling import SMOTE
import os

print("Initializing Upgraded XGBoost Engine (No Data Leakage)...")

file_path = os.path.join(os.path.dirname(__file__), 'bellandur_algae_dataset_v2.csv')
df = pd.read_csv(file_path)

df['Date'] = pd.to_datetime(df['Date'])
df['Month'] = df['Date'].dt.month
df['Bloom_Status'] = (df['Mean_NDCI'] > 0.2).astype(int)

X = df[['Month', 'Mean_Temp_C', 'Air_Temp_C', 'Wind_Speed_kmh']]
y = df['Bloom_Status']

# Fix: Stratified Train/Test Split BEFORE applying SMOTE
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, stratify=y, random_state=42)

# Fix: Apply SMOTE ONLY on the training fold
smote = SMOTE(random_state=42)
X_train_resampled, y_train_resampled = smote.fit_resample(X_train, y_train)

# Initialize and Train Model
model = xgb.XGBClassifier(n_estimators=100, max_depth=4, learning_rate=0.1, random_state=42, eval_metric='logloss')
model.fit(X_train_resampled, y_train_resampled)

# Evaluate on the untouched, real-world test fold
y_pred = model.predict(X_test)

print("\n--- Advanced Evaluation Metrics ---")
print("Confusion Matrix:")
print(confusion_matrix(y_test, y_pred))
print("\nClassification Report:")
print(classification_report(y_test, y_pred))

# Train final production model on ALL data using SMOTE, then save
X_all_resampled, y_all_resampled = smote.fit_resample(X, y)
model.fit(X_all_resampled, y_all_resampled)

model_path = os.path.join(os.path.dirname(__file__), 'xgboost_algae_model.json')
model.save_model(model_path)
print("\n✅ Success! Leakage-free XGBoost Model saved.")