import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import Home from "./pages/Home";
import Team from "./pages/Team";
import PredictDoctor from "./pages/PredictDoctor";
import PredictPatient from "./pages/PredictPatient";
import Theory from "./pages/Theory";
import Dataset from './pages/Dataset';
import Guide from './pages/Guide';
import Comparison from './pages/Comparison';
import WhatIsDiabetes from './pages/WhatIsDiabetes';
import UserHistory from "./pages/UserHistory";
import FigureComparison from "./pages/FigureComparison";
import UserHistoryDoctor from "./pages/UserHistoryDoctor";
import FigureComparisonDoctor from "./pages/FigureComparisonDoctor";
import Login from "./pages/Login";
import Register from "./pages/Register";
import UserProfileView from "./components/UserProfileView";
import UserProfileForm from "./components/UserProfileForm";
import Navbar from "./components/Navbar";
import Academic from "./pages/Academic"; // Assuming you have an Academic page
import Footer from "./components/Footer";
import SetOfModels from "./pages/SetOfModels"; // Assuming you have a SetOfModels page
function App() {
  return (
    <Router>
        <Navbar />
      <div className="min-h-screen bg-gray-50">
        <nav className="bg-white shadow-md p-4">
          <Link to="/" className="text-xl font-bold text-blue-600">Diabetes Predictor</Link>
        </nav>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/team" element={<Team />} />
          <Route path="/predictDoctor" element={<PredictDoctor/>} />
          <Route path="/predictPatient" element={<PredictPatient/>} />
          <Route path="/theory" element={<Theory />} />
          <Route path="/dataset" element={<Dataset />} />
          <Route path="/guide" element={<Guide />} />
          <Route path="/comparison" element={<Comparison />} />
          <Route path="/what-is-diabetes" element={<WhatIsDiabetes />} />
          <Route path="/history" element={<UserHistory />} />
          <Route path="/figure-comparison" element={<FigureComparison />} />
          <Route path="/historyDoctor" element={<UserHistoryDoctor />} />
          <Route path="/figure-comparisonDctor" element={<FigureComparisonDoctor />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} /> 
          <Route path="/profile" element={<UserProfileView />} />
          <Route path="/create-profile" element={<UserProfileForm />} />  
          <Route path="/academic" element={<Academic />} /> {/* New Academic page route */}
          <Route path="/set-of-models" element={<SetOfModels />} /> {/* New SetOfModels page route */}
          {/* Add more routes as needed */}
          <Route path="*" element={<h2 className="text-center text-2xl mt-10">404 - Page Not Found</h2>} /> 
        </Routes>
        <Footer/> {/* Add the Footer component */}
      </div>
    </Router>
  );
}

export default App;
