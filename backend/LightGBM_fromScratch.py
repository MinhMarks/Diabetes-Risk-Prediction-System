import numpy as np
from collections import defaultdict
import pandas as pd

class LightGBM_fromScratch:
    def __init__(self, n_estimators=100, max_depth=3, learning_rate=0.1, n_bins=256):
        self.n_estimators = n_estimators
        self.max_depth = max_depth
        self.learning_rate = learning_rate
        self.n_bins = n_bins
        self.trees = []
        self.feature_bins = {}

    def _bin_data(self, X):
        """Bin continuous features into histograms."""
        # Convert X to NumPy array if it's a DataFrame
        X = X.to_numpy() if isinstance(X, pd.DataFrame) else X
        n_features = X.shape[1]
        X_binned = np.zeros_like(X, dtype=np.int32)
        for j in range(n_features):
            feature = X[:, j]
            unique_vals = np.unique(feature)
            if len(unique_vals) <= self.n_bins:
                bins = unique_vals
            else:
                bins = np.percentile(feature, np.linspace(0, 100, self.n_bins + 1))[1:-1]
            self.feature_bins[j] = bins
            X_binned[:, j] = np.digitize(X[:, j], bins, right=True)
        return X_binned

    def _sigmoid(self, x):
        """Sigmoid function to convert logits to probabilities."""
        return 1 / (1 + np.exp(-x))

    def _compute_gradients_hessians(self, y_true, y_pred):
        """Compute gradients and hessians for log loss."""
        # Convert y_true to NumPy array if it's a Series
        y_true = y_true.to_numpy() if isinstance(y_true, pd.Series) else y_true
        p = self._sigmoid(y_pred)
        gradients = p - y_true  # Gradient for log loss
        hessians = p * (1 - p) + 1e-10  # Hessian for log loss
        return gradients, hessians

    def _find_best_split(self, X_binned, gradients, hessians, feature, indices):
        """Find the best split for a feature using histogram-based approach."""
        n_bins = len(self.feature_bins[feature]) + 1
        best_gain = -np.inf
        best_split_value = None
        best_left_indices = None
        best_right_indices = None

        # Build histogram for the feature
        grad_hist = defaultdict(float)
        hess_hist = defaultdict(float)
        for idx in indices:
            bin_value = X_binned[idx, feature]
            grad_hist[bin_value] += gradients[idx]
            hess_hist[bin_value] += hessians[idx]

        total_grad = sum(grad_hist.values())
        total_hess = sum(hess_hist.values())

        # Evaluate splits
        left_grad, left_hess = 0, 0
        for bin_value in sorted(grad_hist.keys()):
            left_grad += grad_hist[bin_value]
            left_hess += hess_hist[bin_value]
            right_grad = total_grad - left_grad
            right_hess = total_hess - left_hess

            if left_hess < 1e-10 or right_hess < 1e-10:
                continue

            gain = (left_grad ** 2 / left_hess) + (right_grad ** 2 / right_hess)
            if gain > best_gain:
                best_gain = gain
                best_split_value = bin_value
                left_indices = [idx for idx in indices if X_binned[idx, feature] <= bin_value]
                right_indices = [idx for idx in indices if X_binned[idx, feature] > bin_value]
                best_left_indices = left_indices
                best_right_indices = right_indices

        return best_split_value, best_gain, best_left_indices, best_right_indices

    def _build_tree(self, X_binned, gradients, hessians, indices, depth):
        """Build a leaf-wise tree."""
        if depth >= self.max_depth or len(indices) < 2:
            leaf_value = -np.sum(gradients[indices]) / (np.sum(hessians[indices]) + 1e-10)
            return {'value': leaf_value}

        best_gain = -np.inf
        best_feature = None
        best_split_value = None
        best_left_indices = None
        best_right_indices = None

        for feature in range(X_binned.shape[1]):
            split_value, gain, left_indices, right_indices = self._find_best_split(
                X_binned, gradients, hessians, feature, indices
            )
            if gain > best_gain:
                best_gain = gain
                best_feature = feature
                best_split_value = split_value
                best_left_indices = left_indices
                best_right_indices = right_indices

        if best_gain == -np.inf:
            leaf_value = -np.sum(gradients[indices]) / (np.sum(hessians[indices]) + 1e-10)
            return {'value': leaf_value}

        return {
            'feature': best_feature,
            'split_value': best_split_value,
            'left': self._build_tree(X_binned, gradients, hessians, best_left_indices, depth + 1),
            'right': self._build_tree(X_binned, gradients, hessians, best_right_indices, depth + 1)
        }

    def _predict_tree(self, x_binned, tree):
        """Predict for a single sample using a tree."""
        if 'value' in tree:
            return tree['value']
        feature = tree['feature']
        split_value = tree['split_value']
        if x_binned[feature] <= split_value:
            return self._predict_tree(x_binned, tree['left'])
        else:
            return self._predict_tree(x_binned, tree['right'])

    def fit(self, X, y):
        """Train the model."""
        # Convert inputs to NumPy arrays
        X = X.to_numpy() if isinstance(X, pd.DataFrame) else X
        y = y.to_numpy() if isinstance(y, pd.Series) else y
        # Ensure y is binary (0 or 1)
        if not np.all(np.isin(y, [0, 1])):
            raise ValueError("Labels must be binary (0 or 1).")
        # Bin the data
        X_binned = self._bin_data(X)
        y_pred = np.zeros_like(y, dtype=np.float64)

        for _ in range(self.n_estimators):
            gradients, hessians = self._compute_gradients_hessians(y, y_pred)
            tree = self._build_tree(X_binned, gradients, hessians, np.arange(len(y)), depth=0)
            self.trees.append(tree)
            for i in range(len(y)):
                y_pred[i] += self.learning_rate * self._predict_tree(X_binned[i], tree)

    def predict_proba(self, X):
        """Predict probabilities for new data."""
        X = X.to_numpy() if isinstance(X, pd.DataFrame) else X
        X_binned = np.zeros_like(X, dtype=np.int32)
        for j in range(X.shape[1]):
            if j in self.feature_bins:
                X_binned[:, j] = np.digitize(X[:, j], self.feature_bins[j], right=True)
            else:
                X_binned[:, j] = X[:, j]
        
        y_pred = np.zeros(X.shape[0])
        for tree in self.trees:
            for i in range(X.shape[0]):
                y_pred[i] += self.learning_rate * self._predict_tree(X_binned[i], tree)
        
        return self._sigmoid(y_pred)

    def predict(self, X):
        """Predict class labels (0 or 1)."""
        proba = self.predict_proba(X)
        return (proba >= 0.5).astype(int)

# Example usage
if __name__ == "__main__":
    import pandas as pd
    from time import time
    # Generate synthetic binary classification data
    np.random.seed(42)
    X = pd.DataFrame(np.random.rand(100, 5), columns=[f'feature_{i}' for i in range(5)])
    y = pd.Series((np.sum(X, axis=1) > 2.5).astype(int))
    print(X.shape, y.shape)
    
    # Train model
    model = LightGBM_fromScratch(n_estimators=10, max_depth=3, learning_rate=0.1, n_bins=10)
    start = time()
    model.fit(X, y)
    print(f"Training time: {time() - start}s")
    
    # Predict
    y_pred = model.predict(X)
    accuracy = np.mean(y_pred == y.to_numpy())
    print("Accuracy:", accuracy)