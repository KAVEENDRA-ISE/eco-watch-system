import os
import warnings

warnings.filterwarnings("ignore")

import numpy as np
import pandas as pd
import xgboost as xgb
import tensorflow as tf

from tensorflow.keras import Sequential
from tensorflow.keras.layers import Dense, Dropout, Input
from tensorflow.keras.metrics import binary_crossentropy

from sklearn.model_selection import (
    train_test_split,
    KFold,
    cross_val_predict,
)
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline
from sklearn.svm import SVR
from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    confusion_matrix,
    classification_report,
    mean_squared_error,
    mean_absolute_error,
    r2_score,
)

from imblearn.over_sampling import SMOTE


# ============================================================
# CONFIGURATION
# ============================================================

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

DATASET_PATH = os.path.join(
    BASE_DIR,
    "bellandur_algae_dataset_v2.csv"
)

FEATURES = [
    "Month",
    "Mean_Temp_C",
    "Air_Temp_C",
    "Wind_Speed_kmh",
]

CLASS_TARGET = "Bloom_Status"
REG_TARGET = "Mean_NDCI"

TEST_SIZE = 0.20
RANDOM_STATE = 42


# ============================================================
# REPRODUCIBILITY
# ============================================================

np.random.seed(RANDOM_STATE)
tf.random.set_seed(RANDOM_STATE)


# ============================================================
# HELPER FUNCTIONS
# ============================================================

def print_separator(title):
    print("\n" + "=" * 72)
    print(title)
    print("=" * 72)


def create_smote():
    """
    Create SMOTE safely based on the minority class size.
    This does NOT change the test set.
    """
    return SMOTE(
        random_state=RANDOM_STATE
    )


# ============================================================
# LOAD DATASET
# ============================================================

print_separator("ECO-WATCH LEAKAGE-FREE MODEL EVALUATION")

print("\nLoading dataset...")

df = pd.read_csv(DATASET_PATH)

df["Date"] = pd.to_datetime(df["Date"])

# Derive Month exactly as in training scripts
df["Month"] = df["Date"].dt.month

# Derive target exactly as in training scripts
df["Bloom_Status"] = (
    df["Mean_NDCI"] > 0.2
).astype(int)

print(f"Dataset shape: {df.shape}")

print("\nDataset columns:")
print(df.columns.tolist())

print("\nMissing values:")
print(
    df[
        FEATURES
        + [CLASS_TARGET, REG_TARGET]
    ]
    .isna()
    .sum()
    .to_string()
)

print("\nBloom class distribution:")
print(
    df[CLASS_TARGET]
    .value_counts()
    .sort_index()
    .to_string()
)

X = df[FEATURES].copy()

y_class = df[CLASS_TARGET].copy()

y_reg = df[REG_TARGET].copy()


# ============================================================
# COMMON 80/20 STRATIFIED SPLIT
#
# This reproduces the split used by your XGBoost and ANN
# training scripts.
# ============================================================

X_train, X_test, y_train, y_test = train_test_split(
    X,
    y_class,
    test_size=TEST_SIZE,
    stratify=y_class,
    random_state=RANDOM_STATE,
)

print("\nClassification split:")
print(f"Training samples: {len(X_train)}")
print(f"Testing samples : {len(X_test)}")

print("\nTraining class distribution:")
print(y_train.value_counts().sort_index().to_string())

print("\nTesting class distribution:")
print(y_test.value_counts().sort_index().to_string())


# ============================================================
# 1. XGBOOST
# ============================================================

print_separator(
    "1. XGBOOST — HELD-OUT CLASSIFICATION EVALUATION"
)

# Apply SMOTE ONLY to training data
smote_xgb = create_smote()

X_train_xgb, y_train_xgb = smote_xgb.fit_resample(
    X_train,
    y_train
)

print(
    f"\nTraining samples after SMOTE: "
    f"{len(X_train_xgb)}"
)

xgb_model = xgb.XGBClassifier(
    n_estimators=100,
    max_depth=4,
    learning_rate=0.1,
    random_state=RANDOM_STATE,
    eval_metric="logloss",
    n_jobs=1,
)

xgb_model.fit(
    X_train_xgb,
    y_train_xgb
)

xgb_pred = xgb_model.predict(X_test)

xgb_prob = xgb_model.predict_proba(
    X_test
)[:, 1]

xgb_accuracy = accuracy_score(
    y_test,
    xgb_pred
)

xgb_precision = precision_score(
    y_test,
    xgb_pred,
    zero_division=0
)

xgb_recall = recall_score(
    y_test,
    xgb_pred,
    zero_division=0
)

xgb_f1 = f1_score(
    y_test,
    xgb_pred,
    zero_division=0
)

xgb_cm = confusion_matrix(
    y_test,
    xgb_pred
)

print("\nXGBoost Metrics")
print("------------------------------")
print(f"Accuracy : {xgb_accuracy:.4f}")
print(f"Precision: {xgb_precision:.4f}")
print(f"Recall   : {xgb_recall:.4f}")
print(f"F1 Score : {xgb_f1:.4f}")

print("\nConfusion Matrix")
print(xgb_cm)

print("\nClassification Report")
print(
    classification_report(
        y_test,
        xgb_pred,
        zero_division=0
    )
)

print("\nBloom Probability Distribution")
print("--------------------------------")
print(f"Minimum: {xgb_prob.min():.4f}")
print(f"Maximum: {xgb_prob.max():.4f}")
print(f"Mean   : {xgb_prob.mean():.4f}")
print(f"Std    : {xgb_prob.std():.4f}")


