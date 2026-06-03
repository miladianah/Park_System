const pool = require('../config/db');

exports.getMyPayments = async (req, res) => {
  try {
    const [payments] = await pool.query(
      `SELECT p.payment_id, p.booking_id, p.amount, p.payment_status, p.transaction_date,
              f.name AS facility_name, b.booking_date
       FROM payments p
       JOIN bookings b ON p.booking_id = b.booking_id
       JOIN facilities f ON b.facility_id = f.facility_id
       WHERE b.user_id = ?
       ORDER BY p.transaction_date DESC`,
      [req.user.user_id]
    );
    res.json(payments);
  } catch (err) {
    console.error('Get my payments error:', err);
    res.status(500).json({ error: 'Server error fetching payments.' });
  }
};

exports.getAll = async (req, res) => {
  try {
    const [payments] = await pool.query(
      `SELECT p.payment_id, p.booking_id, p.amount, p.payment_status, p.transaction_date,
              u.full_name, u.email, f.name AS facility_name
       FROM payments p
       JOIN bookings b ON p.booking_id = b.booking_id
       JOIN users u ON b.user_id = u.user_id
       JOIN facilities f ON b.facility_id = f.facility_id
       ORDER BY p.transaction_date DESC`
    );
    res.json(payments);
  } catch (err) {
    console.error('Get all payments error:', err);
    res.status(500).json({ error: 'Server error fetching payments.' });
  }
};

exports.updateStatus = async (req, res) => {
  try {
    const { payment_status } = req.body;
    await pool.query(
      'UPDATE payments SET payment_status=? WHERE payment_id=?',
      [payment_status, req.params.id]
    );

    if (payment_status === 'completed') {
      const [payments] = await pool.query('SELECT booking_id FROM payments WHERE payment_id = ?', [req.params.id]);
      if (payments.length > 0) {
        await pool.query(
          "UPDATE bookings SET status='confirmed' WHERE booking_id=?",
          [payments[0].booking_id]
        );
      }
    }

    res.json({ message: 'Payment status updated.' });
  } catch (err) {
    console.error('Update payment error:', err);
    res.status(500).json({ error: 'Server error updating payment.' });
  }
};
