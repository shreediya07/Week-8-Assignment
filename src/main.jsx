// Import React and createRoot
import React from "react";
import { createRoot } from "react-dom/client";

// Import the main application component
import App from "./App.jsx";

// Import CSS styles
import "./styles.css";

// Render the App component inside the root element
createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);