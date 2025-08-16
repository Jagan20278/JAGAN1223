# 🗄️ Database Schema Documentation (MySQL)

## Overview
This document outlines the complete MySQL database schema for the Randomized Anime Team Battle Simulator, including all tables, fields, and relationships.

## 🗃️ Tables

### 1. Characters Table
Stores all anime characters with their stats, abilities, and role affinities.

```sql
CREATE TABLE `characters` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(100) NOT NULL UNIQUE,
  `anime` VARCHAR(100) NOT NULL,
  `image` TEXT NOT NULL,
  `rarity` ENUM('Common', 'Rare', 'Epic', 'Legendary') DEFAULT 'Common',
  
  -- Base Stats (0-100)
  `power` INT NOT NULL DEFAULT 50 CHECK (`power` >= 0 AND `power` <= 100),
  `speed` INT NOT NULL DEFAULT 50 CHECK (`speed` >= 0 AND `speed` <= 100),
  `defense` INT NOT NULL DEFAULT 50 CHECK (`defense` >= 0 AND `defense` <= 100),
  `healing` INT NOT NULL DEFAULT 50 CHECK (`healing` >= 0 AND `healing` <= 100),
  `support` INT NOT NULL DEFAULT 50 CHECK (`support` >= 0 AND `support` <= 100),
  `strategy` INT NOT NULL DEFAULT 50 CHECK (`strategy` >= 0 AND `strategy` <= 100),
  
  -- Role Affinities (0-100, higher = better fit for role)
  `captainAffinity` INT NOT NULL DEFAULT 50 CHECK (`captainAffinity` >= 0 AND `captainAffinity` <= 100),
  `viceCaptainAffinity` INT NOT NULL DEFAULT 50 CHECK (`viceCaptainAffinity` >= 0 AND `viceCaptainAffinity` <= 100),
  `tankAffinity` INT NOT NULL DEFAULT 50 CHECK (`tankAffinity` >= 0 AND `tankAffinity` <= 100),
  `healerAffinity` INT NOT NULL DEFAULT 50 CHECK (`healerAffinity` >= 0 AND `healerAffinity` <= 100),
  `supportAffinity` INT NOT NULL DEFAULT 50 CHECK (`supportAffinity` >= 0 AND `supportAffinity` <= 100),
  
  -- Special Abilities (stored as JSON)
  `specialAbilities` JSON DEFAULT '[]',
  
  -- Metadata
  `isActive` BOOLEAN DEFAULT TRUE,
  `createdAt` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### 2. Teams Table
Stores generated teams with role assignments and battle states.

```sql
CREATE TABLE `teams` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `matchId` INT NOT NULL,
  `teamNumber` INT NOT NULL CHECK (`teamNumber` IN (1, 2)),
  
  -- Team Stats (calculated from member stats)
  `totalPower` INT NOT NULL DEFAULT 0 CHECK (`totalPower` >= 0),
  `totalSpeed` INT NOT NULL DEFAULT 0 CHECK (`totalSpeed` >= 0),
  `totalDefense` INT NOT NULL DEFAULT 0 CHECK (`totalDefense` >= 0),
  `totalHealing` INT NOT NULL DEFAULT 0 CHECK (`totalHealing` >= 0),
  `totalSupport` INT NOT NULL DEFAULT 0 CHECK (`totalSupport` >= 0),
  `totalStrategy` INT NOT NULL DEFAULT 0 CHECK (`totalStrategy` >= 0),
  
  -- Battle State (stored as JSON)
  `battleState` JSON DEFAULT '{"currentHP": 0, "maxHP": 0, "statusEffects": [], "turnOrder": []}',
  
  `createdAt` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (`matchId`) REFERENCES `matches`(`id`) ON DELETE CASCADE
);
```

### 3. Team Members Table
Stores the many-to-many relationship between teams and characters with role assignments.

```sql
CREATE TABLE `team_members` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `teamId` INT NOT NULL,
  `characterId` INT NOT NULL,
  `role` ENUM('Captain', 'Vice Captain', 'Tank', 'Healer', 'Support') NOT NULL,
  `assignedAt` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `createdAt` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (`teamId`) REFERENCES `teams`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`characterId`) REFERENCES `characters`(`id`) ON DELETE CASCADE,
  UNIQUE KEY `unique_team_character` (`teamId`, `characterId`)
);
```

### 4. Matches Table
Stores match information, results, and battle history.

```sql
CREATE TABLE `matches` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `status` ENUM('Preparing', 'Voting', 'Battling', 'Completed') DEFAULT 'Preparing',
  
  -- Teams
  `team1Id` INT,
  `team2Id` INT,
  
  -- Match Settings
  `maxVotingTime` INT NOT NULL DEFAULT 300 CHECK (`maxVotingTime` >= 60 AND `maxVotingTime` <= 3600),
  `battleMode` ENUM('Quick', 'Standard', 'Epic') DEFAULT 'Standard',
  `specialRules` JSON DEFAULT '[]',
  
  -- Voting Results
  `team1Votes` INT NOT NULL DEFAULT 0 CHECK (`team1Votes` >= 0),
  `team2Votes` INT NOT NULL DEFAULT 0 CHECK (`team2Votes` >= 0),
  `totalVoters` INT NOT NULL DEFAULT 0 CHECK (`totalVoters` >= 0),
  `votingEndTime` TIMESTAMP NULL,
  
  -- Battle Results
  `winner` INT,
  `rounds` INT CHECK (`rounds` >= 0),
  `battleLog` JSON DEFAULT '[]',
  `commentary` JSON DEFAULT '[]',
  
  -- Metadata
  `createdBy` VARCHAR(100),
  `startedAt` TIMESTAMP NULL,
  `completedAt` TIMESTAMP NULL,
  `createdAt` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (`team1Id`) REFERENCES `teams`(`id`) ON DELETE SET NULL,
  FOREIGN KEY (`team2Id`) REFERENCES `teams`(`id`) ON DELETE SET NULL,
  FOREIGN KEY (`winner`) REFERENCES `teams`(`id`) ON DELETE SET NULL
);
```

### 5. Votes Table
Stores real-time voting data for live match updates.

```sql
CREATE TABLE `votes` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `matchId` INT NOT NULL,
  `userId` VARCHAR(100) NOT NULL,
  `teamId` INT NOT NULL,
  `voteTime` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `ipAddress` VARCHAR(45),
  `userAgent` TEXT,
  `createdAt` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (`matchId`) REFERENCES `matches`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`teamId`) REFERENCES `teams`(`id`) ON DELETE CASCADE,
  UNIQUE KEY `unique_match_user` (`matchId`, `userId`)
);
```

### 6. Users Table
Stores user profiles, preferences, and statistics.

```sql
CREATE TABLE `users` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `username` VARCHAR(50) NOT NULL UNIQUE,
  `email` VARCHAR(100) UNIQUE,
  `sessionId` VARCHAR(100) NOT NULL UNIQUE,
  
  -- Statistics
  `totalMatches` INT NOT NULL DEFAULT 0 CHECK (`totalMatches` >= 0),
  `correctPredictions` INT NOT NULL DEFAULT 0 CHECK (`correctPredictions` >= 0),
  `favoriteAnime` JSON DEFAULT '[]',
  `favoriteCharacters` JSON DEFAULT '[]',
  
  -- Preferences
  `theme` ENUM('Light', 'Dark', 'Auto') DEFAULT 'Auto',
  `notifications` BOOLEAN DEFAULT TRUE,
  `language` VARCHAR(10) DEFAULT 'en',
  
  -- Session Data
  `lastActive` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `createdAt` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### 7. Battle Logs Table
