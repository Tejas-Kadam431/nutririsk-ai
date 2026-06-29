import joblib
import numpy as np
import xgboost as xgb

m = joblib.load('best_model.pkl')
model = m['model']
clf = model.named_steps['clf']
cols = m['feature_columns']

x = np.zeros((1, len(cols)))
mat = xgb.DMatrix(x, feature_names=cols)
contrib = clf.get_booster().predict(mat, pred_contribs=True)

print('shape', contrib.shape)
print(contrib)
print('expected classes', clf.classes_)
