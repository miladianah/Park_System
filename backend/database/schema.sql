CREATE DATABASE IF NOT EXISTS kicukiro_park;
USE kicukiro_park;

CREATE TABLE IF NOT EXISTS users (
  user_id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('visitor', 'admin') DEFAULT 'visitor',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS facilities (
  facility_id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  type ENUM('Sports', 'Nature', 'Event') NOT NULL,
  price_per_hour DECIMAL(10, 2) NOT NULL,
  description TEXT,
  is_available BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS bookings (
  booking_id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  facility_id INT NOT NULL,
  booking_date DATETIME NOT NULL,
  duration_hours INT DEFAULT 1,
  status ENUM('pending', 'confirmed', 'cancelled') DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
  FOREIGN KEY (facility_id) REFERENCES facilities(facility_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS payments (
  payment_id INT AUTO_INCREMENT PRIMARY KEY,
  booking_id INT NOT NULL UNIQUE,
  amount DECIMAL(10, 2) NOT NULL,
  payment_status ENUM('pending', 'completed', 'failed', 'refunded') DEFAULT 'pending',
  transaction_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (booking_id) REFERENCES bookings(booking_id) ON DELETE CASCADE
);

INSERT INTO facilities (name, type, price_per_hour, description) VALUES
('Kicukiro Basketball Court', 'Sports', 15.00, 'Professional indoor basketball court with standard dimensions'),
('Kicukiro Football Field', 'Sports', 25.00, 'Regulation-size football field with natural grass'),
('Kicukiro Tennis Court', 'Sports', 20.00, 'Well-maintained tennis court with lighting'),
('Eco-Trail Nature Walk', 'Nature', 10.00, 'Guided nature walk through Kicukiro green spaces'),
('Kicukiro Botanical Garden', 'Nature', 8.00, 'Explore diverse plant species in a peaceful garden'),
('Lake View Picnic Area', 'Nature', 12.00, 'Scenic picnic spot with lake views and seating'),
('Kicukiro Event Hall', 'Event', 50.00, 'Spacious hall for weddings, conferences, and gatherings'),
('Open-Air Amphitheater', 'Event', 35.00, 'Outdoor stage and seating for performances and events'),
('Community Workshop Room', 'Event', 20.00, 'Indoor space for workshops, meetings, and classes');
