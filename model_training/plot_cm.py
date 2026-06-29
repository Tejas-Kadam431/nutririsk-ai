import matplotlib.pyplot as plt
import seaborn as sns
import numpy as np

cm = np.array([[2999, 0, 4], [0, 2537, 14], [2, 8, 2436]])

labels = ["High Risk", "Low Risk", "Medium Risk"]

plt.figure(figsize=(6, 5))
sns.heatmap(
    cm, annot=True, fmt="d", cmap="Blues", xticklabels=labels, yticklabels=labels
)

plt.xlabel("Predicted")
plt.ylabel("Actual")
plt.title("Confusion Matrix - XGBoost")

plt.tight_layout()
plt.savefig("confusion_matrix.png", dpi=300)
plt.show()
