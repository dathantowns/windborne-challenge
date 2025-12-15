import React, { useRef, useEffect, useState } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";

// Set your mapbox token
mapboxgl.accessToken =
  "pk.eyJ1IjoiZGF0aGFudG93bnMiLCJhIjoiY21qNHVybWZwMHBjZjNsb21qMHNwNGVpeiJ9.EazIk3oFkTN822nAkIgxJg";

const MapboxMap = ({
  balloonTracks = [],
  width = "100%",
  height = "500px",
  onMapReady,
}) => {
  const mapContainer = useRef(null);
  const map = useRef(null);
  const [lng, setLng] = useState(-70.9);
  const [lat, setLat] = useState(42.35);
  const [zoom, setZoom] = useState(9);
  const [isSpinning, setIsSpinning] = useState(false);

  useEffect(() => {
    if (map.current) return; // Initialize map only once

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: "mapbox://styles/mapbox/streets-v12",
      center: [lng, lat],
      zoom: zoom,
    });

    map.current.on("move", () => {
      if (!isSpinning) {
        setLng(map.current.getCenter().lng.toFixed(4));
        setLat(map.current.getCenter().lat.toFixed(4));
        setZoom(map.current.getZoom().toFixed(2));
      }
    });

    // Add navigation control
    map.current.addControl(new mapboxgl.NavigationControl(), "top-right");

    // Add fast spinning animation
    let userInteracting = false;
    let spinEnabled = true;

    const spinGlobe = () => {
      if (spinEnabled && !userInteracting) {
        setIsSpinning(true);
        const center = map.current.getCenter();
        center.lng -= 1.5;
        map.current.easeTo({
          center: center,
          duration: 300,
          easing: (n) => n,
        });
        setTimeout(() => setIsSpinning(false), 300);
      }
    };

    // Pause spinning when user interacts
    map.current.on("mousedown", () => {
      userInteracting = true;
      spinEnabled = false;
    });

    map.current.on("mouseup", () => {
      userInteracting = false;
      // Resume spinning after a short delay
      setTimeout(() => {
        if (!userInteracting) {
          spinEnabled = true;
        }
      }, 2000);
    });

    // Start the spinning animation immediately after map loads
    map.current.on("load", () => {
      const spinInterval = setInterval(spinGlobe, 300);
      map.current._spinInterval = spinInterval;
    });

    // Also start immediately if map is already loaded
    if (map.current.isStyleLoaded()) {
      const spinInterval = setInterval(spinGlobe, 300);
      map.current._spinInterval = spinInterval;
    }
  }, []);

  // Add balloon tracks to the map
  useEffect(() => {
    if (!map.current || !balloonTracks.length) return;

    const addTracksToMap = () => {
      // Clear existing layers and sources
      balloonTracks.forEach((_, index) => {
        const trackId = `balloon-track-${index}`;
        const pointsId = `balloon-points-${index}`;

        if (map.current.getLayer(trackId)) {
          map.current.removeLayer(trackId);
        }
        if (map.current.getLayer(pointsId)) {
          map.current.removeLayer(pointsId);
        }
        if (map.current.getSource(trackId)) {
          map.current.removeSource(trackId);
        }
        if (map.current.getSource(pointsId)) {
          map.current.removeSource(pointsId);
        }
      });

      balloonTracks.forEach((track, index) => {
        if (track.length < 2) return;

        const trackId = `balloon-track-${index}`;
        const pointsId = `balloon-points-${index}`;

        // Create line coordinates
        const coordinates = track.map((point) => [
          point.position[1],
          point.position[0],
        ]); // [lng, lat]

        // Add track line
        map.current.addSource(trackId, {
          type: "geojson",
          data: {
            type: "Feature",
            properties: {},
            geometry: {
              type: "LineString",
              coordinates: coordinates,
            },
          },
        });

        map.current.addLayer({
          id: trackId,
          type: "line",
          source: trackId,
          layout: {
            "line-join": "round",
            "line-cap": "round",
          },
          paint: {
            "line-color": `hsl(${
              (index * 360) / balloonTracks.length
            }, 70%, 50%)`,
            "line-width": 3,
          },
        });

        // Add points
        const pointFeatures = track.map((point) => ({
          type: "Feature",
          properties: {
            hour: point.hour,
            altitude: point.position[2],
          },
          geometry: {
            type: "Point",
            coordinates: [point.position[1], point.position[0]], // [lng, lat]
          },
        }));

        map.current.addSource(pointsId, {
          type: "geojson",
          data: {
            type: "FeatureCollection",
            features: pointFeatures,
          },
        });

        map.current.addLayer({
          id: pointsId,
          type: "circle",
          source: pointsId,
          paint: {
            "circle-radius": 4,
            "circle-color": `hsl(${
              (index * 360) / balloonTracks.length
            }, 70%, 50%)`,
            "circle-stroke-color": "#fff",
            "circle-stroke-width": 1,
          },
        });

        // Add popups for points
        map.current.on("click", pointsId, (e) => {
          const coordinates = e.features[0].geometry.coordinates.slice();
          const { hour, altitude } = e.features[0].properties;

          new mapboxgl.Popup()
            .setLngLat(coordinates)
            .setHTML(
              `
            <div style="color: black;">
              <strong>Balloon ${index + 1}</strong><br/>
              Hour: ${hour}<br/>
              Altitude: ${altitude}m
            </div>
          `
            )
            .addTo(map.current);
        });

        // Change cursor on hover
        map.current.on("mouseenter", pointsId, () => {
          map.current.getCanvas().style.cursor = "pointer";
        });

        map.current.on("mouseleave", pointsId, () => {
          map.current.getCanvas().style.cursor = "";
        });
      });

      // Fit map to show all tracks
      if (balloonTracks.length > 0) {
        const bounds = new mapboxgl.LngLatBounds();
        balloonTracks.forEach((track) => {
          track.forEach((point) => {
            bounds.extend([point.position[1], point.position[0]]);
          });
        });
        map.current.fitBounds(bounds, { padding: 50 });
      }

      // Call the callback when tracks are loaded
      if (onMapReady) {
        onMapReady();
      }
    };

    // Wait for map to load before adding tracks
    if (map.current.isStyleLoaded()) {
      addTracksToMap();
    } else {
      map.current.on("load", addTracksToMap);
    }
  }, [balloonTracks]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (map.current && map.current._spinInterval) {
        clearInterval(map.current._spinInterval);
      }
    };
  }, []);

  return (
    <div style={{ width, height }}>
      <div
        className="map-info"
        style={{
          position: "absolute",
          top: "10px",
          left: "10px",
          background: "white",
          padding: "5px 10px",
          borderRadius: "3px",
          fontSize: "12px",
          zIndex: 1,
        }}
      >
        Longitude: {lng} | Latitude: {lat} | Zoom: {zoom}
      </div>
      <div ref={mapContainer} style={{ width: "100%", height: "100%" }} />
    </div>
  );
};

export default MapboxMap;
