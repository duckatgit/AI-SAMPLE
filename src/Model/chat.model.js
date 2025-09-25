export default (sequelize, DataTypes) => {
    const Chat = sequelize.define( 'Chat', {
        id: {
            type: DataTypes.STRING(100),
            primaryKey: true,
            allowNull: false,
        },
        userId: {
            type: DataTypes.STRING(100),
            allowNull: false,
        },
        dealsId: {
            type: DataTypes.STRING(100),
            allowNull: false,
        },
        lastMessageAt: {
            type: DataTypes.DATE,
            allowNull: true,
        },
        isDeleted: {
            type: DataTypes.INTEGER,
            defaultValue: 0,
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
        tableName: 'chat',
        timestamps: false,
    },
    );

    return Chat;
};
