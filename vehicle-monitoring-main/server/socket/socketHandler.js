const Vehicle = require('../models/Vehicle');
const Alert = require('../models/Alert');
const Tracking = require('../models/Tracking');

// Indian city routes for simulation
const cityRoutes = [
  { from: { lat: 28.6139, lng: 77.2090 }, to: { lat: 19.0760, lng: 72.8777 }, name: 'Delhi → Mumbai' },
  { from: { lat: 19.0760, lng: 72.8777 }, to: { lat: 12.9716, lng: 77.5946 }, name: 'Mumbai → Bangalore' },
  { from: { lat: 28.6139, lng: 77.2090 }, to: { lat: 22.5726, lng: 88.3639 }, name: 'Delhi → Kolkata' },
  { from: { lat: 12.9716, lng: 77.5946 }, to: { lat: 13.0827, lng: 80.2707 }, name: 'Bangalore → Chennai' },
  { from: { lat: 23.0225, lng: 72.5714 }, to: { lat: 19.0760, lng: 72.8777 }, name: 'Ahmedabad → Mumbai' },
  { from: { lat: 26.9124, lng: 75.7873 }, to: { lat: 28.6139, lng: 77.2090 }, name: 'Jaipur → Delhi' },
  { from: { lat: 17.3850, lng: 78.4867 }, to: { lat: 12.9716, lng: 77.5946 }, name: 'Hyderabad → Bangalore' },
  { from: { lat: 21.1702, lng: 72.8311 }, to: { lat: 23.0225, lng: 72.5714 }, name: 'Surat → Ahmedabad' },
  { from: { lat: 26.8467, lng: 80.9462 }, to: { lat: 28.6139, lng: 77.2090 }, name: 'Lucknow → Delhi' },
  { from: { lat: 18.5204, lng: 73.8567 }, to: { lat: 19.0760, lng: 72.8777 }, name: 'Pune → Mumbai' },
];

let simulationInterval = null;

const initializeSocket = (io) => {
  io.on('connection', (socket) => {
    console.log(`🔌 Client connected: ${socket.id}`);

    socket.on('join:dashboard', () => {
      socket.join('dashboard');
      console.log(`📊 ${socket.id} joined dashboard room`);
    });

    socket.on('track:vehicle', (vehicleId) => {
      socket.join(`vehicle:${vehicleId}`);
    });

    socket.on('untrack:vehicle', (vehicleId) => {
      socket.leave(`vehicle:${vehicleId}`);
    });

    socket.on('disconnect', () => {
      console.log(`❌ Client disconnected: ${socket.id}`);
    });
  });

  // Start simulation if not already running
  if (!simulationInterval) {
    startSimulation(io);
  }
};

const startSimulation = (io) => {
  console.log('🚀 Starting vehicle simulation engine...');

  simulationInterval = setInterval(async () => {
    try {
      const vehicles = await Vehicle.find({ status: 'active' });

      for (const vehicle of vehicles) {
        // Simulate movement
        const speed = 30 + Math.random() * 60; // 30-90 km/h
        const heading = vehicle.heading + (Math.random() - 0.5) * 20;
        const distance = (speed / 3600) * 3; // distance in 3 seconds

        // Move vehicle along heading
        const latChange = (distance / 111) * Math.cos(heading * Math.PI / 180) * (Math.random() > 0.5 ? 1 : -1) * 0.01;
        const lngChange = (distance / 111) * Math.sin(heading * Math.PI / 180) * (Math.random() > 0.5 ? 1 : -1) * 0.01;

        const newLat = vehicle.currentLocation.lat + latChange;
        const newLng = vehicle.currentLocation.lng + lngChange;

        // Fuel consumption
        const fuelDrop = (speed / 1000) * 0.05;
        const newFuel = Math.max(0, vehicle.fuelLevel - fuelDrop);

        // Update vehicle
        await Vehicle.findByIdAndUpdate(vehicle._id, {
          currentLocation: { lat: newLat, lng: newLng },
          speed: Math.round(speed),
          fuelLevel: Math.round(newFuel * 10) / 10,
          heading: heading % 360,
          mileage: vehicle.mileage + distance
        });

        // Save tracking point
        await Tracking.create({
          vehicleId: vehicle._id,
          latitude: newLat,
          longitude: newLng,
          speed: Math.round(speed),
          heading: heading % 360,
          fuelLevel: newFuel,
          eventType: 'position'
        });

        // Generate alerts based on conditions
        if (speed > 80) {
          const existingAlert = await Alert.findOne({
            vehicleId: vehicle._id,
            type: 'overspeed',
            acknowledged: false,
            createdAt: { $gte: new Date(Date.now() - 60000) }
          });

          if (!existingAlert) {
            const alert = await Alert.create({
              vehicleId: vehicle._id,
              type: 'overspeed',
              severity: speed > 90 ? 'critical' : 'high',
              message: `${vehicle.vehicleNumber} exceeding speed limit at ${Math.round(speed)} km/h`,
              location: { lat: newLat, lng: newLng }
            });
            io.to('dashboard').emit('alert:new', alert);
          }
        }

        if (newFuel < 15) {
          const existingAlert = await Alert.findOne({
            vehicleId: vehicle._id,
            type: 'fuel-low',
            acknowledged: false,
            createdAt: { $gte: new Date(Date.now() - 300000) }
          });

          if (!existingAlert) {
            const alert = await Alert.create({
              vehicleId: vehicle._id,
              type: 'fuel-low',
              severity: newFuel < 5 ? 'critical' : 'medium',
              message: `${vehicle.vehicleNumber} fuel level critically low at ${Math.round(newFuel)}%`,
              location: { lat: newLat, lng: newLng }
            });
            io.to('dashboard').emit('alert:new', alert);
          }
        }

        // Emit vehicle update
        io.to('dashboard').emit('vehicle:update', {
          _id: vehicle._id,
          vehicleNumber: vehicle.vehicleNumber,
          currentLocation: { lat: newLat, lng: newLng },
          speed: Math.round(speed),
          fuelLevel: Math.round(newFuel * 10) / 10,
          heading: heading % 360,
          status: vehicle.status
        });

        // Emit to vehicle-specific room
        io.to(`vehicle:${vehicle._id}`).emit('tracking:live', {
          latitude: newLat,
          longitude: newLng,
          speed: Math.round(speed),
          fuelLevel: newFuel,
          timestamp: new Date()
        });
      }

      // Emit dashboard stats periodically
      const totalVehicles = await Vehicle.countDocuments();
      const activeVehicles = await Vehicle.countDocuments({ status: 'active' });
      const unackAlerts = await Alert.countDocuments({ acknowledged: false });

      io.to('dashboard').emit('dashboard:stats', {
        totalVehicles,
        activeVehicles,
        unacknowledgedAlerts: unackAlerts,
        timestamp: new Date()
      });

    } catch (error) {
      console.error('Simulation error:', error.message);
    }
  }, 3000); // Update every 3 seconds
};

module.exports = { initializeSocket };