Stores detailed battle simulation data for analysis and replay.

```sql
CREATE TABLE `battle_logs` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `matchId` INT NOT NULL,
  
  -- Turn-by-turn data
  `turns` JSON DEFAULT '[]',
  
  -- Battle Summary
  `summary` JSON DEFAULT '{"totalDamage": 0, "totalHealing": 0, "specialMovesUsed": 0, "criticalHits": 0, "battleDuration": 0}',
  
  `createdAt` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (`matchId`) REFERENCES `matches`(`id`) ON DELETE CASCADE
);
```

## 🔗 Relationships

### Foreign Key Constraints
- **Teams → Matches**: `teams.matchId` → `matches.id` (CASCADE DELETE)
- **Team Members → Teams**: `team_members.teamId` → `teams.id` (CASCADE DELETE)
- **Team Members → Characters**: `team_members.characterId` → `characters.id` (CASCADE DELETE)
- **Votes → Matches**: `votes.matchId` → `matches.id` (CASCADE DELETE)
- **Votes → Teams**: `votes.teamId` → `teams.id` (CASCADE DELETE)
- **Battle Logs → Matches**: `battle_logs.matchId` → `matches.id` (CASCADE DELETE)
- **Matches → Teams**: `matches.team1Id/team2Id/winner` → `teams.id` (SET NULL)

