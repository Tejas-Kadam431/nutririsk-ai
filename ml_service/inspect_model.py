import joblib
import numpy as np

m = joblib.load('best_model.pkl')
model = m['model']
clf = model.named_steps['clf']
cols = m['feature_columns']

print('model pipeline steps:', model.named_steps)
print('classifier type:', type(clf))

# make a dummy input
x = np.zeros((1, len(cols)))

try:
    contrib = clf.get_booster().predict(x, pred_contribs=True)
    print('pred_contribs shape:', contrib.shape)
    print(contrib)
except Exception as e:
    print('pred_contribs error:', e)
