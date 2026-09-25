import { DataSource } from "typeorm";
import dotenv from "dotenv";
import { Wallet } from "./entities/Wallet.js";
import { Due } from "./entities/Due.js";
import { OutboxEvent } from "./entities/OutboxEvent.js";
dotenv.config();
export const AppDataSource = new DataSource({
    type: "postgres",
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT || "5432"),
    username: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
    synchronize: false,
    logging: process.env.NODE_ENV === "development",
    entities: [Wallet, Due, OutboxEvent],
    migrations: ["./src/migrations/*.ts"],
});
