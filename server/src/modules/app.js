const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const path = require('path');
const swaggerUi = require('swagger-ui-express');
const swaggerJsdoc = require('swagger-jsdoc');

const app = express();

app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(morgan('dev'));

// static for uploads
const uploadsDir = path.join(process.cwd(), 'server', 'uploads');
app.use('/uploads', express.static(uploadsDir));

// basic health
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// routes
const authRoutes = require('../routes/authRoutes');
const userRoutes = require('../routes/userRoutes');
const taskRoutes = require('../routes/taskRoutes');

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/tasks', taskRoutes);

// Swagger setup (JSDoc from route files)
const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: '3.0.1',
    info: {
      title: 'Task Manager API',
      version: '1.0.0',
      description: 'REST API for authentication, users and tasks with file uploads',
    },
    servers: [
      { url: process.env.SERVER_URL || 'http://localhost:5000' },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
    security: [{ bearerAuth: [] }],
  },
  // Load Swagger JSDoc annotations from route files
  apis: [
    path.join(__dirname, '../routes/*.js'),
  ],
});
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, { explorer: true }));

module.exports = app;
