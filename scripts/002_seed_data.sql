-- Insert sample customers
INSERT INTO customers (name, email, phone) VALUES
('Rajesh Kumar', 'rajesh@example.com', '+91-9876543210'),
('Priya Sharma', 'priya@example.com', '+91-9876543211'),
('Amit Patel', 'amit@example.com', '+91-9876543212');

-- Insert sample orders
INSERT INTO orders (order_number, customer_id, product_name, product_quantity, total_amount, status, payment_status) 
SELECT 'TAN-001', id, 'Tanshveda Herbal Tea', 2, 999, 'pending', 'pending' FROM customers WHERE email = 'rajesh@example.com'
UNION ALL
SELECT 'TAN-002', id, 'Tanshveda Face Serum', 1, 1499, 'shipped', 'completed' FROM customers WHERE email = 'priya@example.com'
UNION ALL
SELECT 'TAN-003', id, 'Tanshveda Shampoo', 3, 2499, 'delivered', 'completed' FROM customers WHERE email = 'amit@example.com';
