class Database {
  constructor() {
    this.users = [];
    this.bookings = [];
  }

  addUser(user) {
    this.users.push(user);
  }

  getUserById(id) {
    return this.users.find(u => u.id === id);
  }

  addBooking(booking) {
    this.bookings.push(booking);
  }

  getBookings() {
    return this.bookings;
  }

  clear() {
    this.users = [];
    this.bookings = [];
  }
}

module.exports = new Database();