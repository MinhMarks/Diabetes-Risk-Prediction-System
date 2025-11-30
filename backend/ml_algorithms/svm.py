"""
Support Vector Machine Classifier - Implemented from Scratch using CVXOPT

This implementation solves the SVM dual optimization problem using quadratic programming,
demonstrating understanding of:
- Kernel methods (RBF, Linear, Polynomial)
- Soft-margin SVM with slack variables
- Quadratic programming formulation
- Support vector extraction

Mathematical Foundation:
- Primal: min 1/2||w||² + C*Σξ_i  s.t. y_i(w·x_i + b) >= 1 - ξ_i
- Dual: max Σα_i - 1/2*ΣΣ α_i*α_j*y_i*y_j*K(x_i,x_j)  s.t. Σα_i*y_i = 0, 0 <= α_i <= C

Author: [Your Name]
"""

import numpy as np
from numpy.linalg import norm
import matplotlib.pyplot as plt
from cvxopt import matrix, solvers


class SVC_CVXOPT:
    """
    Support Vector Classifier using CVXOPT quadratic programming solver.
    
    This implementation solves the dual SVM problem directly, extracting
    support vectors and computing the decision boundary.
    
    Parameters:
        C: Regularization parameter (soft margin)
        kernel: 'rbf', 'linear', or 'poly'
        degree: Degree for polynomial kernel
        gamma: Kernel coefficient ('scale', 'auto', or float)
        coef0: Independent term in polynomial kernel
        tol: Tolerance for support vector identification
        random_state: Random seed (unused, for API compatibility)
    
    Attributes:
        support_vectors_X: Support vectors from training data
        support_vectors_y: Labels of support vectors
        dual_coef_: Coefficients (α * y) for support vectors
        intercept_: Bias term b
    
    Example:
        >>> model = SVC_CVXOPT(C=1.0, kernel='rbf', gamma='scale')
        >>> model.fit(X_train, y_train)
        >>> predictions = model.predict(X_test)
        >>> model.plot_svm(features=[0, 1])  # Visualize decision boundary
    """
    
    def __init__(
        self, 
        C: float = 1.0, 
        kernel: str = 'rbf', 
        degree: int = 3, 
        gamma: str = 'scale', 
        coef0: float = 0.0, 
        tol: float = 1e-3, 
        random_state: int = None
    ):
        self.C = float(C)
        self.kernel = kernel
        self.degree = degree
        self.gamma = gamma
        self.coef0 = coef0
        self.tol = tol
        self.random_state = random_state
        
        # Fitted attributes
        self.alphas = None
        self.b = 0.0
        self.X = None
        self.y = None
        self.support_vectors_X = None
        self.support_vectors_y = None
        self.dual_coef_ = None
        self.intercept_ = None

    def _get_gamma(self, X: np.ndarray) -> float:
        """Calculate gamma value based on strategy."""
        if isinstance(self.gamma, str):
            if self.gamma == 'scale':
                var = X.var()
                return 1.0 / (X.shape[1] * var) if var > 0 else 1.0
            if self.gamma == 'auto':
                return 1.0 / X.shape[1]
        return float(self.gamma)

    def _kernel_func(self, x: np.ndarray, z: np.ndarray) -> float:
        """Compute kernel function K(x, z) for single pair."""
        if self.kernel == 'linear':
            return np.dot(x, z)
        if self.kernel == 'poly':
            return (self._get_gamma(self.X) * np.dot(x, z) + self.coef0) ** self.degree
        if self.kernel == 'rbf':
            return np.exp(-self._get_gamma(self.X) * norm(x - z) ** 2)
        raise ValueError(f'Unsupported kernel: {self.kernel}')

    def _compute_kernel_matrix(self, X: np.ndarray) -> np.ndarray:
        """
        Compute the kernel (Gram) matrix K[i,j] = K(x_i, x_j).
        
        Uses vectorized operations for efficiency.
        """
        n = X.shape[0]
        gamma = self._get_gamma(X)
        
        if self.kernel == 'rbf':
            # ||x_i - x_j||² = ||x_i||² + ||x_j||² - 2*x_i·x_j
            X2 = np.sum(X**2, axis=1)
            K = X2[:, None] + X2[None, :] - 2 * np.dot(X, X.T)
            K = np.exp(-gamma * K)
        elif self.kernel == 'linear':
            K = np.dot(X, X.T)
        elif self.kernel == 'poly':
            K = (gamma * np.dot(X, X.T) + self.coef0) ** self.degree
        else:
            raise ValueError(f'Unsupported kernel: {self.kernel}')
        
        return K

    def fit(self, X: np.ndarray, y: np.ndarray):
        """
        Fit the SVM model using quadratic programming.
        
        Solves the dual problem:
        max Σα_i - 1/2*ΣΣ α_i*α_j*y_i*y_j*K(x_i,x_j)
        s.t. Σα_i*y_i = 0
             0 <= α_i <= C
        
        Args:
            X: Training features (n_samples, n_features)
            y: Training labels (binary: 0 or 1, converted to -1/+1)
        
        Returns:
            self
        """
        # Convert labels to -1/+1
        y = np.where(y == 0, -1, 1).astype(float)
        self.X = X.astype(float)
        self.y = y
        n = X.shape[0]

        # Compute kernel matrix
        K = self._compute_kernel_matrix(X)

        # Setup QP problem: min 1/2*x'Px + q'x  s.t. Gx <= h, Ax = b
        # For SVM dual: P = y_i*y_j*K, q = -1
        P = matrix(np.outer(y, y) * K)
        q = matrix(-np.ones(n))
        
        # Inequality constraints: 0 <= α <= C
        G = matrix(np.vstack((-np.eye(n), np.eye(n))))
        h = matrix(np.hstack((np.zeros(n), np.ones(n) * self.C)))
        
        # Equality constraint: Σα_i*y_i = 0
        A = matrix(y, (1, n))
        b = matrix(0.0)

        # Solve QP
        solvers.options['show_progress'] = False
        solution = solvers.qp(P, q, G, h, A, b)
        self.alphas = np.array(solution['x']).flatten()

        # Extract support vectors (α > tol)
        sv_mask = self.alphas > self.tol
        self.sv_mask = sv_mask
        self.support_vectors_X = self.X[sv_mask]
        self.support_vectors_y = self.y[sv_mask]
        self.dual_coef_ = (self.alphas[sv_mask] * self.y[sv_mask])[None, :]
        self.intercept_ = np.array([self._compute_intercept(sv_mask, K)])

        return self

    def _compute_intercept(self, sv_mask: np.ndarray, K: np.ndarray) -> float:
        """
        Compute bias term b using support vectors on the margin.
        
        For support vectors with 0 < α < C (on the margin):
        b = y_i - Σ α_j*y_j*K(x_j, x_i)
        """
        sv_indices = np.where(sv_mask)[0]
        b_sum = 0.0
        n_sv = 0
        
        for i in sv_indices:
            if 0 < self.alphas[i] < self.C:
                b_sum += self.y[i] - np.sum(self.alphas * self.y * K[:, i])
                n_sv += 1
        
        return b_sum / n_sv if n_sv > 0 else 0.0

    def decision_function(self, X: np.ndarray) -> np.ndarray:
        """
        Compute decision function f(x) = Σ α_i*y_i*K(x_i, x) + b.
        
        Args:
            X: Samples to evaluate (n_samples, n_features)
        
        Returns:
            Decision values (positive = class 1, negative = class -1)
        """
        X = X.astype(float)
        gamma = self._get_gamma(self.X)
        
        # Compute kernel between test points and support vectors
        if self.kernel == 'rbf':
            X2 = np.sum(X**2, axis=1)[:, None]
            sv_X2 = np.sum(self.support_vectors_X**2, axis=1)[None, :]
            K = X2 + sv_X2 - 2 * np.dot(X, self.support_vectors_X.T)
            K = np.exp(-gamma * K)
        elif self.kernel == 'linear':
            K = np.dot(X, self.support_vectors_X.T)
        elif self.kernel == 'poly':
            K = (gamma * np.dot(X, self.support_vectors_X.T) + self.coef0) ** self.degree
        else:
            raise ValueError(f'Unsupported kernel: {self.kernel}')
        
        return np.dot(K, self.dual_coef_.T).flatten() + self.intercept_

    def predict(self, X: np.ndarray) -> np.ndarray:
        """Predict class labels (0 or 1)."""
        return (self.decision_function(X) > 0).astype(int)

    def plot_svm(self, features: list = [0, 1], figsize: tuple = (10, 8)):
        """
        Visualize SVM decision boundary and support vectors.
        
        Projects data onto 2 selected features and shows:
        - Decision boundary (solid line)
        - Margin boundaries (dashed lines)
        - Support vectors (circled points)
        
        Args:
            features: Indices of two features to plot
            figsize: Figure size
        """
        if self.X.shape[1] < 2:
            raise ValueError("Need at least 2 features for visualization.")
        
        X_plot = self.X[:, features]
        x_min, x_max = X_plot[:, 0].min() - 1, X_plot[:, 0].max() + 1
        y_min, y_max = X_plot[:, 1].min() - 1, X_plot[:, 1].max() + 1
        
        xx, yy = np.meshgrid(
            np.linspace(x_min, x_max, 100),
            np.linspace(y_min, y_max, 100)
        )
        
        # Create grid with zeros for other features
        X_grid = np.zeros((xx.ravel().shape[0], self.X.shape[1]))
        X_grid[:, features[0]] = xx.ravel()
        X_grid[:, features[1]] = yy.ravel()
        
        Z = self.decision_function(X_grid).reshape(xx.shape)
        
        plt.figure(figsize=figsize)
        
        # Decision regions
        plt.contourf(xx, yy, Z, levels=[-float('inf'), -1, 0, 1, float('inf')], 
                     colors=['#ffcccc', '#ccffcc', '#ccccff'], alpha=0.3)
        
        # Decision boundary and margins
        plt.contour(xx, yy, Z, levels=[-1, 0, 1], 
                    colors=['k', 'k', 'k'], linestyles=['--', '-', '--'])
        
        # Data points
        plt.scatter(X_plot[self.y == -1, 0], X_plot[self.y == -1, 1], 
                    c='red', label='Class 0', edgecolors='k')
        plt.scatter(X_plot[self.y == 1, 0], X_plot[self.y == 1, 1], 
                    c='blue', label='Class 1', edgecolors='k')
        
        # Support vectors
        sv_mask = self.alphas > self.tol
        plt.scatter(X_plot[sv_mask, 0], X_plot[sv_mask, 1], 
                    s=100, facecolors='none', edgecolors='yellow', 
                    linewidth=2, label='Support Vectors')
        
        plt.xlabel(f'Feature {features[0]}')
        plt.ylabel(f'Feature {features[1]}')
        plt.title('SVM Decision Boundary with Support Vectors')
        plt.legend()
        plt.show()
