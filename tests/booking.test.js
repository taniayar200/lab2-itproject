import { describe, it, expect, vi, beforeEach } from 'vitest';
import { BookingService } from '../src/bookingService.js';

describe('BookingService - Business Logic (Unit Tests)', () => {
    let bookingService;
    let mockDb;

    beforeEach(() => {
        // Створюємо Mock бази даних
        mockDb = {
            getUser: vi.fn(),
            getActiveUserBookings: vi.fn(),
            getBookingByDeskAndDate: vi.fn(),
            getBookingById: vi.fn(),
            saveBooking: vi.fn(),
            updateBookingStatus: vi.fn()
        };
        bookingService = new BookingService(mockDb);
    });

    it('1. Успішне бронювання місця (Pending статус)', () => {
        mockDb.getUser.mockReturnValue({ id: 1, role: 'user', status: 'active' });
        mockDb.getActiveUserBookings.mockReturnValue([]);
        mockDb.getBookingByDeskAndDate.mockReturnValue(undefined); // Місце вільне
        mockDb.saveBooking.mockImplementation(data => ({ ...data, id: 100 }));

        const result = bookingService.bookDesk(1, 'Desk-A', '2030-01-01');
        
        expect(result.status).toBe('pending');
        expect(mockDb.saveBooking).toHaveBeenCalled();
    });

    it('2. Блокування створення для Banned користувачів', () => {
        mockDb.getUser.mockReturnValue({ id: 3, role: 'user', status: 'banned' });

        expect(() => bookingService.bookDesk(3, 'Desk-A', '2030-01-01'))
            .toThrow('Акаунт заблоковано');
    });

    it('3. Помилка при спробі забронювати минулу дату', () => {
        mockDb.getUser.mockReturnValue({ id: 1, role: 'user', status: 'active' });

        expect(() => bookingService.bookDesk(1, 'Desk-A', '2000-01-01'))
            .toThrow('Невірна дата бронювання');
    });

    it('4. Перевірка ліміту бронювань для звичайного користувача', () => {
        mockDb.getUser.mockReturnValue({ id: 1, role: 'user', status: 'active' });
        mockDb.getActiveUserBookings.mockReturnValue([{}, {}, {}]); // Вже є 3 бронювання

        expect(() => bookingService.bookDesk(1, 'Desk-A', '2030-01-01'))
            .toThrow('Перевищено ліміт бронювань');
    });

    it('5. Конфлікт дат: місце вже зайняте', () => {
        mockDb.getUser.mockReturnValue({ id: 1, role: 'user', status: 'active' });
        mockDb.getActiveUserBookings.mockReturnValue([]);
        mockDb.getBookingByDeskAndDate.mockReturnValue({ id: 99 }); // Хтось вже зайняв

        expect(() => bookingService.bookDesk(1, 'Desk-A', '2030-01-01'))
            .toThrow('Місце вже зайняте на цю дату');
    });

    it('6. Скасування свого бронювання успішне', () => {
        mockDb.getUser.mockReturnValue({ id: 1, role: 'user' });
        mockDb.getBookingById.mockReturnValue({ id: 100, userId: 1 });

        const result = bookingService.cancelBooking(1, 100);
        expect(result).toBe('Бронювання успішно скасовано');
        expect(mockDb.updateBookingStatus).toHaveBeenCalledWith(100, 'cancelled');
    });

    it('7. Заборона скасування чужого бронювання (якщо не адмін)', () => {
        mockDb.getUser.mockReturnValue({ id: 1, role: 'user' });
        mockDb.getBookingById.mockReturnValue({ id: 100, userId: 2 }); // Бронь іншого юзера

        expect(() => bookingService.cancelBooking(1, 100))
            .toThrow('Немає прав для скасування цього бронювання');
    });

    it('8. Адмін може скасувати чуже бронювання', () => {
        mockDb.getUser.mockReturnValue({ id: 2, role: 'admin' });
        mockDb.getBookingById.mockReturnValue({ id: 100, userId: 1 });

        const result = bookingService.cancelBooking(2, 100);
        expect(result).toBe('Бронювання успішно скасовано');
    });
});