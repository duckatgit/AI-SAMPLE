export default (sequelize, DataTypes) => {
    const Document = sequelize.define('Document', {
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
        },
        messageId: {
            type: DataTypes.STRING(100),
            allowNull: true,
        },
        fileName: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },
        contantType: {
            type: DataTypes.STRING(100),
            allowNull: false,
        },
        cloudUrl: {
            type: DataTypes.TEXT,
            allowNull: false,
        },
        vactorClassName: {
            type: DataTypes.STRING(255),
            allowNull: true,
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
        tableName: 'documents',
        timestamps: false,
    });

    return Document;
};
