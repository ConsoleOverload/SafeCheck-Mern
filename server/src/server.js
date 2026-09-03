const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') }); // Load from root directory
const connectDB = async () => {
  const c = require('./config/db');
  await c();
};
const app = require('./app');
const { startJourneyMonitor } = require('./jobs/journeyMonitor');

const PORT = process.env.PORT || 5000;

// Start application
const startServer = async () => {
  try {
    // 1. Connect to Database
    await connectDB();

    // 2. Start Background Monitor
    startJourneyMonitor();

    // 3. Start Express Server
    app.listen(PORT, () => {
      console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
    });
  } catch (error) {
    console.error(`Failed to start server: ${error.message}`);
    process.exit(1);
  }
};

startServer();
