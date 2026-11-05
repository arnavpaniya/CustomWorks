require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false
  }
});

const productsList = [
  { id: 'visiting-card-300gsm', name: 'Premium Visiting Cards', price: 1.75 },
  { id: 'textured-visiting-cards', name: 'Textured Visiting Cards', price: 3.50 },
  { id: 'envelopes-dl', name: 'DL Printed Envelopes', price: 20.00 },
  { id: 'custom-letterheads', name: 'Custom Letterheads', price: 20.00 },
  { id: 'flex-banners', name: 'Custom Banners & Signage', price: 35.00 },
  { id: 'lanyards-20mm', name: '20mm Polyester Lanyards', price: 55.00 },
  { id: 'id-card-standard-pvc', name: 'Standard PVC ID Card (With Cover)', price: 40.00 },
  { id: 'table-calendar-rectangle', name: 'Table Calendar (Rectangle)', price: 240.00 },
  { id: 'custom-tshirts', name: 'Custom Printed T-Shirts', price: 350.00 },
  { id: 'custom-mugs', name: 'Custom Ceramic Mugs', price: 200.00 },
  { id: 'standees', name: 'Promotional Standees', price: 1800.00 }
];

const customers = [
  { name: 'Arnav Paniya', email: 'arnav.customworks@gmail.com', phone: '9876543210' },
  { name: 'Mohith Kumar', email: 'mohith.customworks@gmail.com', phone: '9876543211' },
  { name: 'Tanmay Shah', email: 'tanmay.customworks@gmail.com', phone: '9876543212' },
  { name: 'Vivek Gupta', email: 'vivek.customworks@gmail.com', phone: '9876543213' },
  { name: 'Priya Sharma', email: 'priya.sharma@example.com', phone: '9123456789' },
  { name: 'Rahul Verma', email: 'rahul.verma@example.com', phone: '9234567890' },
  { name: 'Sneha Patel', email: 'sneha.patel@example.com', phone: '9345678901' },
  { name: 'Amit Singh', email: 'amit.singh@example.com', phone: '9456789012' }
];

const states = ['Maharashtra', 'Delhi', 'Karnataka', 'Gujarat', 'Tamil Nadu', 'Uttar Pradesh'];
const cities = {
  'Maharashtra': 'Mumbai',
  'Delhi': 'New Delhi',
  'Karnataka': 'Bengaluru',
  'Gujarat': 'Ahmedabad',
  'Tamil Nadu': 'Chennai',
  'Uttar Pradesh': 'Noida'
};

