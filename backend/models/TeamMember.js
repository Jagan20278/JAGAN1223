const { DataTypes, Model } = require('sequelize');

module.exports = (sequelize) => {
  class TeamMember extends Model {
    static associate(models) {
      // Define associations here
      TeamMember.belongsTo(models.Team, { foreignKey: 'teamId' });
      TeamMember.belongsTo(models.Character, { foreignKey: 'characterId' });
    }
  }

  TeamMember.init({
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    teamId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'teams',
        key: 'id'
      }
    },
    characterId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'characters',
        key: 'id'
      }
    },
    role: {
      type: DataTypes.ENUM('Captain', 'Vice Captain', 'Tank', 'Healer', 'Support'),
      allowNull: false
    },
    assignedAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    }
  }, {
    sequelize,
    modelName: 'TeamMember',
    tableName: 'team_members',
    timestamps: true,
    indexes: [
      {
        fields: ['teamId']
      },
      {
        fields: ['characterId']
      },
      {
        fields: ['role']
      },
      {
        unique: true,
        fields: ['teamId', 'characterId']
      }
    ]
  });

  return TeamMember;
};
