import cors from 'cors';
import express from 'express';
import { connectToDB, sequelize } from '../config/db.js';
import environment from '../config/environment.js';
import { AllRoutes } from './Route/allRoutes.route.js';

const app = express();

app.use(cors({origin: '*'}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api', AllRoutes);

const PORT = environment.PORT || 3000;

connectToDB().then(() => {
    app.listen(PORT, () => {
        console.log(`Server listening on http://localhost:${PORT}`);
    });
});