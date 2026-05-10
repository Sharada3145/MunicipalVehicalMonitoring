const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Vehicle = require('../models/Vehicle');
const Route = require('../models/Route');
const Cargo = require('../models/Cargo');
const Alert = require('../models/Alert');
const { haversineDistance, generateWaypoints, estimateDuration } = require('../utils/geoUtils');

const indianCities = [
  { name: 'New Delhi', lat: 28.6139, lng: 77.2090 },
  { name: 'Mumbai', lat: 19.0760, lng: 72.8777 },
  { name: 'Bangalore', lat: 12.9716, lng: 77.5946 },
  { name: 'Chennai', lat: 13.0827, lng: 80.2707 },
  { name: 'Kolkata', lat: 22.5726, lng: 88.3639 },
  { name: 'Hyderabad', lat: 17.3850, lng: 78.4867 },
  { name: 'Ahmedabad', lat: 23.0225, lng: 72.5714 },
  { name: 'Pune', lat: 18.5204, lng: 73.8567 },
  { name: 'Jaipur', lat: 26.9124, lng: 75.7873 },
  { name: 'Lucknow', lat: 26.8467, lng: 80.9462 },
  { name: 'Surat', lat: 21.1702, lng: 72.8311 },
  { name: 'Nagpur', lat: 21.1458, lng: 79.0882 },
  { name: 'Indore', lat: 22.7196, lng: 75.8577 },
  { name: 'Bhopal', lat: 23.2599, lng: 77.4126 },
  { name: 'Chandigarh', lat: 30.7333, lng: 76.7794 },
  { name: 'Coimbatore', lat: 11.0168, lng: 76.9558 },
  { name: 'Visakhapatnam', lat: 17.6868, lng: 83.2185 },
  { name: 'Kochi', lat: 9.9312, lng: 76.2673 },
  { name: 'Patna', lat: 25.6093, lng: 85.1376 },
  { name: 'Vadodara', lat: 22.3072, lng: 73.1812 },
];

const driverNames = [
  'Rajesh Kumar', 'Amit Singh', 'Suresh Patel', 'Vikram Sharma', 'Manoj Verma',
  'Deepak Yadav', 'Ravi Gupta', 'Sanjay Mishra', 'Ajay Tiwari', 'Prakash Joshi',
  'Ramesh Chauhan', 'Dinesh Thakur', 'Mukesh Agarwal', 'Rakesh Pandey', 'Ganesh Reddy',
  'Sunil Mehta', 'Anil Saxena', 'Vijay Nair', 'Mohan Das', 'Krishna Rao',
  'Arjun Pillai', 'Karan Malhotra', 'Rohit Kapoor', 'Nitin Desai', 'Pankaj Dubey',
  'Harsh Trivedi', 'Tushar Bhat', 'Yogesh Patil', 'Ashok Iyer', 'Naveen Choudhary',
  'Sachin Jain', 'Manish Khanna', 'Pradeep Menon', 'Gaurav Soni', 'Hemant Goyal',
  'Vivek Bansal', 'Kamal Bhatt', 'Umesh Deshpande', 'Shashi Rajan', 'Brijesh Nanda',
  'Sameer Khan', 'Imran Ali', 'Faisal Ahmed', 'Zaheer Baig', 'Tariq Hussain',
  'Akhil Varma', 'Siddharth Pal', 'Abhishek Gill', 'Tarun Sethi', 'Sumit Arora',
  'Lalit Grover', 'Girish Hegde', 'Satish Kamat', 'Vinod Kulkarni', 'Jagdish Sahu',
  'Balram Tomar', 'Neeraj Bisht', 'Prem Chand', 'Sohan Lal', 'Gopal Prasad',
  'Kishore Babu', 'Madhav Rao', 'Venkat Raman', 'Shankar Dev', 'Bharat Singh',
  'Chandra Mohan', 'Surya Prakash', 'Deva Rajan', 'Hari Om', 'Jagan Nath',
  'Lakshman Das', 'Narayan Swamy', 'Parasuram Ji', 'Ram Kishan', 'Shiva Kumar',
  'Uma Shankar', 'Vishnu Datt', 'Waman Rao', 'Yashwant Sinha', 'Zafar Iqbal',
  'Aditya Chopra', 'Bhupinder Gill', 'Chirag Patel', 'Darshan Lal', 'Eknath Shinde',
  'Firoz Khan', 'Govind Ram', 'Harish Rawat', 'Ishwar Chandra', 'Jai Prakash',
  'Kedar Nath', 'Lalchand Rajput', 'Manohar Lal', 'Nagendra Singh', 'Om Prakash',
  'Pyare Lal', 'Qadir Shah', 'Raghu Nandan', 'Satya Narayan', 'Trilok Chand'
];

