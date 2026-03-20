# 🚀 RentalCommodity - Quick Setup Guide

Follow these steps to get your RentalCommodity application up and running!

## Prerequisites Checklist

- [ ] Node.js (v14+) installed
- [ ] MongoDB installed (or MongoDB Atlas account)
- [ ] Stripe account created
- [ ] Gmail account with App Password generated

---

## Step 1: Backend Setup

### 1.1 Navigate to Backend Directory
```bash
cd backend
```

### 1.2 Install Dependencies
```bash
npm install
```

### 1.3 Configure Environment Variables

Create a `.env` file in the `backend` directory:

```bash
# Copy the example file
copy .env.example .env
```

Edit `.env` and fill in your actual values:

```env
# Server
PORT=5000
NODE_ENV=development

# Database - Choose ONE option:
# Option 1: Local MongoDB
MONGODB_URI=mongodb://localhost:27017/rentalcommodity

# Option 2: MongoDB Atlas (recommended for production)
# MONGODB_URI=mongodb+srv://YOUR_USERNAME:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/rentalcommodity

# JWT Secret - Generate a random string
JWT_SECRET=your_very_secret_random_string_here_min_32_characters
JWT_EXPIRE=7d

# Stripe - Get from https://dashboard.stripe.com/test/apikeys
STRIPE_SECRET_KEY=sk_test_YOUR_STRIPE_SECRET_KEY
STRIPE_PUBLISHABLE_KEY=pk_test_YOUR_STRIPE_PUBLISHABLE_KEY

# Email - Gmail Configuration
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your.email@gmail.com
EMAIL_PASSWORD=your_16_character_app_password
EMAIL_FROM=RentalCommodity <noreply@rentalcommodity.com>

# Frontend URL
FRONTEND_URL=http://localhost:3000
```

### 1.4 Gmail App Password Setup

1. Go to Google Account → Security
2. Enable 2-Step Verification
3. Go to App passwords (https://myaccount.google.com/apppasswords)
4. Select "Mail" and generate password
5. Copy the 16-character password to `.env` as `EMAIL_PASSWORD`

### 1.5 Start MongoDB (if using local)
```bash
# Windows
mongod

# Mac/Linux
sudo systemctl start mongod
```

### 1.6 Start Backend Server
```bash
# Development mode (with auto-reload)
npm run dev

# OR Production mode
npm start
```

You should see:
```
╔════════════════════════════════════════╗
║   🏠 RentalCommodity API Started 🚗   ║
║   Environment: development             ║
║   Port: 5000                           ║
║   Database: Connected                  ║
╚════════════════════════════════════════╝
```

---

## Step 2: Frontend Setup

### 2.1 Open New Terminal and Navigate to Frontend
```bash
cd frontend
```

### 2.2 Install Dependencies
```bash
npm install
```

### 2.3 Start Frontend Development Server
```bash
npm start
```

The React app should automatically open at `http://localhost:3000`

---

## Step 3: Test the Application

### 3.1 Create a Test Account

1. Open `http://localhost:3000`
2. Click "Sign Up"
3. Fill in your details
4. Choose "List my items for rent" to create a seller account

### 3.2 Test API with Postman/Thunder Client

**Register a User:**
```
POST http://localhost:5000/api/auth/register
Content-Type: application/json

{
  "name": "Test User",
  "email": "test@example.com",
  "password": "password123",
  "role": "seller"
}
```

**Login:**
```
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "email": "test@example.com",
  "password": "password123"
}
```

Copy the `token` from the response for subsequent requests.

**Create a Listing:**
```
POST http://localhost:5000/api/listings
Authorization: Bearer YOUR_TOKEN_HERE
Content-Type: application/json

{
  "category": "car",
  "title": "Honda Civic 2023",
  "description": "Comfortable and fuel-efficient car",
  "price": {
    "daily": 3000,
    "weekly": 18000,
    "monthly": 60000
  },
  "location": {
    "address": "123 Main Street",
    "city": "Mumbai",
    "state": "Maharashtra",
    "pincode": "400001"
  },
  "images": ["https://example.com/car.jpg"],
  "specifications": {
    "make": "Honda",
    "model": "Civic",
    "year": 2023,
    "fuelType": "Petrol",
    "transmission": "Automatic",
    "seatingCapacity": 5
  }
}
```

---

## Common Issues & Solutions

### Backend won't start

**MongoDB Connection Error:**
- Ensure MongoDB is running: `mongod --version`
- Check MongoDB URI in `.env`
- For Atlas: Verify IP whitelist and credentials

**Port Already in Use:**
- Change PORT in `.env`
- Or kill process: `netstat -ano | findstr :5000` (Windows)

### Emails Not Sending

- Verify Gmail App Password (not regular password)
- Check spam folder
- Ensure 2FA is enabled on Gmail
- Try EMAIL_PORT=465 with secure: true

### Stripe Payments Failing

- Use test mode keys (start with `sk_test_` and `pk_test_`)
- Test card: `4242 4242 4242 4242`, any future date, any CVC
- Check Stripe Dashboard for errors

### Frontend Can't Connect to Backend

- Ensure backend is running on port 5000
- Check `proxy` in frontend/package.json
- Clear browser cache

---

## Environment Variables Reference

### Required for Backend:
- ✅ MONGODB_URI
- ✅ JWT_SECRET
- ✅ STRIPE_SECRET_KEY
- ✅ EMAIL_USER
- ✅ EMAIL_PASSWORD

### Optional but Recommended:
- NODE_ENV
- PORT
- FRONTEND_URL
- JWT_EXPIRE

---

## Development Workflow

1. **Backend**: `cd backend && npm run dev`
2. **Frontend**: `cd frontend && npm start`
3. Make changes to code (auto-reload enabled)
4. Test in browser at `http://localhost:3000`
5. Test API at `http://localhost:5000/api`

---

## Production Deployment Checklist

### Backend
- [ ] Set NODE_ENV=production
- [ ] Use MongoDB Atlas
- [ ] Generate strong JWT_SECRET
- [ ] Use production Stripe keys
- [ ] Set up proper email service
- [ ] Enable HTTPS
- [ ] Set up rate limiting
- [ ] Configure CORS properly

### Frontend
- [ ] Build: `npm run build`
- [ ] Update API_URL to production backend
- [ ] Deploy to Vercel/Netlify
- [ ] Set environment variables

---

## Next Steps

1. ✅ Implement image upload functionality
2. ✅ Add search and filtering to listings page
3. ✅ Complete payment integration with Stripe Elements
4. ✅ Build seller and customer dashboards
5. ✅ Add review and rating system
6. ✅ Implement admin panel
7. ✅ Add real-time notifications

---

## Need Help?

- Check README.md for detailed documentation
- Review code comments
- Test API endpoints in Postman
- Check browser console for errors
- Check terminal for backend errors

---

**Happy Coding! 🚀**
