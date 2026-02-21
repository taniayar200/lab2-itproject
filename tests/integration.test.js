const request = require('supertest');
const app = require('../src/server'); 

describe('Integration Tests for Booking API', () => {
    test('POST /bookings має повертати статус 201', async () => {
        const res = await request(app)
            .post('/bookings')
            .send({ userId: 1, date: '2026-12-01' });

        expect(res.statusCode).toBe(201);
        expect(res.body).toHaveProperty('id');
        expect(res.body.status).toBe('pending');
    });
});