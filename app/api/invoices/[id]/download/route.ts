import { NextResponse } from "next/server";
import puppeteer from "puppeteer";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/dbConnect";
import { Invoice } from "@/app/models/Invoice";
import { findUserByEmail } from "@/app/models/User";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();

    const userResult = await findUserByEmail(session.user.email);
    if (!userResult) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }
    const user = userResult.user;

    const { id } = await params;
    const invoice = await Invoice.findOne({ 
      _id: id, 
      userId: user._id 
    });

    if (!invoice) {
      return NextResponse.json({ error: "Invoice not found." }, { status: 404 });
    }

    // Prepare HTML template with dynamic data
    const html = `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <title>Invoice - ClickMyLink</title>
        <style>
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            font-size: 14px;
            color: #333;
            padding: 40px;
            position: relative;
          }
          body::before {
            content: "ClickMyLink";
            position: absolute;
            top: 35%;
            left: 50%;
            transform: translate(-50%, -50%);
            font-size: 60px;
            color: rgba(0, 0, 0, 0.08);
            z-index: 0;
            white-space: nowrap;
          }
          .invoice-container {
            position: relative;
            z-index: 1;
          }
          .header {
            text-align: center;
            margin-bottom: 40px;
          }
          .header h1 {
            margin: 0;
            font-size: 28px;
            color: #2c3e50;
          }
          .header p {
            margin: 4px 0;
            color: #555;
          }
          .section {
            margin-bottom: 25px;
          }
          .section-title {
            font-weight: bold;
            font-size: 16px;
            margin-bottom: 6px;
            color: #2c3e50;
          }
          .details-table, .summary-table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 8px;
          }
          .details-table th, .details-table td,
          .summary-table th, .summary-table td {
            border: 1px solid #ccc;
            padding: 10px;
            text-align: left;
          }
          .details-table th {
            background-color: #f9f9f9;
          }
          .summary-table td.label {
            font-weight: bold;
          }
          .summary-table td.amount {
            text-align: right;
            font-weight: bold;
          }
          .footer {
            text-align: center;
            margin-top: 50px;
            font-size: 12px;
            color: #777;
          }
          .notes {
            font-size: 12px;
            margin-top: 10px;
            color: #555;
          }
        </style>
      </head>
      <body>
      <div class="invoice-container">
        <div class="header">
          <h1>INVOICE</h1>
          <p><strong>ClickMyLink</strong> — https://clickmylink.com</p>
          <p>Email: support@clickmylink.com</p>
        </div>
        <div class="section">
          <div class="section-title">Invoice Information</div>
          <table class="summary-table">
            <tr><td class="label">Invoice ID:</td><td>${invoice.invoiceNumber || invoice._id}</td></tr>
            <tr><td class="label">Issued Date:</td><td>${new Date(invoice.createdAt).toLocaleDateString()}</td></tr>
            <tr><td class="label">Status:</td><td>${invoice.status}</td></tr>
          </table>
        </div>
        <div class="section">
          <div class="section-title">Billed From</div>
          <p>
            ClickMyLink<br>
            Website: https://clickmylink.com<br>
            Email: support@clickmylink.com
          </p>
        </div>
        <div class="section">
          <div class="section-title">Billed To</div>
          <p>
            Name: ${user.name || "N/A"}<br>
            Email: ${user.email || "N/A"}<br>
            User ID: ${user._id || "N/A"}
          </p>
        </div>
        <div class="section">
          <div class="section-title">Payment Details</div>
          <table class="details-table">
            <tr>
              <th>Description</th>
              <th>Details</th>
            </tr>
            <tr>
              <td>Withdrawal Amount</td>
              <td>$${invoice.amount.toFixed(2)} USD</td>
            </tr>
            <tr>
              <td>Transaction ID</td>
              <td>${invoice.paymentDetails?.transactionId || "N/A"}</td>
            </tr>
            <tr>
              <td>Payment Method</td>
              <td>${invoice.paymentMethod || "N/A"}</td>
            </tr>
            <tr>
              <td>Paid On</td>
              <td>${new Date(invoice.createdAt).toLocaleDateString()}</td>
            </tr>
          </table>
        </div>
        <div class="section">
          <table class="summary-table">
            <tr>
              <td class="label">Total Paid:</td>
              <td class="amount">$${invoice.amount.toFixed(2)} USD</td>
            </tr>
          </table>
        </div>
        <div class="notes">
          <strong>Note:</strong> This invoice confirms the successful payout processed by ClickMyLink. Please retain this document for your records.
        </div>
        <div class="footer">
          Thank you for using ClickMyLink!<br>
          © ${new Date().getFullYear()} ClickMyLink. All rights reserved.
        </div>
      </div>
      </body>
      </html>
    `;

    // Generate PDF with puppeteer
    const browser = await puppeteer.launch({ args: ['--no-sandbox'] });
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'networkidle0' });
    const pdfBuffer = await page.pdf({ format: 'A4' });
    await browser.close();

    return new NextResponse(pdfBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="invoice-${invoice.invoiceNumber || invoice._id}.pdf"`,
      },
    });
  } catch (error) {
    console.error("Error generating invoice PDF:", error);
    return NextResponse.json(
      { error: "Failed to generate invoice PDF" },
      { status: 500 }
    );
  }
} 