const express = require('express');
const bookingService = require('./bookingService');
const db = require('./database');

const app = express();
app.use(express.json());

db.addUser({ id: 1, active: true });
db.addUser({ id: 99, active: true, role: 'admin' });

app.post('/bookings', (req, res) => {
  try {
    const { userId, date } = req.body;
    const booking = bookingService.createBooking(userId, date);
    res.status(201).json(booking);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post('/bookings/:id/confirm', (req, res) => {
  try {
    const { role } = req.body;
    const booking = bookingService.confirmBooking(
      parseInt(req.params.id),
      role
    );
    res.json(booking);
  } catch (err) {
    res.status(403).json({ error: err.message });
  }
});

module.exports = app;

if (require.main === module) {
  app.listen(3000, () => {
    console.log("Server running on port 3000");
  });
}