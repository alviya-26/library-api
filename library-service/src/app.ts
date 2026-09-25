import 'dotenv/config';
import express from 'express';
import swaggerUi from 'swagger-ui-express';
import cors from 'cors';
import helmet from 'helmet';
import { metricsMiddleware, setupMetricsEndpoint } from './metrics.ts';
import { specs } from './swagger.ts';
import authRouter from './routes/authRouter.ts';
import bookRouter from './routes/bookRouter.ts';
import loanRouter from './routes/loanRoutes.ts';
import roleRouter from './routes/roleRoutes.ts';
import userRouter from './routes/userRouter.ts';
import { globalErrorHandler } from './middlewares/errorHandler.ts';


const app = express();

app.use(cors());
app.use(helmet());
app.use(express.json());

// Expose raw OpenAPI JSON spec
app.get('/docs-json', (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.send(specs);
});

// Attach metrics tracking middleware early (before routes)
app.use(metricsMiddleware);

// Setup /metrics endpoint
setupMetricsEndpoint(app);

// Routes
app.use('/docs', swaggerUi.serve, swaggerUi.setup(specs));
app.use('/auth', authRouter);
app.use('/books', bookRouter);
app.use('/loans', loanRouter);
app.use('/roles', roleRouter);
app.use('/users', userRouter);


// Global Error Handler must be at the very bottom
app.use(globalErrorHandler);

export { app };

// function cors(): any {
//     throw new Error('Function not implemented.');
// }
