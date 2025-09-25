export default (sequelize, DataTypes) => {
    const User = sequelize.define('User', {
        id: {
            type: DataTypes.STRING(100),
            primaryKey: true,
            allowNull: false,
        },
        name: {
            type: DataTypes.STRING(100),
            allowNull: false,
        },
        email: {
            type: DataTypes.STRING(100),
            allowNull: false,
        },
        password: {
            type: DataTypes.STRING(255),
            allowNull: true,
        },
        userRole: {
            type: DataTypes.STRING(50),
            allowNull: false,
        },
        provider: {
            type: DataTypes.STRING(50),
            allowNull: true,
        },
        providerId: {
            type: DataTypes.STRING(255),
            allowNull: true,
        },
        avatarUrl: {
            type: DataTypes.STRING(255),
            allowNull: true,
        },
        emailVerified: {
            type: DataTypes.INTEGER,
            defaultValue: 0,
        },
        verificationToken: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        verificationExpires: {
            type: DataTypes.DATE,
            allowNull: true,
        },
        isActive: {
            type: DataTypes.INTEGER,
            defaultValue: 1,
        },
        lastLoginAt: {
            type: DataTypes.DATE,
            allowNull: true,
        },
        createdOn: {
            type: DataTypes.DATE,
            allowNull: true,
        },
        modifiedOn: {
            type: DataTypes.DATE,
            allowNull: true,
        },
    }, {
        tableName: 'users',
        timestamps: false,
    });

    return User;
};
