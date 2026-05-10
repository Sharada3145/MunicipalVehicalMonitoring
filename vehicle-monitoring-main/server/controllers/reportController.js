const Vehicle = require('../models/Vehicle');
const Route = require('../models/Route');
const Cargo = require('../models/Cargo');
const Alert = require('../models/Alert');
const Tracking = require('../models/Tracking');

exports.getDashboardSummary = async (req, res) => {
  try {
    const [vehicleStats, routeStats, cargoStats, alertStats] = await Promise.all([
      Vehicle.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]),
      Route.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]),
      Cargo.aggregate([
        { $group: { _id: '$deliveryStatus', count: { $sum: 1 }, totalWeight: { $sum: '$loadWeight' } } }
      ]),
      Alert.countDocuments({ acknowledged: false })
    ]);

    const totalVehicles = await Vehicle.countDocuments();
    const totalRoutes = await Route.countDocuments();
    const totalCargo = await Cargo.countDocuments();
    const totalDistance = await Route.aggregate([
      { $group: { _id: null, total: { $sum: '$distance' } } }
    ]);

    const avgFuel = await Vehicle.aggregate([
      { $group: { _id: null, avg: { $avg: '$fuelLevel' } } }
    ]);

    res.json({
      vehicles: { total: totalVehicles, byStatus: vehicleStats },
      routes: { total: totalRoutes, byStatus: routeStats },
      cargo: { total: totalCargo, byStatus: cargoStats },
      alerts: { unacknowledged: alertStats },
      totalDistance: totalDistance[0]?.total || 0,
      avgFuelLevel: Math.round(avgFuel[0]?.avg || 0),
      lastUpdated: new Date()
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getPerformanceReport = async (req, res) => {
  try {
    const { from, to } = req.query;
    const dateFilter = {};
    if (from) dateFilter.$gte = new Date(from);
    if (to) dateFilter.$lte = new Date(to);

    const fuelData = await Vehicle.find({}, 'vehicleNumber fuelLevel speed mileage vehicleType');
    
    const deliveryStats = await Cargo.aggregate([
      { $group: { _id: '$deliveryStatus', count: { $sum: 1 } } }
    ]);

    const alertsByType = await Alert.aggregate([
      { $group: { _id: '$type', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    const topVehicles = await Vehicle.find({ status: 'active' })
      .sort({ mileage: -1 })
      .limit(10)
      .select('vehicleNumber driverName mileage fuelLevel speed');

    res.json({
      fuelData,
      deliveryStats,
      alertsByType,
      topVehicles,
      generatedAt: new Date()
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
