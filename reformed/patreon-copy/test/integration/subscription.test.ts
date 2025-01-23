import {beforeEach, beforeAll, describe, expect, it} from "vitest";
import request from "../request";
import {Community} from "../../src/persistence/models/community.model";
import {User} from "../../src/persistence/models/user.model";
import {Subscription} from "../../src/persistence/models/subscription.model";

describe("Subscription API Integration Tests", () => {
    let testUser;
    let testCommunity;
    let testSubscription;

    beforeEach(async () => {
        testUser = await User.create({
            email: "test@example.com",
            name: "testuser"
        });

        testCommunity = await Community.create({
            name: "Test Community",
            description: "Test Description"
        });

        testSubscription = await Subscription.create({
            user: testUser._id,
            community: testCommunity._id,
            status: "active",
            startedAt: new Date(),
            expiresAt: new Date(Date.now() + 30*24*60*60*1000)
        });
    });

    describe("GET /subscriptions", () => {
        it("should return all subscriptions", async () => {
            const res = await request.get("/subscriptions");
            expect(res.status).toBe(200);
            expect(Array.isArray(res.body)).toBe(true);
            expect(res.body.length).toBeGreaterThan(0);
        });
    });

    describe("POST /check-access", () => {
        it("should return true for user with active subscription", async () => {
            const res = await request.post("/check-access").send({
                email: testUser.email,
                communityId: testCommunity._id
            });
            expect(res.status).toBe(200);
            expect(res.body.hasAccess).toBe(true);
        });

        it("should return false for user without subscription", async () => {
            const res = await request.post("/check-access").send({
                email: "nosubscription@example.com",
                communityId: testCommunity._id
            });
            expect(res.status).toBe(404);
        });

        it("should return 404 when community not found", async () => {
            const res = await request.post("/check-access").send({
                email: testUser.email,
                communityId: "000000000000000000000000"
            });
            expect(res.status).toBe(404);
        });
    });

    describe("POST /subscriptions", () => {
        it("should create new subscription successfully", async () => {
            const subscriptionData = {
                email: testUser.email,
                communityId: testCommunity._id,
                months: 1
            };
            const res = await request.post("/subscriptions").send(subscriptionData);
            expect(res.status).toBe(201);
            expect(res.body.user).toBe(testUser._id.toString());
            expect(res.body.community).toBe(testCommunity._id.toString());
        });

        it("should return 404 for non-existent user", async () => {
            const res = await request.post("/subscriptions").send({
                email: "nonexistent@example.com",
                communityId: testCommunity._id,
                months: 1
            });
            expect(res.status).toBe(404);
        });
    });

    describe("POST /subscriptions/user", () => {
        it("should return user communities when authenticated", async () => {
            const res = await request
                .post("/subscriptions/user")
                .set("Authorization", "Bearer valid_token")
                .send({ email: testUser.email });
            expect(res.status).toBe(200);
            expect(Array.isArray(res.body)).toBe(true);
        });

        it("should return 401 when not authenticated", async () => {
            const res = await request
                .post("/subscriptions/user")
                .send({ email: testUser.email });
            expect(res.status).toBe(401);
        });

    });
});
