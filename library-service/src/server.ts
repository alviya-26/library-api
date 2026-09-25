import client from "prom-client";
import type { Request, Response } from 'express';
import { app } from './app.ts';
import { AppDataSource } from './data-source.ts';
import  { Logger } from './utils/Logger.ts'
import { connectKafka } from './config/kafka.ts';
import { startLoanConsumer } from './kafka/loanConsumer.ts';

client.collectDefaultMetrics({ register: client.register });

app.get("/metrics", async (req: Request, res: Response) => {
  try {
    res.set("Content-Type", client.register.contentType);
    res.end(await client.register.metrics());
  } catch (err) {
    Logger.error("Metrics endpoint failed", err);
    res.status(500).end(err);
  }
});


// Display on the entry page
app.get('/', (req: Request, res: Response) => {
  res.send('Welcome to the Library Management API! Use /books to see the data.');
});

const PORT = process.env.PORT;

async function bootstrap() {
  try {
    // Initialize PostgreSQL connection via TypeORM
    await AppDataSource.initialize()
      .then(async () => {
        Logger.info("Database connected.");

        // RUN MIGRATIONS AUTOMATICALLY ON STARTUP
        await AppDataSource.runMigrations();
        Logger.info("Migrations executed successfully.");

        // Connect Kafka Producer & Consumer
        await connectKafka();

        // Start listening to incoming Kafka topics
        await startLoanConsumer();

        // Start HTTP Express Listener
        const server = app.listen(PORT, () => {
          Logger.info(`Library Service running on http://localhost:${PORT}`);
          Logger.info(`Swagger Docs: http://localhost:${PORT}/docs`);
          // console.log('maxConnections:', server.maxConnections);
        });

        // // Show the current connection count
        // setInterval(() => {
        //   server.getConnections((err, count) => {
        //     if (!err) {
        //         console.log('Active connections:', count);
        //     }
        //   });
        // }, 1000);
      })
  } catch (error) {
    Logger.error("Failed to start Library Service", error);
    process.exit(1);
  }
}

bootstrap();