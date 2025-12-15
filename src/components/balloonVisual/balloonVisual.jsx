import React, { useState, useEffect } from "react";
import {
  getLoc,
  getAllStoredData,
  clearStoredData,
  trackBalloons,
} from "../../../utils/windboreApi.js";
import MapboxMap from "../../../utils/mapbox.jsx";
import "./balloonVisual.css";

const BalloonVisual = () => {
  const [balloonData, setBalloonData] = useState([]);
  const [tracks, setTracks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [hasLoadedData, setHasLoadedData] = useState(false);
  const [loadingTextIndex, setLoadingTextIndex] = useState(0);

  const loadingMessages = [
    "Fetching balloon trajectory data...",
    "Analyzing 24 hours of flight paths...",
    "Processing atmospheric sensor readings...",
    "Calculating distance traveled by balloons...",
    "Initializing global map visualization...",
    "Loading high-resolution terrain data...",
    "Preparing interactive balloon tracks...",
    "Optimizing performance for smooth rendering...",
  ];

  const loadBalloonData = () => {
    if (hasLoadedData) return; // Prevent multiple loads

    setLoading(true);
    clearStoredData(); // Clear previous data

    // Load data for multiple hours (0-23)
    const promises = [];
    for (let hour = 0; hour < 24; hour++) {
      promises.push(getLoc(hour));
    }

    Promise.all(promises)
      .then(() => {
        const allData = getAllStoredData();

        // Ensure we only have 24 hours of data
        const limitedData = allData.slice(0, 24);
        setBalloonData(limitedData);

        // Generate tracks
        const balloonTracks = trackBalloons();
        setTracks(balloonTracks);

        setHasLoadedData(true);
        // 20 second timer before hiding loading screen
        setTimeout(() => {
          setLoading(false);
        }, 20000);
      })
      .catch((error) => {
        console.error("Error loading balloon data:", error);
        setLoading(false);
      });
  };

  // Calculate total distance traveled by a balloon
  const calculateTotalDistance = (track) => {
    if (track.length < 2) return 0;

    let totalDistance = 0;
    for (let i = 1; i < track.length; i++) {
      const [lat1, lon1] = track[i - 1].position;
      const [lat2, lon2] = track[i].position;

      // Use Haversine formula to calculate distance
      const R = 6371; // Earth's radius in km
      const dLat = ((lat2 - lat1) * Math.PI) / 180;
      const dLon = ((lon2 - lon1) * Math.PI) / 180;
      const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos((lat1 * Math.PI) / 180) *
          Math.cos((lat2 * Math.PI) / 180) *
          Math.sin(dLon / 2) *
          Math.sin(dLon / 2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      totalDistance += R * c;
    }

    return totalDistance;
  };

  useEffect(() => {
    let mounted = true;

    const loadData = () => {
      if (!mounted || hasLoadedData) return;
      loadBalloonData();
    };

    loadData();

    return () => {
      mounted = false;
    };
  }, [hasLoadedData]);

  // Cycle through loading messages
  useEffect(() => {
    if (!loading) return;

    const interval = setInterval(() => {
      setLoadingTextIndex((prev) => (prev + 1) % loadingMessages.length);
    }, 2500); // Change message every 2.5 seconds

    return () => clearInterval(interval);
  }, [loading, loadingMessages.length]);

  return (
    <div className="balloon-visual">
      {loading && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            backgroundColor: "rgb(0, 0, 0)",
            color: "white",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            fontSize: "1.5rem",
            fontFamily: "Inter, sans-serif",
            zIndex: 2000,
          }}
        >
          <div
            style={{
              marginBottom: "2rem",
              fontSize: "3rem",
              fontWeight: "bold",
              background: "linear-gradient(45deg, #4CAF50, #2196F3, #FF9800)",
              backgroundSize: "200% 200%",
              backgroundClip: "text",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              animation: "gradientShift 3s ease-in-out infinite",
            }}
          >
            Windborne Systems Balloon Visualizer
          </div>
          <div
            style={{
              textAlign: "center",
              minHeight: "3rem",
              display: "flex",
              alignItems: "center",
              opacity: 0.9,
              transition: "opacity 0.5s ease-in-out",
            }}
          >
            {loadingMessages[loadingTextIndex]}
          </div>
          <div
            style={{
              marginTop: "2rem",
              width: "300px",
              height: "4px",
              backgroundColor: "rgba(255, 255, 255, 0.2)",
              borderRadius: "2px",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: "100%",
                height: "100%",
                background:
                  "linear-gradient(90deg, #4CAF50, #2196F3, #FF9800, #4CAF50)",
                backgroundSize: "200% 100%",
                animation: "progressFlow 2s linear infinite",
                borderRadius: "2px",
              }}
            />
          </div>
        </div>
      )}
      {balloonData.length > 0 && (
        <div>
          <div className="fullscreen-map-container">
            <MapboxMap
              balloonTracks={tracks
                .map((track, index) => ({
                  track,
                  originalIndex: index,
                  points: track.length,
                }))
                .sort((a, b) => b.points - a.points)
                .slice(0, 400)
                .map((item) => item.track)}
              width="100vw"
              height="100vh"
            />
          </div>{" "}
        </div>
      )}
    </div>
  );
};
export default BalloonVisual;
