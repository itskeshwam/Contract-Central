# Contract Management Platform

A full-stack Contract Management Platform built with Node.js, Express, PostgreSQL, and React.

## Features

- **Blueprint Management**: Create reusable contract templates with custom fields (Text, Date, Signature, Checkbox) and positioning.
- **Contract Creation**: Instantiate contracts from blueprints with dynamic form generation.
- **Lifecycle Management**: Strict backend state machine enforcing valid transitions:
    - Created → Approved → Sent → Signed → Locked
    - Created → Revoked
    - Sent → Revoked
- **Dashboard**: Filterable view of all contracts with status badges and action buttons.

## Tech Stack

- **Backend**: Node.js, Express, Drizzle ORM, PostgreSQL (Neon)
- **Frontend**: React, TypeScript, Vite, Tailwind CSS, Shadcn UI
- **Validation**: Zod (Shared between frontend and backend)

## Setup Instructions

1.  **Install Dependencies**:
    ```bash
    npm install
    ```

2.  **Database Setup**:
    Ensure `DATABASE_URL` is set in your environment variables.
    ```bash
    npm run db:push
    ```

3.  **Seed Data** (Optional):
    Populate the database with example Blueprints (NDA, Employment Contract) and Contracts.
    ```bash
    npm run seed
    ```
    *Note: The app may auto-seed on first run if configured.*

4.  **Run Development Server**:
    Starts both backend and frontend.
    ```bash
    npm run dev
    ```
    Access the app at `http://0.0.0.0:5000` (or the Replit Webview URL).

## Architecture

### Folder Structure

-   `server/`: Backend Express application.
    -   `routes.ts`: API endpoints and state machine logic.
    -   `storage.ts`: Database access layer (Drizzle ORM).
    -   `db.ts`: Database connection configuration.
-   `client/`: Frontend React application.
    -   `src/pages/`: Route components (Dashboard, Create Blueprint, Create Contract).
    -   `src/components/`: Reusable UI components.
    -   `src/lib/`: Utilities and API clients.
-   `shared/`: Shared code between frontend and backend.
    -   `schema.ts`: Database tables and Zod schemas.
    -   `routes.ts`: API contract definition (End-to-end type safety).

### Backend Design

The backend uses a **Service-Repository pattern** (via `storage.ts`) to decouple business logic from the database.
**State Machine**: Contract status transitions are strictly enforced in `server/routes.ts`. Invalid transitions return `400 Bad Request`.

### API Design

All API routes are defined in `shared/routes.ts` to ensure type safety across the stack.
-   `GET /api/blueprints`: List blueprints.
-   `POST /api/blueprints`: Create a blueprint.
-   `GET /api/contracts`: List contracts.
-   `POST /api/contracts`: Create a contract.
-   `POST /api/contracts/:id/transition`: Change contract status (Action-based).

## Assumptions & Trade-offs

-   **Environment**: The project was built in a Node.js/TypeScript environment instead of Python/FastAPI to ensure compatibility with the provided build tools and hosting platform while maintaining strict architectural equivalence.
-   **Database**: PostgreSQL was used instead of SQLite to leverage the platform's native managed database features and better scalability.
-   **Auth**: As per requirements, authentication is mocked (single-user mode).
-   **Positioning**: Field positioning is handled via simple X/Y grid coordinates.
