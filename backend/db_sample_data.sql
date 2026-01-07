INSERT INTO Products (name, description, price, category, user_id) VALUES
('Sage bundle', 'White sage for cleansing spaces', 8.50, 'Herbs', 1),
('Palo santo', 'Wood for spiritual purification', 12.00, 'Herbs', 1),
('Lavender candle', 'Calming lavender scented candle', 5.50, 'Candles', 1);

INSERT INTO Services (name, description, price, duration_minutes, user_id) VALUES
('Palm reading', 'Personalized palm reading', 30.00, 60, 1),
('Tarot reading', 'Detailed tarot card reading', 25.00, 45, 1),
('Spell casting', 'Custom spell casting session', 50.00, 90, 1);

INSERT INTO Product_Service_Relation (product_id, service_id, notes) VALUES
(1, 1, 'Use sage for clarity before palm reading'),
(2, 2, 'Palo santo recommended for tarot meditation'),
(3, 3, 'Candle enhances spell energy');

INSERT INTO Roles (name) VALUES ('admin'), ('customer'), ('guest');

INSERT INTO Users (username, password_hash, role_id) VALUES
('admin', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 1);
