
require("dotenv").config();

const request = require("supertest");
const jwt = require("jsonwebtoken");

const app = require("../src/server");
const { pool, initDb } = require("../src/db");

let token;
let testEmail;

beforeAll(async () => {
    await initDb();

    token = jwt.sign(
        { id: 1, role: "admin" },
        process.env.JWT_SECRET,
        { expiresIn: "1h" }
    );
});

afterAll(async () => {
    if (testEmail) {
        await pool.query(
            "DELETE FROM users WHERE email = $1",
            [testEmail]
        );
    }

    await pool.end();
});

describe("POST /users Integration Test", () => {

    test("should create user and save it in PostgreSQL", async () => {

        testEmail = `test${Date.now()}@example.com`;

        const response = await request(app)
            .post("/users")
            .set("Authorization", `Bearer ${token}`)
            .send({
                name: "Test Student",
                email: testEmail
            });

        expect(response.status).toBe(201);

        expect(response.body.message).toBe(
            "User created successfully"
        );

        expect(response.body.user.name).toBe("Test Student");

        const result = await pool.query(
            "SELECT * FROM users WHERE email = $1",
            [testEmail]
        );

        expect(result.rows.length).toBe(1);

        expect(result.rows[0].email).toBe(testEmail);
    });

});
