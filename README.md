# 🏥 Modern Hospital Management System (HMS)

[![Live Demo](https://img.shields.io/badge/Live%20Demo-hms--one--coral.vercel.app-success?style=for-the-badge&logo=vercel)](https://hms-one-coral.vercel.app)
[![Next.js](https://img.shields.io/badge/Next.js-15.1.6-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.0.0-61DAFB?style=for-the-badge&logo=react)](https://reactjs.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4.1-38B2AC?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?style=for-the-badge&logo=mongodb)](https://www.mongodb.com/)
[![License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)](LICENSE)

> 🌐 **Live URL:** [https://hms-one-coral.vercel.app](https://hms-one-coral.vercel.app)  
> 🔐 **Admin Signin:** [https://hms-one-coral.vercel.app/admin/signin](https://hms-one-coral.vercel.app/admin/signin)

A full-stack, enterprise-grade **Hospital Management System (HMS)** designed to streamline healthcare operations, doctor-patient workflows, emergency services, pharmacy inventory, and administrative management. Built with **Next.js 15 (App Router)**, **React 19**, **Tailwind CSS**, and **MongoDB**.

---

## 📑 Table of Contents

- [🚀 Live Demo & Deployment](#-live-demo--deployment)
- [Key Highlights](#-key-highlights)
- [Architecture & Tech Stack](#-architecture--tech-stack)
- [System Roles & Modules](#-system-roles--modules)
  - [1. Patient & User Portal](#1-patient--user-portal)
  - [2. Administrative & Staff Console](#2-administrative--staff-console)
  - [3. Emergency & Fleet Services](#3-emergency--fleet-services)
  - [4. Pharmacy & Inventory Management](#4-pharmacy--inventory-management)
- [Project Directory Structure](#-project-directory-structure)
- [API Endpoints Overview](#-api-endpoints-overview)
- [Getting Started](#-getting-started)
  - [Prerequisites](#prerequisites)
  - [Environment Configuration](#environment-configuration)
  - [Installation & Setup](#installation--setup)
  - [Seeding Sample Data](#seeding-sample-data)
- [Cron Jobs & Automation](#-cron-jobs--automation)
- [Contributing](#-contributing)
- [License](#-license)

---

## 🚀 Live Demo & Deployment

The application is deployed live on Vercel:

| Environment | URL | Details |
|---|---|---|
| **Live Portal** | [https://hms-one-coral.vercel.app](https://hms-one-coral.vercel.app) | Patient, Doctor & General Public Access |
| **Admin Console** | [https://hms-one-coral.vercel.app/admin/signin](https://hms-one-coral.vercel.app/admin/signin) | Staff, Administrator & Superadmin Dashboard |

---

## ✨ Key Highlights

- **⚡ Modern Next.js 15 App Router**: Server and client component architecture optimized for high performance and fast rendering.
- **🔐 Secure Role-Based Authentication**: Custom JWT and NextAuth integration with protected middleware routes for Patients, Staff, Admins, and Super Admins.
- **📅 Appointment Scheduling**: Real-time doctor directory, slot booking, doctor availability tracking, and automated email confirmation notifications.
- **📄 Digital EHR & Prescriptions**: Secure medical record storage, digital diagnosis logs, and one-click PDF prescription generation via `jsPDF`.
- **🚑 24/7 Emergency & Fleet Dispatch**: Emergency helpline modal, direct ambulance dispatch request, and fleet tracking.
- **🩸 Blood Bank Inventory**: Live monitoring of blood units, donor logs, and urgent blood requisition requests.
- **🛏️ Bed & Ward Management**: Real-time bed occupancy dashboard (ICU, Emergency, General, Semi-private).
- **💊 Pharmacy & Inventory Billing**: Medicine stock tracking, low-inventory alerts, receipt generation, and automatic deduction upon dispensing.
- **📊 Interactive Analytics**: Real-time visualization of appointments, revenue, patient turnover, and inventory metrics powered by `Chart.js`.

---

## 🛠️ Architecture & Tech Stack

| Domain | Technology | Description |
|---|---|---|
| **Framework** | [Next.js 15.1.6](https://nextjs.org/) | React full-stack framework with App Router |
| **Frontend UI** | [React 19](https://react.dev/), [Tailwind CSS](https://tailwindcss.com/) | Responsive, modern healthcare UI design system |
| **Animations** | [Framer Motion 12](https://www.framer.com/motion/) | Smooth UI transitions, modals, and dynamic micro-interactions |
| **Database & ORM**| [MongoDB](https://www.mongodb.com/) & [Mongoose 8](https://mongoosejs.com/) | Schemas for Patients, Doctors, Staff, Beds, Inventory, and Records |
| **Authentication**| [NextAuth.js](https://next-auth.js.org/), [JWT](https://github.com/auth0/node-jsonwebtoken), [bcryptjs](https://github.com/dcodeIO/bcrypt.js) | Token-based auth, secure cookies, and password hashing |
| **PDF Generation**| [jsPDF](https://github.com/parallax/jsPDF), [jspdf-autotable](https://github.com/simonbengtsson/jsPDF-AutoTable), [html2pdf.js](https://github.com/eKoopmans/html2pdf.js) | Generation of prescriptions, medical records, and payment receipts |
| **Analytics** | [Chart.js](https://www.chartjs.org/) & [react-chartjs-2](https://react-chartjs-2.js.org/) | Visual trend charts for hospital revenue and inventory |
| **Email Services**| [Nodemailer](https://nodemailer.com/) | Automated appointment confirmations, alerts, and contact inquiries |

---

## 👥 System Roles & Modules

### 1. Patient & User Portal
- **Dashboard Overview**: Access upcoming appointments, latest prescriptions, and status alerts.
- **Doctor Appointments**: Browse doctors by department/specialty, select available date/time slots, track booking status, or cancel appointments.
- **Electronic Medical Records**: Access diagnosis history, doctor notes, and prescribed medications, with one-click PDF downloads.
- **Bed Availability**: Check current hospital bed availability across ICU, General, and Private wards.
- **Blood Requisitions**: Submit requests for urgent blood units and track approval status.
- **Ambulance Booking**: Book emergency hospital transport with immediate confirmation.

### 2. Administrative & Staff Console (`/admin`)
- **Executive Analytics**: Overview of total revenue, patients admitted, occupancy rates, and appointments.
- **Doctor Management**: Onboard physicians, assign departments, configure schedule slots, and set consultation fees.
- **Staff Operations**: Manage nurses, technicians, pharmacists, and support staff credentials and roles.
- **Appointment Control**: Review, approve, reschedule, or cancel patient bookings with automated email notifications.
- **Bed Allocation**: Assign patients to available beds and process bed release on patient discharge.
- **CMS Content Editor**: Update hospital announcements, health articles, blog posts, and FAQs dynamically.

### 3. Emergency & Fleet Services
- **24/7 Hotline Modal**: One-touch dialing for ambulance and trauma care.
- **Ambulance Management**: Dispatch available units, assign drivers/paramedics, and update operational status (`available`, `dispatched`, `maintenance`).

### 4. Pharmacy & Inventory Management
- **Medicine Stock Tracking**: Real-time quantity counters, unit pricing, batch tracking, and low-stock alerts.
- **Dispensing & Sales**: Automatic stock decrement when linked to patient prescriptions.
- **Receipts & Billing**: Dynamic calculation and printable PDF receipt generation for patient billing.

---

## 📂 Project Directory Structure

```text
hms/
├── public/                     # Static assets, SVG icons, and illustrations
├── src/
│   ├── app/
│   │   ├── admin/              # Admin console routes & signin
│   │   │   ├── dashboard/      # Admin main dashboard page
│   │   │   └── signin/         # Admin login
│   │   ├── api/                # Next.js API route handlers
│   │   │   ├── admin/          # Admin protected endpoints (doctors, staff, beds, etc.)
│   │   │   ├── ambulances/     # Ambulance booking & status endpoints
│   │   │   ├── appointments/   # Appointment scheduling endpoints
│   │   │   ├── auth/           # NextAuth handlers
│   │   │   ├── beds/           # Bed availability endpoints
│   │   │   ├── blood-inventory/# Blood bank endpoints
│   │   │   ├── blood-requests/ # Blood requisition endpoints
│   │   │   ├── cron/           # Background appointment reminders
│   │   │   ├── dashboard/      # User dashboard aggregation
│   │   │   ├── doctors/        # Doctor listing & availability
│   │   │   ├── medical-records/# EHR management
│   │   │   ├── signin/         # Patient signin
│   │   │   └── signup/         # Patient registration
│   │   ├── components/         # Reusable React components
│   │   │   ├── admin/          # Admin panels (Bed, Doctor, Staff, Inventory, etc.)
│   │   │   ├── dashboard/      # Patient dashboard panels
│   │   │   ├── Hero.jsx        # Landing page with emergency care modal
│   │   │   ├── Navbar.jsx      # Navigation header with role detection
│   │   │   └── Footer.jsx      # Footer with quick links & info
│   │   ├── constants/          # Static hospital data, FAQs, blogs, careers
│   │   ├── models/             # Mongoose Schemas (User, Doctor, Bed, Inventory, etc.)
│   │   ├── utils/              # MongoDB connection, Nodemailer, helper scripts
│   │   ├── layout.jsx          # Root application layout
│   │   └── globals.css         # Global Tailwind and custom styles
│   ├── lib/
│   │   └── auth.js             # JWT verification helpers
│   └── middleware.js           # Route protection & role verification
├── .env.example                # Sample environment configuration
├── seed-medical-records.mjs    # Database seeding utility for medical records
├── tailwind.config.js          # Tailwind CSS design system configuration
├── next.config.js              # Next.js server configuration
└── package.json                # Project dependencies and npm scripts
```

---

## 🔌 API Endpoints Overview

### Authentication & Users
| Method | Route | Description |
|---|---|---|
| `POST` | `/api/signup` | Register a new patient account |
| `POST` | `/api/signin` | Authenticate user & issue session JWT |
| `GET` | `/api/check-auth` | Verify current session token |
| `POST` | `/api/admin/signin`| Authenticate administrative user |

### Patient Services
| Method | Route | Description |
|---|---|---|
| `GET` | `/api/dashboard` | Fetch patient summary stats & upcoming items |
| `GET`, `POST` | `/api/appointments` | List patient appointments / Book new appointment |
| `GET` | `/api/beds` | Check live bed availability across wards |
| `GET`, `POST` | `/api/blood-requests` | View or submit emergency blood requisitions |
| `GET` | `/api/medical-records`| Retrieve user medical history and prescriptions |
| `POST` | `/api/ambulances/bookings`| Request emergency ambulance service |

### Admin & Staff Management
| Method | Route | Description |
|---|---|---|
| `GET`, `POST` | `/api/admin/doctors` | View doctors / Register new doctor |
| `GET`, `POST` | `/api/admin/staff` | View staff members / Add staff member |
| `POST` | `/api/admin/beds/assign` | Assign patient to a hospital bed |
| `POST` | `/api/admin/beds/release`| Discharge patient and release bed |
| `GET`, `POST` | `/api/admin/inventory` | Inventory management & stock adjustment |
| `POST` | `/api/admin/receipts` | Generate patient billing receipts |
| `GET`, `POST` | `/api/admin/blood-inventory`| Manage blood bank unit reserves |

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (version `18.18.0` or higher)
- [MongoDB](https://www.mongodb.com/) (Local instance or MongoDB Atlas cluster)
- [npm](https://www.npmjs.com/) or [yarn](https://yarnpkg.com/)

### Environment Configuration
1. Copy the sample environment file:
   ```bash
   cp .env.example .env.local
   ```
2. Open `.env.local` and configure your credentials:
   ```env
   # Database Connection
   MONGO_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/hms?retryWrites=true&w=majority

   # Authentication & JWT
   JWT_SECRET=your_super_secret_jwt_key
   NEXTAUTH_SECRET=your_nextauth_secret_key
   NEXTAUTH_URL=http://localhost:3000

   # Email Service (SMTP / Gmail)
   EMAIL_USER=your-hospital-email@gmail.com
   EMAIL_PASSWORD=your-gmail-app-password
   CONTACT_EMAIL=support@yourhospital.com

   # Environment
   NODE_ENV=development
   ```

### Installation & Setup

1. **Clone the repository**:
   ```bash
   git clone https://github.com/vaibhav3960-coder/hms.git
   cd hms
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Run the development server**:
   ```bash
   npm run dev
   ```

4. **Access the application**:
   - **Live Production:**
     - Patient Portal: [https://hms-one-coral.vercel.app](https://hms-one-coral.vercel.app)
     - Admin Login: [https://hms-one-coral.vercel.app/admin/signin](https://hms-one-coral.vercel.app/admin/signin)
   - **Local Development:**
     - Patient Portal: [http://localhost:3000](http://localhost:3000)
     - Admin Login: [http://localhost:3000/admin/signin](http://localhost:3000/admin/signin)

### Seeding Sample Data

- To seed sample medical records and test data:
  ```bash
  node seed-medical-records.mjs
  ```
- To bootstrap an initial administrator or superadmin account, call the setup routes:
  - `POST /api/setup-admin`
  - `POST /api/setup-superadmin`

---

## ⏰ Cron Jobs & Automation

The application includes automated tasks to keep appointments up-to-date and notify patients:
- **Appointment Checker**: `/api/cron/check-appointments`
  - Automatically queries upcoming appointments scheduled within the next 24 hours.
  - Sends email reminders to patients with doctor details and times.
  - Updates past appointment statuses to `completed`.

---

## 🤝 Contributing

Contributions are always welcome! To contribute:

1. Fork the repository.
2. Create a new branch: `git checkout -b feature/your-feature-name`.
3. Commit your changes: `git commit -m 'feat: add awesome new feature'`.
4. Push to your branch: `git push origin feature/your-feature-name`.
5. Open a Pull Request.

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).
