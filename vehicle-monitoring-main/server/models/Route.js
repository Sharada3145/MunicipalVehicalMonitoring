const mongoose = require('mongoose');

const routeSchema = new mongoose.Schema({
  routeName: {
    type: String,
    required: true,
    trim: true
  },
  source: {
    name: { type: String, required: true },
    lat: { type: Number, required: true },
    lng: { type: Number, required: true }
  },
  destination: {
    name: { type: String, required: true },
    lat: { type: Number, required: true },
    lng: { type: Number, required: true }
  },
  checkpoints: [{
    name: { type: String },
    lat: { type: Number },
    lng: { type: Number },
    estimatedTime: { type: Date }
  }],
  waypoints: [[Number]], // Array of [lat, lng] for route path
  distance: {
    type: Number, // km
    default: 0
  },
  estimatedDuration: {
    type: Number, // minutes
    default: 0
  },
  trafficCondition: {
    type: String,
    enum: ['clear', 'moderate', 'heavy'],
    default: 'clear'
  },
  status: {
    type: String,
    enum: ['active', 'completed', 'planned'],
    default: 'planned'
  },
  assignedVehicle: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Vehicle',
    default: null
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Route', routeSchema);
