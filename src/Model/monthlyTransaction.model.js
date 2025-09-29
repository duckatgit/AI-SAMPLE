export default (sequelize, DataTypes) => {
    const MonthlyTransaction = sequelize.define( 'MonthlyTransaction', {
        id: {
            type: DataTypes.STRING(100),
            primaryKey: true,
            allowNull: false,
        },
        dealsId: {
            type: DataTypes.STRING(100),
            allowNull: false,
        },
        type: {
            type: DataTypes.STRING(50),
            allowNull: true,
        },
        accountName: {
            type: DataTypes.STRING(50),
            allowNull: true,
        },
        parentAccountName: {
            type: DataTypes.STRING(50),
            allowNull: true,
        },
        transactionMonth: {
            type: DataTypes.DATEONLY,
            allowNull: true,
        },
        amount: {
            type: DataTypes.DECIMAL(15, 2),
            allowNull: true,
        },
        createdOn: {
            type: DataTypes.DATE,
            defaultValue: DataTypes.NOW,
        },
        modifiedOn: {
            type: DataTypes.DATE,
            defaultValue: DataTypes.NOW,
        },
    },
    {
        tableName: 'monthlyTransaction',
        timestamps: false,
    },
    );

    return MonthlyTransaction;
};
