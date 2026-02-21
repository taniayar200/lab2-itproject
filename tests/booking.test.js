const bookingService = require('../src/bookingService');
const db = require('../src/database'); // Виправили шлях тут!

// Виправили шлях і тут!
jest.mock('../src/database', () => ({
    getUserById: jest.fn(),
    getBookings: jest.fn(),
    addBooking: jest.fn()
}));

describe('BookingService Unit Tests', () => {
    
    beforeEach(() => {
        jest.clearAllMocks();
    });

    test('успішно створює бронювання для активного юзера', () => {
        db.getUserById.mockReturnValue({ id: 1, active: true });
        db.getBookings.mockReturnValue([]); 

        const futureDate = new Date();
        futureDate.setDate(futureDate.getDate() + 5); 

        const result = bookingService.createBooking(1, futureDate.toISOString());

        expect(result.userId).toBe(1);
        expect(result.status).toBe('pending');
        expect(db.addBooking).toHaveBeenCalledWith(result); 
    });

    test('викидає помилку, якщо юзера не знайдено', () => {
        db.getUserById.mockReturnValue(null); 

        expect(() => {
            bookingService.createBooking(99, '2026-12-01');
        }).toThrow("User not found");
    });

    test('викидає помилку, якщо юзер неактивний', () => {
        db.getUserById.mockReturnValue({ id: 2, active: false }); 

        expect(() => {
            const futureDate = new Date();
            futureDate.setDate(futureDate.getDate() + 5);
            bookingService.createBooking(2, futureDate.toISOString());
        }).toThrow("User is inactive");
    });

    test('викидає помилку при спробі забронювати минулу дату', () => {
        db.getUserById.mockReturnValue({ id: 1, active: true });
        
        expect(() => {
            bookingService.createBooking(1, '2020-01-01');
        }).toThrow("Cannot book past date");
    });

    test('викидає помилку, якщо перевищено ліміт бронювань (3 або більше)', () => {
        db.getUserById.mockReturnValue({ id: 1, active: true });
        db.getBookings.mockReturnValue([
            { userId: 1, status: 'pending' },
            { userId: 1, status: 'confirmed' },
            { userId: 1, status: 'pending' }
        ]);

        const futureDate = new Date();
        futureDate.setDate(futureDate.getDate() + 5);

        expect(() => {
            bookingService.createBooking(1, futureDate.toISOString());
        }).toThrow("Booking limit exceeded");
    });

    test('викидає помилку, якщо слот вже зайнятий (конфлікт дат)', () => {
        db.getUserById.mockReturnValue({ id: 1, active: true });
        
        const targetDate = new Date();
        targetDate.setDate(targetDate.getDate() + 5);
        const dateString = targetDate.toISOString();

        db.getBookings.mockReturnValue([
            { date: dateString, status: 'confirmed' }
        ]);

        expect(() => {
            bookingService.createBooking(1, dateString);
        }).toThrow("Slot already booked");
    });

    test('успішно підтверджує бронювання адміністратором', () => {
        const mockBooking = { id: 123, status: 'pending' };
        db.getBookings.mockReturnValue([mockBooking]);

        const result = bookingService.confirmBooking(123, 'admin');

        expect(result.status).toBe('confirmed');
    });

    test('забороняє підтвердження звичайним користувачам (не admin)', () => {
        expect(() => {
            bookingService.confirmBooking(123, 'student');
        }).toThrow("Unauthorized");
    });
});