export class FakeDB {
    constructor() {
        this.users = [
            { id: 1, name: 'Таня', role: 'user', status: 'active' },
            { id: 2, name: 'Адмін', role: 'admin', status: 'active' },
            { id: 3, name: 'Іван', role: 'user', status: 'banned' }
        ];
        this.bookings = [];
    }

    getUser(id) { return this.users.find(u => u.id === id); }
    
    getActiveUserBookings(userId) {
        return this.bookings.filter(b => b.userId === userId && b.status !== 'cancelled');
    }

    getBookingByDeskAndDate(deskId, date) {
        return this.bookings.find(b => b.deskId === deskId && b.date === date && b.status !== 'cancelled');
    }

    getBookingById(bookingId) { return this.bookings.find(b => b.id === bookingId); }

    saveBooking(booking) {
        booking.id = Date.now();
        this.bookings.push(booking);
        return booking;
    }

    updateBookingStatus(bookingId, status) {
        const booking = this.getBookingById(bookingId);
        if (booking) {
            booking.status = status;
            return true;
        }
        return false;
    }
}