function getRandomElement(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function getRandomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

async function seed() {
  const client = await pool.connect();
  try {
    console.log('Clearing existing order data...');
    await client.query('BEGIN');
    await client.query('TRUNCATE TABLE page_views CASCADE');
    await client.query('TRUNCATE TABLE payments CASCADE');
    await client.query('TRUNCATE TABLE orders CASCADE');
    await client.query('ALTER SEQUENCE IF EXISTS order_id_seq RESTART WITH 1');

    console.log('Generating historical orders...');

    const numOrders = 80;
    const now = new Date();

    // We will generate orders spread over the last 365 days
    for (let i = 1; i <= numOrders; i++) {
      const orderNum = String(i).padStart(5, '0');
      const orderId = `CW-${orderNum}`;

      // Choose a date
      // Weight it so more orders are in recent days/months
      const daysAgo = Math.floor(Math.pow(Math.random(), 2) * 365);
      const date = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);
      
      // Let's add some orders specifically for today, yesterday, this month
      // to make sure comparison analytics look great
      let finalDate = date;
      if (i === 1) finalDate = new Date(); // Today
      else if (i === 2) finalDate = new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000); // Yesterday
      else if (i === 3) finalDate = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000); // 2 days ago

      const customer = getRandomElement(customers);
      const state = getRandomElement(states);
      const city = cities[state];

      const shippingAddress = {
        name: customer.name,
        phone: customer.phone,
        line1: `${getRandomInt(1, 200)}, Custom Plaza, Sector ${getRandomInt(1, 20)}`,
        line2: 'Near Central Park',
        city,
        state,
        pincode: String(getRandomInt(400001, 600000))
      };

      // Add 1 to 3 items
      const numItems = getRandomInt(1, 3);
      const items = [];
      let subtotal = 0;

      for (let j = 0; j < numItems; j++) {
        const prod = getRandomElement(productsList);
        // Minimum quantity based on product
        const quantity = prod.price > 100 ? getRandomInt(1, 5) : getRandomInt(50, 500);
        const unitPrice = prod.price;
        const totalPrice = unitPrice * quantity;
        subtotal += totalPrice;

        items.push({
          itemId: `${orderId}-${j + 1}`,
          productName: prod.name,
          quantity,
          unitPrice,
          totalPrice,
          variant: {
            size: getRandomElement(['Standard', 'A4', 'Medium', 'L', 'XL']),
            color: getRandomElement(['White', 'Black', 'Blue', 'Red', 'Custom']),
            material: getRandomElement(['Paper 300GSM', 'Ceramic', 'Polyester', 'PVC'])
          },
          customization: {
            text: getRandomElement(['My Brand Inc', 'Success 2026', 'Future Tech', null]),
            placement: getRandomElement(['Front', 'Back', 'Center', 'Left Sleeve', 'Sides']),
            textColor: getRandomElement(['#000000', '#ffffff', '#ff0000', '#0000ff']),
            fontStyle: getRandomElement(['Arial', 'Montserrat', 'JetBrains Mono', 'Pacifico']),
            uploadedImageUrl: 'https://placehold.co/400x400/png'
          },
          designStatus: getRandomElement(['approved', 'approved', 'approved', 'not_required'])
        });
      }

      // Calculate taxes and discounts
      const discountCode = getRandomElement(['CW10', 'WELCOME20', null, null, null]);
      let discountAmount = 0;
      if (discountCode) {
        discountAmount = discountCode === 'CW10' ? Math.round(subtotal * 0.1) : Math.round(subtotal * 0.2);
      }
      const gst = Math.round((subtotal - discountAmount) * 0.18);
      const shippingCharge = subtotal > 1000 ? 0 : 80;
      const totalAmount = subtotal - discountAmount + gst + shippingCharge;

      // Payment details
      const paymentStatus = getRandomElement(['paid', 'paid', 'paid', 'paid', 'partial', 'pending']);
      let amountPaid = 0;
      if (paymentStatus === 'paid') {
        amountPaid = totalAmount;
      } else if (paymentStatus === 'partial') {
        amountPaid = Math.round(totalAmount * 0.5);
      }
      const amountDue = totalAmount - amountPaid;

      const payment = {
        status: paymentStatus,
        amountPaid,
        amountDue,
        method: getRandomElement(['razorpay', 'upi', 'card', 'netbanking']),
        gatewayId: paymentStatus !== 'pending' ? `pay_${getRandomInt(100000, 999999)}` : null
      };

      const orderStatus = paymentStatus === 'paid' 
        ? getRandomElement(['delivered', 'delivered', 'delivered', 'dispatched', 'ready_to_ship', 'processing'])
        : getRandomElement(['processing', 'designing', 'order_received']);

      const statusHistory = [
        {
          status: 'order_received',
          changedAt: new Date(finalDate.getTime() - 2 * 60 * 60 * 1000).toISOString(),
          changedBy: 'System',
          note: 'Order placed via storefront.'
        }
      ];

      if (orderStatus !== 'order_received') {
        statusHistory.push({
          status: 'processing',
          changedAt: new Date(finalDate.getTime() - 1 * 60 * 60 * 1000).toISOString(),
          changedBy: 'mohith',
          note: 'Artwork approved. Processing order.'
        });
      }
      if (['dispatched', 'delivered'].includes(orderStatus)) {
        statusHistory.push({
          status: 'dispatched',
          changedAt: new Date(finalDate.getTime()).toISOString(),
          changedBy: 'vivek',
          note: 'Order shipped.'
        });
      }

      await client.query(`
        INSERT INTO orders (
          id, date, customer_snapshot, shipping_address, items, pricing, payment, status, status_history, admin_notes, artwork_review
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      `, [
        orderId,
        finalDate.toISOString(),
        JSON.stringify(customer),
        JSON.stringify(shippingAddress),
        JSON.stringify(items),
        JSON.stringify({ subtotal, discountCode, discountAmount, gst, shippingCharge, totalAmount }),
        JSON.stringify(payment),
        orderStatus,
        JSON.stringify(statusHistory),
        JSON.stringify([]),
        JSON.stringify([])
      ]);

      // Seed corresponding payments table if paid
      if (amountPaid > 0) {
        await client.query(`
          INSERT INTO payments (
            order_id, razorpay_order_id, razorpay_payment_id, payment_status, payment_method, amount, created_at
          ) VALUES ($1, $2, $3, $4, $5, $6, $7)
        `, [
          orderId,
          `order_${orderNum}`,
          payment.gatewayId || `pay_${orderNum}`,
          paymentStatus,
          payment.method,
          amountPaid,
          finalDate
        ]);
      }

      // Log matching page views for this order's conversion
      const customerVisitorId = `vis_cust_${customer.email.replace(/[^a-zA-Z0-9]/g, "")}`;
      await client.query(`
        INSERT INTO page_views (visitor_id, page, referrer, ip, created_at)
        VALUES ($1, $2, $3, $4, $5)
      `, [customerVisitorId, '/checkout', 'https://customworks.in/cart', '192.168.1.10', finalDate]);
    }

    console.log('Generating simulated page views...');
    const numPageViews = 4000;
    const referrersList = [
      '',
      'https://www.google.com',
      'https://www.google.com/search?q=custom+tshirts',
      'https://l.instagram.com/',
      'https://lm.facebook.com/',
      'https://wa.me/',
      'https://www.bing.com/',
      'https://t.co/',
      'https://www.linkedin.com/',
      'https://github.com/',
      'https://customworks.in/products'
    ];
    
    const pagesList = [
      '/',
      '/products',
      '/products/visiting-card-300gsm',
      '/products/custom-tshirts',
      '/products/custom-mugs',
      '/cart',
      '/checkout',
      '/contact'
    ];

    // Generate visitor IDs
    const visitorIds = [];
    for (let j = 0; j < 1000; j++) {
      visitorIds.push(`vis_${Math.random().toString(36).substring(2, 10)}`);
    }

    // Insert 4000 page views in batches of 500
    const batchSize = 500;
    for (let k = 0; k < numPageViews; k += batchSize) {
      const values = [];
      const queryParams = [];
      for (let b = 0; b < batchSize && (k + b) < numPageViews; b++) {
        const daysAgo = Math.floor(Math.pow(Math.random(), 2) * 365);
        const pvDate = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);
        const visitorId = getRandomElement(visitorIds);
        const page = getRandomElement(pagesList);
        const referrer = getRandomElement(referrersList);
        const ip = `192.168.1.${getRandomInt(1, 254)}`;

        const baseIdx = b * 5;
        queryParams.push(visitorId, page, referrer, ip, pvDate);
        values.push(`($${baseIdx + 1}, $${baseIdx + 2}, $${baseIdx + 3}, $${baseIdx + 4}, $${baseIdx + 5})`);
      }
      await client.query(`
        INSERT INTO page_views (visitor_id, page, referrer, ip, created_at)
        VALUES ${values.join(',')}
      `, queryParams);
    }

    await client.query('COMMIT');
    console.log(`Seeding complete! Successfully seeded ${numOrders} historical orders.`);
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Seeding failed:', err);
  } finally {
    client.release();
    pool.end();
  }
}

seed();
