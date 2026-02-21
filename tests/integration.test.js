import { describe, it, expect, beforeEach } from 'vitest';
import { FakeDB } from '../src/database.js';
import { BookingService } from '../src/bookingService.js';

describe('Integration Tests: DB + BookingService', () => {
    let db, service;

    beforeEach(() => {
        db = new FakeDB();
        service = new BookingService(db);
    });

    it('Повний цикл: від створення до скасування зі зміною статусів', () => {
        // 1. Користувач (ID: 1) бронює місце
        const booking = service.bookDesk(1, 'OpenSpace-1', '2030-05-05');
        expect(booking.status).toBe('pending');
        expect(db.bookings.length).toBe(1);

        // 2. Скасування бронювання
        service.cancelBooking(1, booking.id);
        
        // 3. Перевірка статусу в базі
        const updatedBooking = db.getBookingById(booking.id);
        expect(updatedBooking.status).toBe('cancelled');
        
        // 4. Перевірка, що ліміт звільнився
        const active = db.getActiveUserBookings(1);
        expect(active.length).toBe(0);
    });
});