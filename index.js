const express = require('express');
const dotEnv = require('dotenv');
const server = express();
const cors = require('cors');
const Sentry = require('@sentry/node');
const { ProfilingIntegration }= require('@sentry/profiling-node');
dotEnv.config();
require('./db');
require('./services/cron.service');
const routes = require('./routes/routes');
const port = 3000;

if(process.env.SENTRY_DSN_KEY) {
    Sentry.init({
        dsn: process.env.SENTRY_DSN_KEY,
        integrations: [
            new Sentry.Integrations.Http({tracing: true}),
            new Sentry.Integrations.Express({server}),
            new ProfilingIntegration(),
        ],
        tracesSampleRate: 1.0,
        profilesSampleRate: 1.0,
    });
    server.use(Sentry.Handlers.requestHandler());
    server.use(Sentry.Handlers.tracingHandler());
    server.use(Sentry.Handlers.errorHandler());
}

server.use(cors({exposedHeaders: ['Google-Access-Token']}));
server.use(express.json({limit: '50mb'}));
server.use('/api', routes);


server.listen(port, () => {
    console.log('Server initiated', port);
})