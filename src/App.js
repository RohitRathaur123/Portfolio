import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Portfolio3D from "./portfolio3d/Portfolio3D";
// Old portfolio: to bring it back, import it here and use it in the route below.
// import RohitPortfolio from "./component/RohitPortfolio";
function App() {
  return (
      <Router>
        <Routes>
          {/* All other routes with layout */}
          <Route
            path="*"
            element={
              <>
                <Routes>
                  <Route path="/" element={<Portfolio3D />} />
                </Routes>
              </>
            }
          />
        </Routes>
      </Router>
  );
}

export default App;
