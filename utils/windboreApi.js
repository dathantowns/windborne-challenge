// Array to store all data arrays
const dataStorage = [];

export const getLoc = (hourIndex) => {
  const formattedIndex = hourIndex.toString().padStart(2, "0");
  return fetch(`/api/treasure/${formattedIndex}.json`)
    .then((response) => {
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return response.json();
    })
    .then((data) => {
      // Store the data array in our storage array
      dataStorage.push(data);
      return data;
    })
    .catch((error) => {
      console.error("GET request failed:", error);
      throw error;
    });
};

// Export function to get all stored data arrays
export const getAllStoredData = () => {
  return dataStorage;
};

// Export function to clear stored data
export const clearStoredData = () => {
  dataStorage.length = 0;
};

// Function to calculate distance between two points (in km)
const calculateDistance = (point1, point2) => {
  const [lat1, lon1] = point1;
  const [lat2, lon2] = point2;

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
  return R * c;
};

// Track balloons by finding closest matches between hours
export const trackBalloons = () => {
  if (dataStorage.length < 2) return [];

  const tracks = [];
  const maxDistance = 100; // Max km a balloon can travel in 1 hour
  const maxGapHours = 3; // Max hours a balloon can be missing

  // Start with current hour (first array)
  dataStorage[0].forEach((balloon, index) => {
    const track = [{ hour: 0, position: balloon, balloonIndex: index }];
    let lastSeenPosition = balloon;
    let lastSeenHour = 0;

    // Look through previous hours
    for (let hourIndex = 1; hourIndex < dataStorage.length; hourIndex++) {
      const prevHourData = dataStorage[hourIndex];
      let closestBalloon = null;
      let closestDistance = Infinity;

      // Calculate max allowed distance based on hours since last seen
      const hoursSinceLastSeen = hourIndex - lastSeenHour;
      const adjustedMaxDistance = maxDistance * hoursSinceLastSeen;

      // Don't track if gap is too large
      if (hoursSinceLastSeen > maxGapHours) break;

      prevHourData.forEach((prevBalloon, prevIndex) => {
        const distance = calculateDistance(lastSeenPosition, prevBalloon);
        if (distance < closestDistance && distance < adjustedMaxDistance) {
          closestDistance = distance;
          closestBalloon = {
            hour: hourIndex,
            position: prevBalloon,
            balloonIndex: prevIndex,
          };
        }
      });

      if (closestBalloon) {
        track.push(closestBalloon);
        lastSeenPosition = closestBalloon.position;
        lastSeenHour = hourIndex;
      }
    }

    tracks.push(track);
  });

  return tracks;
};
