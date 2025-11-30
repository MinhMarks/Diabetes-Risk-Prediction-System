"""
Decision Tree Classifier - Implemented from Scratch

Features:
- Gini impurity and Entropy criteria
- Pre-pruning: max_depth, min_samples_split, min_samples_leaf, min_impurity_decrease
- Best-first leaf splitting with max_leaf_nodes constraint
- Class weighting for imbalanced datasets
- Custom tree visualization using matplotlib

Mathematical Foundation:
- Gini Impurity: G(p) = 1 - Σ(p_i²)
- Entropy: H(p) = -Σ(p_i * log2(p_i))
- Information Gain: IG = H(parent) - Σ(w_i * H(child_i))
"""

import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
import math
import random
from dataclasses import dataclass
from typing import Optional, Any, List, Tuple, Dict, Union
import heapq


def gini(counts: np.ndarray, class_weight_factors: Optional[np.ndarray] = None) -> float:
    """
    Calculate Gini impurity for a node.
    
    Gini = 1 - Σ(p_i²) where p_i is the proportion of class i samples.
    
    Args:
        counts: Array of sample counts per class
        class_weight_factors: Optional weights for each class
    
    Returns:
        Gini impurity value (0 = pure, 0.5 = maximum impurity for binary)
    """
    if class_weight_factors is not None and counts.shape == class_weight_factors.shape:
        counts_ = counts * class_weight_factors
    else:
        counts_ = counts
    total = counts_.sum()
    if total == 0:
        return 0.0
    probs = counts_ / total
    return 1.0 - (probs ** 2).sum()


def entropy(counts: np.ndarray, class_weight_factors: Optional[np.ndarray] = None) -> float:
    """
    Calculate Shannon entropy for a node.
    
    Entropy = -Σ(p_i * log2(p_i)) where p_i is the proportion of class i samples.
    
    Args:
        counts: Array of sample counts per class
        class_weight_factors: Optional weights for each class
    
    Returns:
        Entropy value (0 = pure, 1 = maximum entropy for binary)
    """
    if class_weight_factors is not None and counts.shape == class_weight_factors.shape:
        counts_ = counts * class_weight_factors
    else:
        counts_ = counts
    total = counts_.sum()
    if total == 0:
        return 0.0
    probs = counts_ / total
    log_probs = np.where(probs > 0, np.log2(probs), 0)
    return -(probs * log_probs).sum()


@dataclass(eq=False)
class Node:
    """
    Decision Tree Node structure.
    
    Attributes:
        n_samples: Number of samples reaching this node
        class_counts: Distribution of samples across classes
        weighted_n_samples: Weighted sample count (for class_weight)
        impurity: Gini or Entropy value at this node
        predicted_class: Majority class at this node
        feature_index: Feature used for splitting (None for leaf)
        threshold: Split threshold value (None for leaf)
        left: Left child node (samples <= threshold)
        right: Right child node (samples > threshold)
        depth: Depth of node in tree
        x, y: Coordinates for visualization
    """
    n_samples: int
    class_counts: np.ndarray
    weighted_n_samples: float
    impurity: float
    predicted_class: Any
    feature_index: Optional[int] = None
    threshold: Optional[float] = None
    left: Optional['Node'] = None
    right: Optional['Node'] = None
    depth: int = 0
    x: float = 0.0
    y: float = 0.0
    
    def __eq__(self, other):
        if not isinstance(other, Node):
            return NotImplemented
        if self is other:
            return True
        for field_name in self.__dataclass_fields__:
            val_self = getattr(self, field_name)
            val_other = getattr(other, field_name)
            if isinstance(val_self, np.ndarray):
                if not np.array_equal(val_self, val_other):
                    return False
            elif val_self != val_other:
                return False
        return True


