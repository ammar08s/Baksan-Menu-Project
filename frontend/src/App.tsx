import MenuPage from "./pages/MenuPage";
import { Route, Routes } from "react-router";
import PastryNotFound from "./pages/Pastry-not-found";
import LoginPage from "./pages/LoginPage";

function App() {
  return (
    <>
      <Routes>
        <Route path="/menu/:publicId" element={<MenuPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="*" element={<PastryNotFound />} />
      </Routes>
    </>
  );
}

export default App;
