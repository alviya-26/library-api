import "reflect-metadata";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import walletRoutes from "./routes/walletRoutes.js";
import dueRoutes from "./routes/dueRoutes.js";
import swaggerUi from "swagger-ui-express";
import { swaggerSpec } from "./swagger/swagger.js";
import { globalErrorHandler } from "./middlewares/errorHandler.js";

const app = express();

app.use(cors());
app.use(helmet());
app.use(express.json());

// Serve Centralized Swagger UI
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Endpoints
app.use("/api/v1/wallets", walletRoutes);
app.use("/api/v1/dues", dueRoutes);

app.use(globalErrorHandler)

export default app;

