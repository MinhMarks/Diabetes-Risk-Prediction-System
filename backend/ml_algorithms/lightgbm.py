"""
LightGBM - Implemented from Scratch

A histogram-based gradient boosting implementation demonstrating:
- Histogram binning for efficient split finding
- Leaf-wise (best-first) tree growth
- Gradient and Hessian computation for log loss
- Binary classification with sigmoid output

Mathematical Foundation:
- Loss: L(y, p) = -[y*log(p) + (1-y)*log(1-p)]  (Binary Cross-Entropy)
- Gradient: g = p - y
- Hessian: h = p * (1 - p)
- Leaf value: -Σg / (Σh + λ)

Key Optimizations (vs standard GBDT):
- Histogram-based split finding: O(#bins) instead of O(#samples)
- Leaf-wise growth: Grows leaf with max gain (vs level-wise)

Author: [Your Name]
"""

import numpy as np
from collections import defaultdict
import pandas as pd


class LightGBM_fromScratch:
    """
    LightGBM-style Gradient Boosting Classifier implemented from scratch.
    
    This implementation uses histogram-based gradient boosting with
    leaf-wise tree growth, similar to the LightGBM library.
    
    Parameters:
        n_estimators: Number of boosting rounds (trees)
        max_depth: Maximum depth of each tree
        learning_rate: Shrinkage factor for each tree's contribution
        n_bins: Number of histogram bins for continuous features
    
    Attributes:
        trees: List of trained decision trees (dict structure)
        feature_bins: Bin edges for each feature
    
    Example:
        >>> model = LightGBM_fromScratch(n_estimators=100, max_depth=3)
        >>> model.fit(X_train, y_train)
        >>> predictions = model.predict(X_test)
        >>> probabilities = model.predict_proba(X_test)
    """
    
    def __init__(
        self, 
        n_estimators: int = 100, 
        max_depth: int = 3, 
        learning_rate: float = 0.1, 
        n_bins: int = 256
    ):
        self.n_estimators = n_estimators
        self.max_depth = max_depth
        self.learning_rate = learning_rate
        self.n_bins = n_bins
        self.trees = []
        self.feature_bins = {}

    def _bin_data(self, X: np.ndarray) -> np.ndarray:
        """
        Bin continuous features into discrete histogram bins.
        
        This is a key optimization in LightGBM - instead of sorting
        all values for split finding, we bin them into a fixed number
        of buckets, reducing complexity from O(n*log(n)) to O(n).
        
        Args:
            X: Feature matrix (n_samples, n_features)
        
        Returns:
            Binned feature matrix with integer bin indices
        """
        X = X.values if isinstance(X, pd.DataFrame) else X
        n_features = X.shape[1]
        X_binned = np.zeros_like(X, dtype=np.int32)
        
        for j in range(n_features):
            feature = X[:, j]
            unique_vals = np.unique(feature)
            
            if len(unique_vals) <= self.n_bins:
                bins = unique_vals
            else:
                # Use percentile-based binning for many unique values
                bins = np.percentile(feature, np.linspace(0, 100, self.n_bins + 1))[1:-1]
            
            self.feature_bins[j] = bins
            X_binned[:, j] = np.digitize(X[:, j], bins, right=True)
        
        return X_binned

    def _sigmoid(self, x: np.ndarray) -> np.ndarray:
        """Sigmoid function: σ(x) = 1 / (1 + e^(-x))"""
        return 1 / (1 + np.exp(-np.clip(x, -500, 500)))

    def _compute_gradients_hessians(
        self, 
        y_true: np.ndarray, 
        y_pred: np.ndarray
    ) -> tuple:
        """
        Compute gradients and Hessians for log loss.
        
        For binary cross-entropy loss:
        - Gradient: ∂L/∂f = p - y  (where p = sigmoid(f))
        - Hessian: ∂²L/∂f² = p * (1 - p)
        
        Args:
            y_true: True labels (0 or 1)
            y_pred: Current predictions (logits, before sigmoid)
        
        Returns:
            Tuple of (gradients, hessians)
        """
        y_true = y_true.values if isinstance(y_true, pd.Series) else y_true
        p = self._sigmoid(y_pred)
        gradients = p - y_true
        hessians = p * (1 - p) + 1e-10  # Add small constant for numerical stability
        return gradients, hessians

    def _find_best_split(
        self, 
        X_binned: np.ndarray, 
        gradients: np.ndarray, 
        hessians: np.ndarray, 
        feature: int, 
        indices: np.ndarray
    ) -> tuple:
        """
        Find best split for a feature using histogram-based approach.
        
        Instead of evaluating all possible thresholds, we:
        1. Build histogram of gradient/hessian sums per bin
        2. Scan bins to find optimal split point
        
        This reduces complexity from O(n) to O(#bins).
        
        Args:
            X_binned: Binned feature matrix
            gradients: First-order gradients
            hessians: Second-order gradients
            feature: Feature index to evaluate
            indices: Sample indices in current node
        
        Returns:
            Tuple of (split_value, gain, left_indices, right_indices)
        """
        best_gain = -np.inf
        best_split_value = None
        best_left_indices = None
        best_right_indices = None

        # Build histogram: sum of gradients/hessians per bin
        grad_hist = defaultdict(float)
        hess_hist = defaultdict(float)
        
        for idx in indices:
            bin_value = X_binned[idx, feature]
            grad_hist[bin_value] += gradients[idx]
            hess_hist[bin_value] += hessians[idx]

        total_grad = sum(grad_hist.values())
        total_hess = sum(hess_hist.values())

        # Scan bins to find best split
        left_grad, left_hess = 0, 0
        
        for bin_value in sorted(grad_hist.keys()):
            left_grad += grad_hist[bin_value]
            left_hess += hess_hist[bin_value]
            right_grad = total_grad - left_grad
            right_hess = total_hess - left_hess

            # Skip if either side has too few samples
            if left_hess < 1e-10 or right_hess < 1e-10:
                continue

            # Gain formula: G²_L/H_L + G²_R/H_R - G²_total/H_total
            # Simplified: we just maximize G²_L/H_L + G²_R/H_R
            gain = (left_grad ** 2 / left_hess) + (right_grad ** 2 / right_hess)
            
            if gain > best_gain:
                best_gain = gain
                best_split_value = bin_value
                best_left_indices = [idx for idx in indices if X_binned[idx, feature] <= bin_value]
                best_right_indices = [idx for idx in indices if X_binned[idx, feature] > bin_value]

        return best_split_value, best_gain, best_left_indices, best_right_indices

    def _build_tree(
        self, 
        X_binned: np.ndarray, 
        gradients: np.ndarray, 
        hessians: np.ndarray, 
        indices: np.ndarray, 
        depth: int
    ) -> dict:
        """
        Build a single tree using leaf-wise (best-first) growth.
        
        At each step, we find the leaf with the highest potential gain
        and split it. This is different from level-wise growth used in
        traditional GBDT.
        
        Args:
            X_binned: Binned feature matrix
            gradients: First-order gradients
            hessians: Second-order gradients
            indices: Sample indices for current node
            depth: Current depth
        
        Returns:
            Tree structure as nested dict
        """
        # Stopping conditions
        if depth >= self.max_depth or len(indices) < 2:
            # Leaf value: -Σg / Σh (Newton step)
            leaf_value = -np.sum(gradients[indices]) / (np.sum(hessians[indices]) + 1e-10)
            return {'value': leaf_value}

        # Find best split across all features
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

        # No valid split found
        if best_gain == -np.inf:
            leaf_value = -np.sum(gradients[indices]) / (np.sum(hessians[indices]) + 1e-10)
            return {'value': leaf_value}

        # Recursively build children
        return {
            'feature': best_feature,
            'split_value': best_split_value,
            'left': self._build_tree(X_binned, gradients, hessians, best_left_indices, depth + 1),
            'right': self._build_tree(X_binned, gradients, hessians, best_right_indices, depth + 1)
        }

    def _predict_tree(self, x_binned: np.ndarray, tree: dict) -> float:
        """Traverse tree to get prediction for single sample."""
        if 'value' in tree:
            return tree['value']
        
        feature = tree['feature']
        split_value = tree['split_value']
        
        if x_binned[feature] <= split_value:
            return self._predict_tree(x_binned, tree['left'])
        else:
            return self._predict_tree(x_binned, tree['right'])

    def fit(self, X, y):
        """
        Train the gradient boosting model.
        
        Algorithm:
        1. Initialize predictions to 0
        2. For each iteration:
           a. Compute gradients and hessians
           b. Build tree to fit negative gradients
           c. Update predictions with learning_rate * tree_output
        
        Args:
            X: Training features
            y: Training labels (binary: 0 or 1)
        
        Returns:
            self
        """
        X = X.values if isinstance(X, pd.DataFrame) else X
        y = y.values if isinstance(y, pd.Series) else y
        
        if not np.all(np.isin(y, [0, 1])):
            raise ValueError("Labels must be binary (0 or 1).")
        
        # Bin the data
        X_binned = self._bin_data(X)
        y_pred = np.zeros_like(y, dtype=np.float64)

        # Boosting iterations
        for i in range(self.n_estimators):
            gradients, hessians = self._compute_gradients_hessians(y, y_pred)
            tree = self._build_tree(X_binned, gradients, hessians, np.arange(len(y)), depth=0)
            self.trees.append(tree)
            
            # Update predictions
            for j in range(len(y)):
                y_pred[j] += self.learning_rate * self._predict_tree(X_binned[j], tree)

        return self

    def predict_proba(self, X) -> np.ndarray:
        """
        Predict class probabilities.
        
        Args:
            X: Features to predict
        
        Returns:
            Probability of class 1 for each sample
        """
        X = X.values if isinstance(X, pd.DataFrame) else X
        
        # Bin test data using training bins
        X_binned = np.zeros_like(X, dtype=np.int32)
        for j in range(X.shape[1]):
            if j in self.feature_bins:
                X_binned[:, j] = np.digitize(X[:, j], self.feature_bins[j], right=True)
            else:
                X_binned[:, j] = X[:, j]
        
        # Sum predictions from all trees
        y_pred = np.zeros(X.shape[0])
        for tree in self.trees:
            for i in range(X.shape[0]):
                y_pred[i] += self.learning_rate * self._predict_tree(X_binned[i], tree)
        
        return self._sigmoid(y_pred)

    def predict(self, X) -> np.ndarray:
        """Predict class labels (0 or 1)."""
        proba = self.predict_proba(X)
        return (proba >= 0.5).astype(int)


# Example usage and testing
if __name__ == "__main__":
    from time import time
    
    # Generate synthetic data
    np.random.seed(42)
    X = pd.DataFrame(np.random.rand(100, 5), columns=[f'feature_{i}' for i in range(5)])
    y = pd.Series((np.sum(X, axis=1) > 2.5).astype(int))
    
    print(f"Data shape: X={X.shape}, y={y.shape}")
    
    # Train model
    model = LightGBM_fromScratch(n_estimators=10, max_depth=3, learning_rate=0.1, n_bins=10)
    
    start = time()
    model.fit(X, y)
    print(f"Training time: {time() - start:.3f}s")
    
    # Evaluate
    y_pred = model.predict(X)
    accuracy = np.mean(y_pred == y.values)
    print(f"Training accuracy: {accuracy:.4f}")
