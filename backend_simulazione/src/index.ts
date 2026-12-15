import 'reflect-metadata';
import { createServer } from 'http';
import mongoose from 'mongoose';
import app from './app';
import { env } from './config/env';

mongoose.set('debug', true); // stampa le query in console

mongoose.connect(env.mongoUrl)
    .then(() => {
        createServer(app).listen(env.port, () => {
            console.log(`Server in ascolto sulla porta ${env.port}`);
        });
    })
    .catch(err => {
        console.error(err);
        process.exit(1);
    });
