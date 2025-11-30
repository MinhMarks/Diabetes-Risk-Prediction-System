import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
import math
import random
from dataclasses import dataclass, field
from typing import Optional, Any, List, Tuple, Dict, Union
import heapq

def gini(counts: np.ndarray, class_weight_factors: Optional[np.ndarray] = None) -> float:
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

        fields_to_compare = self.__dataclass_fields__

        for field_name in fields_to_compare:
            val_self = getattr(self, field_name)
            val_other = getattr(other, field_name)

            if isinstance(val_self, np.ndarray):
                if not np.array_equal(val_self, val_other):
                    return False
            elif val_self != val_other:
                return False
        return True

class DecisionTreeClassifierScratch:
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
             raise ValueError("min_samples_split must be an integer greater than or equal to 2.")
        self.min_samples_split = min_samples_split

        if not isinstance(min_samples_leaf, int) or min_samples_leaf < 1:
            raise ValueError("min_samples_leaf must be an integer greater than or equal to 1.")
        self.min_samples_leaf = min_samples_leaf

        if not isinstance(min_impurity_decrease, (int,float)) or min_impurity_decrease < 0.0:
            raise ValueError("min_impurity_decrease must be a non-negative float.")
        self.min_impurity_decrease = min_impurity_decrease

        self.max_depth = max_depth
        
        if max_leaf_nodes is not None and max_leaf_nodes < 2:
            if max_leaf_nodes < 1:
                 raise ValueError("max_leaf_nodes must be an integer greater than or equal to 1.")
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
        counts = np.bincount(y_indexed, minlength=self.n_classes_)
        return self._impurity_func(counts, self._class_weight_factors)

    def _get_weighted_n_samples(self, y_indexed: np.ndarray) -> float:
        if self._class_weight_factors is None or len(y_indexed) == 0:
            return float(len(y_indexed))
        return np.sum(self._class_weight_factors[y_indexed])

    def _find_best_split(self, X_node: np.ndarray, y_node_indexed: np.ndarray, current_impurity_at_node: float) -> \
                         Optional[Tuple[int, float, float, np.ndarray, np.ndarray, np.ndarray, np.ndarray]]:
        n_samples, n_features_at_node = X_node.shape
        best_gain = -1.0
        best_split_info = None
        
        if n_features_at_node == 0:
            return None

        all_feature_indices = list(range(n_features_at_node))
        indices_to_consider = all_feature_indices
        
        if self._n_features_to_consider < n_features_at_node:
            indices_to_consider = self._np_rng.choice(all_feature_indices, self._n_features_to_consider, replace=False)

        weighted_n_node_samples = self._get_weighted_n_samples(y_node_indexed)

        for feat_idx in indices_to_consider:
            feature_values = X_node[:, feat_idx]
            unique_values = np.unique(feature_values)
            
            if len(unique_values) <= 1:
                continue
            
            potential_thresholds = (unique_values[:-1] + unique_values[1:]) / 2.0
            
            for thresh in potential_thresholds:
                left_mask = feature_values <= thresh
                right_mask = ~left_mask
                
                if not np.any(left_mask) or not np.any(right_mask):
                    continue
                
                y_left_indexed = y_node_indexed[left_mask]
                y_right_indexed = y_node_indexed[right_mask]
                
                if len(y_left_indexed) < self.min_samples_leaf or \
                   len(y_right_indexed) < self.min_samples_leaf:
                    continue
                
                impurity_left = self._get_impurity(y_left_indexed)
                impurity_right = self._get_impurity(y_right_indexed)
                
                weighted_n_left = self._get_weighted_n_samples(y_left_indexed)
                weighted_n_right = self._get_weighted_n_samples(y_right_indexed)
                
                if weighted_n_node_samples <= 1e-9:
                    current_gain = 0.0
                else:
                    current_gain = current_impurity_at_node - \
                                   (weighted_n_left / weighted_n_node_samples * impurity_left +
                                    weighted_n_right / weighted_n_node_samples * impurity_right)
                
                if current_gain > best_gain:
                    best_gain = current_gain
                    best_split_info = (feat_idx, thresh, current_gain,
                                       X_node[left_mask], y_left_indexed,
                                       X_node[right_mask], y_right_indexed)
                elif current_gain == best_gain and best_split_info is not None and feat_idx < best_split_info[0]:
                    best_split_info = (feat_idx, thresh, current_gain,
                                       X_node[left_mask], y_left_indexed,
                                       X_node[right_mask], y_right_indexed)


        if best_split_info is not None and best_gain >= self.min_impurity_decrease:
            return best_split_info
        return None

    def fit(self, X_train, y_train):
        # Convert inputs to proper format
        if hasattr(X_train, 'values'):  # pandas DataFrame/Series
            if hasattr(X_train, 'columns'):  # DataFrame
                self.feature_names_ = list(X_train.columns)
                X_orig = X_train.values
            else:  # Series
                X_orig = X_train.values.reshape(-1, 1)
                self.feature_names_ = ['feature_0']
        else:  # numpy array or list
            X_orig = np.array(X_train)
            if X_orig.ndim == 1:
                X_orig = X_orig.reshape(-1, 1)
            self.feature_names_ = [f'feature_{i}' for i in range(X_orig.shape[1])]
        
        if hasattr(y_train, 'values'):  # pandas Series/DataFrame
            if hasattr(y_train, 'columns') and len(y_train.columns) > 1:
                raise ValueError("If y_train is a DataFrame, it must have exactly one column.")
            y_labels = y_train.values.flatten() if hasattr(y_train, 'values') else y_train
        else:  # numpy array or list
            y_labels = np.array(y_train).flatten()
        
        # Validate shapes
        if X_orig.shape[0] != len(y_labels):
            raise ValueError(f"X_train and y_train must have the same number of samples. "
                            f"Got X_train: {X_orig.shape[0]}, y_train: {len(y_labels)}")
        self.classes_ = np.unique(y_labels)
        self.n_classes_ = len(self.classes_)

        self._class_weight_factors = np.ones(self.n_classes_, dtype=float)
        if self.class_weight_param:
            y_indexed_for_weight_calc = np.searchsorted(self.classes_, y_labels)
            if self.class_weight_param == "balanced":
                n_samples_total = len(y_indexed_for_weight_calc)
                if n_samples_total > 0 and self.n_classes_ > 0:
                    class_counts_for_weight = np.bincount(y_indexed_for_weight_calc, minlength=self.n_classes_)
                    self._class_weight_factors = n_samples_total / (self.n_classes_ * np.where(class_counts_for_weight > 0, class_counts_for_weight, 1e-9))
            elif isinstance(self.class_weight_param, dict):
                for i, cls_label_val in enumerate(self.classes_):
                    if cls_label_val in self.class_weight_param:
                        self._class_weight_factors[i] = self.class_weight_param[cls_label_val]
            else:
                raise ValueError("Invalid class_weight. Must be 'balanced', a dict, or None.")

        y_indexed_orig = np.searchsorted(self.classes_, y_labels)

        _, n_features_total = X_orig.shape
        if self.max_features is None:
            self._n_features_to_consider = n_features_total
        elif isinstance(self.max_features, int):
            self._n_features_to_consider = min(self.max_features, n_features_total)
        elif isinstance(self.max_features, float) and 0 < self.max_features <=1:
            self._n_features_to_consider = int(self.max_features * n_features_total)
        elif self.max_features == "sqrt":
            if n_features_total == 0 : self._n_features_to_consider = 0
            else: self._n_features_to_consider = int(math.sqrt(n_features_total))
        elif self.max_features == "log2":
            if n_features_total == 0: self._n_features_to_consider = 0
            elif n_features_total < 2 : self._n_features_to_consider = 1
            else: self._n_features_to_consider = int(math.log2(n_features_total))
        else:
            raise ValueError(f"Invalid value for max_features: {self.max_features}.")

        if n_features_total > 0:
            self._n_features_to_consider = max(1, min(self._n_features_to_consider, n_features_total))
        else:
            self._n_features_to_consider = 0

        n_samples_root = len(y_indexed_orig)
        if n_samples_root == 0:
            self.root_ = None
            return
            
        class_counts_root = np.bincount(y_indexed_orig, minlength=self.n_classes_)
        weighted_n_samples_root = self._get_weighted_n_samples(y_indexed_orig)
        impurity_root = self._get_impurity(y_indexed_orig)
        predicted_class_idx_root = np.argmax(class_counts_root)
        predicted_class_label_root = self.classes_[predicted_class_idx_root]

        self.root_ = Node(
            n_samples=n_samples_root, class_counts=class_counts_root,
            weighted_n_samples=weighted_n_samples_root, impurity=impurity_root,
            predicted_class=predicted_class_label_root, depth=0
        )

        root_is_forced_leaf = (
            (self.max_depth is not None and self.root_.depth >= self.max_depth) or
            self.root_.n_samples < self.min_samples_split or
            np.sum(self.root_.class_counts > 0) <= 1
        )
        
        if self.max_leaf_nodes is None or root_is_forced_leaf:
            if root_is_forced_leaf and self.max_leaf_nodes == 1:
                pass
            else:
                self.root_ = self._build_tree_recursive_fallback(X_orig, y_indexed_orig, 0)
            return

        self._next_node_id_counter = 0
        potential_splits_pq = []
        
        if not root_is_forced_leaf:
            split_info_root = self._find_best_split(X_orig, y_indexed_orig, self.root_.impurity)
            if split_info_root:
                heapq.heappush(potential_splits_pq,
                            (-split_info_root[2], self._next_node_id_counter, self.root_, X_orig, y_indexed_orig, split_info_root))
                self._next_node_id_counter += 1
        
        num_current_leaves = 1

        while potential_splits_pq and num_current_leaves < self.max_leaf_nodes:
            neg_gain, _, node_to_split, X_at_node, y_at_node, split_info_for_current_node = heapq.heappop(potential_splits_pq)
            
            if (self.max_depth is not None and node_to_split.depth >= self.max_depth) or \
            node_to_split.n_samples < self.min_samples_split or \
            np.sum(node_to_split.class_counts > 0) <= 1:
                continue

            feat_idx, threshold, gain, X_left, y_left, X_right, y_right = split_info_for_current_node
            
            node_to_split.feature_index = feat_idx
            node_to_split.threshold = threshold
            
            n_s_left = len(y_left)
            cc_left = np.bincount(y_left, minlength=self.n_classes_)
            wns_left = self._get_weighted_n_samples(y_left)
            imp_left = self._get_impurity(y_left)
            pred_idx_left = np.argmax(cc_left) if n_s_left > 0 else -1
            pc_left = self.classes_[pred_idx_left] if pred_idx_left != -1 and self.n_classes_ > 0 else None
            left_child = Node(n_s_left, cc_left, wns_left, imp_left, pc_left, depth=node_to_split.depth + 1)
            node_to_split.left = left_child
            
            n_s_right = len(y_right)
            cc_right = np.bincount(y_right, minlength=self.n_classes_)
            wns_right = self._get_weighted_n_samples(y_right)
            imp_right = self._get_impurity(y_right)
            pred_idx_right = np.argmax(cc_right) if n_s_right > 0 else -1
            pc_right = self.classes_[pred_idx_right] if pred_idx_right != -1 and self.n_classes_ > 0 else None
            right_child = Node(n_s_right, cc_right, wns_right, imp_right, pc_right, depth=node_to_split.depth + 1)
            node_to_split.right = right_child
            
            num_current_leaves += 1

            left_child_is_forced_leaf = (
                (self.max_depth is not None and left_child.depth >= self.max_depth) or
                left_child.n_samples < self.min_samples_split or
                np.sum(left_child.class_counts > 0) <= 1
            )
            if not left_child_is_forced_leaf:
                split_info_lc = self._find_best_split(X_left, y_left, left_child.impurity)
                if split_info_lc:
                    heapq.heappush(potential_splits_pq,
                                (-split_info_lc[2], self._next_node_id_counter, left_child, X_left, y_left, split_info_lc))
                    self._next_node_id_counter += 1
            
            if num_current_leaves >= self.max_leaf_nodes and potential_splits_pq : break

            right_child_is_forced_leaf = (
                (self.max_depth is not None and right_child.depth >= self.max_depth) or
                right_child.n_samples < self.min_samples_split or
                np.sum(right_child.class_counts > 0) <= 1
            )
            if not right_child_is_forced_leaf:
                split_info_rc = self._find_best_split(X_right, y_right, right_child.impurity)
                if split_info_rc:
                    heapq.heappush(potential_splits_pq,
                                (-split_info_rc[2], self._next_node_id_counter, right_child, X_right, y_right, split_info_rc))
                    self._next_node_id_counter += 1

    def _build_tree_recursive_fallback(self, X_node: np.ndarray, y_node_indexed: np.ndarray, current_depth: int) -> Node:
        n_samples = len(y_node_indexed)
        class_counts = np.bincount(y_node_indexed, minlength=self.n_classes_)
        weighted_n_samples = self._get_weighted_n_samples(y_node_indexed)
        impurity = self._get_impurity(y_node_indexed)
        
        pred_idx = -1
        if n_samples > 0 : pred_idx = np.argmax(class_counts)
        pred_class = self.classes_[pred_idx] if pred_idx != -1 and self.n_classes_ > 0 else None

        current_node = Node(
            n_samples=n_samples, class_counts=class_counts,
            weighted_n_samples=weighted_n_samples, impurity=impurity,
            predicted_class=pred_class, depth=current_depth
        )

        is_leaf = (
            (self.max_depth is not None and current_depth >= self.max_depth) or
            n_samples < self.min_samples_split or
            np.sum(class_counts > 0) <= 1
        )
        if is_leaf:
            return current_node

        split_info = self._find_best_split(X_node, y_node_indexed, impurity)
        
        if not split_info:
            return current_node

        current_node.feature_index, current_node.threshold, _, X_left, y_left, X_right, y_right = split_info
        
        current_node.left = self._build_tree_recursive_fallback(X_left, y_left, current_depth + 1)
        current_node.right = self._build_tree_recursive_fallback(X_right, y_right, current_depth + 1)
        
        return current_node

    def predict(self, X: np.ndarray) -> np.ndarray:
        if self.root_ is None:
            raise RuntimeError("The model has not been fitted yet. Call fit() first.")
        if not isinstance(X, np.ndarray):
            try:
                X_input = np.array(X, dtype=float)
            except Exception as e:
                raise ValueError(f"Input X could not be converted to a numpy array: {e}")
        else:
            X_input = X

        proba = self.predict_proba(X_input)
        if proba.shape[0] == 0 : return np.array([])
        return self.classes_[np.argmax(proba, axis=1)]

    def predict_proba(self, X: np.ndarray) -> np.ndarray:
        if self.root_ is None:
            raise RuntimeError("The model has not been fitted yet. Call fit() first.")

        X_input = X
        if X_input.ndim == 1:
            X_input = X_input.reshape(1, -1)
        
        if X_input.shape[0] == 0:
            return np.empty((0, self.n_classes_))

        if self.feature_names_ and X_input.shape[1] != len(self.feature_names_):
             raise ValueError(f"Number of features in X ({X_input.shape[1]}) does not match "
                              f"number of features during fit ({len(self.feature_names_)}).")
        elif not self.feature_names_ and self.root_ and self.root_.n_samples > 0 and X_input.shape[1] > 0: # type: ignore
            raise ValueError("Model was fit with 0 features, but X has features.")


        preds = []
        for row in X_input:
            node = self.root_
            while node.left is not None: # type: ignore
                if node.feature_index is None or node.threshold is None: # type: ignore
                    break
                if row[node.feature_index] <= node.threshold: # type: ignore
                    node = node.left # type: ignore
                else:
                    node = node.right # type: ignore
            raw_counts = node.class_counts # type: ignore
            total_samples_at_leaf = raw_counts.sum()
            if total_samples_at_leaf == 0:
                preds.append(np.ones(self.n_classes_) / self.n_classes_ if self.n_classes_ > 0 else np.array([]))
            else:
                preds.append(raw_counts / total_samples_at_leaf)
        
        if not preds:
            return np.empty((0, self.n_classes_))
        return np.array(preds)

    def plot_tree(self, class_names: Optional[List[str]] = None, figsize: Tuple[int, int] = (16, 8), filename: Optional[str] = None):
        if self.root_ is None:
            raise RuntimeError("Call fit first.")

        processed_class_names: List[str]
        if class_names is None:
            processed_class_names = [str(c) for c in self.classes_]
        elif len(class_names) != self.n_classes_:
            raise ValueError(f"Length of class_names ({len(class_names)}) must match the number of classes ({self.n_classes_}).")
        else:
            processed_class_names = class_names

        leaf_nodes_for_plot: List[Node] = []
        def _get_leaf_nodes_for_plot_recursive(node: Optional[Node]):
            if node is None: return
            if node.left is None and node.right is None:
                leaf_nodes_for_plot.append(node)
            else:
                _get_leaf_nodes_for_plot_recursive(node.left)
                _get_leaf_nodes_for_plot_recursive(node.right)
        _get_leaf_nodes_for_plot_recursive(self.root_)

        for i, leaf in enumerate(leaf_nodes_for_plot):
            leaf.x = float(i)

        all_nodes_for_plot: List[Node] = []
        max_plot_depth = 0

        def _set_node_coordinates_recursive(node: Optional[Node], current_depth: int):
            nonlocal max_plot_depth
            if node is None: return 0.0

            node.y = float(current_depth)
            max_plot_depth = max(max_plot_depth, current_depth)
            
            if node not in all_nodes_for_plot:
                 all_nodes_for_plot.append(node)

            if node.left is None and node.right is None:
                return node.x
            else:
                left_x = _set_node_coordinates_recursive(node.left, current_depth + 1) if node.left is not None else node.x
                right_x = _set_node_coordinates_recursive(node.right, current_depth + 1) if node.right is not None else node.x
                
                if node.left and node.right:
                    node.x = (left_x + right_x) / 2.0
                elif node.left is not None:
                    node.x = left_x
                elif node.right is not None:
                    node.x = right_x
                return node.x
        
        if self.root_:
             _set_node_coordinates_recursive(self.root_, 0)


        fig, ax = plt.subplots(figsize=figsize)
        ax.set_axis_off()

        sklearn_like_colors_rgb = [
            (0.949, 0.619, 0.592), (0.509, 0.792, 0.902),
            (0.631, 0.831, 0.557), (0.937, 0.843, 0.537),
            (0.780, 0.698, 0.870), (0.518, 0.831, 0.804),
            (0.976, 0.722, 0.498)
        ]
        default_node_color = "#f0f0f0"

        def node_label_str(n: Node) -> str:
            predicted_class_val = n.predicted_class
            majority_class_name = str(predicted_class_val) if predicted_class_val is not None else "N/A"

            if predicted_class_val is not None and len(self.classes_) > 0 and processed_class_names:
                try:
                    class_idx_arr = np.where(self.classes_ == predicted_class_val)[0]
                    if len(class_idx_arr) > 0:
                        class_idx = class_idx_arr[0]
                        if class_idx < len(processed_class_names):
                             majority_class_name = processed_class_names[class_idx]
                except Exception:
                    pass

            class_line = f"Class = {majority_class_name}"
            main_title = ""
            if n.left is not None or n.right is not None:
                if n.feature_index is not None and n.threshold is not None and self.feature_names_:
                    if n.feature_index < len(self.feature_names_):
                        feat_name = self.feature_names_[n.feature_index]
                        main_title = f"{feat_name} <= {n.threshold:.3f}\n"

            samples_display_val_actual = n.weighted_n_samples if self.class_weight_param else n.n_samples
            samples_label = "weighted samples" if self.class_weight_param else "samples"

            if isinstance(samples_display_val_actual, float):
                samples_display_str = f"{samples_display_val_actual:.2f}"
            else:
                samples_display_str = str(int(samples_display_val_actual))

            txt = (
                f"{main_title}"
                f"{self.criterion_name} = {n.impurity:.3f}\n"
                f"{samples_label} = {samples_display_str}\n"
                f"value = {[int(c) for c in n.class_counts]}\n"
                f"{class_line}"
            )
            return txt

        all_nodes_for_plot.sort(key=lambda node_item: (node_item.y, node_item.x))

        for node_item in all_nodes_for_plot:
            if node_item.left:
                ax.plot([node_item.x, node_item.left.x], [-node_item.y, -node_item.left.y], color="k", lw=1, zorder=1)
            if node_item.right:
                ax.plot([node_item.x, node_item.right.x], [-node_item.y, -node_item.right.y], color="k", lw=1, zorder=1)

            node_fill_color_hex = default_node_color
            counts = node_item.class_counts
            total_samples_at_node = node_item.n_samples
            
            if self.class_weight_param: # Use weighted samples for color intensity if class_weight is active
                total_samples_at_node = node_item.weighted_n_samples
            

            if total_samples_at_node > 0 and self.n_classes_ > 0:
                majority_class_idx = np.argmax(counts)
                
                intensity_factor = counts[majority_class_idx] / total_samples_at_node
                if node_item.weighted_n_samples > 0 and self.class_weight_param and self._class_weight_factors is not None:
                    weighted_counts = counts * self._class_weight_factors
                    intensity_factor = weighted_counts[majority_class_idx] / node_item.weighted_n_samples


                base_color_idx = majority_class_idx % len(sklearn_like_colors_rgb)
                base_rgb = sklearn_like_colors_rgb[base_color_idx]

                current_color_rgb = [
                    (1.0 - intensity_factor) * 1.0 + intensity_factor * base_rgb[0],
                    (1.0 - intensity_factor) * 1.0 + intensity_factor * base_rgb[1],
                    (1.0 - intensity_factor) * 1.0 + intensity_factor * base_rgb[2],
                ]
                node_fill_color_hex = plt.matplotlib.colors.to_hex(current_color_rgb) # type: ignore

            bbox_props = dict(boxstyle="round", fc=node_fill_color_hex, ec="k", lw=1)
            ax.text(
                node_item.x,
                -node_item.y,
                node_label_str(node_item),
                ha="center",
                va="center",
                bbox=bbox_props,
                fontsize=9,
                zorder=2
            )

        ax.set_ylim(-(max_plot_depth + 0.5), 0.5)
        if all_nodes_for_plot:
            min_x_coord = min(n.x for n in all_nodes_for_plot)
            max_x_coord = max(n.x for n in all_nodes_for_plot)
            if min_x_coord == max_x_coord:
                min_x_coord -= 0.5
                max_x_coord += 0.5
            ax.set_xlim(min_x_coord - 0.5 , max_x_coord + 0.5 )
        else:
            ax.set_xlim(-1, 1)
            ax.set_ylim(-1,1)


        if filename:
            import os
            dir_path = os.path.dirname(filename)
            if dir_path:
                 os.makedirs(dir_path, exist_ok=True)
            plt.savefig(filename)
            print(f"Tree plot saved to {filename}")
        plt.show()