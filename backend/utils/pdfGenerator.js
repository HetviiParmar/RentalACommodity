const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

exports.generateInvoice = async (booking, customer, listing, seller) => {
  return new Promise((resolve, reject) => {
    try {
      // Create directory if it doesn't exist
      const invoiceDir = path.join(__dirname, '../invoices');
      if (!fs.existsSync(invoiceDir)) {
        fs.mkdirSync(invoiceDir, { recursive: true });
      }

      const fileName = `invoice-${booking.bookingId}.pdf`;
      const invoicePath = path.join(invoiceDir, fileName);
      const publicPath = `/invoices/${fileName}`;
      const doc = new PDFDocument({ margin: 50 });
      const stream = fs.createWriteStream(invoicePath);

      doc.pipe(stream);

      // Header
      doc
        .fontSize(20)
        .fillColor('#4F46E5')
        .text('RENTAL INVOICE', 50, 50, { align: 'center' })
        .moveDown();

      // Company Info
      doc
        .fontSize(10)
        .fillColor('#000')
        .text('RentalCommodity Platform', 50, 100)
        .text('Email: support@rentalcommodity.com', 50, 115)
        .text('Website: www.rentalcommodity.com', 50, 130);

      // Invoice Details
      doc
        .fontSize(10)
        .text(`Invoice No: ${booking.bookingId}`, 350, 100)
        .text(`Date: ${new Date(booking.createdAt).toLocaleDateString()}`, 350, 115)
        .text(`Payment Status: ${booking.paymentStatus}`, 350, 130);

      // Line separator
      doc
        .strokeColor('#4F46E5')
        .lineWidth(2)
        .moveTo(50, 160)
        .lineTo(550, 160)
        .stroke();

      // Customer Details
      doc
        .fontSize(12)
        .fillColor('#000')
        .text('BILL TO:', 50, 180)
        .fontSize(10)
        .text(customer.name, 50, 200)
        .text(customer.email, 50, 215);

      if (booking.customerDetails.phone) {
        doc.text(`Phone: ${booking.customerDetails.phone}`, 50, 230);
      }

      // Seller Details
      doc
        .fontSize(12)
        .text('SELLER:', 350, 180)
        .fontSize(10)
        .text(seller.name, 350, 200)
        .text(seller.email, 350, 215);

      // Rental Details
      doc
        .fontSize(14)
        .fillColor('#4F46E5')
        .text('RENTAL DETAILS', 50, 270)
        .moveDown();

      const detailsY = 300;
      doc
        .fontSize(10)
        .fillColor('#000')
        .text('Item:', 50, detailsY)
        .text(listing.title, 150, detailsY)
        .text('Category:', 50, detailsY + 20)
        .text(listing.category.toUpperCase(), 150, detailsY + 20)
        .text('Location:', 50, detailsY + 40)
        .text(`${listing.location.city}, ${listing.location.state}`, 150, detailsY + 40)
        .text('Start Date:', 50, detailsY + 60)
        .text(new Date(booking.rentalPeriod.startDate).toLocaleDateString(), 150, detailsY + 60)
        .text('End Date:', 50, detailsY + 80)
        .text(new Date(booking.rentalPeriod.endDate).toLocaleDateString(), 150, detailsY + 80)
        .text('Duration:', 50, detailsY + 100)
        .text(`${booking.rentalPeriod.duration} days`, 150, detailsY + 100);

      // Pricing Table
      const tableTop = detailsY + 140;
      doc
        .fontSize(12)
        .fillColor('#4F46E5')
        .text('PAYMENT BREAKDOWN', 50, tableTop);

      // Table header background
      doc
        .rect(50, tableTop + 25, 500, 25)
        .fillAndStroke('#f3f4f6', '#e5e7eb');

      // Table headers
      doc
        .fontSize(10)
        .fillColor('#000')
        .text('Description', 60, tableTop + 33)
        .text('Amount', 450, tableTop + 33);

      // Table rows
      let yPosition = tableTop + 60;
      
      doc.text('Base Rental Price', 60, yPosition);
      doc.text(`₹${booking.pricing.basePrice.toFixed(2)}`, 450, yPosition);
      yPosition += 25;

      if (booking.pricing.tax > 0) {
        doc.text('Tax & Fees', 60, yPosition);
        doc.text(`₹${booking.pricing.tax.toFixed(2)}`, 450, yPosition);
        yPosition += 25;
      }

      if (booking.pricing.serviceFee > 0) {
        doc.text('Service Fee', 60, yPosition);
        doc.text(`₹${booking.pricing.serviceFee.toFixed(2)}`, 450, yPosition);
        yPosition += 25;
      }

      // Total line
      doc
        .strokeColor('#4F46E5')
        .lineWidth(1)
        .moveTo(50, yPosition + 10)
        .lineTo(550, yPosition + 10)
        .stroke();

      yPosition += 25;
      doc
        .fontSize(12)
        .fillColor('#4F46E5')
        .text('TOTAL AMOUNT', 60, yPosition)
        .text(`₹${booking.pricing.totalAmount.toFixed(2)}`, 450, yPosition);

      // Footer
      const footerY = 700;
      doc
        .fontSize(8)
        .fillColor('#666')
        .text('Thank you for your business!', 50, footerY, { align: 'center' })
        .text('This is a computer-generated invoice and does not require a signature.', 50, footerY + 15, { align: 'center' })
        .text('For any queries, please contact support@rentalcommodity.com', 50, footerY + 30, { align: 'center' });

      doc.end();

      stream.on('finish', () => {
        // Return web-accessible path (served via /invoices static route)
        resolve(publicPath);
      });

      stream.on('error', (error) => {
        reject(error);
      });
    } catch (error) {
      reject(error);
    }
  });
};