# ============================================================
# 2. ANN
# ============================================================

print_separator(
    "2. ANN — HELD-OUT CLASSIFICATION EVALUATION"
)

# Scale using training fold only
ann_scaler = StandardScaler()

X_train_ann = ann_scaler.fit_transform(
    X_train
)

X_test_ann = ann_scaler.transform(
    X_test
)

# SMOTE ONLY on scaled training data
smote_ann = create_smote()

X_train_ann_resampled, y_train_ann_resampled = (
    smote_ann.fit_resample(
        X_train_ann,
        y_train
    )
)

print(
    f"\nTraining samples after SMOTE: "
    f"{len(X_train_ann_resampled)}"
)

# Build the same architecture used by your training script
ann_model = Sequential([
    Input(shape=(4,)),
    Dense(16, activation="relu"),
    Dropout(0.2),
    Dense(8, activation="relu"),
    Dense(1, activation="sigmoid"),
])

ann_model.compile(
    optimizer="adam",
    loss="binary_crossentropy",
    metrics=["accuracy"],
)

ann_model.fit(
    X_train_ann_resampled,
    y_train_ann_resampled,
    epochs=100,
    batch_size=4,
    verbose=0,
)

ann_loss, ann_accuracy_raw = ann_model.evaluate(
    X_test_ann,
    y_test,
    verbose=0,
)

ann_prob = ann_model.predict(
    X_test_ann,
    verbose=0
).ravel()

ann_pred = (
    ann_prob >= 0.5
).astype(int)

ann_accuracy = accuracy_score(
    y_test,
    ann_pred
)

ann_precision = precision_score(
    y_test,
    ann_pred,
    zero_division=0
)

ann_recall = recall_score(
    y_test,
    ann_pred,
    zero_division=0
)

ann_f1 = f1_score(
    y_test,
    ann_pred,
    zero_division=0
)

ann_cm = confusion_matrix(
    y_test,
    ann_pred
)

print("\nANN Metrics")
print("------------------------------")
print(f"Accuracy : {ann_accuracy:.4f}")
print(f"Precision: {ann_precision:.4f}")
print(f"Recall   : {ann_recall:.4f}")
print(f"F1 Score : {ann_f1:.4f}")
print(f"Log Loss : {ann_loss:.4f}")

print("\nConfusion Matrix")
print(ann_cm)

print("\nClassification Report")
print(
    classification_report(
        y_test,
        ann_pred,
        zero_division=0
    )
)


# ============================================================
# 3. SVR
# ============================================================

print_separator(
    "3. SVR — LEAKAGE-FREE 5-FOLD CROSS-VALIDATION"
)

X_reg = df[FEATURES].copy()
y_reg = df[REG_TARGET].copy()

# IMPORTANT:
# The scaler is INSIDE the Pipeline.
# Therefore each CV fold fits the scaler only on its own
# training portion.
svr_pipeline = Pipeline([
    (
        "scaler",
        StandardScaler()
    ),
    (
        "svr",
        SVR(
            kernel="rbf",
            C=1.0,
            epsilon=0.01
        )
    ),
])

kf = KFold(
    n_splits=5,
    shuffle=True,
    random_state=RANDOM_STATE
)

# Out-of-fold predictions
svr_oof_pred = cross_val_predict(
    svr_pipeline,
    X_reg,
    y_reg,
    cv=kf
)

svr_rmse = np.sqrt(
    mean_squared_error(
        y_reg,
        svr_oof_pred
    )
)

svr_mae = mean_absolute_error(
    y_reg,
    svr_oof_pred
)

svr_r2 = r2_score(
    y_reg,
    svr_oof_pred
)

print("\nSVR Cross-Validation Metrics")
print("------------------------------")
print(f"RMSE: {svr_rmse:.6f}")
print(f"MAE : {svr_mae:.6f}")
print(f"R²  : {svr_r2:.6f}")

print("\nSVR Out-of-Fold Prediction Distribution")
print("-----------------------------------------")
print(f"Minimum: {svr_oof_pred.min():.6f}")
print(f"Maximum: {svr_oof_pred.max():.6f}")
print(f"Mean   : {svr_oof_pred.mean():.6f}")
print(f"Std    : {svr_oof_pred.std():.6f}")

print("\nActual vs Predicted NDCI — First 10")
print("--------------------------------------")

svr_preview = pd.DataFrame({
    "Actual_NDCI": y_reg.values,
    "Predicted_NDCI": svr_oof_pred,
})

print(
    svr_preview
    .head(10)
    .to_string(index=False)
)


# ============================================================
# FINAL SUMMARY
# ============================================================

print_separator("FINAL MODEL SANITY-CHECK SUMMARY")

print("\nXGBoost")
print(f"  Accuracy : {xgb_accuracy:.4f}")
print(f"  Precision: {xgb_precision:.4f}")
print(f"  Recall   : {xgb_recall:.4f}")
print(f"  F1       : {xgb_f1:.4f}")

print("\nANN")
print(f"  Accuracy : {ann_accuracy:.4f}")
print(f"  Precision: {ann_precision:.4f}")
print(f"  Recall   : {ann_recall:.4f}")
print(f"  F1       : {ann_f1:.4f}")
print(f"  Log Loss : {ann_loss:.4f}")

print("\nSVR")
print(f"  RMSE: {svr_rmse:.6f}")
print(f"  MAE : {svr_mae:.6f}")
print(f"  R²  : {svr_r2:.6f}")
print(f"  Prediction Std: {svr_oof_pred.std():.6f}")

print("\nNo existing model files were modified.")
print("Evaluation completed.")
print("=" * 72)