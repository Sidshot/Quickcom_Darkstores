# QuickCom Darkstores (QcD)

> Interactive geospatial visualization of quick commerce dark store locations across India

[![Live Demo](https://img.shields.io/badge/Demo-Live-brightgreen)](https://Sidshot.github.io/Quickcom_Darkstores)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

## What is QcD?

**QuickCom Darkstores (QcD)** is an interactive map that visualizes the physical locations of *dark stores* operated by India's leading quick commerce platforms:

- **Zepto**
- **Blinkit**
- **Swiggy Instamart**

Dark stores are micro-fulfillment centers that don't serve walk-in customers—they exist purely to enable 10-minute delivery by positioning inventory close to customers.

## Features

### Core Features
- **City Selection** - Filter stores by major Indian cities
- **Platform Filters** - Toggle visibility for each platform (Shift+Click to isolate)
- **Heatmap View** - Visualize store density with thermal gradients
- **Polygon View** - See individual coverage circles around each store
- **Travel Modes** - Switch between walking (800m) and delivery (2.5km) radius

### Tools
- **Distance Measurement** - Measure distance between any two points
- **Find Nearest** - Locate closest store to map center
- **Dark Mode** - Comfortable viewing in any lighting

### Research Mode (Advanced)
- **Local Rival Count** - Color stores by competitive density
- **Gap Analysis** - Identify underserved areas (Voronoi tessellation)
- **Overlap Density** - Spot same-brand stores that may cannibalize each other

## Tech Stack

- **Leaflet.js** - Interactive maps
- **Leaflet.heat** - Heatmap visualization
- **Leaflet.markercluster** - Efficient marker clustering
- **Turf.js** - Geospatial analysis (Voronoi, distances)
- **CartoDB Basemaps** - Light/Dark tile layers

## Quick Start

### View Online
Visit the live demo: [Sidshot.github.io/Quickcom_Darkstores](https://Sidshot.github.io/Quickcom_Darkstores)

### Run Locally

1. **Clone the repository**
   ```bash
   git clone https://github.com/Sidshot/Quickcom_Darkstores.git
   cd Quickcom_Darkstores
   ```

2. **Set up API keys** (optional - for future isochrone features)
   ```bash
   cp config.example.js config.js
   # Edit config.js and add your OpenRouteService API key
   ```

3. **Start a local server**
   ```bash
   # Using Python
   python -m http.server 8000
   
   # Or using Node.js
   npx http-server -p 8000
   ```

4. **Open in browser**
   ```
   http://localhost:8000
   ```

## Project Structure

```
qcd/
├── index.html          # Main application
├── guide.html          # How-to-use documentation
├── style.css           # Styling
├── script.js           # Application logic
├── config.js           # API keys (gitignored)
├── config.example.js   # API key template
├── data/
│   └── full_map_data.kml   # Store location data
└── assets/
    ├── Zepto.svg
    ├── blinkit.svg
    └── InstaMart.svg
```

## Data Sources

This project is made possible by community-shared data:

- **[@anupbhat30 on Twitter/X](https://x.com/anupbhat30/status/2007092239181443490)** - Original inspiration and store location data
- **[r/StartUpIndia](https://www.reddit.com/r/StartUpIndia/)** - Community discussions and validations

> **Disclaimer**: Store locations are based on publicly shared information and may not reflect real-time operational status. This tool is for educational purposes only.

## Contributing

Contributions are welcome! If you have updated store location data or feature improvements:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT License - see [LICENSE](LICENSE) for details.

## Author

**Indocurry** - [@__Sithlord__](https://x.com/__Sithlord__)

---

Made for the quick commerce community
