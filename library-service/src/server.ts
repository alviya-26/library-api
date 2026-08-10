import { app } from './app.ts';
import { AppDataSource } from './data-source.ts';
import type { Request, Response } from 'express';
import  { Logger } from './utils/Logger.ts'
import { connectKafka } from './config/kafka.ts';
import { startLoanConsumer } from './kafka/loanConsumer.ts';

// Display on the entry page
app.get('/', (req: Request, res: Response) => {
  res.send('Welcome to the Library Management API! Use /books to see the data.');
});

const PORT = process.env.PORT;

async function bootstrap() {
  try {
    // 1. Initialize PostgreSQL connection via TypeORM
    await AppDataSource.initialize()
      .then(async () => {
        Logger.info("Database connected.");

        // RUN MIGRATIONS AUTOMATICALLY ON STARTUP
        await AppDataSource.runMigrations();
        Logger.info("Migrations executed successfully.");

        // 2. Connect Kafka Producer & Consumer
        await connectKafka();

        // 3. Start listening to incoming Kafka topics
        await startLoanConsumer();

        // 4. Start HTTP Express Listener
        app.listen(PORT, () => {
          console.log(`Library Service running on http://localhost:${PORT}`);
          console.log(`Swagger Docs: http://localhost:${PORT}/docs`);
        });
      })
  } catch (error) {
    console.error("Failed to start Library Service:", error);
    process.exit(1);
  }
}

bootstrap();