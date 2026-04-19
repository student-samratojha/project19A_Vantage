# VANTAGE 

Vantage is a high-performance, professional networking and profile management platform designed with a premium dark-themed user experience inspired by LinkedIn's modern UI. It features a robust backend architecture focusing on security, accountability, and seamless user interaction.

## 🚀 Features

- **Professional Profile Engine**: Fully customizable user profiles with bio, skills, education, and experience tracking.
- **Content Ecosystem**: Create, read, and interact with professional posts through a sleek feed.
- **Social Interactions**: Integrated like and comment systems to foster engagement.
- **Dual-Token Authentication**: Secure session management using JWT (Access & Refresh tokens) stored in HTTP-only cookies.
- **Advanced Audit Logging**: Comprehensive tracking of all system actions (logins, post creations, edits) for security and transparency.
- **Admin Command Center**: Dedicated dashboard for administrators to manage users and review system-wide audit trails.
- **Soft Delete System**: Industrial-grade data management where records are flagged rather than permanently destroyed.

## 🛠️ Tech Stack

- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Mongoose ODM
- **Frontend**: EJS (Embedded JavaScript Templates)
- **Styling**: Tailwind CSS
- **Authentication**: JSON Web Tokens (JWT) & Bcrypt
- **Icons**: Lucide-Express

## 📋 Prerequisites

- [Node.js](https://nodejs.org/) (v14 or higher)
- [MongoDB](https://www.mongodb.com/) (Local or Atlas)

## ⚙️ Installation & Setup

1. **Clone the repository:**
   ```bash
   git clone <your-repository-url>
   cd project19A
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Environment Configuration:**
   Create a `.env` file in the root directory and add the following:
   ```env
   PORT=3000
   MONGO_URI=your_mongodb_connection_string
   ACCESS_TOKEN_SECRET=your_secret_key_here
   REFRESH_TOKEN_SECRET=your_refresh_key_here
   ```

4. **Run the application:**
   ```bash
   # For development (if nodemon is installed)
   npm run dev
   
   # For production
   node server.js
   ```

## 📂 Project Structure

```text
project19A/
├── src/
│   ├── controllers/   # Business logic
│   ├── db/            # Database connection and Mongoose models
│   ├── middleware/    # Auth and role-based access control
│   ├── routes/        # Express route definitions
│   └── app.js         # Express app configuration
├── views/             # EJS templates (UI)
├── public/            # Static assets
├── server.js          # Entry point
└── .gitignore         # Version control exclusion
```

## 🔐 Security

Vantage implements several security layers, including password hashing with salt rounds, secure cookie flags, and route protection via custom middleware to ensure only authorized users can access sensitive data.