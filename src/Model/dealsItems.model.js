// models/dealsItem.js
export default (sequelize, DataTypes) => {
    const DealsItem = sequelize.define('DealsItem', {
        id: {
            type: DataTypes.STRING(100),
            primaryKey: true,
            allowNull: false,
        },
        dealsId: {
            type: DataTypes.STRING(100),
            allowNull: false,
        },
        category: {
            type: DataTypes.STRING(100),
            allowNull: false,
        },
        key: {
            type: DataTypes.STRING(100),
            allowNull: false,
        },
        value: {
            type: DataTypes.STRING(100),
        },
        createdOn: {
            type: DataTypes.DATE,
            defaultValue: DataTypes.NOW,
        },
        modifiedOn: {
            type: DataTypes.DATE,
            allowNull: true,
        },
    }, {
        tableName: 'dealsItems',
        timestamps: false,
    });

    return DealsItem;
};
