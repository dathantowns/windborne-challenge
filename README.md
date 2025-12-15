# Windborne Balloon Tracking Visualization

Interactive 3D balloon tracking visualization using Mapbox GL JS. Analyzes 24-hour atmospheric balloon trajectories with real-time data processing, distance calculations, and smooth globe animations. Features intelligent balloon tracking algorithms, responsive design, and immersive user experience for meteorological research.

## Features

- **🎈 Real-time Balloon Tracking**: Fetches and processes 24-hour balloon trajectory data from Windborne Systems API
- **🌍 Interactive 3D Globe**: Smooth rotating Mapbox globe with user interaction controls
- **📊 Advanced Analytics**: Haversine distance calculations and trajectory analysis
- **🎨 Polished UI**: Animated loading screens with cycling progress messages
- **⚡ Performance Optimized**: Efficient rendering and data processing for large datasets

## Technologies

- React + Vite
- Mapbox GL JS
- CSS3 Animations
- RESTful API Integration
- Modern ES6+ JavaScript

## Getting Started

### Prerequisites

- Node.js (v16+)
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/windborne-challenge.git
cd windborne-challenge

# Install dependencies
npm install

# Start development server
npm run dev
```

### Build for Production

```bash
npm run build
```

## Project Structure

```
src/
├── components/
│   └── balloonVisual/
│       ├── balloonVisual.jsx    # Main visualization component
│       └── balloonVisual.css    # Styling and animations
├── utils/
│   ├── windboreApi.js          # API integration and data processing
│   └── mapbox.jsx              # Mapbox map component
└── main.jsx                    # Application entry point
```

## How It Works

1. **Data Fetching**: Retrieves balloon position data across 24-hour periods
2. **Trajectory Analysis**: Uses proximity algorithms to track individual balloons
3. **Distance Calculation**: Implements Haversine formula for accurate measurements
4. **Visualization**: Renders color-coded flight paths on interactive 3D globe
5. **Performance**: Optimizes rendering for smooth animations and user interaction

## API Integration

The application connects to Windborne Systems' treasure data endpoints to fetch real-time balloon positioning data across multiple hourly intervals.

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License.

## Acknowledgments

- Windborne Systems for providing balloon trajectory data
- Mapbox for the powerful mapping platform
- The atmospheric research community for inspiring this visualization
