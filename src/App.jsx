import { useState } from "react";
import reactLogo from "./assets/react.svg";
import viteLogo from "/vite.svg";
import "./App.css";
import BalloonVisual from "./components/balloonVisual/balloonVisual.jsx";

function App() {
  const [count, setCount] = useState(0);

  return (
    <>
      <BalloonVisual />
    </>
  );
}

export default App;
