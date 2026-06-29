import { BrowserRouter, Navigate, Routes, Route } from "react-router-dom";
import Layout from "../components/Layout";
import AddProduct from "../pages/AddProduct";

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<AddProduct />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}
