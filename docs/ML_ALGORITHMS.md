# Machine Learning Algorithms - Technical Documentation

This document provides detailed explanations of the ML algorithms implemented from scratch in this project.

## 1. Decision Tree Classifier

### Mathematical Foundation

**Impurity Measures:**

1. **Gini Impurity:**
   ```
   G(p) = 1 - Σᵢ pᵢ²
   ```
   Where pᵢ is the proportion of samples belonging to class i.
   - Range: [0, 0.5] for binary classification
   - G = 0 means pure node (all samples same class)

2. **Entropy:**
   ```
   H(p) = -Σᵢ pᵢ log₂(pᵢ)
   ```
   - Range: [0, 1] for binary classification
   - H = 0 means pure node

**Information Gain:**
```
IG(parent, split) = Impurity(parent) - Σⱼ (nⱼ/n) × Impurity(childⱼ)
```

### Implementation Details

```python
class DecisionTreeClassifierScratch:
    """
    Key Features:
    - Recursive tree building with pre-pruning
    - Support for Gini and Entropy criteria
    - Class weighting for imbalanced data
    - Custom visualization
    """
```

**Splitting Algorithm:**
1. For each feature:
   - Sort unique values
   - Evaluate midpoints as potential thresholds
   - Calculate information gain for each split
2. Select split with maximum gain
3. Recursively build children

**Pruning Strategies:**
- `max_depth`: Limit tree depth
- `min_samples_split`: Minimum samples to split a node
- `min_samples_leaf`: Minimum samples in leaf nodes
- `min_impurity_decrease`: Minimum gain required for split

### Complexity Analysis
- Training: O(n × m × log(n)) where n = samples, m = features
- Prediction: O(log(n)) per sample

---

## 2. Support Vector Machine (SVM)

### Mathematical Foundation

**Primal Problem (Hard Margin):**
```
minimize    ½||w||²
subject to  yᵢ(w·xᵢ + b) ≥ 1  ∀i
```

**Primal Problem (Soft Margin):**
```
minimize    ½||w||² + C Σᵢ ξᵢ
subject to  yᵢ(w·xᵢ + b) ≥ 1 - ξᵢ
            ξᵢ ≥ 0
```

**Dual Problem:**
```
maximize    Σᵢ αᵢ - ½ ΣᵢΣⱼ αᵢαⱼyᵢyⱼK(xᵢ,xⱼ)
subject to  Σᵢ αᵢyᵢ = 0
            0 ≤ αᵢ ≤ C
```

### Kernel Functions

1. **Linear:** K(x,z) = x·z
2. **RBF (Gaussian):** K(x,z) = exp(-γ||x-z||²)
3. **Polynomial:** K(x,z) = (γx·z + r)^d

### Implementation Details

```python
class SVC_CVXOPT:
    """
    Uses CVXOPT quadratic programming solver to solve dual problem.
    
    QP Standard Form:
    minimize    ½x'Px + q'x
    subject to  Gx ≤ h
                Ax = b
    
    Mapping to SVM:
    P = yᵢyⱼK(xᵢ,xⱼ)  (kernel matrix weighted by labels)
    q = -1            (maximize Σαᵢ → minimize -Σαᵢ)
    G = [-I; I]       (0 ≤ α ≤ C constraints)
    h = [0; C]
    A = y'            (Σαᵢyᵢ = 0)
    b = 0
    """
```

**Support Vector Extraction:**
- Support vectors: samples with αᵢ > 0
- Margin support vectors: samples with 0 < αᵢ < C
- Bias computed from margin support vectors

### Complexity Analysis
- Training: O(n³) for QP solver (can be improved with SMO)
- Prediction: O(n_sv × m) where n_sv = number of support vectors

---

## 3. LightGBM (Gradient Boosting)

### Mathematical Foundation

**Gradient Boosting Framework:**
```
F₀(x) = 0
Fₘ(x) = Fₘ₋₁(x) + η × hₘ(x)
```
Where hₘ is a tree fitted to negative gradients.

**Binary Cross-Entropy Loss:**
```
L(y, p) = -[y log(p) + (1-y) log(1-p)]
```

**Gradient and Hessian:**
```
gᵢ = ∂L/∂f = pᵢ - yᵢ
hᵢ = ∂²L/∂f² = pᵢ(1 - pᵢ)
```

**Leaf Value (Newton Step):**
```
leaf_value = -Σgᵢ / (Σhᵢ + λ)
```

### Key Optimizations

1. **Histogram-Based Split Finding:**
   - Bin continuous features into discrete buckets
   - Build gradient/hessian histograms per bin
   - Complexity: O(#bins) instead of O(n)

2. **Leaf-Wise Growth:**
   - Grow leaf with maximum gain (vs level-wise)
   - More efficient for same number of leaves
   - Risk of overfitting (controlled by max_depth)

### Implementation Details

```python
class LightGBM_fromScratch:
    """
    Histogram-based gradient boosting with leaf-wise growth.
    
    Training Loop:
    1. Compute gradients/hessians from current predictions
    2. Build tree to fit negative gradients
    3. Update predictions: F += learning_rate × tree_output
    4. Repeat for n_estimators iterations
    """
```

**Split Gain Formula:**
```
Gain = G²_L/H_L + G²_R/H_R - G²_parent/H_parent
```

### Complexity Analysis
- Training: O(n_estimators × n × #bins × m)
- Prediction: O(n_estimators × depth) per sample

---

## Performance Comparison

| Algorithm | Accuracy | Training Time | Interpretability |
|-----------|----------|---------------|------------------|
| Decision Tree | 95.7% | 3.8s | High (visual) |
| SVM (RBF) | 88.3% | 1.45s | Low |
| LightGBM | 96.8% | 0.0004s | Medium |
| XGBoost | 97.3% | 0.3s | Medium |

## References

1. Breiman, L. (1984). Classification and Regression Trees
2. Cortes, C., & Vapnik, V. (1995). Support-Vector Networks
3. Ke, G., et al. (2017). LightGBM: A Highly Efficient Gradient Boosting Decision Tree
4. Chen, T., & Guestrin, C. (2016). XGBoost: A Scalable Tree Boosting System
