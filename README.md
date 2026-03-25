# 🏠🚗 RentalCommodity

A full-stack web application that enables sellers to list properties, cars, and two-wheelers for rent, and allows customers to browse, search, and rent them securely online with payment integration and automated post-payment workflows.

## 🌟 Features

### For Sellers
- ✅ Register and manage seller profile
- ✅ List properties, cars, and two-wheelers for rent
- ✅ Add detailed information with multiple images
- ✅ Set pricing (daily/weekly/monthly)
- ✅ Manage availability and booking calendar
- ✅ View booking requests and transaction history
- ✅ Receive email notifications for new bookings
- ✅ Track earnings and analytics

### For Customers
- ✅ Browse and search listings by category, location, and price
- ✅ Filter and sort results
- ✅ View detailed item information with image carousel
- ✅ Select rental duration and calculate pricing
- ✅ Secure payment via Stripe
- ✅ Receive booking confirmation with PDF invoice
- ✅ View booking history
- ✅ Cancel bookings

### Post-Payment Workflow
- ✅ Automatic booking record creation
- ✅ PDF invoice generation
- ✅ Email notifications to customer and seller
- ✅ Listing availability update
- ✅ Payment transaction logging

## 🛠️ Technology Stack

### Backend
- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MongoDB with Mongoose ORM
- **Authentication:** JWT (JSON Web Tokens)
- **Payment:** Stripe
- **Email:** Nodemailer
- **PDF Generation:** PDFKit
- **Security:** Helmet, bcryptjs, express-rate-limit

### Frontend (To be implemented)
- **Framework:** React.js
- **Styling:** Tailwind CSS / Material UI
- **State Management:** Context API / Redux
- **HTTP Client:** Axios
- **Routing:** React Router

## 📋 Prerequisites

Before you begin, ensure you have the following installed:
- Node.js (v14 or higher)
- MongoDB (local installation or MongoDB Atlas account)
- npm or yarn
- Stripe account (for payment processing)
- Email service (Gmail recommended)

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone <repository-url>
cd "Rental Comm/Rental Comm"
```

### 2. Backend Setup

#### Install Dependencies

```bash
cd backend
npm install
```

#### Configure Environment Variables

Create a `.env` file in the `backend` directory:

```bash
cp .env.example .env
```

Edit `.env` and configure the following variables:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/rentalcommodity
# OR use MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/rentalcommodity

# JWT Secret
JWT_SECRET=your_secure_random_jwt_secret_key_here
JWT_EXPIRE=7d

# Stripe (Get from https://dashboard.stripe.com/apikeys)
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key

# Email Configuration (Gmail example)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_gmail_app_password
EMAIL_FROM=RentalCommodity <noreply@rentalcommodity.com>

# Frontend URL
FRONTEND_URL=http://localhost:3000
```

#### Email Setup (Gmail)

To use Gmail for sending emails:

1. Enable 2-factor authentication on your Google account
2. Generate an App Password:
   - Go to Google Account > Security > 2-Step Verification > App passwords
   - Generate a new app password for "Mail"
   - Use this password in `EMAIL_PASSWORD`

#### Stripe Setup

1. Create a Stripe account at https://stripe.com
2. Get your API keys from the Dashboard
3. For testing, use test mode keys (start with `sk_test_` and `pk_test_`)

#### Start the Backend Server

Development mode (with auto-reload):
```bash
npm run dev
```

Production mode:
```bash
npm start
```

The server will start on `http://localhost:5000`

### 3. Frontend Setup (Coming Soon)

```bash
cd frontend
npm install
npm start
```

## 📁 Project Structure

```
Rental Comm/
├── backend/
│   ├── config/
│   │   └── database.js          # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js    # Authentication logic
│   │   ├── listingController.js # Listing management
│   │   └── bookingController.js # Booking & payment
│   ├── middleware/
│   │   ├── auth.js              # JWT authentication
│   │   └── error.js             # Error handling
│   ├── models/
│   │   ├── User.js              # User schema
│   │   ├── Listing.js           # Listing schema
│   │   ├── Booking.js           # Booking schema
│   │   └── Payment.js           # Payment schema
│   ├── routes/
│   │   ├── authRoutes.js        # Auth endpoints
│   │   ├── listingRoutes.js     # Listing endpoints
│   │   └── bookingRoutes.js     # Booking endpoints
│   ├── utils/
│   │   ├── emailService.js      # Email functions
│   │   └── pdfGenerator.js      # Invoice generator
│   ├── uploads/                 # Image uploads
│   ├── invoices/                # Generated invoices
│   ├── .env.example             # Environment template
│   ├── .gitignore
│   ├── package.json
│   └── server.js                # Entry point
├── frontend/                    # React app (to be built)
└── README.md
```

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (Protected)
- `PUT /api/auth/profile` - Update profile (Protected)

