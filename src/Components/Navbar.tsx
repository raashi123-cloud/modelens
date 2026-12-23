import { Link } from "react-router-dom";
import "./Navbar.css";

function Navbar(){
    return(
        <nav className="navbar">
            <Link to="/" className="navbar-logo">
                <span className="logo-mark">M</span>
                <span className="logo-name">Modelens</span>
            </Link>

            <div className="navbar-links">
                <Link to="/how-it-works">How it works</Link>
                <Link to="/about">About</Link>
                <Link to="/analyze" className="analyze-btn">
                Analyze <span>→</span>
                </Link>
            </div>

        </nav>
    );
}

export default Navbar;