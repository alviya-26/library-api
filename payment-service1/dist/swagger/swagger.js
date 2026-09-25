import swaggerJsdoc from "swagger-jsdoc";
/**
 * @openapi
 * components:
 *   schemas:
 *     Wallet:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *           example: "c395b0a3-2391-419b-b6d8-21d4d3d2e3e1"
 *         user_id:
 *           type: string
 *           format: uuid
 *           example: "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11"
 *         balance:
 *           type: number
 *           example: 150.50
 *         status:
 *           type: string
 *           enum: [ACTIVE, PASSIVE]
 *           example: "ACTIVE"
 *         version:
 *           type: integer
 *           example: 1
 *         date_of_creation:
 *           type: string
 *           format: date-time
 *         date_of_last_update:
 *           type: string
 *           format: date-time
 *         created_at:
 *           type: string
 *           format: date-time
 *         updated_at:
 *           type: string
 *           format: date-time
 *
 *     Due:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *           example: "7c9e6679-7425-40de-944b-e07fc1f90ae7"
 *         user_id:
 *           type: string
 *           format: uuid
 *           example: "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11"
 *         loan_id:
 *           type: string
 *           format: uuid
 *           example: "b1f8c889-1d22-4fe0-8803-010e64c39121"
 *         amount:
 *           type: number
 *           example: 250.00
 *         status:
 *           type: string
 *           enum: [YET_TO_PAY, PAID, ERROR]
 *           example: "YET_TO_PAY"
 *         issued_by:
 *           type: string
 *           format: uuid
 *           example: "f47ac10b-58cc-4372-a567-0e02b2c3d479"
 *         date_of_creation:
 *           type: string
 *           format: date-time
 *         date_of_payment:
 *           type: string
 *           format: date-time
 *           nullable: true
 *
 *     ApiResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *           example: "Operation completed successfully"
 *         data:
 *           type: object
 *
 *     ErrorResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: false
 *         message:
 *           type: string
 *           example: "Error message describing failure"
 *         errors:
 *           type: array
 *           items:
 *             type: object
 *           example: []
 */
/**
 * @openapi
 * /api/v1/wallets:
 *   post:
 *     summary: Create a new wallet
 *     tags: [Wallets]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [user_id]
 *             properties:
 *               user_id:
 *                 type: string
 *                 format: uuid
 *                 example: "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11"
 *     responses:
 *       201:
 *         description: Wallet created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       400:
 *         description: Wallet already exists or invalid request
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *   get:
 *     summary: Retrieve all wallets
 *     tags: [Wallets]
 *     responses:
 *       200:
 *         description: List of all wallets
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *
 * /api/v1/wallets/{id}:
 *   get:
 *     summary: Get wallet by ID
 *     tags: [Wallets]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Wallet found
 *       404:
 *         description: Wallet not found
 *   put:
 *     summary: Update wallet details
 *     tags: [Wallets]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [ACTIVE, PASSIVE]
 *     responses:
 *       200:
 *         description: Wallet updated
 *   delete:
 *     summary: Soft delete wallet
 *     tags: [Wallets]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Wallet deleted
 *
 * /api/v1/wallets/user/{userId}:
 *   get:
 *     summary: Get wallet by User ID
 *     tags: [Wallets]
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Wallet found
 *       404:
 *         description: Wallet not found
 *
 * /api/v1/wallets/{id}/credit:
 *   patch:
 *     summary: Credit balance to wallet
 *     tags: [Wallets]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [amount]
 *             properties:
 *               amount:
 *                 type: number
 *                 example: 100.00
 *     responses:
 *       200:
 *         description: Wallet credited successfully
 *       400:
 *         description: Optimistic lock failure or invalid input
 *
 * /api/v1/wallets/{id}/debit:
 *   patch:
 *     summary: Debit balance from wallet
 *     tags: [Wallets]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [amount]
 *             properties:
 *               amount:
 *                 type: number
 *                 example: 50.00
 *     responses:
 *       200:
 *         description: Wallet debited successfully
 *       400:
 *         description: Insufficient funds or invalid input
 *
 * /api/v1/wallets/{id}/balance:
 *   get:
 *     summary: Check wallet balance
 *     tags: [Wallets]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Wallet balance returned
 */
/**
 * @openapi
 * /api/v1/dues:
 *   post:
 *     summary: Create a new due
 *     tags: [Dues]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [user_id, loan_id, amount, issued_by]
 *             properties:
 *               user_id:
 *                 type: string
 *                 format: uuid
 *               loan_id:
 *                 type: string
 *                 format: uuid
 *               amount:
 *                 type: number
 *                 example: 200.00
 *               issued_by:
 *                 type: string
 *                 format: uuid
 *     responses:
 *       201:
 *         description: Due created
 *   get:
 *     summary: Get all dues
 *     tags: [Dues]
 *     responses:
 *       200:
 *         description: List of dues
 *
 * /api/v1/dues/{id}:
 *   get:
 *     summary: Get due by ID
 *     tags: [Dues]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Due details
 *       404:
 *         description: Due not found
 *   put:
 *     summary: Update due
 *     tags: [Dues]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Due updated
 *   delete:
 *     summary: Soft delete due
 *     tags: [Dues]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Due deleted
 *
 * /api/v1/dues/user/{userId}:
 *   get:
 *     summary: Get dues by User ID
 *     tags: [Dues]
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: List of dues for user
 *
 * /api/v1/dues/loan/{loanId}:
 *   get:
 *     summary: Get dues by Loan ID
 *     tags: [Dues]
 *     parameters:
 *       - in: path
 *         name: loanId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: List of dues for loan
 *
 * /api/v1/dues/status/{status}:
 *   get:
 *     summary: Get dues by Status
 *     tags: [Dues]
 *     parameters:
 *       - in: path
 *         name: status
 *         required: true
 *         schema:
 *           type: string
 *           enum: [YET_TO_PAY, PAID, ERROR]
 *     responses:
 *       200:
 *         description: Filtered dues list
 *
 * /api/v1/dues/{id}/pay:
 *   patch:
 *     summary: Mark due as PAID
 *     tags: [Dues]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Due status updated to PAID
 *
 * /api/v1/dues/{id}/error:
 *   patch:
 *     summary: Mark due as ERROR
 *     tags: [Dues]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Due status updated to ERROR
 */
const options = {
    definition: {
        openapi: "3.0.0",
        info: {
            title: "Payment Microservice API",
            version: "1.0.0",
            description: "Centralized OpenAPI documentation using JSDoc in TypeScript",
        },
        servers: [
            {
                url: "http://localhost:3001",
                description: "Development Server",
            },
        ],
    },
    // Points directly to this file so swagger-jsdoc parses all annotations above
    apis: ["./src/swagger/swagger.ts", "./dist/swagger/swagger.js"],
};
export const swaggerSpec = swaggerJsdoc(options);
