import numpy as np
from numpy.linalg import norm
import matplotlib.pyplot as plt
from cvxopt import matrix, solvers

class SVC_CVXOPT:
    def __init__(self, C=1.0, kernel='rbf', degree=3, gamma='scale', coef0=0.0, tol=1e-3, random_state=None):
        self.C = float(C)
        self.kernel = kernel
        self.degree = degree
        self.gamma = gamma
        self.coef0 = coef0
        self.tol = tol
        self.random_state = random_state
        self.alphas = None
        self.b = 0.0
        self.X = None
        self.y = None
        self.support_vectors_X = None
        self.support_vectors_y = None
        self.dual_coef_ = None
        self.intercept_ = None

    def _get_gamma(self, X):
        if isinstance(self.gamma, str):
            if self.gamma == 'scale':
                return 1.0 / (X.shape[1] * X.var())
            if self.gamma == 'auto':
                return 1.0 / X.shape[1]
        return float(self.gamma)

    def _kernel_func(self, x, z):
        if self.kernel == 'linear':
            return np.dot(x, z)
        if self.kernel == 'poly':
            return (self._get_gamma(self.X) * np.dot(x, z) + self.coef0) ** self.degree
        if self.kernel == 'rbf':
            return np.exp(-self._get_gamma(self.X) * norm(x - z) ** 2)
        raise ValueError('Unsupported kernel')

    def _compute_kernel_matrix(self, X):
        n = X.shape[0]
        if self.kernel == 'rbf':
            X2 = np.sum(X**2, axis=1)
            K = X2[:, None] + X2[None, :] - 2 * np.dot(X, X.T)
            gamma = self._get_gamma(X)
            K = np.exp(-gamma * K)
        elif self.kernel == 'linear':
            K = np.dot(X, X.T)
        elif self.kernel == 'poly':
            K = np.zeros((n, n))
            gamma = self._get_gamma(X)
            for i in range(n):
                for j in range(i, n):
                    val = (gamma * np.dot(X[i], X[j]) + self.coef0) ** self.degree
                    K[i, j] = val
                    K[j, i] = val
        else:
            raise ValueError('Unsupported kernel')
        return K

    def fit(self, X, y):
        y = np.where(y == 0, -1, 1).astype(float)
        self.X = X.astype(float)
        self.y = y
        n = X.shape[0]

        # Compute kernel matrix
        K = self._compute_kernel_matrix(X)

        # Set up QP problem for CVXOPT
        P = matrix(np.outer(y, y) * K)
        q = matrix(-np.ones(n))
        G = matrix(np.vstack((-np.eye(n), np.eye(n))))
        h = matrix(np.hstack((np.zeros(n), np.ones(n) * self.C)))
        A = matrix(y, (1, n))
        b = matrix(0.0)

        # Solve QP problem
        solvers.options['show_progress'] = False
        solution = solvers.qp(P, q, G, h, A, b)
        self.alphas = np.array(solution['x']).flatten()

        # Identify support vectors (alphas > tol)
        sv_mask = self.alphas > self.tol
        self.sv_mask = sv_mask
        self.support_vectors_X = self.X[sv_mask]
        self.support_vectors_y = self.y[sv_mask]
        self.dual_coef_ = (self.alphas[sv_mask] * self.y[sv_mask])[None, :]
        self.intercept_ = np.array([self._compute_intercept(sv_mask, K)])

        return self

    def _compute_intercept(self, sv_mask, K):
        # Compute b using the average over support vectors with 0 < alpha < C
        sv_indices = np.where(sv_mask)[0]
        b_sum = 0.0
        n_sv = 0
        for i in sv_indices:
            if 0 < self.alphas[i] < self.C:
                b_sum += self.y[i] - np.sum(self.alphas * self.y * K[:, i])
                n_sv += 1
        return b_sum / n_sv if n_sv > 0 else 0.0

    def decision_function(self, X):
        X = X.astype(float)
        n_sv = self.support_vectors_X.shape[0]
        m = X.shape[0]
        
        # Compute kernel matrix between test points and support vectors
        if self.kernel == 'rbf':
            X2 = np.sum(X**2, axis=1)[:, None]
            sv_X2 = np.sum(self.support_vectors_X**2, axis=1)[None, :]
            K = X2 + sv_X2 - 2 * np.dot(X, self.support_vectors_X.T)
            K = np.exp(-self._get_gamma(self.X) * K)
        elif self.kernel == 'linear':
            K = np.dot(X, self.support_vectors_X.T)
        elif self.kernel == 'poly':
            K = (self._get_gamma(self.X) * np.dot(X, self.support_vectors_X.T) + self.coef0) ** self.degree
        else:
            raise ValueError('Unsupported kernel')
        
        # Compute decision values: K @ (alphas * y) + b
        res = np.dot(K, self.dual_coef_.T).flatten() + self.intercept_
        return res

    def predict(self, X):
        return (self.decision_function(X) > 0).astype(int)

    def plot_svm(self, features=[0, 1]):
        if self.X.shape[1] < 2 or features[0] >= self.X.shape[1] or features[1] >= self.X.shape[1]:
            raise ValueError("Dataset must have at least 2 features, and selected features must be valid indices.")
        
        X_plot = self.X[:, features]
        x_min, x_max = X_plot[:, 0].min() - 1, X_plot[:, 0].max() + 1
        y_min, y_max = X_plot[:, 1].min() - 1, X_plot[:, 1].max() + 1
        xx, yy = np.meshgrid(np.linspace(x_min, x_max, 100), np.linspace(y_min, y_max, 100))
        
        X_grid = np.zeros((xx.ravel().shape[0], self.X.shape[1]))
        X_grid[:, features[0]] = xx.ravel()
        X_grid[:, features[1]] = yy.ravel()
        
        Z = self.decision_function(X_grid)
        Z = Z.reshape(xx.shape)
        
        plt.figure(figsize=(10, 8))
        plt.contourf(xx, yy, Z, levels=[-float('inf'), -1, 0, 1, float('inf')], 
                     colors=['#ffcccc', '#ccffcc', '#ccccff'], alpha=0.3)
        plt.contour(xx, yy, Z, levels=[-1, 0, 1], colors=['k', 'k', 'k'], linestyles=['--', '-', '--'])
        
        plt.scatter(X_plot[self.y == -1, 0], X_plot[self.y == -1, 1], c='red', label='Class -1', edgecolors='k')
        plt.scatter(X_plot[self.y == 1, 0], X_plot[self.y == 1, 1], c='blue', label='Class 1', edgecolors='k')
        
        sv_mask = self.alphas > self.tol
        plt.scatter(X_plot[sv_mask, 0], X_plot[sv_mask, 1], s=100, facecolors='none', 
                    edgecolors='yellow', linewidth=2, label='Support Vectors')
        
        plt.xlabel(f'Feature {features[0]}')
        plt.ylabel(f'Feature {features[1]}')
        plt.title('SVM Decision Boundary with Support Vectors')
        plt.legend()
        # plt.savefig('svm_plot.png')
        plt.show()