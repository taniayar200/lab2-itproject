const db = require('./database');

class BookingService {

  createBooking(userId, date) {

    const user = db.getUserById(userId);

    if (!user) {
      throw new Error("User not found");
    }

    if (!user.active) {
      throw new Error("User is inactive");
    }

    const bookingDate = new Date(date);
    const now = new Date();

    if (bookingDate < now) {
      throw new Error("Cannot book past date");
    }

    const userBookings = db.getBookings()
      .filter(b => b.userId === userId && b.status !== 'cancelled');

    if (userBookings.length >= 3) {
      throw new Error("Booking limit exceeded");
    }

    const conflict = db.getBookings()
      .find(b => b.date === date && b.status !== 'cancelled');

    if (conflict) {
      throw new Error("Slot already booked");
    }

    const booking = {
      id: Date.now(),
      userId,
      date,
      status: 'pending'
    };

    db.addBooking(booking);

    return booking;
  }

  confirmBooking(bookingId, adminRole) {
    if (adminRole !== 'admin') {
      throw new Error("Unauthorized");
    }

    const booking = db.getBookings()
      .find(b => b.id === bookingId);

    if (!booking) {
      throw new Error("Booking not found");
    }

    booking.status = 'confirmed';
    return booking;
  }
}

module.exports = new BookingService();