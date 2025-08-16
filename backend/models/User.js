const { DataTypes, Model } = require('sequelize');

module.exports = (sequelize) => {
  class User extends Model {
    static associate(models) {
      // Define associations here
      User.hasMany(models.Vote, { foreignKey: 'userId', sourceKey: 'sessionId' });
    }

    // Instance methods
    updateLastActive() {
      this.lastActive = new Date();
      return this.save();
    }

    incrementMatches() {
      this.totalMatches = (this.totalMatches || 0) + 1;
      return this.save();
    }

    incrementCorrectPredictions() {
      this.correctPredictions = (this.correctPredictions || 0) + 1;
      return this.save();
    }

    addFavoriteAnime(anime) {
      if (!this.favoriteAnime.includes(anime)) {
        this.favoriteAnime.push(anime);
        return this.save();
      }
      return Promise.resolve(this);
    }

    addFavoriteCharacter(characterId) {
      if (!this.favoriteCharacters.includes(characterId)) {
        this.favoriteCharacters.push(characterId);
        return this.save();
      }
      return Promise.resolve(this);
    }

    getPredictionAccuracy() {
      if (this.totalMatches === 0) return 0;
      return (this.correctPredictions / this.totalMatches) * 100;
    }
  }

  User.init({
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    username: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
      validate: {
        len: [2, 50],
        isAlphanumeric: true
      }
    },
    email: {
      type: DataTypes.STRING(100),
      allowNull: true,
      unique: true,
      validate: {
        isEmail: true,
        len: [5, 100]
      }
    },
    sessionId: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
      validate: {
        len: [1, 100]
      }
    },
    
    // Statistics
    totalMatches: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      validate: {
        min: 0
      }
    },
    correctPredictions: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      validate: {
        min: 0
      }
    },
    favoriteAnime: {
      type: DataTypes.JSON,
      defaultValue: []
    },
    favoriteCharacters: {
      type: DataTypes.JSON,
      defaultValue: []
    },
    
    // Preferences
    theme: {
      type: DataTypes.ENUM('Light', 'Dark', 'Auto'),
      allowNull: false,
      defaultValue: 'Auto'
    },
    notifications: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true
    },
    language: {
      type: DataTypes.STRING(10),
      allowNull: false,
      defaultValue: 'en',
      validate: {
        len: [2, 10]
      }
    },
    
    // Session Data
    lastActive: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    }
  }, {
    sequelize,
    modelName: 'User',
    tableName: 'users',
    timestamps: true,
    indexes: [
      {
        fields: ['sessionId']
      },
      {
        fields: ['username']
      },
      {
        fields: ['email']
      },
      {
        fields: ['lastActive']
      }
    ]
  });

  // Add stats getter for compatibility
  Object.defineProperty(User.prototype, 'stats', {
    get() {
      return {
        totalMatches: this.totalMatches,
        correctPredictions: this.correctPredictions,
        favoriteAnime: this.favoriteAnime,
        favoriteCharacters: this.favoriteCharacters
      };
    }
  });

  // Add preferences getter for compatibility
  Object.defineProperty(User.prototype, 'preferences', {
    get() {
      return {
        theme: this.theme,
        notifications: this.notifications,
        language: this.language
      };
    }
  });

  return User;
};
