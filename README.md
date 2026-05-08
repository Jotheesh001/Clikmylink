# ClickMyLink

A powerful, full-featured URL shortener platform with user dashboard, referral system, Telegram bot integration, and admin panel.

---

## 🚀 Project Overview
ClickMyLink is a modern link shortener and analytics platform. It supports:
- User registration/login (NextAuth)
- API key-based programmatic access
- Link management, statistics, and earnings
- Withdrawals, invoices, and referrals
- Admin dashboard for platform management
- Telegram bot integration for link shortening and stats

---

## ✨ Features
- **Shorten URLs** with custom aliases
- **User dashboard**: stats, links, earnings, withdrawals
- **Referral system**: earn by inviting others
- **API access**: programmatic link creation and stats
- **Admin panel**: manage users, links, withdrawals, announcements
- **Telegram bot**: create links, get stats, manage account
- **Support tickets, notifications, announcements**

---

## 🛠️ Tech Stack
- **Frontend**: Next.js, React, Tailwind CSS
- **Backend**: Next.js API routes, Node.js
- **Database**: MongoDB (Mongoose ODM)
- **Auth**: NextAuth (session/cookie), API key
- **Other**: Telegram Bot API, Email (Nodemailer)

---

## 🔑 Authentication
- **Website**: NextAuth session (cookie-based)
- **API**: Bearer API key in `Authorization` header
- **Admin**: JWT or admin API key

---

## 📦 API Endpoints (User)
| Endpoint                        | Method | Purpose                                 |
|----------------------------------|--------|-----------------------------------------|
| `/api/shorten`                   | POST   | Create a new shortlink                  |
| `/api/links`                     | GET    | List user’s links (with stats/total)    |
| `/api/links`                     | POST   | Create a new link                       |
| `/api/links/{id}`                | GET    | Get details for a specific link         |
| `/api/user/balance`              | GET    | Get user’s balance/earnings             |
| `/api/dashboard-data`            | GET    | Get dashboard stats (lifetime/today)    |
| `/api/withdrawals`               | GET    | List user’s withdrawals                 |
| `/api/withdrawals`               | POST   | Request a withdrawal                    |
| `/api/invoices`                  | GET    | List user’s invoices                    |
| `/api/referrals`                 | GET    | Get referral info/stats                 |
| `/api/resolve?shortUrl=...`      | GET    | Get original URL for any shortlink      |
| `/api/user/profile`              | GET    | Get user profile (API key, etc.)        |

---

## 📦 API Endpoints (Admin)
| Endpoint                        | Method | Purpose                                 |
|----------------------------------|--------|-----------------------------------------|
| `/api/admin/links`               | GET    | Get total links in the system           |
| `/api/admin/users`               | GET    | List all users                          |
| `/api/admin/users/{id}/stats`    | GET    | Get stats for a specific user           |
| `/api/admin/withdrawals`         | GET    | List all withdrawals                    |
| `/api/admin/invoices`            | GET    | List all invoices                       |
| `/api/admin/support-tickets`     | GET    | List all support tickets                |
| `/api/admin/announcements`       | GET    | List all announcements                  |
| `/api/admin-panel/login`         | POST   | Admin login (get admin JWT)             |

---

## 🧑‍💻 Setup & Development

1. **Clone the repo:**
   ```bash
   git clone https://github.com/yourusername/ClickMyLink.git
   cd ClickMyLink
   ```
2. **Install dependencies:**
   ```bash
   npm install
   # or
   yarn install
   ```
3. **Configure environment variables:**
   - Copy `.env.example` to `.env` and fill in MongoDB, NextAuth, email, etc.
4. **Run the development server:**
   ```bash
   npm run dev
   # or
   yarn dev
   ```
5. **Access the app:**
   - Website: [http://localhost:3000](http://localhost:3000)
   - Admin panel: `/admin-panel`
   - API docs: `/api-docs`

---
## 🗝️ Environment Variables

You must create a `.env` file in the project root. Here are the most important variables and how to get their values:

| Variable                | Description                                                      | How to get/set                                      |
|-------------------------|------------------------------------------------------------------|-----------------------------------------------------|
| `MONGODB_URI`           | MongoDB connection string                                        | From your MongoDB Atlas or local MongoDB instance   |
| `NEXTAUTH_URL`          | The base URL of your app (e.g., `http://localhost:3000`)         | Use your deployed or local URL                      |
| `NEXTAUTH_SECRET`       | Secret for NextAuth session encryption                          | Generate with `openssl rand -base64 32`             |
| `EMAIL_SERVER_USER`     | SMTP email username                                              | From your email provider (e.g., Gmail, SendGrid)    |
| `EMAIL_SERVER_PASSWORD` | SMTP email password                                              | From your email provider                            |
| `EMAIL_SERVER_HOST`     | SMTP server host (e.g., `smtp.gmail.com`)                        | From your email provider                            |
| `EMAIL_SERVER_PORT`     | SMTP server port (e.g., `465` or `587`)                          | From your email provider                            |
| `EMAIL_FROM`            | The "from" email address for outgoing emails                    | Your verified sender email                          |                     |
| `CRON_SECRET`           | Secret for scheduled/cron jobs                                   | Any random string                                   |
| `ADMIN_EMAIL`           | Admin user email (for initial admin setup)                       | Your email address                                  |
| `ADMIN_PASSWORD`        | Admin user password (for initial admin setup)                    | Your chosen password                                |
| `CLOUDINARY_URL`        | Cloudinary image upload URL                                      | From your Cloudinary dashboard                      |
| `NEXT_PUBLIC_APP_URL`   | Public URL for your app (used in links, e.g., `https://...`)     | Your deployed domain or localhost                   |

**How to generate secrets:**
- For `NEXTAUTH_SECRET` and similar, run:
  ```bash
  openssl rand -base64 32
  ```
- For `TELEGRAM_BOT_TOKEN`, talk to [@BotFather](https://t.me/BotFather) on Telegram and create a new bot.
- For `MONGODB_URI`, use your MongoDB Atlas dashboard or local MongoDB connection string.
- For email variables, use your SMTP provider’s credentials.

**Example .env file:**
```env
MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/dbname
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-random-secret
EMAIL_SERVER_USER=your@email.com
EMAIL_SERVER_PASSWORD=your-email-password
EMAIL_SERVER_HOST=smtp.gmail.com
EMAIL_SERVER_PORT=465
EMAIL_FROM=ClickMyLink <noreply@yourdomain.com>
CRON_SECRET=your-cron-secret
ADMIN_EMAIL=admin@yourdomain.com
ADMIN_PASSWORD=your-admin-password
CLOUDINARY_URL=cloudinary://api_key:api_secret@cloud_name
NEXT_PUBLIC_APP_URL=https://www.clikmylink.com
```

--- 

## 📝 Contribution Guidelines
- Fork the repo and create a feature branch.
- Make your changes and submit a pull request.
- Please write clear commit messages and add tests where appropriate.

---

## 📄 License
MIT

---

## 🙋‍♂️ Support
- For help, open an issue or contact the maintainer.
- For API key help, see: [https://www.clikmylink.com/dashboard/tools/api](https://www.clikmylink.com/dashboard/tools/api) 

---

