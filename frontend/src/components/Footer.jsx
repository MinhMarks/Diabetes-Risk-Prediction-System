import React from 'react';
import { Link } from 'react-router-dom';

function Footer() {
  return (
    <footer className="bg-gray-800 text-white py-6 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Project Info */}
          <div>
            <h3 className="text-lg font-semibold mb-2">Diabetes Predictor</h3>
            <p className="text-gray-400">
              A machine learning-powered tool to predict diabetes risk and support early detection.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-semibold mb-2">Quick Links</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/academic" className="text-gray-400 hover:text-white transition">
                  Academic Resources
                </Link>
              </li>
              <li>
                <Link to="/team" className="text-gray-400 hover:text-white transition">
                  Our Team
                </Link>
              </li>
              <li>
                <Link to="/guide" className="text-gray-400 hover:text-white transition">
                  Guide
                </Link>
              </li>
              <li>
                <Link to="/what-is-diabetes" className="text-gray-400 hover:text-white transition">
                  What is Diabetes
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="text-lg font-semibold mb-2">Contact Us</h3>
            <p className="text-gray-400">Email: 23521098@gm.uit.edu.vn </p>
            <p className="text-gray-400">Phone: +84 382195854 </p>
          </div>
        </div>

        {/* Copyright */}
        <div className="mt-8 border-t border-gray-700 pt-4 text-center">
          <p className="text-gray-400">
            &copy; {new Date().getFullYear()} Diabetes Predictor. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;