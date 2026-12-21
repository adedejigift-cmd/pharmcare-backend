# PharmCare Backend

Backend API for **PharmCare**, a Nigerian digital pharmacy discovery and medicine-access platform.

PharmCare helps users find pharmacies, check medicine availability, and compare prices. Pharmacy owners can manage their pharmacy information and medicine inventory.

## Technology Stack

- Node.js
- Express.js
- MongoDB and Mongoose
- JWT Authentication
- Zod Validation

## Local Setup

### 1. Clone the Repository

```bash
git clone https://github.com/adedejigift-cmd/pharmcare-backend.git
cd pharmcare-backend
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the project root using `.env.example` as a guide.

Configure the required MongoDB, JWT, email and frontend environment variables.

Do not commit your `.env` file or share your secret keys.

### 4. Start the Development Server

```bash
npm run dev
```

## Medicine Catalogue Setup

PharmCare has a central medicine catalogue containing 73 source entries.

The catalogue data is stored in:

```text
src/data/medicationCatalogue.json
```

To populate the central product catalogue, run:

```bash
npm run seed:catalogue
```

The seed script is located at:

```text
src/scripts/seedMedicationCatalogue.js
```

**Important notes:**
- Configure your MongoDB connection before running the seed command.
- The script does not overwrite existing product records.
- Entries flagged for review are skipped until verified.
- Reference prices are not pharmacy selling prices.
- Pharmacy owners set their own selling prices through their inventory.

## Pharmacy Inventory

Pharmacy owners can add medicines from the central product catalogue to their pharmacy inventory and set their own selling prices.

Medicine availability and pricing are managed at the pharmacy inventory level.

## API Overview

- Public APIs: Product browsing, medicine discovery and pharmacy discovery.
- Pharmacy APIs: Pharmacy registration, inventory and stock batch management.
- Admin APIs: Pharmacy verification and account management.

## AI Service Integration

`AI_SERVICE_URL` connects the backend API to the separate PharmCare Python service.

The browser does not call this internal service directly.

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Starts the development server using Nodemon |
| `npm start` | Starts the application |
| `npm run seed:admin` | Seeds the admin account |
| `npm run seed:catalogue` | Populates the central medicine catalogue |

## Repository

[PharmCare Backend – GitHub](https://github.com/adedejigift-cmd/pharmcare-backend)