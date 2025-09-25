export default (sequelize, DataTypes) => {
    const DealsHeader = sequelize.define('DealsHeader', {
        id: {
            type: DataTypes.STRING(100),
            primaryKey: true,
            allowNull: false,
        },
        userId: {
            type: DataTypes.STRING(100),
            allowNull: false,
        },
        dealsName: {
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
        tableName: 'dealsHeader',
        timestamps: false,
    });

    return DealsHeader;
};