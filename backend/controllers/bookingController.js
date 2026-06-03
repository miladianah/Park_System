const pool = require('../config/db');

exports.getMyBookings = async (req, res) => {
  try {
    const [bookings] = await pool.query(
      `SELECT b.booking_id, f.name AS facility_name, f.type AS facility_type,
              b.booking_date, b.duration_hours, b.status, p.amount, p.payment_status
       FROM bookings b
       JOIN facilities f ON b.facility_id = f.facility_id
       LEFT JOIN payments p ON b.booking_id = p.booking_id
       WHERE b.user_id = ?
       ORDER BY b.booking_date DESC`,
      [req.user.user_id]
    );
    res.json(bookings);
  } catch (err) {
    console.error('Get my bookings error:', err);
    res.status(500).json({ error: 'Server error fetching bookings.' });
  }
};

exports.getAll = async (req, res) => {
  try {
    const [bookings] = await pool.query(
      `SELECT b.booking_id, u.full_name, u.email, f.name AS facility_name,
              b.booking_date, b.duration_hours, b.status, p.amount, p.payment_status,
              p.payment_id
       FROM bookings b
       JOIN users u ON b.user_id = u.user_id
       JOIN facilities f ON b.facility_id = f.facility_id
       LEFT JOIN payments p ON b.booking_id = p.booking_id
       ORDER BY b.booking_date DESC`
    );
    res.json(bookings);
  } catch (err) {
    console.error('Get all bookings error:', err);
    res.status(500).json({ error: 'Server error fetching bookings.' });
  }
};

exports.create = async (req, res) => {
  try {
    const { facility_id, booking_date, duration_hours } = req.body;

    const [facilities] = await pool.query('SELECT * FROM facilities WHERE facility_id = ?', [facility_id]);
    if (facilities.length === 0) {
      return res.status(404).json({ error: 'Facility not found.' });
    }

    const facility = facilities[0];
    const amount = facility.price_per_hour * (duration_hours || 1);

    const [result] = await pool.query(
      'INSERT INTO bookings (user_id, facility_id, booking_date, duration_hours, status) VALUES (?, ?, ?, ?, ?)',
      [req.user.user_id, facility_id, booking_date, duration_hours || 1, 'pending']
    );

    await pool.query(
      'INSERT INTO payments (booking_id, amount, payment_status) VALUES (?, ?, ?)',
      [result.insertId, amount, 'pending']
    );

    res.status(201).json({
      message: 'Booking created successfully.',
      booking_id: result.insertId,
      amount
    });
  } catch (err) {
    console.error('Create booking error:', err);
    res.status(500).json({ error: 'Server error creating booking.' });
  }
};

exports.update = async (req, res) => {
  try {
    const { booking_date, duration_hours, status } = req.body;
    await pool.query(
      'UPDATE bookings SET booking_date=?, duration_hours=?, status=? WHERE booking_id=? AND user_id=?',
      [booking_date, duration_hours, status, req.params.id, req.user.user_id]
    );
    res.json({ message: 'Booking updated.' });
  } catch (err) {
    console.error('Update booking error:', err);
    res.status(500).json({ error: 'Server error updating booking.' });
  }
};

exports.getDashboardStats = async (req, res) => {
  try {
    const [[{ total_bookings }]] = await pool.query('SELECT COUNT(*) AS total_bookings FROM bookings');
    const [[{ confirmed_count }]] = await pool.query("SELECT COUNT(*) AS confirmed_count FROM bookings WHERE status='confirmed'");
    const [[{ pending_count }]] = await pool.query("SELECT COUNT(*) AS pending_count FROM bookings WHERE status='pending'");
    const [[{ total_revenue }]] = await pool.query("SELECT COALESCE(SUM(amount),0) AS total_revenue FROM payments WHERE payment_status='completed'");
    const [[{ total_users }]] = await pool.query("SELECT COUNT(*) AS total_users FROM users");

    res.json({
      total_bookings,
      confirmed_count,
      pending_count,
      total_revenue,
      total_users
    });
  } catch (err) {
    console.error('Dashboard stats error:', err);
    res.status(500).json({ error: 'Server error fetching dashboard stats.' });
  }
};

exports.cancel = async (req, res) => {
  try {
    await pool.query(
      "UPDATE bookings SET status='cancelled' WHERE booking_id=? AND user_id=?",
      [req.params.id, req.user.user_id]
    );
    res.json({ message: 'Booking cancelled.' });
  } catch (err) {
    console.error('Cancel booking error:', err);
    res.status(500).json({ error: 'Server error cancelling booking.' });
  }
};