### Listings
- `GET /api/listings` - Get all listings (with filters)
- `GET /api/listings/:id` - Get single listing
- `POST /api/listings` - Create listing (Seller only)
- `PUT /api/listings/:id` - Update listing (Seller only)
- `DELETE /api/listings/:id` - Delete listing (Seller only)
- `GET /api/listings/seller/my-listings` - Get seller's listings (Seller only)

### Bookings
- `POST /api/bookings/create-payment-intent` - Create payment intent (Protected)
- `POST /api/bookings/confirm` - Confirm booking after payment (Protected)
- `GET /api/bookings/my-bookings` - Get customer's bookings (Protected)
- `GET /api/bookings/seller-bookings` - Get seller's bookings (Seller only)
- `GET /api/bookings/:id` - Get single booking (Protected)
- `PUT /api/bookings/:id/cancel` - Cancel booking (Protected)

## 🧪 Testing the API

You can test the API using:
- Postman
- Thunder Client (VS Code extension)
- cURL

### Example: Register a User

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123",
    "role": "customer"
  }'
```

### Example: Create a Listing (Seller)

```bash
curl -X POST http://localhost:5000/api/listings \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "category": "car",
    "title": "Toyota Camry 2023",
    "description": "Comfortable sedan for rent",
    "price": {
      "daily": 2500,
      "weekly": 15000,
      "monthly": 50000
    },
    "location": {
      "address": "123 Main St",
      "city": "Mumbai",
      "state": "Maharashtra",
      "pincode": "400001"
    },
    "images": ["image1.jpg"],
    "specifications": {
      "make": "Toyota",
      "model": "Camry",
      "year": 2023,
      "fuelType": "Petrol",
      "transmission": "Automatic"
    }
  }'
```

## 💳 Payment Flow

1. Customer selects item and rental dates
2. Frontend calls `/api/bookings/create-payment-intent` to get Stripe client secret
3. Customer completes payment on frontend using Stripe Elements
4. On success, frontend calls `/api/bookings/confirm` with payment intent ID
5. Backend verifies payment with Stripe
6. Creates booking record
7. Generates PDF invoice
8. Sends emails to customer and seller
9. Updates listing availability
10. Returns booking confirmation

## 📧 Email Templates

The application sends three types of emails:

1. **Welcome Email** - Sent on registration
2. **Booking Confirmation** - Sent to customer with invoice attachment
3. **Booking Notification** - Sent to seller with customer details

## 🔒 Security Features

- Password hashing with bcrypt
- JWT authentication
- Rate limiting (100 requests per 15 minutes)
- Helmet.js for HTTP headers
- CORS configuration
- Input validation
- SQL injection prevention (Mongoose)
- XSS protection

## 🐛 Troubleshooting

### MongoDB Connection Error
- Ensure MongoDB is running locally or MongoDB Atlas URI is correct
- Check firewall settings

### Email Not Sending
- Verify Gmail app password is correct
- Check "Less secure app access" is enabled (if not using app password)
- Verify EMAIL_HOST and EMAIL_PORT

### Stripe Payment Failing
- Ensure you're using test mode keys
- Check Stripe dashboard for errors
- Use test card: 4242 4242 4242 4242

### Port Already in Use
- Change PORT in `.env`
- Kill process using the port: `lsof -i :5000` (Mac/Linux) or `netstat -ano | findstr :5000` (Windows)

## 📝 To-Do List

- [ ] Build React frontend
- [ ] Implement image upload with Multer
- [ ] Add review and rating system
- [ ] Implement admin dashboard
- [ ] Add favorites/wishlist feature
- [ ] Implement real-time notifications
- [ ] Add chat feature between seller and customer
- [ ] Deploy to production

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 👥 Authors

- Hetvi parmar

## 🙏 Acknowledgments

- Express.js team
- MongoDB team
- Stripe for payment processing
- All open-source contributors

---

**Made with ❤️ for the rental marketplace community**
