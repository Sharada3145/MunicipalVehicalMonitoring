const mongoose = require('mongoose');

const vehicleSchema = new mongoose.Schema({
  vehicleNumber: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true
  },
  vehicleType: {
    type: String,
    enum: ['truck', 'van', 'trailer', 'tanker', 'flatbed'],
    required: true
  },
  driverName: {
    type: String,
    required: true,
    trim: true
  },
  driverPhone: {
    type: String,
    trim: true
  },
  status: {
    type: String,
    enum: ['active', 'idle', 'maintenance', 'offline'],
    default: 'active'
  },
  currentLocation: {
    lat: { type: Number, default: 28.6139 },
    lng: { type: Number, default: 77.2090 }
  },
  fuelLevel: {
    type: Number,
    min: 0,
    max: 100,
    default: 100
  },
  speed: {
    type: Number,
    min: 0,
    default: 0
  },
  maxLoadCapacity: {
    type: Number,
    default: 20 // tons
  },
  mileage: {
    type: Number,
    default: 0
  },
  lastMaintenance: {
    type: Date,
    default: Date.now
  },
  assignedRoute: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Route',
    default: null
  },
  heading: {
    type: Number,
    default: 0
  },
  engineTemp: {
    type: Number,
    default: 85
  },
  idleTime: {
    type: Number, // minutes
    default: 0
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Vehicle', vehicleSchema);
