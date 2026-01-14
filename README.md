# Telegram Group Adder Application

A full-stack web application that allows users to register, connect their Telegram accounts using their own API credentials, and add other users to Telegram groups directly from a web dashboard.

## 🚀 Features

- **User Authentication**: Secure Registration and Login with JWT and Bcrypt.
- **Telegram Connectivity**: Connect your personal Telegram account via API ID and API Hash.
- **Group Management**: Add users to any Telegram group (where you have permission) by username or phone number.
- **Modern Dashboard**: A premium, responsive UI built with EJS and Vanilla CSS.
- **Session Persistence**: Telegram sessions are stored securely in a PostgreSQL database, so you don't have to log in every time.

## 🛠️ Tech Stack

- **Backend**: Node.js, Express.js
- **Telegram Bot API**: GramJS (User-bot level interactions)
- **Database**: PostgreSQL
- **Frontend**: EJS (Embedded JavaScript), CSS3
- **Authentication**: JWT (JSON Web Tokens), Cookies, Bcrypt

## 📋 Prerequisites

- [Node.js](https://nodejs.org/) (v14 or higher)
- [PostgreSQL](https://www.postgresql.org/) installed and running
- [Telegram API ID and Hash](https://my.telegram.org) (obtained from my.telegram.org)

## ⚙️ Installation & Setup

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd telegram-bot
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment Variables**:
   Create a `.env` file in the root directory and add your details (use `.env.example` as a template):
   ```env
   PORT=3000
   DATABASE_URL=postgres://your_user:your_password@localhost:5432/telegram_bot
   JWT_SECRET=your_secret_key
   SESSION_SECRET=your_session_secret
   ```

4. **Initialize Database**:
   The application will automatically create the necessary tables upon the first run.

## 🏃 Running the Application

Start the server:
```bash
npm start
# or
node server.js
```

The application will be available at `http://localhost:3000`.

## 📖 How to Use

1. **Register**: Create an account with your Telegram API ID, API Hash, and Phone Number.
2. **Login**: Sign in with your username and password.
3. **Connect Telegram**:
   - On the dashboard, click **"Send Telegram Code"**.
   - You will receive a 5-digit code via your official Telegram app.
   - Enter the code in the dashboard and click **"Verify Code"**.
4. **Add Users**:
   - Once connected, the "Add User to Group" section will appear.
   - Enter the **Target Username** (e.g., `@john_doe`) and the **Group Username** (e.g., `@my_awesome_group`).
   - Click **"Add User to Group"**.

## ⚠️ Safety Warning

> [!IMPORTANT]
> Your Telegram **API ID** and **API Hash** are sensitive credentials. This application stores your session locally in your database. Never share your `.env` file or your database data with anyone.

## 📄 License

This project is licensed under the ISC License.
