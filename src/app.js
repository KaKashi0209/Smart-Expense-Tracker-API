const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const compression = require('compression');
const morgan = require('morgan');

const config = require('./config/config');
const logger = require('./utils/logger');
const expenseRoutes = require('./routes/expense.routes');
const notFoundMiddleware = require('./middlewares/notFound.middleware');
const errorMiddleware = require('./middlewares/error.middleware');

const app = express();

app.use(helmet());
app.use(cors());
app.use(compression());
app.use(express.json());
app.use(
  morgan('dev', {
    stream: logger.stream,
    skip: () => config.nodeEnv === 'test',
  })
);

app.get('/health', (req, res) => {
  res.status(200).json({ success: true, message: 'Service is healthy', data: { uptime: process.uptime() } });
});

app.use(`${config.apiPrefix}/expenses`, expenseRoutes);

app.use(notFoundMiddleware);
app.use(errorMiddleware);

module.exports = app;
