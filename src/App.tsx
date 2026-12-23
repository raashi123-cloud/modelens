import { Route, Routes } from "react-router-dom";
import "./App.css";
import Home from "./pages/Home";
import Analyze from "./pages/Analyze";
import HowItWorks from "./pages/HowItWorks";
import About from "./pages/About";
import Navbar from "./Components/Navbar";
import Results from "./pages/Results";
import PublicReport from "./pages/PublicReport";


function App() {
  return (
    <div className="app">
      <Navbar/>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/analyze" element={<Analyze />} />
         <Route path="/results" element={<Results/>} />
         <Route path="/report/:reportId" element={<PublicReport />}/>
        <Route path="/how-it-works" element={<HowItWorks />} />
        <Route path="/about" element={<About />} />
      </Routes>
    </div>
  );
}

export default App;