# Vamsavruksham Full Stack Application

Vamsavruksham is a family tree registration application with a Node.js/Express backend, MySQL database, Sequelize ORM, Razorpay payment integration, and the existing HTML/CSS/JavaScript frontend.

The application flow is:

1. User enters mobile number and family member details.
2. Application is saved in MySQL.
3. Razorpay order is created.
4. User completes payment in Razorpay checkout.
5. Backend verifies Razorpay signature.
6. Application status becomes `PAID`.
7. User can view, print, or download the family tree as PDF.

## Technology Stack

- Node.js
- Express.js
- MySQL
- Sequelize ORM
- Razorpay Payment Gateway
- HTML/CSS/JavaScript frontend

## Project Structure

```text
project
├── config
│   ├── database.js
│   └── razorpay.js
├── controllers
├── services
├── repositories
├── models
├── routes
├── middleware
├── utils
├── public
├── scripts
│   ├── schema.sql
│   └── sync-db.js
├── docs
│   └── API.md
├── app.js
├── server.js
├── package.json
├── .env.example
└── README.md
```

## Prerequisites

Install these before running the project:

- Node.js 18 or newer
- MySQL Server
- npm
- Razorpay account and API keys

Check versions:

```bash
node -v
npm -v
mysql --version
```

## 1. Install Dependencies

From the project root:

```bash
npm install
```

## 2. Create Environment File

Copy `.env.example` to `.env` in the project root:

```bash
copy .env.example .env
```

On PowerShell you can also use:

```powershell
Copy-Item .env.example .env
```

Update `.env` with your local values:

```env
PORT=3000

DB_HOST=localhost
DB_PORT=3306
DB_NAME=vamsavruksham
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_LOGGING=false

PAYMENT_AMOUNT=9900
PAYMENT_CURRENCY=INR
RAZORPAY_KEY_ID=rzp_test_your_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
```

Important:

- Do not put Razorpay secret keys in frontend files.
- Do not commit `.env`.
- `PAYMENT_AMOUNT` is in paise. `9900` means Rs. 99.

## 3. Create MySQL Database and Tables

Option A: Use the SQL script:

```bash
mysql -u root -p < scripts/schema.sql
```

If your MySQL user is different:

```bash
mysql -u your_user -p < scripts/schema.sql
```

Option B: Use Sequelize sync:

```bash
npm run db:sync
```

If you get this error:

```text
Access denied for user 'root'@'localhost'
```

Then your `.env` database username/password is not correct. Update:

```env
DB_USER=root
DB_PASSWORD=your_mysql_password
```

Then run again:

```bash
npm run db:sync
```

## 4. Razorpay Setup

1. Log in to Razorpay Dashboard.
2. Go to Account & Settings.
3. Open API Keys.
4. Generate test keys.
5. Copy the Key ID and Key Secret into `.env`:

```env
RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxx
RAZORPAY_KEY_SECRET=xxxxxxxxxxxxxxxx
```

For live payments, use live keys only after Razorpay account activation/KYC is complete.

## 5. Run the Application

Development mode:

```bash
npm run dev
```

Production/start mode:

```bash
npm start
```

Open the app:

```text
http://localhost:3000/home.html
```

## Main Pages

- Home: `http://localhost:3000/home.html`
- New application: `http://localhost:3000/index.html`
- Old application edit: `http://localhost:3000/old-application.html`
- Old print/search: `http://localhost:3000/old-print.html`
- Search by mobile: `http://localhost:3000/search.html`
- Printable view: `http://localhost:3000/view/VV2026000001`

Replace `VV2026000001` with the actual application number.

## Application Flow

### New Application

1. Open `home.html`.
2. Click `NEW APPLICATION`.
3. Enter mobile number.
4. Add at least one family member.
5. Define relation, generation, and linked member.
6. Click `FINAL SUBMIT NEXT`.
7. Application is saved in MySQL.
8. Payment page opens.

### Payment

1. Click `PAY NOW`.
2. Razorpay checkout opens.
3. Complete test/live payment.
4. Backend verifies Razorpay signature.
5. Application status changes to `PAID`.
6. Printable family tree opens.

### Search Existing Application

Open:

```text
http://localhost:3000/search.html
```

Enter a 10 digit mobile number. The page displays:

- Application number
- Application status
- Payment status
- Family members
- Link to edit
- Link to view tree

### Print or Download PDF

Open:

```text
http://localhost:3000/view/APPLICATION_NO
```

Example:

```text
http://localhost:3000/view/VV2026000001
```

Use:

- `PRINT` to print
- `DOWNLOAD PDF` to open browser print dialog and save as PDF

The printable tree is enabled only when application status is `PAID`.

## Database Tables

### applications

- `id`
- `application_no`
- `mobile_no`
- `status`
- `created_at`
- `updated_at`

Status values:

- `PENDING_PAYMENT`
- `PAID`
- `FAILED`

Application number format:

```text
VV2026000001
VV2026000002
VV2026000003
```

### family_members

- `id`
- `application_id`
- `member_uuid`
- `member_name`
- `age`
- `gender`
- `status`
- `relation_name`
- `generation_no`
- `linked_member_uuid`
- `created_at`
- `updated_at`

### payments

- `id`
- `application_id`
- `razorpay_order_id`
- `razorpay_payment_id`
- `razorpay_signature`
- `amount`
- `payment_status`
- `created_at`
- `updated_at`

Payment status values:

- `CREATED`
- `SUCCESS`
- `FAILED`

## API Endpoints

Full API documentation is available in:

```text
docs/API.md
```

Important endpoints:

```text
POST /api/applications
PUT /api/applications/:applicationNo
GET /api/applications/mobile/:mobile
GET /api/applications/:applicationNo
POST /api/payments/create-order
POST /api/payments/verify
GET /view/:applicationNo
```

## Useful Commands

Install dependencies:

```bash
npm install
```

Run development server:

```bash
npm run dev
```

Run production server:

```bash
npm start
```

Sync database:

```bash
npm run db:sync
```

Create database from SQL:

```bash
mysql -u root -p < scripts/schema.sql
```

## Troubleshooting

### Server does not start

Check `.env` exists in the project root and has valid database credentials.

### MySQL access denied

Update:

```env
DB_USER=root
DB_PASSWORD=your_mysql_password
```

Then run:

```bash
npm run db:sync
```

### Razorpay order creation fails

Check:

- `RAZORPAY_KEY_ID` is set.
- `RAZORPAY_KEY_SECRET` is set.
- Internet connection is working.
- Razorpay account keys are valid.

### Payment verification fails

Payment verification uses Razorpay HMAC signature validation:

```text
orderId|paymentId
```

If verification fails, check that frontend and backend are using the same Razorpay environment:

- Test key ID with test secret
- Live key ID with live secret

### Print page says payment is not complete

The application must have:

```text
applications.status = PAID
```

and payment verification must complete successfully.

## Security Notes

- Secrets are loaded from `.env`.
- Razorpay payment signature is verified on the backend.
- Helmet, CORS, and rate limiting are enabled.
- Frontend no longer persists application data in `localStorage`.

## Deployment Notes

For deployment:

1. Set production `.env` values on the server.
2. Create the MySQL database using `scripts/schema.sql`.
3. Run:
   ```bash
   npm install --omit=dev
   npm start
   ```
4. Use a process manager such as PM2 if needed.
5. Configure HTTPS on the domain before using live Razorpay payments.
