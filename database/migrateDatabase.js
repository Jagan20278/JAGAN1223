const mysql = require('mysql2/promise');
require('dotenv').config();

const createDatabase = async () => {
  let connection;
  
  try {
    // Connect to MySQL server (without specifying database)
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || ''
    });

    console.log('🔌 Connected to MySQL server');

    // Create database if it doesn't exist
    const dbName = process.env.DB_NAME || 'anime_battle_simulator';
    await connection.execute(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``);
    console.log(`✅ Database '${dbName}' created/verified`);

    // Use the database
    await connection.execute(`USE \`${dbName}\``);

    // Create tables
    await createTables(connection);
    
    console.log('✅ All tables created successfully');
    
  } catch (error) {
    console.error('❌ Database migration error:', error);
    throw error;
  } finally {
    if (connection) {
      await connection.end();
      console.log('🔌 Database connection closed');
    }
  }
};

const createTables = async (connection) => {
  // Characters table
  await connection.execute(`
    CREATE TABLE IF NOT EXISTS \`characters\` (
      \`id\` INT AUTO_INCREMENT PRIMARY KEY,
      \`name\` VARCHAR(100) NOT NULL UNIQUE,
      \`anime\` VARCHAR(100) NOT NULL,
      \`image\` TEXT NOT NULL,
      \`rarity\` ENUM('Common', 'Rare', 'Epic', 'Legendary') DEFAULT 'Common',
      \`power\` INT NOT NULL DEFAULT 50 CHECK (\`power\` >= 0 AND \`power\` <= 100),
      \`speed\` INT NOT NULL DEFAULT 50 CHECK (\`speed\` >= 0 AND \`speed\` <= 100),
      \`defense\` INT NOT NULL DEFAULT 50 CHECK (\`defense\` >= 0 AND \`defense\` <= 100),
      \`healing\` INT NOT NULL DEFAULT 50 CHECK (\`healing\` >= 0 AND \`healing\` <= 100),
      \`support\` INT NOT NULL DEFAULT 50 CHECK (\`support\` >= 0 AND \`support\` <= 100),
      \`strategy\` INT NOT NULL DEFAULT 50 CHECK (\`strategy\` >= 0 AND \`strategy\` <= 100),
      \`captainAffinity\` INT NOT NULL DEFAULT 50 CHECK (\`captainAffinity\` >= 0 AND \`captainAffinity\` <= 100),
      \`viceCaptainAffinity\` INT NOT NULL DEFAULT 50 CHECK (\`viceCaptainAffinity\` >= 0 AND \`viceCaptainAffinity\` <= 100),
      \`tankAffinity\` INT NOT NULL DEFAULT 50 CHECK (\`tankAffinity\` >= 0 AND \`tankAffinity\` <= 100),
      \`healerAffinity\` INT NOT NULL DEFAULT 50 CHECK (\`healerAffinity\` >= 0 AND \`healerAffinity\` <= 100),
      \`supportAffinity\` INT NOT NULL DEFAULT 50 CHECK (\`supportAffinity\` >= 0 AND \`supportAffinity\` <= 100),
      \`specialAbilities\` JSON DEFAULT '[]',
      \`isActive\` BOOLEAN DEFAULT TRUE,
      \`createdAt\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      \`updatedAt\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX \`idx_anime\` (\`anime\`),
      INDEX \`idx_power\` (\`power\`),
      INDEX \`idx_captainAffinity\` (\`captainAffinity\`),
      INDEX \`idx_tankAffinity\` (\`tankAffinity\`),
      INDEX \`idx_healerAffinity\` (\`healerAffinity\`),
      INDEX \`idx_rarity\` (\`rarity\`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  console.log('✅ Characters table created');

  // Matches table
  await connection.execute(`
    CREATE TABLE IF NOT EXISTS \`matches\` (
      \`id\` INT AUTO_INCREMENT PRIMARY KEY,
      \`status\` ENUM('Preparing', 'Voting', 'Battling', 'Completed') DEFAULT 'Preparing',
      \`team1Id\` INT,
      \`team2Id\` INT,
      \`maxVotingTime\` INT NOT NULL DEFAULT 300 CHECK (\`maxVotingTime\` >= 60 AND \`maxVotingTime\` <= 3600),
      \`battleMode\` ENUM('Quick', 'Standard', 'Epic') DEFAULT 'Standard',
      \`specialRules\` JSON DEFAULT '[]',
      \`team1Votes\` INT NOT NULL DEFAULT 0 CHECK (\`team1Votes\` >= 0),
      \`team2Votes\` INT NOT NULL DEFAULT 0 CHECK (\`team2Votes\` >= 0),
      \`totalVoters\` INT NOT NULL DEFAULT 0 CHECK (\`totalVoters\` >= 0),
      \`votingEndTime\` TIMESTAMP NULL,
      \`winner\` INT,
      \`rounds\` INT CHECK (\`rounds\` >= 0),
      \`battleLog\` JSON DEFAULT '[]',
      \`commentary\` JSON DEFAULT '[]',
      \`createdBy\` VARCHAR(100),
      \`startedAt\` TIMESTAMP NULL,
      \`completedAt\` TIMESTAMP NULL,
      \`createdAt\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      \`updatedAt\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX \`idx_status\` (\`status\`),
      INDEX \`idx_createdAt\` (\`createdAt\`),
      INDEX \`idx_team1Id\` (\`team1Id\`),
      INDEX \`idx_team2Id\` (\`team2Id\`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  console.log('✅ Matches table created');

  // Teams table
  await connection.execute(`
    CREATE TABLE IF NOT EXISTS \`teams\` (
      \`id\` INT AUTO_INCREMENT PRIMARY KEY,
      \`matchId\` INT NOT NULL,
      \`teamNumber\` INT NOT NULL CHECK (\`teamNumber\` IN (1, 2)),
      \`totalPower\` INT NOT NULL DEFAULT 0 CHECK (\`totalPower\` >= 0),
      \`totalSpeed\` INT NOT NULL DEFAULT 0 CHECK (\`totalSpeed\` >= 0),
      \`totalDefense\` INT NOT NULL DEFAULT 0 CHECK (\`totalDefense\` >= 0),
      \`totalHealing\` INT NOT NULL DEFAULT 0 CHECK (\`totalHealing\` >= 0),
      \`totalSupport\` INT NOT NULL DEFAULT 0 CHECK (\`totalSupport\` >= 0),
      \`totalStrategy\` INT NOT NULL DEFAULT 0 CHECK (\`totalStrategy\` >= 0),
      \`battleState\` JSON DEFAULT '{"currentHP": 0, "maxHP": 0, "statusEffects": [], "turnOrder": []}',
      \`createdAt\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      \`updatedAt\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (\`matchId\`) REFERENCES \`matches\`(\`id\`) ON DELETE CASCADE,
      INDEX \`idx_matchId\` (\`matchId\`),
      INDEX \`idx_teamNumber\` (\`teamNumber\`),
      INDEX \`idx_totalPower\` (\`totalPower\`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  console.log('✅ Teams table created');

  // Team Members table
  await connection.execute(`
    CREATE TABLE IF NOT EXISTS \`team_members\` (
      \`id\` INT AUTO_INCREMENT PRIMARY KEY,
      \`teamId\` INT NOT NULL,
      \`characterId\` INT NOT NULL,
      \`role\` ENUM('Captain', 'Vice Captain', 'Tank', 'Healer', 'Support') NOT NULL,
      \`assignedAt\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      \`createdAt\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      \`updatedAt\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (\`teamId\`) REFERENCES \`teams\`(\`id\`) ON DELETE CASCADE,
      FOREIGN KEY (\`characterId\`) REFERENCES \`characters\`(\`id\`) ON DELETE CASCADE,
      UNIQUE KEY \`unique_team_character\` (\`teamId\`, \`characterId\`),
      INDEX \`idx_teamId\` (\`teamId\`),
      INDEX \`idx_characterId\` (\`characterId\`),
      INDEX \`idx_role\` (\`role\`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  console.log('✅ Team Members table created');

  // Votes table
  await connection.execute(`
    CREATE TABLE IF NOT EXISTS \`votes\` (
      \`id\` INT AUTO_INCREMENT PRIMARY KEY,
      \`matchId\` INT NOT NULL,
      \`userId\` VARCHAR(100) NOT NULL,
      \`teamId\` INT NOT NULL,
      \`voteTime\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      \`ipAddress\` VARCHAR(45),
      \`userAgent\` TEXT,
      \`createdAt\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      \`updatedAt\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (\`matchId\`) REFERENCES \`matches\`(\`id\`) ON DELETE CASCADE,
      FOREIGN KEY (\`teamId\`) REFERENCES \`teams\`(\`id\`) ON DELETE CASCADE,
      UNIQUE KEY \`unique_match_user\` (\`matchId\`, \`userId\`),
      INDEX \`idx_matchId\` (\`matchId\`),
      INDEX \`idx_userId\` (\`userId\`),
      INDEX \`idx_voteTime\` (\`voteTime\`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  console.log('✅ Votes table created');

  // Users table
  await connection.execute(`
    CREATE TABLE IF NOT EXISTS \`users\` (
      \`id\` INT AUTO_INCREMENT PRIMARY KEY,
      \`username\` VARCHAR(50) NOT NULL UNIQUE,
      \`email\` VARCHAR(100) UNIQUE,
      \`sessionId\` VARCHAR(100) NOT NULL UNIQUE,
      \`totalMatches\` INT NOT NULL DEFAULT 0 CHECK (\`totalMatches\` >= 0),
      \`correctPredictions\` INT NOT NULL DEFAULT 0 CHECK (\`correctPredictions\` >= 0),
      \`favoriteAnime\` JSON DEFAULT '[]',
      \`favoriteCharacters\` JSON DEFAULT '[]',
      \`theme\` ENUM('Light', 'Dark', 'Auto') DEFAULT 'Auto',
      \`notifications\` BOOLEAN DEFAULT TRUE,
      \`language\` VARCHAR(10) DEFAULT 'en',
      \`lastActive\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      \`createdAt\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      \`updatedAt\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX \`idx_sessionId\` (\`sessionId\`),
      INDEX \`idx_username\` (\`username\`),
      INDEX \`idx_email\` (\`email\`),
      INDEX \`idx_lastActive\` (\`lastActive\`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  console.log('✅ Users table created');

  // Battle Logs table
  await connection.execute(`
    CREATE TABLE IF NOT EXISTS \`battle_logs\` (
      \`id\` INT AUTO_INCREMENT PRIMARY KEY,
      \`matchId\` INT NOT NULL,
      \`turns\` JSON DEFAULT '[]',
      \`summary\` JSON DEFAULT '{"totalDamage": 0, "totalHealing": 0, "specialMovesUsed": 0, "criticalHits": 0, "battleDuration": 0}',
      \`createdAt\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      \`updatedAt\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (\`matchId\`) REFERENCES \`matches\`(\`id\`) ON DELETE CASCADE,
      INDEX \`idx_matchId\` (\`matchId\`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  console.log('✅ Battle Logs table created');

  // Add foreign key constraints for teams table
  await connection.execute(`
    ALTER TABLE \`teams\` 
    ADD CONSTRAINT \`fk_teams_matchId\` 
    FOREIGN KEY (\`matchId\`) REFERENCES \`matches\`(\`id\`) ON DELETE CASCADE
  `);

  await connection.execute(`
    ALTER TABLE \`matches\` 
    ADD CONSTRAINT \`fk_matches_team1Id\` 
    FOREIGN KEY (\`team1Id\`) REFERENCES \`teams\`(\`id\`) ON DELETE SET NULL
  `);

  await connection.execute(`
    ALTER TABLE \`matches\` 
    ADD CONSTRAINT \`fk_matches_team2Id\` 
    FOREIGN KEY (\`team2Id\`) REFERENCES \`teams\`(\`id\`) ON DELETE SET NULL
  `);

  await connection.execute(`
    ALTER TABLE \`matches\` 
    ADD CONSTRAINT \`fk_matches_winner\` 
    FOREIGN KEY (\`winner\`) REFERENCES \`teams\`(\`id\`) ON DELETE SET NULL
  `);

  console.log('✅ Foreign key constraints added');
};

// Run migration if this file is executed directly
if (require.main === module) {
  createDatabase()
    .then(() => {
      console.log('🎉 Database migration completed successfully!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 Database migration failed:', error);
      process.exit(1);
    });
}

module.exports = { createDatabase };