### Unique Constraints
- **Characters**: `name` must be unique
- **Team Members**: `teamId` + `characterId` combination must be unique
- **Votes**: `matchId` + `userId` combination must be unique
- **Users**: `username`, `email`, and `sessionId` must be unique

## 📊 Indexes for Performance

```sql
-- Characters table
CREATE INDEX idx_anime ON characters(anime);
CREATE INDEX idx_power ON characters(power);
CREATE INDEX idx_captainAffinity ON characters(captainAffinity);
CREATE INDEX idx_tankAffinity ON characters(tankAffinity);
CREATE INDEX idx_healerAffinity ON characters(healerAffinity);
CREATE INDEX idx_rarity ON characters(rarity);

-- Teams table
CREATE INDEX idx_matchId ON teams(matchId);
CREATE INDEX idx_teamNumber ON teams(teamNumber);
CREATE INDEX idx_totalPower ON teams(totalPower);

-- Matches table
CREATE INDEX idx_status ON matches(status);
CREATE INDEX idx_createdAt ON matches(createdAt);
CREATE INDEX idx_team1Id ON matches(team1Id);
CREATE INDEX idx_team2Id ON matches(team2Id);

-- Votes table
CREATE INDEX idx_matchId ON votes(matchId);
CREATE INDEX idx_userId ON votes(userId);
CREATE INDEX idx_voteTime ON votes(voteTime);

-- Users table
CREATE INDEX idx_sessionId ON users(sessionId);
CREATE INDEX idx_username ON users(username);
CREATE INDEX idx_email ON users(email);
CREATE INDEX idx_lastActive ON users(lastActive);
```

## 🚀 Database Setup

### 1. Install MySQL
```bash
# Ubuntu/Debian
sudo apt-get install mysql-server

# macOS
brew install mysql

# Windows
# Download MySQL Installer from official website
```

### 2. Create Database and Tables
```bash
cd database
npm install
npm run migrate
```

### 3. Environment Configuration
Create a `.env` file in the backend directory:
```bash
# Database Configuration
DB_HOST=localhost
DB_PORT=3306
DB_NAME=anime_battle_simulator
DB_USER=root
DB_PASSWORD=your_password_here
```

## 📈 Data Volume Estimates

- **Characters**: 100-500 anime characters
- **Teams**: 10-100 per day (depending on usage)
- **Matches**: 5-50 per day
- **Votes**: 100-1000 per day
- **Users**: 50-500 active users
- **Battle Logs**: 5-50 per day

## 🔧 MySQL-Specific Features

### JSON Data Types
- **Special Abilities**: Stored as JSON arrays for flexible character abilities
- **Battle State**: Team health and status effects stored as JSON objects
- **Battle Logs**: Turn-by-turn data stored as JSON arrays
- **User Preferences**: Theme and language settings stored as JSON

### Check Constraints
- **Stats Validation**: All character stats must be between 0-100
- **Voting Time**: Voting duration must be between 60-3600 seconds
- **Team Numbers**: Team numbers must be 1 or 2

### ENUM Types
- **Character Rarity**: Common, Rare, Epic, Legendary
- **Match Status**: Preparing, Voting, Battling, Completed
- **Battle Mode**: Quick, Standard, Epic
- **User Theme**: Light, Dark, Auto

## 🚀 Scaling Considerations

1. **Read-Heavy Workload**: Most operations are reads (viewing teams, matches)
2. **Real-time Updates**: Socket.io handles live voting updates
3. **Battle Simulation**: CPU-intensive operations should be queued
4. **Data Retention**: Consider archiving old matches and battle logs
5. **Caching**: Redis for frequently accessed data (character stats, active matches)
6. **Connection Pooling**: Sequelize handles connection pooling automatically
7. **JSON Performance**: MySQL 8.0+ has improved JSON performance and indexing
