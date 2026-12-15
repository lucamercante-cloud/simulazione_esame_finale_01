import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import bodyParser from 'body-parser';
import apiRouter from './api/routes';
import { errorHandler } from './errors/error-handler';
import './utils/auth/auth-handlers';

const app = express();

app.use(cors());
app.use(morgan('tiny'));
app.use(bodyParser.json());

app.use('/api', apiRouter);

app.use(errorHandler); // sempre per ultimo

export default app;
