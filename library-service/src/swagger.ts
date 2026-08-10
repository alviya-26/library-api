export const specs = {
  openapi: '3.0.0',
  info: {
    title: 'Library Management System API',
    version: '1.0.0',
    description: 'A Node.js TypeScript API built with TypeORM QueryBuilder, Swagger documentation, and JWT Authentication',
  },
  servers: [{ url: "http://localhost:3000" }],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
      },
    },
  },
  security: [{ bearerAuth: [] }], 
  // Define the structural paths
  paths: {
    "/auth/register": {
      post: {
        summary: "Register a new user",
        tags: ["Authentication"],
        security: [], //does not require a token
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: { email: { type: "string" }, password: { type: "string" } },
              },
            },
          },
        },
        responses: { 
          "201": { description: "Registered successfully" },
          "400": { description: "Invalid request" },
          "500": { description: "Internal Server Error."} 
        },
      },
    },
    "/auth/registerOther": {
      post: {
        tags: ["Authentication"],
        summary: "Register a non-user account with a specific role (Admin only)",
        description: "Creates an account assigned to a valid role ID.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["email", "password", "id"],
                properties: { 
                  email: { type: "string", format: "email", },
                  password: { type: "string", format: "password", },
                  id: { type: "integer", description: "Target Role ID to assign to the new account", },
                },
              },
            },
          },
        },
        responses: {
          "201": { description: "Account registered successfully" },
          "400": { description: "Bad Request - Validation error or invalid Role ID" },
          "500": { description: "Internal server error" },
        },
      },
    },
    "/auth/login": {
      post: {
        summary: "Login and receive a JWT",
        tags: ["Authentication"],
        security: [], //does not require a token
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: { email: { type: "string" }, password: { type: "string" } },
              },
            },
          },
        },
        responses: { 
          "200": { description: "Returns JWT Token" },
          "400": { description: "Invalid credentials" },
          "404": { description: "User not found" },
          "500": { description: "Internal Server Error."}
        }
      },
    },
    "/users": {
      get: {
        summary: "Retrieve a list of all users",
        tags: ["Users (Admin only)"],
        responses: { 
          "200": { description: "Retrieved all the Users" },
          "401": { description: "Unauthorized" },
          "403": { description: "Forbidden, Requires Admin privileges." },
          "404": { description: "User not found"},
          "500": { description: "Internal Server Error."}
        },
      }
    },
    "/users/{email}": {
      get: {
        summary: "Search for a specific user by email",
        description: "Looks up an individual user matching the path parameter string.",
        tags: ["Users (Admin only)"],
        parameters: [
        { name: "email", in: "path", required: true, schema: { type: "string" } }
      ],
        responses: {
          200: { description: "Target user profile successfully located." },
          401: { description: "Unauthorized." },
          403: { description: "Forbidden. Requires Admin privileges." },
          404: { description: "Target user not found." },
          500: { description: "Internal Server Error."}
        }
      }
    },
    "/users/{id}": {
      delete: {
        summary: "Delete a user account by ID",
        description: "Permanently destroys a user record in the system based on their numeric user ID.",
        tags: ["Users (Admin only)"],
        parameters: [
          {
            in: "path",
            name: "id",
            required: true,
            schema: { type: "integer" },
          }
        ],
        responses: {
          200: { description: "Account successfully deleted from the database." },
          400: { description: "Invalid request"},
          401: { description: "Unauthorized." },
          403: { description: "Forbidden. Requires Admin privileges." },
          404: { description: "Target user identity records not found." },
          500: { description: "Internal Server Error."}
        }
      }
    },
    "/books": {
      get: {
        summary: "Retrieve a list of all books",
        tags: ["Books"],
        security: [],
        parameters: [
          { name: "page", in: "query", required: true, schema: { type: "integer", default: 1 } },
          { name: "limit", in: "query", required: true, schema: { type: "integer", default: 10 } }
        ],
        responses: {
          "200": { description: "Retrieved all the Books" },
          "400": { description: "Invalid request" },
          "404": { description: "No books found on that page" },
          "500": { description: "Internal Server Error."}
        },
      },
      post: {
        summary: "Create a new book (Admin only)",
        tags: ["Books"],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: { title: { type: "string" }, author: { type: "string" }, publishedYear: { type: "integer" } },
              },
            },
          },
        },
        responses: { 
            "201": { description: "Book created successfully" }, 
            "400": { description: "Invalid request" },
            "401": { description: "Unauthorized" },
            "403": { description: "Forbidden, Requires Admin privileges." },
            "500": { description: "Internal Server Error."}
          },
      },
    },
    "/books/bulk-import": {
      post: {
        summary: "Bulk import books from a CSV file path (Admin only)",
        tags: ["Books"],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  filePath: { type: "string", description: "Absolute path to the CSV file on the server" }
                },
                required: ["filePath"]
              }
            }
          }
        },
        responses: {
          "201": { description: "Bulk book import completed" },
          "400": { description: "Invalid CSV or request body" },
          "401": { description: "Unauthorized" },
          "403": { description: "Forbidden, Requires Admin privileges." },
          "500": { description: "Internal Server Error."}
        }
      }
    },
    
    "/books/{title}": {
      post: {
        summary: "Retrieve a single book by title",
        tags: ["Books"],
        security: [],
        parameters: [
          { name: "title", in: "path", required: true, schema: { type: "string" } }
        ],
        responses: {
          "200": { description: "Book details fetched successfully" },
          "400": { description: "Invalid request" },
          "404": { description: "Book not found" },
          "500": { description: "Internal Server Error."}
        }
      },
    },
    "/books/{id}": {
      get: {
        summary: "Retrieve a single book by ID",
        tags: ["Books"],
        security: [],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "integer" } }
        ],
        responses: {
          "200": { description: "Book details fetched successfully" },
          "400": { description: "Invalid request" },
          "404": { description: "Book not found" },
          "500": { description: "Internal Server Error."}
        }
      },
      put: {
        summary: "Update an existing book by ID (Admin only)",
        tags: ["Books"],
        // Requires token, so security is not specified
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "integer" } }
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  title: { type: "string" },
                  author: { type: "string" },
                  publishedYear: { type: "integer" }
                }
              }
            }
          }
        },
        responses: {
          "200": { description: "Book updated successfully" },
          "401": { description: "Unauthorized" },
          "403": { description: "Forbidden, Requires Admin privileges." },
          "404": { description: "Book not found" },
          "500": { description: "Internal Server Error."}
        }
      },
      delete: {
        summary: "Delete a book by ID (Admin only)",
        tags: ["Books"],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: { 
          "200": { description: "Deleted" },
          "401": { description: "Unauthorized"},
          "403": { description: "Forbidden, Requires Admin privileges." },
          "404": { description: "Book not found"},
          "500": { description: "Internal Server Error."} 
        },
      },
    },
    "/loans/issue": {
      post: {
        summary: "Issue a book to a user (Admin only)",
        tags: ["Loans"],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  user_id: { type: "integer" },
                  book_id: { type: "integer" },
                  issue_date: { type: "yyyy-mm-dd" },
                  return_date: { type: "yyyy-mm-dd" }
                },
                required: ["user_id", "book_id", "issue_date", "return_date"]
              }
            }
          }
        },
        responses: {
          "201": { description: "Loan created successfully" },
          "400": { description: "Invalid request" },
          "401": { description: "Unauthorized" },
          "403": { description: "Forbidden, Requires Admin privileges." },
          "500": { description: "Internal Server Error."}
        }
      }
    },
    "/loans/my-loans": {
      get: {
        summary: "Retrieve loans for the authenticated user (User only)",
        tags: ["Loans"],
        responses: {
          "200": { description: "List of user's loans" },
          "400": { description: "Invalid request" },
          "401": { description: "Unauthorized" },
          "500": { description: "Internal Server Error."}
        }
      }
    },
    "/loans/{id}": {
      get: {
        summary: "Retrieve an issued loan by ID (Admin only)",
        tags: ["Loans"],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "integer" } }
        ],
        responses: {
          "200": { description: "Issued loan retrieved successfully" },
          "401": { description: "Unauthorized" },
          "403": { description: "Forbidden, Requires Admin privileges." },
          "404": { description: "Issued loan not found" },
          "500": { description: "Internal Server Error."}
        }
      }
    },
    "/loans/return/{id}": {
      post: {
        summary: "Return an issued book (Admin only)",
        description:
          "Updates return_date. If returned past due_date, emits 'loan.overdue' to Kafka. Payment Service consumes it, creates a Due, and fires 'due.created' to asynchronously set `due_id` on this Loan.",
        tags: ["Loans"],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "integer" } },
        ],
        responses: {
          "200": {
            description: "Book returned successfully. If overdue, fine creation has been queued via Kafka.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Loan" },
              },
            },
          },
          "400": { description: "Invalid request" },
          "401": { description: "Unauthorized" },
          "403": { description: "Forbidden, Requires Admin privileges." },
          "404": { description: "Issued loan not found or already returned" },
          "500": { description: "Internal Server Error." },
        },
      },
    },
    "/loans/{id}/pay-due": {
    post: {
      summary: "Pay loan fine (Proxy to Payment Service)",
      description: "Executes HTTP call to Payment Service with retry/circuit-breaker logic.",
      tags: ["Library - Loans"],
      security: [{ bearerAuth: [] }],
      parameters: [
        {
          in: "path",
          name: "id",
          required: true,
          schema: { type: "integer" },
          example: 12
        }
      ],
      responses: {
        "200": {
          description: "Payment request sent to Payment Service",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  success: { type: "boolean", example: true },
                  message: { type: "string", example: "Payment request sent successfully. Loan will close upon event confirmation." },
                  data: { $ref: "#/components/schemas/Loan" }
                }
              }
            }
          }
        },
        "400": { description: "Loan not awaiting payment or due_id not attached yet" },
        "403": { description: "Forbidden - You do not own this loan" },
        "404": { description: "Loan not found" },
        "503": { description: "Payment Service unavailable (Circuit Breaker OPEN)" }
      }
    }
  },
    "/roles": {
      post: {
        summary: "Create a new role (Admin only)",
        tags: ["Roles"],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  role_name: { type: "string" },
                  description: { type: "string" }
                },
                required: ["role_name"]
              }
            }
          }
        },
        responses: {
          "201": { description: "Role created successfully" },
          "400": { description: "Invalid request" },
          "401": { description: "Unauthorized" },
          "403": { description: "Forbidden" }
        }
      }
    }
  },
};

