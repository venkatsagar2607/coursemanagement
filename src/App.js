import './App.css';
import Management from './Management';
import { BrowserRouter, Routes, Route } from "react-router-dom";

function App() {
  return (
    <>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Management />} />
        </Routes>
      </BrowserRouter>
    </>
  );
}

export default App;
