const Game = require('../models/Game');
const { exec } = require('child_process');
const path = require('path');
const fs = require('fs');

exports.getSparkAnalytics = async (req, res) => {
  try {
    const games = await Game.find().lean();
    const scriptPath = path.join(__dirname, '../spark/spark_processor.py');

    // Prepare data for the Spark script
    const inputData = JSON.stringify(games);

    // Command to run the Spark processor
    // Using 'python' or 'python3' depending on environment
    const pythonCmd = process.platform === 'win32' ? 'python' : 'python3';
    
    const child = exec(`${pythonCmd} "${scriptPath}"`, (error, stdout, stderr) => {
      if (error) {
        console.error(`Spark Error: ${error.message}`);
        // Fallback to JS aggregation if python fails
        return res.json({
          processedBy: "JS Fallback (Spark Error)",
          timestamp: new Date(),
          data: fallbackAnalytics(games),
          error: stderr || error.message
        });
      }

      try {
        const sparkData = JSON.parse(stdout);
        res.json({
          processedBy: "Apache Spark v3.5.0 (PySpark Engine)",
          timestamp: new Date(),
          data: sparkData
        });
      } catch (parseErr) {
        console.error(`Parse Error: ${parseErr.message}`);
        res.json({
          processedBy: "JS Fallback (Parse Error)",
          timestamp: new Date(),
          data: fallbackAnalytics(games)
        });
      }
    });

    // Write data to stdin for the script
    child.stdin.write(inputData);
    child.stdin.end();

  } catch (err) {
    res.status(500).json({ message: 'Analytics error', error: err.message });
  }
};

const fallbackAnalytics = (games) => {
  return games.reduce((acc, game) => {
    const gt = game.gameType || 'unknown';
    if (!acc[gt]) {
      acc[gt] = { 
        gameType: gt, 
        totalPlays: 0, 
        avgDuration: 0, 
        totalPoints: 0,
        _sumDuration: 0 
      };
    }
    acc[gt].totalPlays += 1;
    acc[gt].totalPoints += game.pointsAwarded || 0;
    acc[gt]._sumDuration += game.duration || 0;
    acc[gt].avgDuration = acc[gt]._sumDuration / acc[gt].totalPlays;
    return acc;
  }, {});
};
