import {Community} from "../../src/persistence/models/community.model";
import {beforeEach, describe, expect, it} from "vitest";
import request from "../request";
import {User} from "../../src/persistence/models/user.model";


describe('Community API', () => {
    beforeEach(async () => {
        const testUser = await User.create({
            username: 'Test User',
            email: 'test@test.cz',
            password: 'zdravim',
        });
        await new Community({
            name: 'Test Community',
            description: 'This is a test community.',
            admins: [testUser._id],
            price: 50,
        }).save();
    });

    describe('POST /communities', () => {
        it('returns 201 for valid data', async () => {
            const admin = await User.findOne({ username: 'Test User' });
            const res = await request
                .post('/communities')
                .send({
                    name: 'New Community',
                    description: 'Another test community',
                    admins: [admin._id],
                    price: 0,
                });
            expect(res.status).toBe(201);
            expect(res.body.name).toBe('New Community');
        })

        it('returns 409 for nonexistent admin', async () => {
            const res = await request
                .post('/communities')
                .send({
                    name: 'New Community',
                    description: 'Another test community',
                    admins: ['123456789012345678901234'],
                    price: 0,
                });
            expect(res.status).toBe(409);
        });

        it('returns 400 for missing required fields', async () => {
            const res = await request
                .post('/communities')
                .send({
                    description: 'Missing name and admins',
                });
            expect(res.status).toBe(400);
        });
    });

    describe('PUT /communities/:id', () => {
        it('returns 200 for valid update', async () => {
            const community = await Community.findOne({ name: 'Test Community' });
            const res = await request
                .put(`/communities/${community._id}`)
                .send({
                    name: 'Updated Community Name',
                    description: 'Another test community',
                    admins: ['123456789012345678901234'],
                    price: 0,});
            expect(res.status).toBe(202);
            expect(res.body.name).toBe('Updated Community Name');
        });

        it('returns 404 for non-existent community', async () => {
            const res = await request
                .put('/communities/000000000000000000000000')
                .send({ name: 'Updated Community Name',
                    description: 'Another test community',
                    admins: ['123456789012345678901234'],
                    price: 0,});
            expect(res.status).toBe(404);
        });
    });

    describe('DELETE /communities/:id', () => {
        it('returns 200 for successful delete', async () => {
            const community = await Community.findOne({ name: 'Test Community' });
            const res = await request.delete(`/communities/${community._id}`);
            expect(res.status).toBe(204);
        });

        it('returns 404 for non-existent community', async () => {
            const res = await request.delete('/communities/000000000000000000000000');
            expect(res.status).toBe(404);
        });
    });

    describe('GET /communities', () => {
        it('returns 200 with a list of communities', async () => {
            const res = await request.get('/communities');
            expect(res.status).toBe(200);
            expect(res.body).toHaveLength(1);
            expect(res.body[0].name).toBe('Test Community');
        });
    });

    describe('GET /communities/:id/active-users', () => {
        it('returns 200 with a list of active users for a valid community', async () => {
            const community = await Community.findOne({ name: 'Test Community' });
            const res = await request.get(`/communities/users/${community._id}`);
            expect(res.status).toBe(200);
            expect(Array.isArray(res.body)).toBe(true);
        });

        it('returns 404 if the community does not exist', async () => {
            const res = await request.get('/communities/users/000000000000000000000000');
            expect(res.status).toBe(404);
        });
    });
});


