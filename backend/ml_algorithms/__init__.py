"""
Custom Machine Learning Algorithms - Implemented from Scratch

This module contains ML algorithms implemented without using sklearn's core logic,
demonstrating deep understanding of the underlying mathematics and algorithms.

Algorithms:
- DecisionTreeClassifierScratch: Decision Tree with Gini/Entropy, pruning, visualization
- SVC_CVXOPT: Support Vector Machine using quadratic programming (CVXOPT)
- LightGBM_fromScratch: Histogram-based gradient boosting

Author: [Your Name]
"""

from .decision_tree import DecisionTreeClassifierScratch, gini, entropy, Node
from .svm import SVC_CVXOPT
from .lightgbm import LightGBM_fromScratch

__all__ = [
    'DecisionTreeClassifierScratch',
    'SVC_CVXOPT', 
    'LightGBM_fromScratch',
    'gini',
    'entropy',
    'Node'
]
