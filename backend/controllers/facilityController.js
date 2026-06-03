const pool = require('../config/db');

exports.getAll = async (req, res) => {
  try {
    const [facilities] = await pool.query('SELECT * FROM facilities ORDER BY name ASC');
    res.json(facilities);
  } catch (err) {
    console.error('Get facilities error:', err);
    res.status(500).json({ error: 'Server error fetching facilities.' });
  }
};

exports.getById = async (req, res) => {
  try {
    const [facilities] = await pool.query('SELECT * FROM facilities WHERE facility_id = ?', [req.params.id]);
    if (facilities.length === 0) {
      return res.status(404).json({ error: 'Facility not found.' });
    }
    res.json(facilities[0]);
  } catch (err) {
    console.error('Get facility error:', err);
    res.status(500).json({ error: 'Server error fetching facility.' });
  }
};

exports.create = async (req, res) => {
  try {
    const { name, type, price_per_hour, description } = req.body;
    const [result] = await pool.query(
      'INSERT INTO facilities (name, type, price_per_hour, description) VALUES (?, ?, ?, ?)',
      [name, type, price_per_hour, description]
    );
    res.status(201).json({ message: 'Facility created.', facility_id: result.insertId });
  } catch (err) {
    console.error('Create facility error:', err);
    res.status(500).json({ error: 'Server error creating facility.' });
  }
};

exports.update = async (req, res) => {
  try {
    const { name, type, price_per_hour, description, is_available } = req.body;
    await pool.query(
      'UPDATE facilities SET name=?, type=?, price_per_hour=?, description=?, is_available=? WHERE facility_id=?',
      [name, type, price_per_hour, description, is_available, req.params.id]
    );
    res.json({ message: 'Facility updated.' });
  } catch (err) {
    console.error('Update facility error:', err);
    res.status(500).json({ error: 'Server error updating facility.' });
  }
};

exports.remove = async (req, res) => {
  try {
    await pool.query('DELETE FROM facilities WHERE facility_id = ?', [req.params.id]);
    res.json({ message: 'Facility deleted.' });
  } catch (err) {
    console.error('Delete facility error:', err);
    res.status(500).json({ error: 'Server error deleting facility.' });
  }
};
