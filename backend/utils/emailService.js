const nodemailer = require('nodemailer');

// Create reusable transporter
const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD,
    },
  });
};

// Send booking confirmation to customer
exports.sendBookingConfirmation = async (booking, customer, listing) => {
  const transporter = createTransporter();

  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to: customer.email,
    subject: `Booking Confirmation - ${booking.bookingId}`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background-color: #4F46E5; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background-color: #f9f9f9; }
          .booking-details { background-color: white; padding: 15px; margin: 15px 0; border-radius: 5px; }
          .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
          .btn { display: inline-block; padding: 10px 20px; background-color: #4F46E5; color: white; text-decoration: none; border-radius: 5px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🏠 RentalCommodity</h1>
            <h2>Booking Confirmed!</h2>
          </div>
          <div class="content">
            <p>Dear ${customer.name},</p>
            <p>Your booking has been successfully confirmed. Here are your booking details:</p>
            
            <div class="booking-details">
              <h3>Booking Information</h3>
              <p><strong>Booking ID:</strong> ${booking.bookingId}</p>
              <p><strong>Item:</strong> ${listing.title}</p>
              <p><strong>Category:</strong> ${listing.category}</p>
              <p><strong>Location:</strong> ${listing.location.city}, ${listing.location.state}</p>
              <p><strong>Start Date:</strong> ${new Date(booking.rentalPeriod.startDate).toLocaleDateString()}</p>
              <p><strong>End Date:</strong> ${new Date(booking.rentalPeriod.endDate).toLocaleDateString()}</p>
              <p><strong>Duration:</strong> ${booking.rentalPeriod.duration} days</p>
              <p><strong>Total Amount:</strong> ₹${booking.pricing.totalAmount}</p>
            </div>
            
            <p>Your invoice is attached to this email. Please keep it for your records.</p>
            <p>If you have any questions, feel free to contact us.</p>
            
            <p style="margin-top: 30px;">
              <a href="${process.env.FRONTEND_URL}/bookings/${booking._id}" class="btn">View Booking Details</a>
            </p>
          </div>
          <div class="footer">
            <p>Thank you for choosing RentalCommodity!</p>
            <p>&copy; ${new Date().getFullYear()} RentalCommodity. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `,
  };

  // Attach invoice if available
  if (booking.invoicePath) {
    mailOptions.attachments = [
      {
        filename: `invoice-${booking.bookingId}.pdf`,
        path: booking.invoicePath,
      },
    ];
  }

  try {
    await transporter.sendMail(mailOptions);
    console.log('Booking confirmation email sent to customer');
  } catch (error) {
    console.error('Error sending booking confirmation email:', error);
    throw error;
  }
};

// Send booking notification to seller
exports.sendSellerNotification = async (booking, seller, customer, listing) => {
  const transporter = createTransporter();

  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to: seller.email,
    subject: `New Booking Received - ${booking.bookingId}`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background-color: #10B981; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background-color: #f9f9f9; }
          .booking-details { background-color: white; padding: 15px; margin: 15px 0; border-radius: 5px; }
          .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
          .btn { display: inline-block; padding: 10px 20px; background-color: #10B981; color: white; text-decoration: none; border-radius: 5px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>💰 New Booking!</h1>
          </div>
          <div class="content">
            <p>Dear ${seller.name},</p>
            <p>Great news! You have received a new booking for your listing.</p>
            
            <div class="booking-details">
              <h3>Booking Details</h3>
              <p><strong>Booking ID:</strong> ${booking.bookingId}</p>
              <p><strong>Your Listing:</strong> ${listing.title}</p>
              <p><strong>Customer:</strong> ${customer.name}</p>
              <p><strong>Customer Email:</strong> ${customer.email}</p>
              <p><strong>Customer Phone:</strong> ${booking.customerDetails.phone || 'N/A'}</p>
              <p><strong>Start Date:</strong> ${new Date(booking.rentalPeriod.startDate).toLocaleDateString()}</p>
              <p><strong>End Date:</strong> ${new Date(booking.rentalPeriod.endDate).toLocaleDateString()}</p>
              <p><strong>Duration:</strong> ${booking.rentalPeriod.duration} days</p>
              <p><strong>Amount:</strong> ₹${booking.pricing.totalAmount}</p>
            </div>
            
            <p>Please ensure your item is ready for the rental period.</p>
            
            <p style="margin-top: 30px;">
              <a href="${process.env.FRONTEND_URL}/seller/bookings" class="btn">View All Bookings</a>
            </p>
          </div>
          <div class="footer">
            <p>&copy; ${new Date().getFullYear()} RentalCommodity. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log('Booking notification email sent to seller');
  } catch (error) {
    console.error('Error sending seller notification email:', error);
    throw error;
  }
};

// Send password reset email
exports.sendPasswordResetEmail = async (user, resetUrl) => {
  const transporter = createTransporter();

  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to: user.email,
    subject: 'Reset your RentalCommodity password',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background-color: #4F46E5; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background-color: #f9f9f9; }
          .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
          .btn { display: inline-block; padding: 10px 20px; background-color: #4F46E5; color: white; text-decoration: none; border-radius: 5px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Reset your password</h1>
          </div>
          <div class="content">
            <p>Hi ${user.name || 'there'},</p>
            <p>We received a request to reset the password for your RentalCommodity account.</p>
            <p>Click the button below to choose a new password. This link is valid for a limited time.</p>
            <p style="margin: 24px 0;">
              <a href="${resetUrl}" class="btn">Reset Password</a>
            </p>
            <p>If the button above does not work, copy and paste this URL into your browser:</p>
            <p style="font-size: 12px; word-break: break-all;">${resetUrl}</p>
            <p>If you did not request a password reset, you can safely ignore this email.</p>
          </div>
          <div class="footer">
            <p>&copy; ${new Date().getFullYear()} RentalCommodity. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log('Password reset email sent');
  } catch (error) {
    console.error('Error sending password reset email:', error);
    throw error;
  }
};

// Send welcome email
exports.sendWelcomeEmail = async (user) => {
  const transporter = createTransporter();

  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to: user.email,
    subject: 'Welcome to RentalCommodity!',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background-color: #4F46E5; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; }
          .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Welcome to RentalCommodity! 🎉</h1>
          </div>
          <div class="content">
            <p>Dear ${user.name},</p>
            <p>Thank you for joining RentalCommodity! We're excited to have you on board.</p>
            <p>You can now ${user.role === 'seller' ? 'list your properties, cars, and two-wheelers for rent' : 'browse and rent amazing properties and vehicles'}.</p>
            <p>Get started by exploring our platform!</p>
          </div>
          <div class="footer">
            <p>&copy; ${new Date().getFullYear()} RentalCommodity. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log('Welcome email sent');
  } catch (error) {
    console.error('Error sending welcome email:', error);
  }
};
