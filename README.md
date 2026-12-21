# PharmCare Backend

Backend API for **PharmCare**, a digital pharmacy discovery and medicine access platform.

PharmCare helps users find pharmacies, check medicine availability, and compare prices. It also allows pharmacy owners and authorised staff to manage their pharmacy information and medicine inventory.

## Technology Stack

- Node.js
- Express.js
- MongoDB and Mongoose
- JWT Authentication
- Zod Validation

## Getting Started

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

Create a `.env` file in the project root and add the required environment variables.

Use `.env.example` as a guide. Do not commit your `.env` file or share your secret keys.

### 4. Start the Development Server

```bash
npm run dev
```

## Medicine Catalogue Setup

PharmCare has a central medicine catalogue containing 73 medicine entries.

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
- Run the seed command after configuring your MongoDB connection.
- The script is designed to add catalogue records without overwriting existing product records.
- Some entries are flagged for review and may require verification before being made available.
- The reference prices from the source catalogue are not pharmacy selling prices.
- Pharmacists manage their own selling prices through their pharmacy inventory.

## Pharmacy Inventory

Pharmacists can add medicines from the central product catalogue to their pharmacy inventory and set their own selling prices.

Medicine availability and pricing are managed at the pharmacy inventory level, not in the central product catalogue.

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Starts the development server using Nodemon |
| `npm start` | Starts the application |
| `npm run seed:admin` | Seeds the admin account |
| `npm run seed:catalogue` | Populates the central medicine catalogue |

## Repository

[PharmCare Backend – GitHub](https://github.com/adedejigift-cmd/pharmcare-backend)