const vehicleTypes = ['truck', 'van', 'trailer', 'tanker', 'flatbed'];
const statuses = ['active', 'active', 'active', 'active', 'idle', 'idle', 'maintenance', 'offline'];
const containerTypes = ['standard', 'refrigerated', 'tanker', 'flatbed', 'open-top'];
const cargoCategories = ['general', 'hazardous', 'perishable', 'fragile', 'bulk'];
const deliveryStatuses = ['pending', 'in-transit', 'in-transit', 'in-transit', 'delivered', 'delayed'];
const trafficConditions = ['clear', 'clear', 'moderate', 'moderate', 'heavy'];
const alertTypes = ['overspeed', 'overload', 'route-deviation', 'unauthorized-stop', 'delay', 'offline', 'maintenance', 'fuel-low'];
const severities = ['low', 'medium', 'medium', 'high', 'critical'];

const stateAbbreviations = ['MH', 'DL', 'KA', 'TN', 'GJ', 'RJ', 'UP', 'WB', 'AP', 'TS', 'MP', 'HR', 'PB', 'KL', 'BR'];

const randomItem = (arr) => arr[Math.floor(Math.random() * arr.length)];
const randomBetween = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

const generateVehicleNumber = (index) => {
  const state = stateAbbreviations[index % stateAbbreviations.length];
  const district = String(randomBetween(1, 50)).padStart(2, '0');
  const series = String.fromCharCode(65 + Math.floor(Math.random() * 26)) + String.fromCharCode(65 + Math.floor(Math.random() * 26));
  const num = String(randomBetween(1000, 9999));
  return `${state}${district}${series}${num}`;
};

