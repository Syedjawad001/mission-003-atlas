// Vercel entry point: Vercel runs this Express app as a function (see README → Deploying to Vercel).
// Locally, `npm start` runs server/index.js instead.
import express from 'express'; // eslint-disable-line no-unused-vars -- lets Vercel detect the Express app
import app from './server/app.js';

export default app;
