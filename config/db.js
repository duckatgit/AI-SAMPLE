import { Sequelize } from 'sequelize';
import environment from './environment.js';

// eslint-disable-next-line no-undef
const envProcess = environment;

export const sequelize = new Sequelize('underwritex',envProcess.DB_USERNAME , envProcess.DB_PASSWORD, {
    host: envProcess.DB_SERVER_HOST, 
    port: envProcess.DB_SERVER_PORT,
    dialect: 'mysql',
    pool: { max: 10, min: 0, idle: 10000 },
    logging: false,
});

export const connectToDB = async() => {
    try {
        await sequelize.authenticate();
        console.log('Connection established successfully');

        // await sequelize.sync({ alter: true });
    } catch (error) {
        console.error('Unable to connect to the database:', error);
        // eslint-disable-next-line no-undef
        process.exit(1); // exit if DB connection fails
    }
};