const seedDatabase = async () => {
  try {
    console.log('🌱 Starting database seed...');

    // Clear existing data
    await Promise.all([
      User.deleteMany({}),
      Vehicle.deleteMany({}),
      Route.deleteMany({}),
      Cargo.deleteMany({}),
      Alert.deleteMany({}),
    ]);

    // Create admin user
    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash('admin123', salt);

    await User.create({
      username: 'Admin',
      email: 'admin@fleet.com',
      password: hashedPassword,
      role: 'admin'
    });

    // Create demo user
    const userPass = await bcrypt.hash('user123', salt);
    await User.create({
      username: 'Operator',
      email: 'user@fleet.com',
      password: userPass,
      role: 'user'
    });

    console.log('👤 Users created');

    // Create 50 routes
    const routes = [];
    for (let i = 0; i < 50; i++) {
      const srcCity = indianCities[i % indianCities.length];
      const dstCity = indianCities[(i + randomBetween(1, 10)) % indianCities.length];
      const dist = haversineDistance(srcCity.lat, srcCity.lng, dstCity.lat, dstCity.lng);
      const waypoints = generateWaypoints(srcCity, dstCity, randomBetween(5, 15));

      const route = await Route.create({
        routeName: `${srcCity.name} → ${dstCity.name}`,
        source: { name: srcCity.name, lat: srcCity.lat, lng: srcCity.lng },
        destination: { name: dstCity.name, lat: dstCity.lat, lng: dstCity.lng },
        checkpoints: [
          { name: `Checkpoint ${i}A`, lat: (srcCity.lat + dstCity.lat) / 2 + (Math.random() - 0.5) * 0.5, lng: (srcCity.lng + dstCity.lng) / 2 + (Math.random() - 0.5) * 0.5 }
        ],
        waypoints,
        distance: Math.round(dist * 1.3),
        estimatedDuration: estimateDuration(dist * 1.3),
        trafficCondition: randomItem(trafficConditions),
        status: randomItem(['active', 'active', 'completed', 'planned'])
      });
      routes.push(route);
    }
    console.log('🛣️  50 routes created');

    // Create 100 vehicles
    const vehicles = [];
    for (let i = 0; i < 100; i++) {
      const route = routes[i % routes.length];
      const status = randomItem(statuses);
      const progress = Math.random();
      const srcLat = route.source.lat;
      const srcLng = route.source.lng;
      const dstLat = route.destination.lat;
      const dstLng = route.destination.lng;

      const currentLat = srcLat + (dstLat - srcLat) * progress + (Math.random() - 0.5) * 0.3;
      const currentLng = srcLng + (dstLng - srcLng) * progress + (Math.random() - 0.5) * 0.3;

      const vehicle = await Vehicle.create({
        vehicleNumber: generateVehicleNumber(i),
        vehicleType: randomItem(vehicleTypes),
        driverName: driverNames[i],
        driverPhone: `+91 ${randomBetween(70000, 99999)} ${randomBetween(10000, 99999)}`,
        status,
        currentLocation: { lat: currentLat, lng: currentLng },
        fuelLevel: randomBetween(15, 100),
        speed: status === 'active' ? randomBetween(30, 85) : 0,
        maxLoadCapacity: randomBetween(10, 40),
        mileage: randomBetween(5000, 250000),
        lastMaintenance: new Date(Date.now() - randomBetween(1, 90) * 86400000),
        assignedRoute: route._id,
        heading: randomBetween(0, 360),
        engineTemp: randomBetween(70, 105),
        idleTime: status === 'idle' ? randomBetween(5, 120) : 0
      });
      vehicles.push(vehicle);

      // Update route with assigned vehicle
      if (i < 50) {
        await Route.findByIdAndUpdate(route._id, { assignedVehicle: vehicle._id });
      }
    }
    console.log('🚛 100 vehicles created');

    // Create cargo for 80 vehicles
    for (let i = 0; i < 80; i++) {
      const vehicle = vehicles[i];
      const route = routes[i % routes.length];
      await Cargo.create({
        cargoId: `CRG-${String(i + 1).padStart(4, '0')}`,
        vehicleId: vehicle._id,
        routeId: route._id,
        containerType: randomItem(containerTypes),
        cargoCategory: randomItem(cargoCategories),
        loadWeight: randomBetween(2, vehicle.maxLoadCapacity + 5),
        maxCapacity: vehicle.maxLoadCapacity,
        description: `Shipment #${i + 1} from ${route.source.name} to ${route.destination.name}`,
        deliveryStatus: randomItem(deliveryStatuses),
        pickupTime: new Date(Date.now() - randomBetween(1, 48) * 3600000),
        deliveryTime: randomItem(deliveryStatuses) === 'delivered' ? new Date() : null,
        senderName: `Sender Corp ${i + 1}`,
        receiverName: `Receiver Ltd ${i + 1}`
      });
    }
    console.log('📦 80 cargo entries created');

    // Create alerts
    for (let i = 0; i < 30; i++) {
      const vehicle = vehicles[randomBetween(0, 99)];
      const type = randomItem(alertTypes);
      const messages = {
        'overspeed': `${vehicle.vehicleNumber} exceeding speed limit at ${randomBetween(85, 120)} km/h`,
        'overload': `${vehicle.vehicleNumber} carrying ${randomBetween(25, 45)}T exceeding ${vehicle.maxLoadCapacity}T capacity`,
        'route-deviation': `${vehicle.vehicleNumber} deviated from assigned route by ${randomBetween(2, 15)} km`,
        'unauthorized-stop': `${vehicle.vehicleNumber} made unauthorized stop for ${randomBetween(10, 60)} minutes`,
        'delay': `${vehicle.vehicleNumber} delayed by ${randomBetween(30, 180)} minutes on route`,
        'offline': `${vehicle.vehicleNumber} went offline - no signal for ${randomBetween(5, 30)} minutes`,
        'maintenance': `${vehicle.vehicleNumber} maintenance overdue by ${randomBetween(5, 30)} days`,
        'fuel-low': `${vehicle.vehicleNumber} fuel level at ${randomBetween(3, 14)}%`,
      };

      await Alert.create({
        vehicleId: vehicle._id,
        type,
        severity: randomItem(severities),
        message: messages[type],
        location: vehicle.currentLocation,
        acknowledged: Math.random() > 0.6,
        createdAt: new Date(Date.now() - randomBetween(0, 72) * 3600000)
      });
    }
    console.log('🚨 30 alerts created');

    console.log('\n✅ Database seeded successfully!');
    console.log('📧 Admin login: admin@fleet.com / admin123');
    console.log('📧 User login: user@fleet.com / user123\n');

  } catch (error) {
    console.error('❌ Seed error:', error.message);
    throw error;
  }
};

module.exports = { seedDatabase };
