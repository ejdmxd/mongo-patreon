import {beforeEach, describe, expect, it} from "vitest";
import request from "../request";
import {Community} from "../../src/persistence/models/community.model";
import {User} from "../../src/persistence/models/user.model";

describe('Subscription API', () => {
    describe('POST /subscriptions', () => {
        it('returns 201 for valid data', async () => {
            const testUser = await User.create({
                username: 'Test User',
                email: 'test@test.cz',
                password: 'zdravim',
            });

            const testCommunity = await Community.create({
                name: 'Test Community',
                description: 'This is a test community.',
                admins: [testUser._id],
                price: 50,
            });

            const res = await request
                .post('/subscriptions')
                .send({
                    userId: testUser._id,
                    communityId: testCommunity._id,
                    startedAt: new Date().toISOString(),
                    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // +7 days
                });
            expect(res.status).toBe(201);
            expect(res.body.status).toBe('active');
        });

        it('returns 404 if the user does not exist', async () => {

            const testUser = await User.create({
                username: 'Test User',
                email: 'test@test.cz',
                password: 'zdravim',
            });

            const testCommunity = await Community.create({
                name: 'Test Community',
                description: 'This is a test community.',
                admins: [testUser._id],
                price: 50,
            });

            const res = await request
                .post('/subscriptions')
                .send({
                    userId: '000000000000000000000000',
                    communityId: testCommunity._id,
                    startedAt: new Date().toISOString(),
                    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
                });
            expect(res.status).toBe(404);
        });

        it('returns 404 if the community does not exist', async () => {
            const testUser = await User.create({
                username: 'Test User',
                email: 'test@test.cz',
                password: 'zdravim',
            });
            const res = await request
                .post('/subscriptions')
                .send({
                    userId: testUser._id,
                    communityId: '000000000000000000000000',
                    startedAt: new Date().toISOString(),
                    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
                });
            expect(res.status).toBe(404);
        });
    });
});
