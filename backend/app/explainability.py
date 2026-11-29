
import joblib
import pandas as pd

from pathlib import Path
import shap

# Load the trained model
MODEL_PATH = Path(__file__).resolve().parent / "student_risk_model.pkl"

saved_model = joblib.load(MODEL_PATH)

model = saved_model["model"]
features = saved_model["features"]

# Create SHAP explainer
explainer = shap.TreeExplainer(model)


def explain_prediction(input_data):
    """
    Explain the factors influencing a student's risk prediction.
    """

    student_data = pd.DataFrame(
        [input_data],
        columns=features
    )

    shap_values = explainer.shap_values(student_data)

    # Handle multi-class SHAP output
    if isinstance(shap_values, list):
        class_values = shap_values
    elif len(shap_values.shape) == 3:
        class_values = [
            shap_values[:, :, i]
            for i in range(shap_values.shape[2])
        ]
    else:
        class_values = [shap_values]

    explanations = {}

    for index, category in enumerate(model.classes_):
        values = class_values[index][0]

        explanations[category] = {
            feature: round(float(value), 4)
            for feature, value in zip(features, values)
        }

    return explanations