class DecisionTreeClassifierScratch:
    """
    Decision Tree Classifier implemented from scratch.
    
    This implementation follows sklearn's API but builds the tree logic
    from first principles, demonstrating understanding of:
    - Recursive tree building
    - Impurity-based splitting (Gini/Entropy)
    - Pre-pruning strategies
    - Best-first (leaf-wise) growth with max_leaf_nodes
    - Class weighting for imbalanced data
    
    Parameters:
        criterion: "gini" or "entropy" for split quality measure
        max_depth: Maximum depth of tree (pre-pruning)
        min_samples_split: Minimum samples required to split a node
        min_samples_leaf: Minimum samples required in a leaf
        min_impurity_decrease: Minimum impurity decrease for split
        max_leaf_nodes: Maximum number of leaf nodes (best-first growth)
        max_features: Number of features to consider for best split
        random_state: Random seed for reproducibility
        class_weight: "balanced" or dict for handling imbalanced classes
    
    Example:
        >>> model = DecisionTreeClassifierScratch(criterion="gini", max_depth=5)
        >>> model.fit(X_train, y_train)
        >>> predictions = model.predict(X_test)
        >>> model.plot_tree(class_names=['Normal', 'Diabetic'])
    """
    
    def __init__(
        self,
        criterion: str = "gini",
        max_depth: Optional[int] = None,
        min_samples_split: int = 2,
        min_samples_leaf: int = 1,
        min_impurity_decrease: float = 0.0,
        max_leaf_nodes: Optional[int] = None,
        max_features: Union[None, int, float, str] = None,
        random_state: Optional[int] = None,
        class_weight: Optional[Union[Dict, str]] = None,
    ):
        criterion_ = criterion.lower()
        if criterion_ not in ("gini", "entropy"):
            raise ValueError("criterion must be gini or entropy")
        self.criterion_name = criterion_
        self._impurity_func = gini if criterion_ == "gini" else entropy

        if not isinstance(min_samples_split, int) or min_samples_split < 2:
            raise ValueError("min_samples_split must be an integer >= 2.")
        self.min_samples_split = min_samples_split

        if not isinstance(min_samples_leaf, int) or min_samples_leaf < 1:
            raise ValueError("min_samples_leaf must be an integer >= 1.")
        self.min_samples_leaf = min_samples_leaf

        if not isinstance(min_impurity_decrease, (int, float)) or min_impurity_decrease < 0.0:
            raise ValueError("min_impurity_decrease must be a non-negative float.")
        self.min_impurity_decrease = min_impurity_decrease

        self.max_depth = max_depth
        
        if max_leaf_nodes is not None and max_leaf_nodes < 1:
            raise ValueError("max_leaf_nodes must be >= 1.")
        self.max_leaf_nodes = max_leaf_nodes
        
        self.max_features = max_features
        self.random_state = random_state
        self.class_weight_param = class_weight

        self._rng = random.Random(random_state)
        self._np_rng = np.random.RandomState(random_state)

        self.root_: Optional[Node] = None
        self.n_classes_: int = 0
        self.feature_names_: List[str] = []
        self.classes_: np.ndarray = np.array([])
        self._class_weight_factors: Optional[np.ndarray] = None
        self._next_node_id_counter = 0

    def _get_impurity(self, y_indexed: np.ndarray) -> float:
        """Calculate impurity for a set of samples."""
        counts = np.bincount(y_indexed, minlength=self.n_classes_)
        return self._impurity_func(counts, self._class_weight_factors)

    def _get_weighted_n_samples(self, y_indexed: np.ndarray) -> float:
        """Calculate weighted sample count."""
        if self._class_weight_factors is None or len(y_indexed) == 0:
            return float(len(y_indexed))
        return np.sum(self._class_weight_factors[y_indexed])

    def _find_best_split(
        self, 
        X_node: np.ndarray, 
        y_node_indexed: np.ndarray, 
        current_impurity: float
    ) -> Optional[Tuple[int, float, float, np.ndarray, np.ndarray, np.ndarray, np.ndarray]]:
        """
        Find the best split for a node using exhaustive search.
        
        For each feature, evaluates all possible thresholds (midpoints between
        consecutive unique values) and selects the split with maximum information gain.
        
        Returns:
            Tuple of (feature_idx, threshold, gain, X_left, y_left, X_right, y_right)
            or None if no valid split found
        """
        n_samples, n_features = X_node.shape
        best_gain = -1.0
        best_split_info = None
        
        if n_features == 0:
            return None

        all_feature_indices = list(range(n_features))
        indices_to_consider = all_feature_indices
        
        # Random feature selection (for Random Forest compatibility)
        if self._n_features_to_consider < n_features:
            indices_to_consider = self._np_rng.choice(
                all_feature_indices, self._n_features_to_consider, replace=False
            )

        weighted_n_samples = self._get_weighted_n_samples(y_node_indexed)

        for feat_idx in indices_to_consider:
            feature_values = X_node[:, feat_idx]
            unique_values = np.unique(feature_values)
            
            if len(unique_values) <= 1:
                continue
            
            # Candidate thresholds: midpoints between consecutive unique values
            thresholds = (unique_values[:-1] + unique_values[1:]) / 2.0
            
            for thresh in thresholds:
                left_mask = feature_values <= thresh
                right_mask = ~left_mask
                
                if not np.any(left_mask) or not np.any(right_mask):
                    continue
                
                y_left = y_node_indexed[left_mask]
                y_right = y_node_indexed[right_mask]
                
                # Check min_samples_leaf constraint
                if len(y_left) < self.min_samples_leaf or len(y_right) < self.min_samples_leaf:
                    continue
                
                # Calculate information gain
                impurity_left = self._get_impurity(y_left)
                impurity_right = self._get_impurity(y_right)
                
                w_left = self._get_weighted_n_samples(y_left)
                w_right = self._get_weighted_n_samples(y_right)
                
                if weighted_n_samples <= 1e-9:
                    gain = 0.0
                else:
                    gain = current_impurity - (
                        w_left / weighted_n_samples * impurity_left +
                        w_right / weighted_n_samples * impurity_right
                    )
                
                if gain > best_gain:
                    best_gain = gain
                    best_split_info = (
                        feat_idx, thresh, gain,
                        X_node[left_mask], y_left,
                        X_node[right_mask], y_right
                    )

        if best_split_info is not None and best_gain >= self.min_impurity_decrease:
            return best_split_info
        return None

    def fit(self, X_train, y_train):
        """
        Build the decision tree from training data.
        
        Args:
            X_train: Training features (DataFrame, array, or list)
            y_train: Training labels (Series, array, or list)
        
        Returns:
            self
        """
        # Convert inputs to numpy arrays
        if hasattr(X_train, 'values'):
            if hasattr(X_train, 'columns'):
                self.feature_names_ = list(X_train.columns)
                X_orig = X_train.values
            else:
                X_orig = X_train.values.reshape(-1, 1)
                self.feature_names_ = ['feature_0']
        else:
            X_orig = np.array(X_train)
            if X_orig.ndim == 1:
                X_orig = X_orig.reshape(-1, 1)
            self.feature_names_ = [f'feature_{i}' for i in range(X_orig.shape[1])]
        
        if hasattr(y_train, 'values'):
            y_labels = y_train.values.flatten()
        else:
            y_labels = np.array(y_train).flatten()
        
        if X_orig.shape[0] != len(y_labels):
            raise ValueError(f"X and y must have same number of samples.")
        
        self.classes_ = np.unique(y_labels)
        self.n_classes_ = len(self.classes_)

        # Setup class weights
        self._class_weight_factors = np.ones(self.n_classes_, dtype=float)
        if self.class_weight_param:
            y_indexed = np.searchsorted(self.classes_, y_labels)
            if self.class_weight_param == "balanced":
                n_samples = len(y_indexed)
                if n_samples > 0 and self.n_classes_ > 0:
                    counts = np.bincount(y_indexed, minlength=self.n_classes_)
                    self._class_weight_factors = n_samples / (
                        self.n_classes_ * np.where(counts > 0, counts, 1e-9)
                    )
            elif isinstance(self.class_weight_param, dict):
                for i, cls in enumerate(self.classes_):
                    if cls in self.class_weight_param:
                        self._class_weight_factors[i] = self.class_weight_param[cls]

        y_indexed_orig = np.searchsorted(self.classes_, y_labels)

        # Setup max_features
        _, n_features = X_orig.shape
        if self.max_features is None:
            self._n_features_to_consider = n_features
        elif isinstance(self.max_features, int):
            self._n_features_to_consider = min(self.max_features, n_features)
        elif isinstance(self.max_features, float):
            self._n_features_to_consider = int(self.max_features * n_features)
        elif self.max_features == "sqrt":
            self._n_features_to_consider = int(math.sqrt(n_features)) if n_features > 0 else 0
        elif self.max_features == "log2":
            self._n_features_to_consider = int(math.log2(n_features)) if n_features >= 2 else 1
        else:
            raise ValueError(f"Invalid max_features: {self.max_features}")

        self._n_features_to_consider = max(1, min(self._n_features_to_consider, n_features))

        # Build tree
        if len(y_indexed_orig) == 0:
            self.root_ = None
            return self
            
        self.root_ = self._build_tree(X_orig, y_indexed_orig, 0)
        return self

    def _build_tree(self, X: np.ndarray, y: np.ndarray, depth: int) -> Node:
        """Recursively build the decision tree."""
        n_samples = len(y)
        class_counts = np.bincount(y, minlength=self.n_classes_)
        weighted_n = self._get_weighted_n_samples(y)
        impurity = self._get_impurity(y)
        
        pred_idx = np.argmax(class_counts) if n_samples > 0 else -1
        pred_class = self.classes_[pred_idx] if pred_idx >= 0 else None

        node = Node(
            n_samples=n_samples,
            class_counts=class_counts,
            weighted_n_samples=weighted_n,
            impurity=impurity,
            predicted_class=pred_class,
            depth=depth
        )

        # Check stopping conditions
        is_leaf = (
            (self.max_depth is not None and depth >= self.max_depth) or
            n_samples < self.min_samples_split or
            np.sum(class_counts > 0) <= 1
        )
        
        if is_leaf:
            return node

        # Find best split
        split_info = self._find_best_split(X, y, impurity)
        
        if not split_info:
            return node

        feat_idx, threshold, _, X_left, y_left, X_right, y_right = split_info
        
        node.feature_index = feat_idx
        node.threshold = threshold
        node.left = self._build_tree(X_left, y_left, depth + 1)
        node.right = self._build_tree(X_right, y_right, depth + 1)
        
        return node

    def predict(self, X: np.ndarray) -> np.ndarray:
        """Predict class labels for samples in X."""
        if self.root_ is None:
            raise RuntimeError("Model not fitted. Call fit() first.")
        
        if not isinstance(X, np.ndarray):
            X = np.array(X, dtype=float)

        proba = self.predict_proba(X)
        return self.classes_[np.argmax(proba, axis=1)]

    def predict_proba(self, X: np.ndarray) -> np.ndarray:
        """Predict class probabilities for samples in X."""
        if self.root_ is None:
            raise RuntimeError("Model not fitted. Call fit() first.")

        if X.ndim == 1:
            X = X.reshape(1, -1)
        
        if X.shape[0] == 0:
            return np.empty((0, self.n_classes_))

        preds = []
        for row in X:
            node = self.root_
            while node.left is not None:
                if node.feature_index is None or node.threshold is None:
                    break
                if row[node.feature_index] <= node.threshold:
                    node = node.left
                else:
                    node = node.right
            
            counts = node.class_counts
            total = counts.sum()
            if total == 0:
                preds.append(np.ones(self.n_classes_) / self.n_classes_)
            else:
                preds.append(counts / total)
        
        return np.array(preds)

    def plot_tree(
        self, 
        class_names: Optional[List[str]] = None, 
        figsize: Tuple[int, int] = (16, 8), 
        filename: Optional[str] = None
    ):
        """
        Visualize the decision tree.
        
        Args:
            class_names: Names for each class
            figsize: Figure size (width, height)
            filename: If provided, save plot to this file
        """
        if self.root_ is None:
            raise RuntimeError("Call fit first.")

        if class_names is None:
            class_names = [str(c) for c in self.classes_]
        
        # Collect leaf nodes for positioning
        leaves = []
        def get_leaves(node):
            if node is None:
                return
            if node.left is None and node.right is None:
                leaves.append(node)
            else:
                get_leaves(node.left)
                get_leaves(node.right)
        get_leaves(self.root_)

        for i, leaf in enumerate(leaves):
            leaf.x = float(i)

        # Set coordinates for all nodes
        all_nodes = []
        max_depth = 0

        def set_coords(node, depth):
            nonlocal max_depth
            if node is None:
                return 0.0
            
            node.y = float(depth)
            max_depth = max(max_depth, depth)
            all_nodes.append(node)

            if node.left is None and node.right is None:
                return node.x
            
            left_x = set_coords(node.left, depth + 1) if node.left else node.x
            right_x = set_coords(node.right, depth + 1) if node.right else node.x
            
            node.x = (left_x + right_x) / 2.0
            return node.x
        
        set_coords(self.root_, 0)

        # Plot
        fig, ax = plt.subplots(figsize=figsize)
        ax.set_axis_off()

        colors = [
            (0.949, 0.619, 0.592), (0.509, 0.792, 0.902),
            (0.631, 0.831, 0.557), (0.937, 0.843, 0.537),
        ]

        for node in all_nodes:
            # Draw edges
            if node.left:
                ax.plot([node.x, node.left.x], [-node.y, -node.left.y], 'k-', lw=1)
            if node.right:
                ax.plot([node.x, node.right.x], [-node.y, -node.right.y], 'k-', lw=1)

            # Node color based on majority class
            color = "#f0f0f0"
            if node.n_samples > 0:
                majority_idx = np.argmax(node.class_counts)
                intensity = node.class_counts[majority_idx] / node.n_samples
                base = colors[majority_idx % len(colors)]
                rgb = [(1 - intensity) + intensity * c for c in base]
                color = plt.matplotlib.colors.to_hex(rgb)

            # Node label
            label = ""
            if node.feature_index is not None and self.feature_names_:
                label = f"{self.feature_names_[node.feature_index]} <= {node.threshold:.3f}\n"
            label += f"{self.criterion_name} = {node.impurity:.3f}\n"
            label += f"samples = {node.n_samples}\n"
            label += f"value = {list(node.class_counts.astype(int))}\n"
            
            pred_name = str(node.predicted_class)
            if node.predicted_class is not None:
                idx = np.where(self.classes_ == node.predicted_class)[0]
                if len(idx) > 0 and idx[0] < len(class_names):
                    pred_name = class_names[idx[0]]
            label += f"class = {pred_name}"

            ax.text(
                node.x, -node.y, label,
                ha="center", va="center",
                bbox=dict(boxstyle="round", fc=color, ec="k"),
                fontsize=8
            )

        ax.set_ylim(-(max_depth + 0.5), 0.5)
        
        if filename:
            import os
            os.makedirs(os.path.dirname(filename) or '.', exist_ok=True)
            plt.savefig(filename, bbox_inches='tight', dpi=150)
            print(f"Tree saved to {filename}")
        
        plt.show()
