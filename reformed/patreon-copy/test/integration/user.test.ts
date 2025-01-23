import { describe, it, beforeEach, expect } from "vitest";
import request from "../request";
import { User } from "../../src/persistence/models/user.model";

describe("User API Integration Tests", () => {
    let testUser;

    beforeEach(async () => {
        testUser = await User.create({
            name: "TestUser",
            email: "test@example.com",
            roles: []
        });
    });

    describe("GET /users/search", () => {
        it("should return 200 and matching users when searching with valid query", async () => {
            const res = await request.get("/users/search").query({ query: "Test" });
            expect(res.status).toBe(200);
            expect(Array.isArray(res.body)).toBe(true);
            expect(res.body[0].name).toContain("Test");
        });

        it("should return empty array when no users match search query", async () => {
            const res = await request.get("/users/search").query({ query: "NonExistent" });
            expect(res.status).toBe(200);
            expect(res.body).toEqual([]);
        });

        it("should return 400 when search query is missing", async () => {
            const res = await request.get("/users/search");
            expect(res.status).toBe(400);
        });
    });

    describe("GET /users", () => {
        it("should return 200 and list of all users", async () => {
            const res = await request.get("/users");
            expect(res.status).toBe(200);
            expect(Array.isArray(res.body)).toBe(true);
            expect(res.body.length).toBeGreaterThan(0);
        });
    });

    describe("GET /users/me/reservations", () => {
        it("should return 401 for unauthenticated request", async () => {
            const res = await request.get("/users/me/reservations");
            expect(res.status).toBe(401);
        });
    });
});
