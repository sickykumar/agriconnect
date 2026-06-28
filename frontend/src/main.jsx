// src/main.jsx
// This is the starting point of the React app.
// It puts our App inside the <div id="root"> from index.html.

import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import App from "./App.jsx";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    {/* BrowserRouter lets us use different pages/URLs */}
    <BrowserRouter>
      <App />
      {/* Toaster shows small popup messages (success/error) */}
      <Toaster position="top-center" />
    </BrowserRouter>
  </React.StrictMode>
);
