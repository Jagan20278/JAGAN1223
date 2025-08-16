const { Sequelize } = require('sequelize');

// Import models
const Character = require('./Character');
const Team = require('./Team');
const TeamMember = require('./TeamMember');
const Match = require('./Match');
const Vote = require('./Vote');
const User = require('./User');
const BattleLog = require('./BattleLog');

// Initialize models with sequelize instance
const initializeModels = (sequelize) => {
  const models = {
    Character: Character(sequelize),
    Team: Team(sequelize),
    TeamMember: TeamMember(sequelize),
    Match: Match(sequelize),
    Vote: Vote(sequelize),
    User: User(sequelize),
    BattleLog: BattleLog(sequelize)
  };

  // Initialize associations
  Object.values(models).forEach(model => {
    if (model.associate) {
      model.associate(models);
    }
  });

  return models;
};

module.exports = { initializeModels };
