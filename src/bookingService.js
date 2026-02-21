export class BookingService {
    constructor(database) {
        this.db = database;
        this.BOOKING_LIMIT = 3; // Максимум активних бронювань для user
    }

    bookDesk(userId, deskId, date) {
        const user = this.db.getUser(userId);
        if (!user) throw new Error('Користувача не знайдено');
        if (user.status === 'banned') throw new Error('Акаунт заблоковано');

        // Перевірка дати (не можна бронювати в минулому)
        const today = new Date();
        today.setHours(0, 0, 0, 0);
    if (new Date(date) < today) throw new Error('Невірна дата бронювання');

        // Перевірка ліміту для звичайних користувачів
        if (user.role !== 'admin') {
            const activeBookings = this.db.getActiveUserBookings(userId);
            if (activeBookings.length >= this.BOOKING_LIMIT) {
                throw new Error('Перевищено ліміт бронювань');
            }
        }

        // Перевірка конфлікту (чи не зайняте місце)
        const conflict = this.db.getBookingByDeskAndDate(deskId, date);
        if (conflict) throw new Error('Місце вже зайняте на цю дату');

        return this.db.saveBooking({
            userId,
            deskId,
            date,
            status: 'pending' // Статус за замовчуванням
        });
    }

    cancelBooking(requesterId, bookingId) {
        const requester = this.db.getUser(requesterId);
        const booking = this.db.getBookingById(bookingId);

        if (!requester) throw new Error('Користувача не знайдено');
        if (!booking) throw new Error('Бронювання не знайдено');

        // Авторизація: скасувати може або власник, або адмін
        if (booking.userId !== requesterId && requester.role !== 'admin') {
            throw new Error('Немає прав для скасування цього бронювання');
        }

        this.db.updateBookingStatus(bookingId, 'cancelled');
        return 'Бронювання успішно скасовано';
    }
}