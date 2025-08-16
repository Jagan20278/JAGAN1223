const { DataTypes, Model } = require('sequelize');

module.exports = (sequelize) => {
  class BattleLog extends Model {
    static associate(models) {
      // Define associations here
      BattleLog.belongsTo(models.Match, { foreignKey: 'matchId' });
    }

    // Instance methods
    addTurn(turnData) {
      if (!this.turns) this.turns = [];
      this.turns.push({
        ...turnData,
        turnNumber: this.turns.length + 1,
        timestamp: new Date()
      });
      return this.save();
    }

    updateSummary() {
      if (!this.turns || this.turns.length === 0) return;

      let totalDamage = 0;
      let totalHealing = 0;
      let specialMovesUsed = 0;
      let criticalHits = 0;

      this.turns.forEach(turn => {
        if (turn.action) {
          if (turn.action.damage > 0) {
            totalDamage += turn.action.damage;
          }
          if (turn.action.damage < 0) {
            totalHealing += Math.abs(turn.action.damage);
          }
          if (turn.action.type === 'Special') {
            specialMovesUsed++;
          }
          if (turn.action.effects && turn.action.effects.includes('Critical Hit')) {
            criticalHits++;
          }
        }
      });

      const battleDuration = this.turns.length > 0 
        ? Math.floor((new Date() - this.turns[0].timestamp) / 1000)
        : 0;

      this.summary = {
        totalDamage,
        totalHealing,
        specialMovesUsed,
        criticalHits,
        battleDuration
      };

      return this.save();
    }

    getTurnCount() {
      return this.turns ? this.turns.length : 0;
    }

    getLastTurn() {
      if (!this.turns || this.turns.length === 0) return null;
      return this.turns[this.turns.length - 1];
    }

    getTurnByNumber(turnNumber) {
      if (!this.turns) return null;
      return this.turns.find(turn => turn.turnNumber === turnNumber);
    }
  }

  BattleLog.init({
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
    
    // Turn-by-turn data
    turns: {
      type: DataTypes.JSON,
      defaultValue: []
    },
    
    // Battle Summary
    summary: {
      type: DataTypes.JSON,
      defaultValue: {
        totalDamage: 0,
        totalHealing: 0,
        specialMovesUsed: 0,
        criticalHits: 0,
        battleDuration: 0
      }
    }
  }, {
    sequelize,
    modelName: 'BattleLog',
    tableName: 'battle_logs',
    timestamps: true,
    indexes: [
      {
        fields: ['matchId']
      }
    ]
  });

  return BattleLog;
};
