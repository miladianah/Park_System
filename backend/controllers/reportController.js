const pool = require('../config/db');

exports.getReport = async (req, res) => {
  try {
    const { period, date } = req.query;
    const refDate = date ? new Date(date) : new Date();

    let dateStart, dateEnd, groupFormat, label;

    switch (period) {
      case 'daily': {
        const y = refDate.getFullYear();
        const m = String(refDate.getMonth() + 1).padStart(2, '0');
        const d = String(refDate.getDate()).padStart(2, '0');
        dateStart = `${y}-${m}-${d} 00:00:00`;
        dateEnd = `${y}-${m}-${d} 23:59:59`;
        label = refDate.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
        break;
      }
      case 'weekly': {
        const day = refDate.getDay();
        const diff = refDate.getDate() - day + (day === 0 ? -6 : 1);
        const monday = new Date(refDate);
        monday.setDate(diff);
        const sunday = new Date(monday);
        sunday.setDate(monday.getDate() + 6);
        dateStart = monday.toISOString().slice(0, 10) + ' 00:00:00';
        dateEnd = sunday.toISOString().slice(0, 10) + ' 23:59:59';
        label = `${monday.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} – ${sunday.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
        break;
      }
      case 'monthly': {
        const y = refDate.getFullYear();
        const m = String(refDate.getMonth() + 1).padStart(2, '0');
        const daysInMonth = new Date(y, refDate.getMonth() + 1, 0).getDate();
        dateStart = `${y}-${m}-01 00:00:00`;
        dateEnd = `${y}-${m}-${daysInMonth} 23:59:59`;
        label = refDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
        break;
      }
      default:
        return res.status(400).json({ error: 'Invalid period. Use daily, weekly, or monthly.' });
    }

    const [[{ total_bookings }]] = await pool.query(
      'SELECT COUNT(*) AS total_bookings FROM bookings WHERE created_at BETWEEN ? AND ?',
      [dateStart, dateEnd]
    );

    const [[{ confirmed_count }]] = await pool.query(
      "SELECT COUNT(*) AS confirmed_count FROM bookings WHERE created_at BETWEEN ? AND ? AND status='confirmed'",
      [dateStart, dateEnd]
    );

    const [[{ cancelled_count }]] = await pool.query(
      "SELECT COUNT(*) AS cancelled_count FROM bookings WHERE created_at BETWEEN ? AND ? AND status='cancelled'",
      [dateStart, dateEnd]
    );

    const [[{ total_revenue }]] = await pool.query(
      "SELECT COALESCE(SUM(amount),0) AS total_revenue FROM payments WHERE transaction_date BETWEEN ? AND ? AND payment_status='completed'",
      [dateStart, dateEnd]
    );

    const [[{ pending_revenue }]] = await pool.query(
      "SELECT COALESCE(SUM(amount),0) AS pending_revenue FROM payments WHERE transaction_date BETWEEN ? AND ? AND payment_status='pending'",
      [dateStart, dateEnd]
    );

    const [[{ new_users }]] = await pool.query(
      'SELECT COUNT(*) AS new_users FROM users WHERE created_at BETWEEN ? AND ?',
      [dateStart, dateEnd]
    );

    const [facilityUsage] = await pool.query(
      `SELECT f.name, COUNT(*) AS bookings_count, COALESCE(SUM(p.amount),0) AS revenue
       FROM bookings b
       JOIN facilities f ON b.facility_id = f.facility_id
       LEFT JOIN payments p ON b.booking_id = p.booking_id AND p.payment_status='completed'
       WHERE b.created_at BETWEEN ? AND ?
       GROUP BY f.facility_id
       ORDER BY bookings_count DESC`,
      [dateStart, dateEnd]
    );

    const [paymentMethods] = await pool.query(
      `SELECT payment_status, COUNT(*) AS count, COALESCE(SUM(amount),0) AS total
       FROM payments
       WHERE transaction_date BETWEEN ? AND ?
       GROUP BY payment_status`,
      [dateStart, dateEnd]
    );

    res.json({
      period,
      label,
      date_start: dateStart,
      date_end: dateEnd,
      summary: {
        total_bookings,
        confirmed_count,
        cancelled_count,
        total_revenue,
        pending_revenue,
        new_users
      },
      facility_usage: facilityUsage,
      payment_breakdown: paymentMethods
    });
  } catch (err) {
    console.error('Report error:', err);
    res.status(500).json({ error: 'Server error generating report.' });
  }
};
