const { DataTypes, Model } = require('sequelize');

module.exports = (sequelize) => {
  class Match extends Model {
    static associate(models) {
      // Define associations here
      Match.hasMany(models.Team, { foreignKey: 'matchId' });
      Match.hasMany(models.Vote, { foreignKey: 'matchId' });
      Match.hasOne(models.BattleLog, { foreignKey: 'matchId' });
    }

    // Instance methods
    getVoteCount() {
      return {
        team1Votes: this.team1Votes || 0,
        team2Votes: this.team2Votes || 0,
        totalVoters: this.totalVoters || 0
      };
    }

    isVotingPhase() {
      return this.status === 'Voting';
    }

    isBattlePhase() {
      return this.status === 'Battling';
    }

    isCompleted() {
      return this.status === 'Completed';
    }

    getWinner() {
      if (!this.isCompleted()) return null;
      return this.winner;
    }
  }

  Match.init({
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    status: {
      type: DataTypes.ENUM('Preparing', 'Voting', 'Battling', 'Completed'),
      allowNull: false,
      defaultValue: 'Preparing'
    },
    
    // Teams
    team1Id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'teams',
        key: 'id'
      }
    },
    team2Id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'teams',
        key: 'id'
      }
    },
    
    // Match Settings
    maxVotingTime: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 300, // 5 minutes in seconds
      validate: {
        min: 60,
        max: 3600
      }
    },
    battleMode: {
      type: DataTypes.ENUM('Quick', 'Standard', 'Epic'),
      allowNull: false,
      defaultValue: 'Standard'
    },
    specialRules: {
      type: DataTypes.JSON,
      defaultValue: []
    },
    
    // Voting Results
    team1Votes: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      validate: {
        min: 0
      }
    },
    team2Votes: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      validate: {
        min: 0
      }
    },
    totalVoters: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      validate: {
        min: 0
      }
    },
    votingEndTime: {
      type: DataTypes.DATE,
      allowNull: true
    },
    
    // Battle Results
    winner: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'teams',
        key: 'id'
      }
    },
    rounds: {
      type: DataTypes.INTEGER,
      allowNull: true,
      validate: {
        min: 0
      }
    },
    battleLog: {
      type: DataTypes.JSON,
      defaultValue: []
    },
    commentary: {
      type: DataTypes.JSON,
      defaultValue: []
    },
    
    // Metadata
    createdBy: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    startedAt: {
      type: DataTypes.DATE,
      allowNull: true
    },
    completedAt: {
      type: DataTypes.DATE,
      allowNull: true
    }
  }, {
    sequelize,
    modelName: 'Match',
    tableName: 'matches',
    timestamps: true,
    indexes: [
      {
        fields: ['status']
      },
      {
        fields: ['createdAt']
      },
      {
        fields: ['team1Id']
      },
      {
        fields: ['team2Id']
      }
    ]
  });

  // Add voting getter for compatibility
  Object.defineProperty(Match.prototype, 'voting', {
    get() {
      return {
        team1Votes: this.team1Votes,
        team2Votes: this.team2Votes,
        totalVoters: this.totalVoters,
        votingEndTime: this.votingEndTime
      };
    }
  });

  // Add battle getter for compatibility
  Object.defineProperty(Match.prototype, 'battle', {
    get() {
      return {
        winner: this.winner,
        rounds: this.rounds,
        battleLog: this.battleLog,
        commentary: this.commentary
      };
    }
  });

  // Add settings getter for compatibility
  Object.defineProperty(Match.prototype, 'settings', {
    get() {
      return {
        maxVotingTime: this.maxVotingTime,
        battleMode: this.battleMode,
        specialRules: this.specialRules
      };
    }
  });

  return Match;
};
