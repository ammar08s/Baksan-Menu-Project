import MenuPage from "./pages/MenuPage";
import { Route, Routes } from "react-router";
import PastryNotFound from "./pages/Pastry-not-found";
import LoginPage from "./pages/LoginPage";
import ChangePasswordPage from "./pages/ChangePasswordPage";
import AdminPage from "./pages/AdminPage";
import BranchOwnerPage from "./pages/BranchOwnerPage";
import RequireAuth from "./features/auth/RequireAuth";

function App() {
  return (
    <>
      <Routes>
        <Route path="/menu/:publicId" element={<MenuPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/change-password" 
          element= {
          <RequireAuth>
            <ChangePasswordPage/> 
          </RequireAuth>
          } />

        <Route path="/admin" 
          element={
            <RequireAuth allowedRole="CENTRAL_ADMIN">
              <AdminPage />
            </RequireAuth>
          } />

        <Route path="/owner" 
          element={
            <RequireAuth allowedRole="BRANCH_OWNER">
              <BranchOwnerPage />
            </RequireAuth>
          } />

        <Route path="*" element={<PastryNotFound />} />
      </Routes>
    </>
  );
}

export default App;
