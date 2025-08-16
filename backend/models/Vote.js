const { DataTypes, Model } = require('sequelize');

module.exports = (sequelize) => {
  class Vote extends Model {
    static associate(models) {
      // Define associations here
      Vote.belongsTo(models.Match, { foreignKey: 'matchId' });
      Vote.belongsTo(models.Team, { foreignKey: 'teamId' });
    }

    // Instance methods
    isValid() {
      // Check if vote is within valid time window
      const now = new Date();
      const match = this.Match;
      
      if (!match || !match.votingEndTime) return false;
      
      return now <= match.votingEndTime;
    }

    getVoteAge() {
      const now = new Date();
      return Math.floor((now - this.voteTime) / 1000); // Age in seconds
    }
  }

  Vote.init({
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    matchId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'matches',
        key: 'id'
      }
    },
    userId: {
      type: DataTypes.STRING(100),
      allowNull: false,
      validate: {
        len: [1, 100]
      }
    },
    teamId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'teams',
        key: 'id'
      }
    },
    voteTime: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    ipAddress: {
      type: DataTypes.STRING(45), // IPv6 compatible
      allowNull: true,
      validate: {
        isIP: true
      }
    },
    userAgent: {
      type: DataTypes.TEXT,
      allowNull: true
    }
  }, {
    sequelize,
    modelName: 'Vote',
    tableName: 'votes',
    timestamps: true,
    indexes: [
      {
        fields: ['matchId']
      },
      {
        fields: ['userId']
      },
      {
        fields: ['voteTime']
      },
      {
        unique: true,
        fields: ['matchId', 'userId']
      }
    ]
  });

  return Vote;
};
