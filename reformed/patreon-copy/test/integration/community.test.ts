import {Community} from "../../src/persistence/models/community.model";
import {beforeEach, describe, expect, it} from "vitest";
import request from "../request";
import {User} from "../../src/persistence/models/user.model";


describe("Community API Integration Tests", () => {
    let testCommunity;
    let testUser;

    beforeEach(async () => {
        testUser = await User.create({
            name: "TestUser",
            email: "test@example.com",
            roles: []
        });

        testCommunity = await Community.create({
            name: "Test Community",
            description: "Test Description",
            admins: [testUser._id]
        });
    });

    describe("POST /communities/:id/posts", () => {
        it("should create a post in community when authenticated", async () => {
            const post = { content: "Test post content" };
            const res = await request
                .post(`/communities/${testCommunity._id}/posts`)
                .set("Authorization", "Bearer valid_token")
                .send(post);
            expect(res.status).toBe(201);
            expect(res.body.content).toBe(post.content);
        });

        it("should return 401 when creating post without authentication", async () => {
            const res = await request
                .post(`/communities/${testCommunity._id}/posts`)
                .send({ content: "Test post" });
            expect(res.status).toBe(401);
        });
    });

    describe("GET /communities", () => {
        it("should return all communities", async () => {
            const res = await request.get("/communities");
            expect(res.status).toBe(200);
            expect(Array.isArray(res.body)).toBe(true);
            expect(res.body.length).toBeGreaterThan(0);
        });
    });

    describe("GET /communities/:id", () => {
        it("should return community by id", async () => {
            const res = await request.get(`/communities/${testCommunity._id}`);
            expect(res.status).toBe(200);
            expect(res.body._id).toBe(testCommunity._id.toString());
        });

        it("should return 404 for non-existent community", async () => {
            const res = await request.get("/communities/000000000000000000000000");
            expect(res.status).toBe(404);
        });
    });



    describe("GET /communities/users/:id", () => {
        it("should return active users for community", async () => {
            const res = await request.get(`/communities/users/${testCommunity._id}`);
            expect(res.status).toBe(200);
            expect(Array.isArray(res.body)).toBe(true);
        });
    });

    describe("GET /communities/subscriptions/:id", () => {
        it("should return community subscriptions", async () => {
            const res = await request.get(`/communities/subscriptions/${testCommunity._id}`);
            expect(res.status).toBe(200);
            expect(Array.isArray(res.body)).toBe(true);
        });
    });



    describe("POST /communities/:communityId/report", () => {


        it("should return 401 when generating report without authentication", async () => {
            const res = await request.post(`/communities/${testCommunity._id}/report`);
            expect(res.status).toBe(401);
        });
    });
});
