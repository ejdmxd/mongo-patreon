import {beforeEach, describe, expect, it} from "vitest";
import request from "../request";
import {User} from "../../src/persistence/models/user.model";

describe('User API', () => {
    describe('GET /users/:userId/subscriptions', () => {
        it('returns 200 with a list of subscriptions for a valid user', async () => {
            const testUser = await User.create({
                username: 'Test User',
                email: 'test@test.cz',
                password: 'zdravim',
            });
            const userId = testUser._id;
            const res = await request.get(`/users/${userId}/subscriptions`);
            expect(res.status).toBe(200);
            expect(Array.isArray(res.body)).toBe(true);
        });

        it('returns 404 if the user does not exist', async () => {
            const userId = '000000000000000000000000';
            const res = await request.get(`/users/${userId}/subscriptions`);
            expect(res.status).toBe(404);
        });
    });


    describe('POST /users', () => {
        it('returns 201 for valid data', async () => {
            const res = await request.post('/users').send({
                username: 'NewUser',
                email: 'newuser@example.com',
                password: 'securepassword',
            });
            expect(res.status).toBe(201);
            expect(res.body.username).toBe('NewUser');
        });

        it('returns 400 for missing required fields', async () => {
            const res = await request.post('/users').send({
                email: 'newuser@example.com',
            });
            expect(res.status).toBe(400);
        });
    });
});
