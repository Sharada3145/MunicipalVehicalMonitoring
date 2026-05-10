const Route = require('../models/Route');

exports.getRoutes = async (req, res) => {
  try {
    const { status, search } = req.query;
    const query = {};
    if (status) query.status = status;
    if (search) {
      query.$or = [
        { routeName: { $regex: search, $options: 'i' } },
        { 'source.name': { $regex: search, $options: 'i' } },
        { 'destination.name': { $regex: search, $options: 'i' } }
      ];
    }

    const routes = await Route.find(query).populate('assignedVehicle').sort({ updatedAt: -1 });
    res.json(routes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getRoute = async (req, res) => {
  try {
    const route = await Route.findById(req.params.id).populate('assignedVehicle');
    if (!route) {
      return res.status(404).json({ message: 'Route not found' });
    }
    res.json(route);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.createRoute = async (req, res) => {
  try {
    const route = await Route.create(req.body);
    res.status(201).json(route);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateRoute = async (req, res) => {
  try {
    const route = await Route.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    if (!route) {
      return res.status(404).json({ message: 'Route not found' });
    }
    res.json(route);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteRoute = async (req, res) => {
  try {
    const route = await Route.findByIdAndDelete(req.params.id);
    if (!route) {
      return res.status(404).json({ message: 'Route not found' });
    }
    res.json({ message: 'Route deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getRouteStats = async (req, res) => {
  try {
    const [total, active, completed, planned] = await Promise.all([
      Route.countDocuments(),
      Route.countDocuments({ status: 'active' }),
      Route.countDocuments({ status: 'completed' }),
      Route.countDocuments({ status: 'planned' })
    ]);

    const totalDistance = await Route.aggregate([
      { $group: { _id: null, totalDist: { $sum: '$distance' } } }
    ]);

    res.json({
      total,
      active,
      completed,
      planned,
      totalDistance: totalDistance[0]?.totalDist || 0
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
