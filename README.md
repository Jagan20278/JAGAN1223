# 🎌 Randomized Anime Team Battle Simulator

A real-time multiplayer web game where anime characters are randomly shuffled into teams and battle it out with live voting and AI commentary.

## ✨ Features

- **Random Team Generation**: Characters shuffled from a pool of anime characters
- **Automatic Role Assignment**: Captain, Vice Captain, Tank, Healer, Support based on stats
- **Real-time Multiplayer Voting**: Live updates using Socket.io
- **Turn-based Battle System**: Strategic combat with special abilities
- **AI Commentary**: OpenAI-powered battle narration
- **Responsive Design**: Modern UI with TailwindCSS and animations

## 🏗️ Project Structure

```
anime-battle-simulator/
├── backend/                 # Node.js + Express server
├── frontend/               # React application
├── database/               # MySQL schemas and scripts
├── docs/                   # Documentation and wireframes
└── README.md
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MySQL 8.0+
- npm or yarn

### Database Setup
```bash
cd database
npm install
npm run migrate
```

### Backend Setup
```bash
cd backend
npm install
# Copy env.example to .env and configure database settings
npm run dev
```

### Frontend Setup
```bash
cd frontend
npm install
npm start
```

## 🎮 Game Flow

1. **Character Pool**: Load anime characters with stats and role affinities
2. **Random Shuffling**: Shuffle all characters randomly
3. **Team Formation**: Split into two balanced teams
4. **Role Assignment**: Automatically assign roles based on stats
5. **Live Voting**: Real-time multiplayer voting on winners
6. **Battle Simulation**: Turn-based combat with AI commentary

## 🛠️ Tech Stack

- **Frontend**: React 18, TailwindCSS, Framer Motion
- **Backend**: Node.js, Express, Socket.io
- **Database**: MySQL 8.0+ with Sequelize ORM
- **Real-time**: Socket.io for live updates
- **AI**: OpenAI API for commentary
- **Deployment**: Docker, Vercel/Netlify

## 📊 Database Schema

- **Characters**: Anime characters with stats and abilities
- **Teams**: Generated teams with role assignments
- **Team Members**: Many-to-many relationship between teams and characters
- **Matches**: Battle history and results
- **Votes**: Real-time voting data
- **Users**: Player profiles and preferences
- **Battle Logs**: Detailed battle simulation data

## 🎯 Development Roadmap

### Phase 1: Foundation & Setup (Week 1-2)
- [x] Project structure and dependencies
- [x] MySQL database schema and connection
- [x] Character data model and sample dataset

### Phase 2: Core Game Logic (Week 3-4)
- [ ] Character shuffling and team formation
- [ ] Role assignment algorithms
- [ ] Basic battle simulation engine

### Phase 3: Frontend & UI (Week 5-6)
- [ ] Team display components
- [ ] Voting interface
- [ ] Real-time updates with Socket.io

### Phase 4: Battle System & Polish (Week 7-8)
- [ ] Advanced battle mechanics
- [ ] AI commentary integration
- [ ] Performance optimizations

## 🔧 Environment Configuration

Create a `.env` file in the backend directory:

```bash
# Database Configuration
DB_HOST=localhost
DB_PORT=3306
DB_NAME=anime_battle_simulator
DB_USER=root
DB_PASSWORD=your_password_here

# Server Configuration
NODE_ENV=development
PORT=5000
FRONTEND_URL=http://localhost:3000

# OpenAI Configuration (for AI commentary)
OPENAI_API_KEY=your_openai_api_key_here
```

## 🗄️ Database Setup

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

## 🤝 Contributing

This is a learning project. Feel free to fork and experiment!

## 📝 License

MIT License - see LICENSE file for details
