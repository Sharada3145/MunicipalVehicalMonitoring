# Smart Fleet Monitoring & Route Optimization System

A professional, enterprise-grade full-stack platform for real-time vehicle tracking, fleet management, and logistics optimization.

## 🚀 Overview

This system provides organizations with a powerful dashboard to monitor their fleet in real-time. It tracks vehicle positions, driver behavior, cargo status, and optimizes routes to improve delivery efficiency and reduce operational costs.

## ✨ Key Features

### 📡 Real-Time Monitoring
- **Live Vehicle Tracking**: GPS-based real-time movement simulation on an interactive map.
- **WebSocket Integration**: Instant dashboard updates via Socket.IO without page refreshes.
- **Dynamic Map**: Marker clustering, route visualization, and status-based coloring.

### 📊 Fleet Analytics
- **Performance Dashboards**: Visual charts for fuel consumption, speed distribution, and mileage.
- **Cargo Management**: Track load weight, container types, and delivery statuses.
- **Alert System**: Real-time notifications for overspeeding, low fuel, route deviation, and more.

### 🗺️ Route Optimization
- **Pathfinding**: Optimized routes between source and destination cities.
- **Route Monitoring**: Live tracking of vehicles against their assigned paths.
- **ETA Prediction**: Calculated based on current speed and remaining distance.

### 🔐 Security & Access
- **JWT Authentication**: Secure login with access and refresh tokens.
- **Role-Based Access**: Different permissions for Admins and Operators.
- **Modern UI**: Glassmorphic design with Dark/Light mode support.

## 🛠️ Tech Stack

| Component | Technology |
|-----------|------------|
| **Frontend** | React 18, Vite, Zustand, Socket.IO Client |
| **Mapping** | Leaflet, React-Leaflet, OpenStreetMap |
| **Charts** | Recharts |
| **Backend** | Node.js, Express.js, Socket.IO |
| **Database** | MongoDB (Mongoose ODM) |
| **Styling** | Vanilla CSS (Modern Design Tokens) |

## 🏁 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd vehicle
   ```

2. **Setup Backend**
   ```bash
   cd server
   npm install
   npm start
   ```
   *The server will start on `http://localhost:5000`. It uses an in-memory MongoDB by default for easy testing.*

3. **Setup Frontend**
   ```bash
   cd client
   npm install
   npm run dev
   ```
   *The dashboard will be available at `http://localhost:5173`.*

### 🔐 Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| **Admin** | `admin@fleet.com` | `admin123` |
| **Operator** | `user@fleet.com` | `user123` |

## 📁 Project Structure

- `client/`: React application (Vite-based)
- `server/`: Express API and Socket.IO server
- `server/seed/`: Data generation script (100 vehicles, 50 routes)
- `server/socket/`: Real-time simulation engine

## 📸 Screenshots

*(Screenshots can be added here)*

## 📄 License

This project is licensed under the MIT License.
