const { DataTypes, Model } = require('sequelize');

module.exports = (sequelize) => {
  class Team extends Model {
    static associate(models) {
      // Define associations here
      Team.belongsTo(models.Match, { foreignKey: 'matchId' });
      Team.hasMany(models.TeamMember, { foreignKey: 'teamId' });
    }

    // Instance methods
    async calculateTeamStats() {
      if (!this.members || this.members.length === 0) {
        this.teamStats = {
          totalPower: 0,
          totalSpeed: 0,
          totalDefense: 0,
          totalHealing: 0,
          totalSupport: 0,
          totalStrategy: 0
        };
        return;
      }

      const Character = sequelize.models.Character;
      let totalPower = 0, totalSpeed = 0, totalDefense = 0;
      let totalHealing = 0, totalSupport = 0, totalStrategy = 0;

      for (const member of this.members) {
        const character = await Character.findByPk(member.characterId);
        if (character) {
          totalPower += character.power;
          totalSpeed += character.speed;
          totalDefense += character.defense;
          totalHealing += character.healing;
          totalSupport += character.support;
          totalStrategy += character.strategy;
        }
      }

      this.teamStats = {
        totalPower,
        totalSpeed,
        totalDefense,
        totalHealing,
        totalSupport,
        totalStrategy
      };
    }

    initializeBattleState() {
      const baseHP = 1000; // Base HP for each team
      const memberBonus = this.members ? this.members.length * 100 : 0;
      
      this.battleState = {
        currentHP: baseHP + memberBonus,
        maxHP: baseHP + memberBonus,
        statusEffects: [],
        turnOrder: []
      };

      // Calculate turn order based on speed
      this.calculateTurnOrder();
    }

    async calculateTurnOrder() {
      if (!this.members || this.members.length === 0) return;

      const Character = sequelize.models.Character;
      const memberStats = [];

      for (const member of this.members) {
        const character = await Character.findByPk(member.characterId);
        if (character) {
          memberStats.push({
            characterId: member.characterId,
            speed: character.speed,
            role: member.role
          });
        }
      }

      // Sort by speed (highest first) and then by role priority
      const rolePriority = {
        'Captain': 5,
        'Vice Captain': 4,
        'Tank': 3,
        'Healer': 2,
        'Support': 1
      };

      memberStats.sort((a, b) => {
        if (b.speed !== a.speed) {
          return b.speed - a.speed;
        }
        return rolePriority[b.role] - rolePriority[a.role];
      });

      this.battleState.turnOrder = memberStats.map(member => member.characterId);
    }

    takeDamage(damage) {
      if (!this.battleState) return;
      
      this.battleState.currentHP = Math.max(0, this.battleState.currentHP - damage);
      return this.battleState.currentHP;
    }

    heal(healAmount) {
      if (!this.battleState) return;
      
      this.battleState.currentHP = Math.min(
        this.battleState.maxHP, 
        this.battleState.currentHP + healAmount
      );
      return this.battleState.currentHP;
    }

    addStatusEffect(effect) {
      if (!this.battleState) return;
      
      if (!this.battleState.statusEffects.includes(effect)) {
        this.battleState.statusEffects.push(effect);
      }
    }

    removeStatusEffect(effect) {
      if (!this.battleState) return;
      
      const index = this.battleState.statusEffects.indexOf(effect);
      if (index > -1) {
        this.battleState.statusEffects.splice(index, 1);
      }
    }

    isDefeated() {
      return this.battleState && this.battleState.currentHP <= 0;
    }

    getStrengthRating() {
      if (!this.teamStats) return 0;
      
      const { totalPower, totalSpeed, totalDefense, totalHealing, totalSupport, totalStrategy } = this.teamStats;
      return (totalPower + totalSpeed + totalDefense + totalHealing + totalSupport + totalStrategy) / 6;
    }

    // Virtual getters
    get size() {
      return this.members ? this.members.length : 0;
    }

    get healthPercentage() {
      if (!this.battleState || !this.battleState.maxHP) return 100;
      return (this.battleState.currentHP / this.battleState.maxHP) * 100;
    }
  }

  Team.init({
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
    teamNumber: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        isIn: [[1, 2]]
      }
    },
    
    // Team Stats (calculated from member stats)
    totalPower: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      validate: {
        min: 0
      }
    },
    totalSpeed: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      validate: {
        min: 0
      }
    },
    totalDefense: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      validate: {
        min: 0
      }
    },
    totalHealing: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      validate: {
        min: 0
      }
    },
    totalSupport: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      validate: {
        min: 0
      }
    },
    totalStrategy: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      validate: {
        min: 0
      }
    },
    
    // Battle State (stored as JSON)
    battleState: {
      type: DataTypes.JSON,
      defaultValue: {
        currentHP: 0,
        maxHP: 0,
        statusEffects: [],
        turnOrder: []
      }
    }
  }, {
    sequelize,
    modelName: 'Team',
    tableName: 'teams',
    timestamps: true,
    indexes: [
      {
        fields: ['matchId']
      },
      {
        fields: ['teamNumber']
      },
      {
        fields: ['totalPower']
      }
    ]
  });

  // Add teamStats getter for compatibility
  Object.defineProperty(Team.prototype, 'teamStats', {
    get() {
      return {
        totalPower: this.totalPower,
        totalSpeed: this.totalSpeed,
        totalDefense: this.totalDefense,
        totalHealing: this.totalHealing,
        totalSupport: this.totalSupport,
        totalStrategy: this.totalStrategy
      };
    },
    set(value) {
      this.totalPower = value.totalPower || 0;
      this.totalSpeed = value.totalSpeed || 0;
      this.totalDefense = value.totalDefense || 0;
      this.totalHealing = value.totalHealing || 0;
      this.totalSupport = value.totalSupport || 0;
      this.totalStrategy = value.totalStrategy || 0;
    }
  });

  return Team;
};
