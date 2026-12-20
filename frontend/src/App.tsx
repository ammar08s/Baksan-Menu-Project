import MenuPage from "./pages/MenuPage";
import { Route, Routes } from "react-router";
import PastryNotFound from "./pages/Pastry-not-found";

function App() {
  return (
    <>
      <Routes>
        <Route path="/menu/:publicId" element={<MenuPage />} />
        <Route path="*" element={<PastryNotFound />} />
      </Routes>
    </>
  );
}

export default App;
