const { DataTypes, Model } = require('sequelize');

module.exports = (sequelize) => {
  class Character extends Model {
    static associate(models) {
      // Define associations here
      Character.hasMany(models.TeamMember, { foreignKey: 'characterId' });
    }

    // Instance methods
    getRoleScore(role) {
      const baseScore = this.roleAffinities[role] || 0;
      const relevantStats = this.getRelevantStatsForRole(role);
      return (baseScore + relevantStats) / 2;
    }

    getRelevantStatsForRole(role) {
      const roleStatWeights = {
        captain: { power: 0.3, strategy: 0.4, support: 0.3 },
        viceCaptain: { power: 0.4, strategy: 0.3, support: 0.3 },
        tank: { defense: 0.5, power: 0.3, speed: 0.2 },
        healer: { healing: 0.6, support: 0.3, speed: 0.1 },
        support: { support: 0.5, strategy: 0.3, healing: 0.2 }
      };
      
      const weights = roleStatWeights[role] || {};
      let weightedSum = 0;
      let totalWeight = 0;
      
      Object.entries(weights).forEach(([stat, weight]) => {
        weightedSum += (this.stats[stat] || 0) * weight;
        totalWeight += weight;
      });
      
      return totalWeight > 0 ? weightedSum / totalWeight : 0;
    }

    canUseSpecialAbility(abilityIndex) {
      if (!this.specialAbilities || !this.specialAbilities[abilityIndex]) return false;
      const ability = this.specialAbilities[abilityIndex];
      return Math.random() < ability.triggerChance;
    }

    // Virtual getters
    get totalStats() {
      const stats = this.stats;
      return Object.values(stats).reduce((sum, stat) => sum + stat, 0);
    }

    get bestRole() {
      const affinities = this.roleAffinities;
      return Object.entries(affinities).reduce((best, [role, affinity]) => 
        affinity > best.affinity ? { role, affinity } : best
      , { role: 'support', affinity: 0 }).role;
    }
  }

  Character.init({
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
      validate: {
        len: [1, 100]
      }
    },
    anime: {
      type: DataTypes.STRING(100),
      allowNull: false,
      validate: {
        len: [1, 100]
      }
    },
    image: {
      type: DataTypes.TEXT,
      allowNull: false,
      validate: {
        isUrl: true
      }
    },
    rarity: {
      type: DataTypes.ENUM('Common', 'Rare', 'Epic', 'Legendary'),
      defaultValue: 'Common'
    },
    
    // Base Stats (0-100)
    power: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 50,
      validate: {
        min: 0,
        max: 100
      }
    },
    speed: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 50,
      validate: {
        min: 0,
        max: 100
      }
    },
    defense: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 50,
      validate: {
        min: 0,
        max: 100
      }
    },
    healing: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 50,
      validate: {
        min: 0,
        max: 100
      }
    },
    support: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 50,
      validate: {
        min: 0,
        max: 100
      }
    },
    strategy: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 50,
      validate: {
        min: 0,
        max: 100
      }
    },
    
    // Role Affinities (0-100, higher = better fit for role)
    captainAffinity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 50,
      validate: {
        min: 0,
        max: 100
      }
    },
    viceCaptainAffinity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 50,
      validate: {
        min: 0,
        max: 100
      }
    },
    tankAffinity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 50,
      validate: {
        min: 0,
        max: 100
      }
    },
    healerAffinity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 50,
      validate: {
        min: 0,
        max: 100
      }
    },
    supportAffinity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 50,
      validate: {
        min: 0,
        max: 100
      }
    },
    
    // Special Abilities (stored as JSON)
    specialAbilities: {
      type: DataTypes.JSON,
      defaultValue: []
    },
    
    // Metadata
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    }
  }, {
    sequelize,
    modelName: 'Character',
    tableName: 'characters',
    timestamps: true,
    indexes: [
      {
        fields: ['anime']
      },
      {
        fields: ['power']
      },
      {
        fields: ['captainAffinity']
      },
      {
        fields: ['tankAffinity']
      },
      {
        fields: ['healerAffinity']
      },
      {
        fields: ['rarity']
      }
    ]
  });

  // Add roleAffinities getter for compatibility
  Object.defineProperty(Character.prototype, 'roleAffinities', {
    get() {
      return {
        captain: this.captainAffinity,
        viceCaptain: this.viceCaptainAffinity,
        tank: this.tankAffinity,
        healer: this.healerAffinity,
        support: this.supportAffinity
      };
    }
  });

  // Add stats getter for compatibility
  Object.defineProperty(Character.prototype, 'stats', {
    get() {
      return {
        power: this.power,
        speed: this.speed,
        defense: this.defense,
        healing: this.healing,
        support: this.support,
        strategy: this.strategy
      };
    }
  });

  return Character;
};
