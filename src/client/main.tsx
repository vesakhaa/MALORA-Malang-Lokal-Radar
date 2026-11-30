import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { PlanTripModal } from "./components/PlanTripModal";
import { AuthProvider } from "./context/AuthContext";
import { TripModalProvider } from "./context/TripModalContext";
import { AboutPage } from "./pages/AboutPage";
import { DestinationDetailPage } from "./pages/DestinationDetailPage";
import { DestinationsPage } from "./pages/DestinationsPage";
import { HomePage } from "./pages/HomePage";
import { JournalDetailPage } from "./pages/JournalDetailPage";
import { JournalPage } from "./pages/JournalPage";
import { LoginPage } from "./pages/LoginPage";
import { MyTripsPage } from "./pages/MyTripsPage";
import { RegisterPage } from "./pages/RegisterPage";
import "./styles.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <TripModalProvider>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/destinations" element={<DestinationsPage />} />
            <Route
              path="/destinations/:slug"
              element={<DestinationDetailPage />}
            />
            <Route path="/journal" element={<JournalPage />} />
            <Route path="/journal/:slug" element={<JournalDetailPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/my-trips" element={<MyTripsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          <PlanTripModal />
        </TripModalProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
