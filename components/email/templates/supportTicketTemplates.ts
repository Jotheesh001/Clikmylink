function baseEmailTemplate({ title, bodyHtml }: { title: string; bodyHtml: string }) {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>${title}</title>
  <style>
    body {
      background-color: #fafbfc;
      font-family: 'Poppins', sans-serif;
      padding: 25px;
      font-size: 18px;
    }
    .email-box {
      background: white;
      max-width: 620px;
      margin: auto;
      border-radius: 15px;
      padding: 35px;
      box-shadow: 0 5px 20px rgba(0,0,0,0.04);
    }
    .email-box h2 {
      color: #1e90ff;
      font-size: 2rem;
    }
    .ticket-details {
      margin: 25px 0;
      padding: 20px;
      background-color: #eef4ff;
      border-radius: 10px;
      border-left: 5px solid #1e90ff;
      font-size: 1.1rem;
    }
    .footer {
      font-size: 14px;
      text-align: center;
      color: #999;
      margin-top: 20px;
    }
    p, li {
      font-size: 1.1rem;
    }
  </style>
</head>
<body>
  <div class="email-box">
    ${bodyHtml}
    <div class="footer">ClickMyLink Support Team</div>
  </div>
</body>
</html>
  `;
}

export function supportTicketCreatedTemplate({ username, subject, priority, ticketId }: { username: string; subject: string; priority: string; ticketId: string }) {
  return baseEmailTemplate({
    title: 'Your Ticket is In!',
    bodyHtml: `
      <h2>🎉 Ticket Submitted Successfully!</h2>
      <p>Hello ${username},</p>
      <p>Your support request has been recorded. Here's a summary:</p>
      <div class="ticket-details">
        <p><strong>📝 Subject:</strong> ${subject}</p>
        <p><strong>⚠️ Priority:</strong> ${priority}</p>
        <p><strong>🆔 Ticket ID:</strong> ${ticketId}</p>
      </div>
      <p>We'll update you shortly. Thanks for choosing ClickMyLink 💙</p>
    `
  });
}

export function supportTicketStatusChangedTemplate({ username, ticketId, newStatus, updateTime, replyMessage }: { username: string; ticketId: string; newStatus: string; updateTime: string; replyMessage?: string }) {
  return baseEmailTemplate({
    title: 'Support Ticket Update',
    bodyHtml: `
      <h2>📢 Ticket Update</h2>
      <p>Hello ${username},</p>
      <p>Your support ticket has been updated:</p>
      <div class="ticket-details">
        <p><strong>🆔 Ticket ID:</strong> ${ticketId}</p>
        <p><strong>🔄 New Status:</strong> ${newStatus}</p>
        <p><strong>🕒 Last Updated:</strong> ${updateTime}</p>
        ${replyMessage ? `<p><strong>💬 Admin Reply:</strong> ${replyMessage}</p>` : ''}
      </div>
      <p>Thank you for using ClickMyLink. If you have further questions, just reply to this ticket.</p>
    `
  });
}

export function loginNotificationTemplate({ username, loginTime }: { username: string; loginTime: string }) {
  return baseEmailTemplate({
    title: 'Login Successful',
    bodyHtml: `
      <h2>🔓 Login Successful</h2>
      <p>Hello ${username},</p>
      <p>Your account was just accessed successfully.</p>
      <div class="ticket-details">
        <p><strong>🕒 Login Time:</strong> ${loginTime}</p>
      </div>
      <p>If this wasn't you, please reset your password immediately.</p>
    `
  });
}

export function withdrawalRequestTemplate({ username, amount, requestTime, withdrawalId }: { username: string; amount: string; requestTime: string; withdrawalId: string }) {
  return baseEmailTemplate({
    title: 'Withdrawal Request Received',
    bodyHtml: `
      <h2>💸 Withdrawal Request Received</h2>
      <p>Hello ${username},</p>
      <p>We've received your withdrawal request.</p>
      <div class="ticket-details">
        <p><strong>Amount:</strong> $${amount}</p>
        <p><strong>🆔 Withdrawal ID:</strong> ${withdrawalId}</p>
        <p><strong>🕒 Request Time:</strong> ${requestTime}</p>
      </div>
      <p>We'll notify you once it's processed.</p>
    `
  });
}

export function withdrawalStatusUpdateTemplate({ username, amount, withdrawalId, newStatus, updateTime }: { username: string; amount: string; withdrawalId: string; newStatus: string; updateTime: string }) {
  return baseEmailTemplate({
    title: 'Withdrawal Status Update',
    bodyHtml: `
      <h2>💸 Withdrawal Status Update</h2>
      <p>Hello ${username},</p>
      <p>Your withdrawal request has been updated:</p>
      <div class="ticket-details">
        <p><strong>Amount:</strong> $${amount}</p>
        <p><strong>🆔 Withdrawal ID:</strong> ${withdrawalId}</p>
        <p><strong>🔄 New Status:</strong> ${newStatus}</p>
        <p><strong>🕒 Update Time:</strong> ${updateTime}</p>
      </div>
    `
  });
} 