# FreelanceHub — Freelance Marketplace Platform

<div align="center">
  <p><strong>A hybrid mobile freelance marketplace connecting freelancers, clients, and administrators — built with Ionic/Angular on the frontend and Flask + MongoDB on the backend.</strong></p>

  <p>
    <img src="https://img.shields.io/badge/Ionic-8.x-3880FF?logo=ionic&logoColor=white" alt="Ionic 8"/>  
    <img src="https://img.shields.io/badge/Angular-20.x-DD0031?logo=angular&logoColor=white" alt="Angular 20"/>
    <img src="https://img.shields.io/badge/Flask-3.x-000000?logo=flask&logoColor=white" alt="Flask 3"/>
    <img src="https://img.shields.io/badge/MongoDB-7.x-47A248?logo=mongodb&logoColor=white" alt="MongoDB 7"/>
    <img src="https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white" alt="Docker"/>
    <img src="https://img.shields.io/badge/PWA-5A0FC8?logo=pwa&logoColor=white" alt="PWA"/>
    <img src="https://img.shields.io/badge/License-MIT-yellow" alt="License"/>
  </p>
</div>

---

## Table of Contents

1. [Business Overview](#1-business-overview)
2. [Features](#2-features)
3. [Technical Architecture](#3-technical-architecture)
4. [Database Models](#4-database-models)
5. [API Endpoints](#5-api-endpoints)
6. [Client-Freelancer Interaction Lifecycle](#6-client-freelancer-interaction-lifecycle)
7. [User Roles & Permissions](#7-user-roles--permissions)
8. [Running the Application](#8-running-the-application)
9. [Testing](#9-testing)
10. [Project Structure](#10-project-structure)
11. [Technology Stack Summary](#11-technology-stack-summary)
12. [Troubleshooting](#12-troubleshooting)

---

## 1. Business Overview

### What is FreelanceHub?

FreelanceHub is a **hybrid mobile freelance marketplace platform** that brings together three key user groups:

- **Freelancers** — service providers who offer their skills, create gigs, bid on projects, and sell digital products.
- **Clients** — project owners who need work done, post offers with budgets, browse freelancer profiles, and purchase digital assets.
- **Administrators** — platform overseers who manage approvals, monitor statistics, and maintain categories.

The platform supports three distinct marketplaces in one application:

| Marketplace | Description | Key Interaction |
|---|---|---|
| **Gigs** (Fiverr-style) | Freelancers list fixed-price services; clients browse and contact | Browse → Chat → Agreement |
| **Offers/Projects** (Upwork-style) | Clients post project-based offers with budgets; freelancers bid | Post → Proposals → Accept → Work |
| **Digital Store** | Any user can sell or buy digital products (templates, assets, etc.) | List → Approve → Purchase → Download |

### Value Proposition

- **For Freelancers**: Showcase your portfolio, create service gigs, bid on projects, sell digital products, and build your reputation.
- **For Clients**: Post project requirements, browse freelancer profiles and gigs, accept proposals, purchase digital products, and communicate in real-time.
- **For Administrators**: Manage the entire platform from a central dashboard, approve new freelancers, moderate gigs and products, and track platform health.

---

## 2. Features

### Authentication & Roles

- **Registration with Role Selection**: New users sign up and choose their role — `freelancer` or `client`. Admins are pre-seeded.
- **JWT-Based Authentication**: Upon login, the server issues a JSON Web Token (access token) that the frontend includes in the `Authorization: Bearer <token>` header for every authenticated request.
- **Role-Based Access Control (RBAC)**: Backend middleware (`@role_required`) restricts access to endpoints based on the user's role. Frontend route guards (`AuthGuard`) redirect unauthorized users.
- **Token Management**: The frontend stores the JWT in `localStorage` and decodes it to extract the user's ID, role, and email. On logout, the token is cleared.
- **Password Security**: Passwords are hashed using Werkzeug's `generate_password_hash` (PBKDF2 + SHA-256).

### Freelancer Onboarding (6-Step Wizard)

New freelancers go through a structured onboarding wizard before they can use the platform. Each step is a separate page, and progress is tracked:

| Step | Page | Description |
|---|---|---|
| 1. Welcome | `onboarding-welcome` | Overview of what freelancing means on FreelanceHub |
| 2. Basic Info | `onboarding-basic-info` | Full name, phone number, location |
| 3. Bio & Skills | `onboarding-bio-skills` | Professional bio, skill tags (multi-select) |
| 4. CV Upload | `onboarding-cv` | Upload CV/resume file via file picker |
| 5. Portfolio | `onboarding-portfolio` | Links to past work, project examples |
| 6. Review & Submit | `onboarding-review` | Review all entered information, then submit for admin approval |

Once submitted, the freelancer's status becomes `pending`. An admin must approve the account before the freelancer can create gigs or submit proposals. Until then, the freelancer sees a "pending approval" message on their dashboard.

### Freelancer Profiles

- **Profile Viewing**: Any user can view a freelancer's profile at `/profile/:id`, which displays their bio, skills (as styled tags), avatar, and stats.
- **Profile Editing**: Freelancers can edit their own profile (name, bio, phone, skills, avatar) from a dedicated edit page.
- **Avatar Upload**: Images are converted to **base64** strings on the frontend and stored directly in the `avatar_url` field in MongoDB. No external file storage is required.
- **Skills Tags**: Skills are stored as a string array (`["Python", "Flask", "React"]`) and displayed as colored badges.
- **Status Tracking**: The profile page shows the freelancer's current account status (`active`, `pending`, `rejected`, `blocked`).
- **Stats Display**: Each profile shows computed statistics:
  - **Gigs Count** — number of approved gigs
  - **Deals Count** — number of accepted proposals
  - **Reviews Count** — number of reviews received (coming soon)

### Gigs Management

Gigs are fixed-price service listings that freelancers create to advertise their services.

- **CRUD Operations**: Freelancers can create, read, update, and delete their own gigs.
- **Fields**: Title, description, price (number), tags (string array for searchability).
- **Approval Workflow**: New gigs are created with status `pending`. An admin must approve or reject them before they become visible to clients.
- **Tag-Based Filtering**: Clients can filter gigs by clicking on tags. The filter is implemented via URL query parameters (`/gigs?tag=Python`).
- **Role-Based Visibility**:
  - **Clients**: See only `approved` gigs (browsing), or all of their own gigs.
  - **Freelancers**: See all of their own gigs regardless of status.
  - **Admins**: See all gigs across all users, with approve/reject actions.

### Offers / Projects

Offers are project-based listings where a client posts a job with a budget and deadline, and freelancers submit proposals.

- **Client Posts**: A client fills in title, description, budget (number), and deadline (date string). The offer is immediately visible to freelancers.
- **Freelancer Browsing**: Freelancers can browse all `open` offers, filter by budget range or keywords.
- **Offer Statuses**: `open` → `in_progress` (when proposal accepted) → `completed` or `cancelled`.

### Proposals

Freelancers bid on offers by submitting a proposal with their price and a pitch message.

- **Submission**: Freelancer specifies an `amount` and a `message` explaining why they're a good fit.
- **Review**: The client who owns the offer can view all proposals, compare amounts and messages.
- **Accept / Reject**: The client can accept one proposal — this:
  1. Changes the accepted proposal's status to `accepted`
  2. Changes all other proposals' status to `rejected`
  3. Changes the offer status to `in_progress`
- **Pre-Acceptance Chat**: Before accepting, the client and freelancer can chat (optional negotiation).

### Messaging

The messaging system provides real-time communication between any two users on the platform.

- **Conversations List**: `GET /api/conversations` returns a list of unique conversation partners with the last message and unread count for each.
- **Chat View**: `GET /api/messages/:userId` returns all messages between the current user and a specific other user, sorted by date.
- **Polling (3 seconds)**: The frontend uses `setInterval` to poll for new messages every 3 seconds, providing near-real-time updates without WebSockets.
- **Mark as Read**: `PUT /api/messages/:id/read` marks a specific message as read (updates the `read` boolean).
- **Chat Initiation**: Chats can be started from gig pages ("Contact Freelancer" button) or from proposals.
- **Offer Context**: Messages exchanged in the context of an offer include an optional `offer_id` reference for grouping.

### Digital Store

The store allows users to buy and sell digital products (templates, graphics, code snippets, documents, etc.).

- **Product Listings**: Sellers (any user role) can upload products with title, description, price, version, license type, and tags.
- **File Upload**: Product files are uploaded using `FormData` (multipart/form-data) and saved to the backend's `uploads/products/` directory.
- **Approval Workflow**: New products are `pending`. Admins must approve them before they appear in the store.
- **Purchase (Simulated)**: A client clicks "Purchase", and the backend:
  1. Generates a unique `download_token` (UUID)
  2. Creates an `Order` document linking buyer, product, amount, and token
  3. Returns the token to the buyer
- **Download with Token**: The buyer can download the file using the token: `GET /api/products/download/:token`. The token is validated against the `orders` collection.
- **Token Security**: Each download token is a UUID v4, making it practically impossible to guess. Tokens are one-to-one with orders.

### Admin Dashboard

Admins have a dedicated dashboard with full platform oversight.

- **Statistics Overview**: `GET /api/admin/stats` returns:
  - Total users (count by role)
  - Total gigs (count by status)
  - Total products (count by status)
  - Total offers (count by status)
  - Total orders
  - Recent registrations
- **User Management**: `GET /api/admin/users?status=pending` lists users by status. Admin can approve or reject freelancer registrations.
- **Gig Approvals**: Admin can list all pending gigs and approve/reject them.
- **Product Approvals**: Admin can list all pending products and validate them.
- **Category Management**: Admin can create and delete categories (no edit needed).

### Full Client-Freelancer Lifecycle

The platform supports a complete interaction flow from discovery to completion:

```
Offer Posted → Proposals Submitted → Chat → Proposal Accepted → Work in Progress → Completed
```

Each status transition is tracked in the database, and both parties can see the current state at all times.

---

## 3. Technical Architecture

### System Architecture

```
┌─────────────────────────────────┐
│          Ionic App              │
│   (Angular 20 + Capacitor 8)    │
│         Hybrid Mobile           │
│      (PWA / Android APK)        │
├─────────────────────────────────┤
│         HTTP / REST             │
│    Authorization: Bearer JWT    │
└──────────────┬──────────────────┘
               │
               ▼
┌─────────────────────────────────┐
│         Flask API Server        │
│         (Python 3.12)           │
│   Flask-PyMongo + JWT Extended  │
├─────────────────────────────────┤
│   Blueprints │ Middleware │ Utils│
│   40+ RESTful API Endpoints     │
├─────────────────────────────────┤
│  Routes organized by resource:  │
│  /api/auth   /api/gigs  /api/   │
│  offers /proposals /messages    │
│  /products /orders /admin /etc. │
└──────────────┬──────────────────┘
               │
               ▼
┌─────────────────────────────────┐
│         MongoDB 7 Database      │
│   Collections: users, gigs,     │
│   offers, proposals, messages,  │
│   products, orders, categories  │
│   Relationships via ObjectId    │
└─────────────────────────────────┘
```

### Frontend (Ionic / Angular)

| Technology | Version | Purpose |
|---|---|---|
| Ionic Framework | 8.x | Mobile-first UI components, gestures, theming |
| Angular | 20.x | SPA framework: routing, data binding, services |
| Capacitor | 8.x | Native runtime for building APK / iOS |
| TypeScript | 5.x | Type safety, interfaces, enums |

**Key Libraries & Dependencies:**

```json
{
  "@angular/common": "^20.0.0",
  "@ionic/angular": "^8.5.0",
  "@capacitor/core": "^8.0.0",
  "@capacitor/android": "^8.0.0",
  "rxjs": "~7.8.0",
  "tslib": "^2.3.0",
  "zone.js": "~0.15.0"
}
```

**Pages (20+ feature pages):**

| Module | Pages |
|---|---|
| Auth | Login, Register |
| Onboarding | Welcome, Basic Info, Bio & Skills, CV Upload, Portfolio, Review & Submit |
| Gig | Gig List, Gig Detail, Gig Create, Gig Edit |
| Offer | Offer List, Offer Detail, Offer Create, Offer Edit |
| Proposal | Proposal Create |
| Message | Conversations List, Chat View |
| Store | Product List, Product Detail, Product Create, Product Edit |
| Profile | Profile View, Profile Edit |
| Admin | Dashboard, User Approvals, Gig Approvals, Product Approvals, Category Management |

**Services:**

- **`ApiService`** — Central HTTP service that prepends the JWT token to every request via Angular `HttpInterceptor`. Handles all GET/POST/PUT/DELETE calls to the backend.
- **`AuthService`** — Manages login, registration, token storage, user info caching, and logout. Provides `isLoggedIn()`, `getCurrentUser()`, `getRole()` methods.
- **`StorageService`** — Wraps `localStorage` for persisting the JWT token and cached user data across page reloads.

**Routing & Guards:**

```typescript
const routes: Routes = [
  { path: 'login', loadChildren: ... },
  { path: 'gigs', loadChildren: ..., canActivate: [AuthGuard], data: { roles: ['client', 'freelancer', 'admin'] } },
  { path: 'admin', loadChildren: ..., canActivate: [AuthGuard], data: { roles: ['admin'] } },
  { path: 'onboarding', loadChildren: ..., canActivate: [AuthGuard], data: { roles: ['freelancer'] } },
];
```

- **`AuthGuard`** checks if the user is logged in and optionally validates their role against the route's `data.roles`.
- Lazy-loaded modules ensure the initial bundle size is minimal.
- Unauthenticated users are redirected to the login page.

**UI & Theming:**

- **Primary Color**: Purple `#7C3AED` (used for buttons, headers, active states).
- **Fonts**: Poppins (headings), Open Sans (body text).
- **Form Inputs**: All forms use clean, custom-styled `<div>`-based inputs instead of Ionic's `<ion-input>` for a more consistent, branded look.
- **Responsive Design**: Works on mobile and desktop breakpoints.

### Backend (Flask)

| Technology | Version | Purpose |
|---|---|---|
| Flask | 3.x | Web framework / routing |
| Flask-PyMongo | 3.x | MongoDB integration |
| Flask-JWT-Extended | 4.x | JWT creation and validation |
| Flask-CORS | 5.x | Cross-origin resource sharing |
| Werkzeug | 3.x | Password hashing |
| Python | 3.12+ | Runtime |

**Architecture Pattern:**

```
backend/
├── app.py              # Application factory (create_app)
├── config.py           # Mongo URI, JWT_SECRET, upload folder
├── database.py         # MongoDB connection singleton (db = MongoClient(...))
├── run.py              # Entry point: app.run(host='0.0.0.0', port=5001)
├── seed.py             # Database seeder (37 documents)
├── middleware/
│   └── auth.py         # jwt_required, role_required, get_current_user
├── models/             # Data classes / dict helpers
│   ├── user.py, gig.py, offer.py, proposal.py
│   ├── message.py, product.py, order.py, category.py
├── routes/             # Blueprint modules
│   ├── auth.py, profiles.py, gigs.py, offers.py
│   ├── proposals.py, messages.py, store.py, orders.py
│   ├── admin.py, categories.py
└── utils/
    └── helpers.py      # File handling, token generation
```

**Middleware Decorators:**

```python
# middleware/auth.py

def jwt_required(f):
    """Validates the Bearer token from the Authorization header.
    Sets g.current_user with the decoded user dict."""
    @wraps(f)
    def decorated(*args, **kwargs):
        token = request.headers.get('Authorization', '').replace('Bearer ', '')
        try:
            payload = jwt.decode(token, current_app.config['JWT_SECRET'], algorithms=['HS256'])
            g.current_user = mongo.db.users.find_one({'_id': ObjectId(payload['sub'])})
        except Exception:
            return jsonify({'error': 'Invalid or expired token'}), 401
        return f(*args, **kwargs)
    return decorated

def role_required(*roles):
    """Restricts access to users with a specific role.
    Must be used after @jwt_required."""
    def decorator(f):
        @wraps(f)
        def decorated(*args, **kwargs):
            if g.current_user.get('role') not in roles:
                return jsonify({'error': 'Insufficient permissions'}), 403
            return f(*args, **kwargs)
        return decorated
    return decorator
```

**Endpoints Overview: 40+ RESTful API Endpoints**

| Blueprint | Prefix | Endpoints |
|---|---|---|
| Auth | `/api/auth` | `register`, `login`, `me`, `profile`, `profile/<id>` |
| Profiles | `/api/profiles` | List freelancers, Get by ID |
| Gigs | `/api/gigs` | CRUD + approve/reject |
| Offers | `/api/offers` | CRUD + mine |
| Proposals | `/api/proposals` | List, Create, Accept/Reject |
| Messages | `/api/messages`, `/api/conversations` | Send, List, Read |
| Store | `/api/products` | CRUD + purchase + download + validate |
| Orders | `/api/orders` | Purchase history |
| Admin | `/api/admin` | Stats, users, status updates |
| Categories | `/api/categories` | CRUD |

### Database (MongoDB 7)

MongoDB is a **NoSQL document database** that stores data as JSON-like documents (BSON). FreelanceHub uses it for its schema flexibility, fast prototyping, and seamless integration with Python dicts.

**Collections:**
- `users` — All user accounts
- `gigs` — Freelancer service listings
- `offers` — Client project postings
- `proposals` — Freelancer bids on offers
- `messages` — Chat messages between users
- `products` — Digital store product listings
- `orders` — Purchase records
- `categories` — Platform categories (e.g., "Web Development", "Graphic Design")

**Relationship Pattern:**

FreelanceHub uses **ObjectId references** (manual references) rather than embedded documents. References are resolved at query time using the application layer:

```python
# Example: Finding gigs with freelancer details
gigs = mongo.db.gigs.find({'status': 'approved'})
for gig in gigs:
    freelancer = mongo.db.users.find_one({'_id': gig['freelancer_id']})
    gig['freelancer'] = {
        'name': freelancer['full_name'],
        'avatar': freelancer.get('avatar_url', ''),
        'role': freelancer['role']
    }
```

**No Formal ORM/ODM:**

FreelanceHub uses **raw PyMongo** (via Flask-PyMongo) instead of an ODM like MongoEngine. This means:
- All operations use dictionary literals `{'key': 'value'}`
- Queries use PyMongo's native syntax `find()`, `find_one()`, `insert_one()`, `update_one()`, etc.
- There is no schema validation at the database level (enforced at the application layer instead)

---

## 4. Database Models

### User Model

```json
{
  "_id": "ObjectId",
  "email": "string (unique, indexed)",
  "password_hash": "string (pbkdf2:sha256 hashed)",
  "full_name": "string",
  "role": "freelancer | client | admin",
  "status": "active | pending | rejected | blocked",
  "bio": "string (optional)",
  "skills": ["string"],
  "phone": "string (optional)",
  "avatar_url": "string (base64 or URL)",
  "created_at": "ISODate",
  "updated_at": "ISODate"
}
```

**Indexes:** `email` (unique), `role`, `status`

### Gig Model

```json
{
  "_id": "ObjectId",
  "freelancer_id": "ObjectId (ref: users)",
  "title": "string",
  "description": "string",
  "price": "number (float)",
  "tags": ["string"],
  "status": "pending | approved | rejected",
  "created_at": "ISODate",
  "updated_at": "ISODate"
}
```

**Indexes:** `freelancer_id`, `status`, `tags`

### Offer Model

```json
{
  "_id": "ObjectId",
  "client_id": "ObjectId (ref: users)",
  "title": "string",
  "description": "string",
  "budget": "number (float)",
  "deadline": "string (date)",
  "status": "open | in_progress | completed | cancelled",
  "created_at": "ISODate",
  "updated_at": "ISODate"
}
```

**Indexes:** `client_id`, `status`

### Proposal Model

```json
{
  "_id": "ObjectId",
  "offer_id": "ObjectId (ref: offers)",
  "freelancer_id": "ObjectId (ref: users)",
  "amount": "number (float)",
  "message": "string",
  "status": "pending | accepted | rejected",
  "created_at": "ISODate"
}
```

**Indexes:** `offer_id`, `freelancer_id`

### Message Model

```json
{
  "_id": "ObjectId",
  "sender_id": "ObjectId (ref: users)",
  "receiver_id": "ObjectId (ref: users)",
  "content": "string",
  "read": "boolean (default: false)",
  "offer_id": "ObjectId (optional, ref: offers)",
  "created_at": "ISODate"
}
```

**Indexes:** `sender_id`, `receiver_id`, composite `(sender_id, receiver_id)`

### Product Model

```json
{
  "_id": "ObjectId",
  "seller_id": "ObjectId (ref: users)",
  "title": "string",
  "description": "string",
  "price": "number (float)",
  "version": "string",
  "license_type": "string",
  "tags": ["string"],
  "file_url": "string (path to uploaded file)",
  "file_original_name": "string",
  "status": "pending | approved | rejected",
  "created_at": "ISODate",
  "updated_at": "ISODate"
}
```

**Indexes:** `seller_id`, `status`

### Order Model

```json
{
  "_id": "ObjectId",
  "buyer_id": "ObjectId (ref: users)",
  "product_id": "ObjectId (ref: products)",
  "amount": "number (float)",
  "download_token": "string (UUID v4, unique)",
  "purchased_at": "ISODate"
}
```

**Indexes:** `buyer_id`, `download_token` (unique)

### Category Model

```json
{
  "_id": "ObjectId",
  "name": "string (unique)",
  "created_at": "ISODate"
}
```

**Indexes:** `name` (unique)

---

## 5. API Endpoints

### Authentication (`/api/auth`)

| Method | Endpoint | Auth | Roles | Description |
|---|---|---|---|---|
| POST | `/api/auth/register` | No | All | Register new user (email, password, full_name, role) |
| POST | `/api/auth/login` | No | All | Login (email, password) → returns JWT + user info |
| GET | `/api/auth/me` | Yes | All | Get current user's profile from token |
| PUT | `/api/auth/profile` | Yes | All | Update current user's profile (name, bio, phone, skills, avatar) |
| GET | `/api/auth/profile/<id>` | No | All | Get any user's public profile by ID |

**Register Request:**
```json
{
  "email": "ahmed.benali@email.com",
  "password": "password123",
  "full_name": "Ahmed Ben Ali",
  "role": "freelancer"
}
```

**Login Response:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "_id": "665a1b2c3d4e5f6a7b8c9d0e",
    "email": "ahmed.benali@email.com",
    "full_name": "Ahmed Ben Ali",
    "role": "freelancer",
    "status": "active"
  }
}
```

### Profiles (`/api/profiles`)

| Method | Endpoint | Auth | Roles | Description |
|---|---|---|---|---|
| GET | `/api/profiles` | No | All | List all freelancers (optionally filter by skills) |
| GET | `/api/profiles/<id>` | No | All | Get freelancer profile with computed gig count |

### Gigs (`/api/gigs`)

| Method | Endpoint | Auth | Roles | Description |
|---|---|---|---|---|
| GET | `/api/gigs` | No | All | List approved gigs (optional `?tag=Python` filter) |
| GET | `/api/gigs/mine` | Yes | Freelancer, Admin | List current user's gigs |
| GET | `/api/gigs/<id>` | No | All | Get gig details with freelancer info |
| POST | `/api/gigs` | Yes | Freelancer | Create new gig |
| PUT | `/api/gigs/<id>` | Yes | Freelancer, Admin | Update gig (owner only) |
| DELETE | `/api/gigs/<id>` | Yes | Freelancer, Admin | Delete gig (owner only) |
| PUT | `/api/gigs/<id>/approve` | Yes | Admin | Approve pending gig |
| PUT | `/api/gigs/<id>/reject` | Yes | Admin | Reject pending gig |

**Create Gig Request:**
```json
{
  "title": "Professional Python Web Scraper",
  "description": "I will build a custom web scraper...",
  "price": 150.00,
  "tags": ["Python", "Web Scraping", "Data Extraction"]
}
```

### Offers (`/api/offers`)

| Method | Endpoint | Auth | Roles | Description |
|---|---|---|---|---|
| GET | `/api/offers` | Yes | Freelancer, Admin | List open offers |
| GET | `/api/offers/mine` | Yes | Client, Admin | List current user's offers |
| GET | `/api/offers/<id>` | Yes | All | Get offer with proposals |
| POST | `/api/offers` | Yes | Client | Create new offer |
| PUT | `/api/offers/<id>` | Yes | Client | Update offer (owner only) |
| DELETE | `/api/offers/<id>` | Yes | Client, Admin | Delete offer |

### Proposals (`/api/proposals`)

| Method | Endpoint | Auth | Roles | Description |
|---|---|---|---|---|
| GET | `/api/proposals` | Yes | All | List proposals (freelancer sees own, client sees on their offers) |
| POST | `/api/proposals` | Yes | Freelancer | Submit proposal on an offer |
| PUT | `/api/proposals/<id>` | Yes | Client | Accept or reject a proposal |

**Submit Proposal Request:**
```json
{
  "offer_id": "665a1b2c3d4e5f6a7b8c9d10",
  "amount": 200.00,
  "message": "I have 5 years of experience in this field..."
}
```

**Accept Proposal Response:**
```json
{
  "message": "Proposal accepted. Other proposals rejected.",
  "proposal_id": "665a1b2c3d4e5f6a7b8c9d15",
  "offer_id": "665a1b2c3d4e5f6a7b8c9d10",
  "offer_status": "in_progress"
}
```

### Messages (`/api/messages`, `/api/conversations`)

| Method | Endpoint | Auth | Roles | Description |
|---|---|---|---|---|
| GET | `/api/conversations` | Yes | All | List conversations with last message and unread count |
| GET | `/api/messages/<user_id>` | Yes | All | Get chat history with a specific user |
| POST | `/api/messages` | Yes | All | Send a message |
| PUT | `/api/messages/<id>/read` | Yes | All | Mark a message as read |

**Send Message Request:**
```json
{
  "receiver_id": "665a1b2c3d4e5f6a7b8c9d0f",
  "content": "Hello, I'm interested in your gig!",
  "offer_id": "665a1b2c3d4e5f6a7b8c9d10"
}
```

### Store (`/api/products`)

| Method | Endpoint | Auth | Roles | Description |
|---|---|---|---|---|
| GET | `/api/products` | No | All | List approved products |
| GET | `/api/products/mine` | Yes | All | List current user's products (all statuses) |
| GET | `/api/products/<id>` | No | All | Get product details with seller info |
| POST | `/api/products` | Yes | All | Create product (multipart/form-data with file upload) |
| PUT | `/api/products/<id>` | Yes | All | Update product (owner only) |
| DELETE | `/api/products/<id>` | Yes | All | Delete product (owner only) |
| POST | `/api/products/<id>/purchase` | Yes | Client | Purchase product (simulated payment, returns download token) |
| GET | `/api/products/download/<token>` | No | All | Download product file using order token |
| PUT | `/api/products/<id>/validate` | Yes | Admin | Approve or reject pending product |

**Create Product Request (multipart/form-data):**
| Field | Type | Description |
|---|---|---|
| title | string | Product title |
| description | string | Product description |
| price | number | Price in TND |
| version | string | Version number (e.g., "1.0") |
| license_type | string | License type (e.g., "Commercial", "Personal") |
| tags | string | Comma-separated tags |
| file | file | The digital product file to upload |

**Purchase Response:**
```json
{
  "message": "Purchase successful",
  "order_id": "665a1b2c3d4e5f6a7b8c9d20",
  "download_token": "a1b2c3d4-e5f6-7890-abcd-ef1234567890"
}
```

### Orders (`/api/orders`)

| Method | Endpoint | Auth | Roles | Description |
|---|---|---|---|---|
| GET | `/api/orders/mine` | Yes | All | List current user's purchase history |

### Admin (`/api/admin`)

| Method | Endpoint | Auth | Roles | Description |
|---|---|---|---|---|
| GET | `/api/admin/stats` | Yes | Admin | Platform statistics overview |
| GET | `/api/admin/users` | Yes | Admin | List users (optional `?status=pending` filter) |
| PUT | `/api/admin/users/<id>/status` | Yes | Admin | Update user status (approve/reject/block) |

**Stats Response:**
```json
{
  "total_users": {"all": 10, "freelancers": 4, "clients": 5, "admins": 1},
  "total_gigs": {"all": 8, "pending": 3, "approved": 4, "rejected": 1},
  "total_products": {"all": 5, "pending": 2, "approved": 3, "rejected": 0},
  "total_offers": {"all": 6, "open": 3, "in_progress": 2, "completed": 1, "cancelled": 0},
  "total_orders": 3,
  "recent_users": [...]
}
```

### Categories (`/api/categories`)

| Method | Endpoint | Auth | Roles | Description |
|---|---|---|---|---|
| GET | `/api/categories` | No | All | List all categories |
| POST | `/api/categories` | Yes | Admin | Create new category |
| DELETE | `/api/categories/<id>` | Yes | Admin | Delete category |

---

## 6. Client-Freelancer Interaction Lifecycle

The platform supports three distinct interaction scenarios, each tailored to a different type of work arrangement.

### Scenario 1: Offer + Proposal + Chat (Official Project Workflow)

This is the **full project workflow**, equivalent to platforms like Upwork or Freelancer.com. It involves structured bidding and formal acceptance.

```
┌──────────┐    ┌──────────────┐    ┌──────────────┐    ┌──────────┐
│  Client  │    │  Freelancer  │    │   System     │    │  Chat    │
└────┬─────┘    └──────┬───────┘    └──────┬───────┘    └────┬─────┘
     │                  │                   │                 │
     │  1. Post Offer   │                   │                 │
     │─────────────────►│                   │                 │
     │  /api/offers     │                   │                 │
     │                  │                   │                 │
     │                  │  2. Browse Offers │                 │
     │                  │◄─────────────────►│                 │
     │                  │                   │                 │
     │                  │  3. Submit        │                 │
     │                  │  Proposal         │                 │
     │                  │──────────────────►│                 │
     │                  │  /api/proposals   │                 │
     │                  │                   │                 │
     │  4. Review       │                   │                 │
     │  Proposals       │                   │                 │
     │◄────────────────►│                   │                 │
     │                  │                   │                 │
     │◄─────────────────────────────────────► 5. Pre-Accept   │
     │  (Optional Negotiation via Chat)     │    Chat         │
     │                  │                   │                 │
     │  6. Accept       │                   │                 │
     │  Proposal        │                   │                 │
     │──────────────────►  Auto-reject      │                 │
     │  PUT /proposals  │  others           │                 │
     │  /:id            │  Offer→in_progress│                 │
     │                  │                   │                 │
     │◄─────────────────────────────────────► 7. Active       │
     │  (Real-time collaboration)          │    Chat         │
     │                  │                   │                 │
     │  8. Mark         │                   │                 │
     │  Completed       │                   │                 │
     │──────────────────►  Offer→completed  │                 │
     └──────────────────┴───────────────────┴─────────────────┘
```

**Step-by-step:**

1. **Client posts an Offer** with title, description, budget, and deadline. Status: `open`.
2. **Freelancers discover** the Offer by browsing or filtering. They see the budget and deadline.
3. **Freelancer submits a Proposal** with their price and a message explaining their qualifications.
4. **Client reviews Proposals** — compares multiple freelancers' bids side-by-side.
5. **Pre-acceptance Chat** (optional) — the client and a promising freelancer can exchange messages to clarify requirements, negotiate price, or discuss timelines.
6. **Client accepts a Proposal** — the system:
   - Sets the accepted proposal's status to `accepted`
   - Auto-rejects all other proposals on the same offer
   - Changes the offer status from `open` to `in_progress`
7. **Active Collaboration** — both parties can continue using the chat for communication during the project.
8. **Client marks as Completed** — the offer status changes to `completed`.

### Scenario 2: Gig + Direct Chat (Fiverr-style)

This is a **direct service model** where freelancers list fixed-price services and clients can initiate contact immediately.

```
┌──────────┐         ┌──────────────┐         ┌──────────┐
│  Client  │         │  Freelancer  │         │  Chat    │
└────┬─────┘         └──────┬───────┘         └────┬─────┘
     │                      │                      │
     │  1. Browse Gigs      │                      │
     │─────────────────────►│                      │
     │                      │                      │
     │  2. Open Gig Detail  │                      │
     │─────────────────────►│                      │
     │                      │                      │
     │  3. Click            │                      │
     │  "Contact"           │                      │
     │────────────────────────────────────────────►│
     │                      │  4. Chat Initiated   │
     │                      │  (No proposal req.)  │
     │◄────────────────────────────────────────────┤
     │                      │                      │
     │  5. Negotiate &      │                      │
     │  Agree (off-platform)│                      │
     └──────────────────────┴──────────────────────┘
```

**Step-by-step:**

1. **Client browses Gigs** — views approved gigs with search and tag filtering.
2. **Client opens a Gig detail** page — sees full description, price, tags, and freelancer info.
3. **Client clicks "Contact Freelancer"** button — this programmatically opens a chat with the freelancer.
4. **Direct negotiation** begins in the chat — no formal proposal system needed.
5. **Work agreement** happens outside the platform's formal workflow (the platform facilitates discovery and communication, but the actual contract is handled directly).

### Scenario 3: Store Purchase (Digital Products)

This is an **e-commerce flow** for digital goods where a seller lists a product and a buyer purchases it for download.

```
┌──────────┐    ┌──────────┐    ┌──────────────┐    ┌──────────────┐
│  Seller  │    │  Admin   │    │    Buyer     │    │    System    │
└────┬─────┘    └────┬─────┘    └──────┬───────┘    └──────┬───────┘
     │                │                 │                   │
     │ 1. Upload      │                 │                   │
     │ Product        │                 │                   │
     │─────────────────── Status:      │                   │
     │                │   pending       │                   │
     │                │                 │                   │
     │                │ 2. Approve      │                   │
     │                │─────────────────│──────────────────►│
     │                │ PUT /products   │                   │
     │                │ /:id/validate   │                   │
     │                │                 │                   │
     │                │                 │ 3. Browse Store   │
     │                │                 │──────────────────►│
     │                │                 │                   │
     │                │                 │ 4. Find Product   │
     │                │                 │──────────────────►│
     │                │                 │                   │
     │                │                 │ 5. Purchase       │
     │                │                 │──────────────────►│
     │                │                 │ POST /products    │
     │                │                 │ /:id/purchase     │
     │                │                 │                   │
     │                │                 │◄──────────────────│
     │                │                 │ 6. Download       │
     │                │                 │ Token Received    │
     │                │                 │                   │
     │                │                 │ 7. Download File  │
     │                │                 │──────────────────►│
     │                │                 │ GET /products     │
     │                │                 │ /download/:token  │
     │                │                 │◄──────────────────│
     └────────────────┴─────────────────┴──────────────────┘
```

**Step-by-step:**

1. **Seller uploads a digital product** — fills in title, description, price, version, license type, and uploads a file via multipart/form-data. Status: `pending`.
2. **Admin approves the product** — the admin reviews the listing and approves it. Status: `approved`.
3. **Buyer browses the Store** — views all approved products with search and filter.
4. **Buyer finds a product** — opens the product detail page to see full info.
5. **Buyer purchases** — clicks the purchase button (simulated payment). The system creates an `Order` with a unique download token.
6. **Download token** is returned to the buyer — displayed on screen and associated with the order.
7. **Buyer downloads the file** — uses the token to download the product file via `GET /api/products/download/<token>`.

---

## 7. User Roles & Permissions

### Freelancer

| Capability | Notes |
|---|---|
| Register | Creates account with role `freelancer`. Status starts as `pending`. |
| Onboarding | Must complete 6-step wizard before accessing platform features. |
| View Profile | Can view and edit own profile. |
| Create Gigs | Creates gigs with status `pending`. Must wait for admin approval. |
| Manage Gigs | Can edit/delete own gigs (any status). |
| Browse Offers | Can view all `open` offers. |
| Submit Proposals | Can bid on any `open` offer (one proposal per offer). |
| View Proposals | Can see own proposals and their status (`pending`, `accepted`, `rejected`). |
| Chat | Can initiate and participate in conversations. |
| Sell Products | Can upload products to the store (need admin approval). |
| Purchase Products | Can buy products from the store. |

**Restrictions:**
- Cannot post offers (client feature).
- Cannot access admin routes.
- Cannot approve/reject anything.
- Gigs and products are invisible to others until approved.

### Client

| Capability | Notes |
|---|---|
| Register | Creates account with role `client`. Status is immediately `active`. |
| View / Edit Profile | Full profile management. |
| Browse Gigs | Can view all `approved` gigs. |
| Contact Freelancers | Can click "Contact" on any gig to start a chat. |
| Post Offers | Can create project offers with budget and deadline. |
| Manage Offers | Can edit/delete own offers. |
| Review Proposals | Can view all proposals on own offers. |
| Accept / Reject Proposals | Can accept one proposal per offer (auto-rejects others). |
| Mark Offers Completed | Can finalize an offer as completed. |
| Chat | Can initiate and participate in conversations. |
| Purchase Products | Can buy products from the store (receives download token). |
| Sell Products | Can also upload products to the store. |

**Restrictions:**
- Cannot create gigs (freelancer feature).
- Cannot submit proposals.
- Cannot access admin routes.

### Admin

| Capability | Notes |
|---|---|
| Dashboard | Full platform statistics (users, gigs, products, offers, orders). |
| User Management | List users by status, approve/reject freelancer registrations. |
| Gig Approvals | View pending gigs, approve or reject them. |
| Product Approvals | View pending products, approve or reject them. |
| Category Management | Create and delete platform categories. |
| Full CRUD | Can read and modify any resource across the platform. |

**Restrictions:**
- Cannot create gigs or submit proposals (by convention, though technically permitted).

### Role Matrix

| Feature | Freelancer | Client | Admin |
|---|---|---|---|
| Register | ✅ (pending) | ✅ (active) | ❌ (seeded) |
| Create Gig | ✅ | ❌ | ❌ |
| Post Offer | ❌ | ✅ | ❌ |
| Submit Proposal | ✅ | ❌ | ❌ |
| Chat | ✅ | ✅ | ✅ |
| Purchase Product | ✅ | ✅ | ✅ |
| Sell Product | ✅ | ✅ | ❌ |
| Approve Gig | ❌ | ❌ | ✅ |
| Approve Product | ❌ | ❌ | ✅ |
| Approve User | ❌ | ❌ | ✅ |
| Manage Categories | ❌ | ❌ | ✅ |
| View Dashboard | ❌ | ❌ | ✅ |

---

## 8. Running the Application

### Prerequisites

- **Docker Desktop** (for containerized setup — recommended for evaluation)
- **OR** the following installed locally:
  - Python 3.12 or higher
  - Node.js 24 or higher
  - MongoDB 7 (Community Server)
- **For APK build** (optional):
  - Java JDK 21
  - Android SDK (API level 34+)
  - Gradle (bundled with Capacitor wrapper)

### Method 1: Docker (Recommended)

Docker Compose orchestrates three services: the Flask backend, the Angular frontend (served via Nginx), and MongoDB.

```bash
# Clone the repository
git clone <repository-url>
cd FreelanceHub

# Start all services in detached mode
docker compose up -d

# Check status
docker compose ps

# View logs
docker compose logs -f
```

**Access after starting:**
| Service | URL |
|---|---|
| Frontend (Ionic App) | [http://localhost](http://localhost) |
| Backend API | [http://localhost:5001/api](http://localhost:5001/api) |
| MongoDB | `localhost:27017` (internal to Docker network) |

**Important:** After the first `docker compose up`, the MongoDB container will be empty. You need to seed the database (see Seed Data section below). If the seed script doesn't auto-run, execute it manually:

```bash
# Run the seeder against the running backend container
docker compose exec backend python seed.py
```

Or if you need to reset everything:

```bash
docker compose down -v    # WARNING: Deletes volumes (fresh DB)
docker compose up -d
docker compose exec backend python seed.py
```

### Method 2: Manual Setup

#### Backend Setup

```bash
cd backend

# Create virtual environment (recommended)
python -m venv venv

# Activate it
# Windows:
venv\Scripts\Activate
# Linux/Mac:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Seed the database with test data
# Make sure MongoDB is running on localhost:27017
python seed.py

# Start the Flask development server
python run.py
```

The backend will start at `http://localhost:5001`. API endpoints are prefixed with `/api`.

#### Frontend Setup

```bash
cd frontend

# Install dependencies (--legacy-peer-deps may be needed for Angular 20 + Ionic 8)
npm install --legacy-peer-deps

# Development mode (with hot reload)
ionic serve

# OR: Build for production
npm run build
```

The frontend development server will start at `http://localhost:8100`.

**Configure the backend URL:**
Edit `frontend/src/environments/environment.ts`:

```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:5001/api'
};
```

For production, edit `frontend/src/environments/environment.prod.ts`:

```typescript
export const environment = {
  production: true,
  apiUrl: 'http://localhost:5001/api'
};
```

### Seed Accounts

After running `seed.py`, the following accounts are available for testing:

| Role | Email | Password | Status |
|---|---|---|---|
| **Admin** | `admin@freelancehub.com` | `admin123` | Active |
| **Client** | `hela.trabelsi@email.com` | `password123` | Active |
| **Freelancer** | `ahmed.benali@email.com` | `password123` | Active |
| **Freelancer** | `sarra.cherif@email.com` | `password123` | Active |
| **Freelancer** | `mohamed.slim@email.com` | `password123` | Active |
| **Client** | `ines.khemiri@email.com` | `password123` | Active |
| **Pending Freelancer** | `nadia.benali@email.com` | `password123` | Pending |

### Build APK (Android)

```bash
cd frontend

# Install Capacitor Android platform
npm install @capacitor/android --legacy-peer-deps

# Copy web build to native project
npx cap copy android

# Build the APK
cd android
gradlew.bat assembleDebug

# The APK will be at:
# frontend/android/app/build/outputs/apk/debug/app-debug.apk
```

To open in Android Studio for further customization:

```bash
npx cap open android
```

---

## 9. Testing

### Backend API Tests

The project includes several test scripts to validate backend functionality:

```bash
cd backend

# Run API endpoint tests (tests all major endpoints)
python test_api.py

# Run full workflow integration test
# (covers registration, login, gig CRUD, offers, proposals, messaging, store)
python test_flow.py

# Verify seeded data
python verify_seed.py
```

### Test Coverage

| Test Script | What It Tests |
|---|---|
| `test_api.py` | Individual API endpoints for auth, gigs, offers, proposals, messages, store, admin |
| `test_flow.py` | End-to-end workflow: register → login → create gig → post offer → submit proposal → send message → purchase product |
| `verify_seed.py` | Ensures all 37+ seed documents exist in the correct collections |

### Manual Testing Checklist

After setting up and seeding the database, you can manually verify:

1. **Authentication**: Login with each seed account (admin, client, freelancer).
2. **Freelancer Flow**: Create a gig → check it's pending → admin approves → it appears in listings.
3. **Client Flow**: Post an offer → freelancer submits proposal → client accepts → offer goes in_progress.
4. **Messaging**: Start a chat from a gig page → send messages → verify 3-second polling updates.
5. **Store**: Upload a product as any user → admin approves → purchase and download.
6. **Admin Dashboard**: View stats → approve pending users → approve pending gigs → manage categories.

---

## 10. Project Structure

```
FreelanceHub/
│
├── docker-compose.yml          # Orchestrates backend, frontend, MongoDB
├── .gitignore
└── README.md                   # This file
│
├── backend/                    # Flask REST API
│   ├── app.py                  # Flask application factory (create_app)
│   ├── config.py               # MongoDB URI, JWT secret, upload config
│   ├── database.py             # PyMongo connection singleton
│   ├── run.py                  # Entry point: app.run(host='0.0.0.0', port=5001)
│   ├── seed.py                 # Database seeder (37 documents across 7 collections)
│   ├── requirements.txt        # Python dependencies
│   ├── Dockerfile              # Backend container image
│   │
│   ├── middleware/
│   │   └── auth.py             # @jwt_required, @role_required, get_current_user
│   │
│   ├── models/                  # Data classes returning dict structures
│   │   ├── __init__.py
│   │   ├── user.py             # User schema + helper functions
│   │   ├── gig.py              # Gig schema + helper functions
│   │   ├── offer.py            # Offer schema + helper functions
│   │   ├── proposal.py         # Proposal schema + helper functions
│   │   ├── message.py          # Message schema + helper functions
│   │   ├── product.py          # Product schema + helper functions
│   │   ├── order.py            # Order schema + helper functions
│   │   └── category.py         # Category schema + helper functions
│   │
│   ├── routes/                  # Blueprint modules
│   │   ├── __init__.py
│   │   ├── auth.py             # Register, login, profile endpoints
│   │   ├── profiles.py         # Freelancer profile listings
│   │   ├── gigs.py             # Gig CRUD + admin approve/reject
│   │   ├── offers.py           # Offer CRUD
│   │   ├── proposals.py        # Proposal submit + accept/reject
│   │   ├── messages.py         # Chat + conversations
│   │   ├── store.py            # Product CRUD + purchase + download + validate
│   │   ├── orders.py           # Purchase history
│   │   ├── admin.py            # Dashboard stats + user management
│   │   └── categories.py       # Category CRUD
│   │
│   ├── utils/
│   │   ├── __init__.py
│   │   └── helpers.py          # File upload handling, token generation
│   │
│   ├── uploads/                # Uploaded product files
│   │   └── products/           # Stored by filename (UUID-based)
│   │
│   └── test_*.py               # Test scripts
│
├── frontend/                   # Ionic / Angular app
│   ├── package.json            # NPM dependencies + scripts
│   ├── angular.json            # Angular CLI config
│   ├── ionic.config.json       # Ionic project config
│   ├── tsconfig.json           # TypeScript compiler options
│   ├── capacitor.config.ts     # Capacitor native config
│   ├── Dockerfile              # Multi-stage: build → Nginx
│   ├── nginx.conf              # Nginx config (SPA fallback)
│   │
│   ├── src/
│   │   ├── index.html          # SPA entry point
│   │   ├── main.ts             # Angular bootstrap
│   │   ├── global.scss          # Global styles (Purple theme, fonts)
│   │   ├── theme/
│   │   │   └── variables.scss  # Ionic theme variables
│   │   │
│   │   ├── environments/
│   │   │   ├── environment.ts          # Dev API URL
│   │   │   └── environment.prod.ts     # Prod API URL
│   │   │
│   │   ├── app/
│   │   │   ├── app.component.html      # Shell layout (ion-router-outlet)
│   │   │   ├── app.component.ts        # Root component
│   │   │   ├── app.component.scss      # Shell styles
│   │   │   ├── app.module.ts           # Root module
│   │   │   ├── app-routing.module.ts   # Routes + lazy loading
│   │   │   │
│   │   │   ├── guards/
│   │   │   │   └── auth.guard.ts       # AuthGuard (role-based route protection)
│   │   │   │
│   │   │   ├── services/
│   │   │   │   ├── api.service.ts      # HTTP client with JWT interceptor
│   │   │   │   ├── auth.service.ts     # Login/logout/token management
│   │   │   │   └── storage.service.ts  # localStorage wrapper
│   │   │   │
│   │   │   ├── models/
│   │   │   │   ├── user.model.ts       # User interface
│   │   │   │   ├── gig.model.ts        # Gig interface
│   │   │   │   ├── offer.model.ts      # Offer interface
│   │   │   │   ├── proposal.model.ts   # Proposal interface
│   │   │   │   ├── message.model.ts    # Message interface
│   │   │   │   ├── product.model.ts    # Product interface
│   │   │   │   └── order.model.ts      # Order interface
│   │   │   │
│   │   │   └── pages/                  # Feature pages
│   │   │       ├── login/              # Login page
│   │   │       ├── register/           # Registration page
│   │   │       ├── tabs/               # Tab navigation shell
│   │   │       ├── home/               # Home / landing page
│   │   │       ├── profile/            # Profile view + edit
│   │   │       │
│   │   │       ├── onboarding/         # 6-step freelancer wizard
│   │   │       │   ├── welcome/
│   │   │       │   ├── basic-info/
│   │   │       │   ├── bio-skills/
│   │   │       │   ├── cv/
│   │   │       │   ├── portfolio/
│   │   │       │   └── review/
│   │   │       │
│   │   │       ├── gigs/               # Gig management
│   │   │       │   ├── gig-list/
│   │   │       │   ├── gig-detail/
│   │   │       │   ├── gig-create/
│   │   │       │   └── gig-edit/
│   │   │       │
│   │   │       ├── offers/             # Offer management
│   │   │       │   ├── offer-list/
│   │   │       │   ├── offer-detail/
│   │   │       │   ├── offer-create/
│   │   │       │   └── offer-edit/
│   │   │       │
│   │   │       ├── proposals/          # Proposal submission
│   │   │       │   └── proposal-create/
│   │   │       │
│   │   │       ├── messages/           # Chat system
│   │   │       │   ├── conversations/
│   │   │       │   └── chat/
│   │   │       │
│   │   │       ├── store/              # Digital store
│   │   │       │   ├── product-list/
│   │   │       │   ├── product-detail/
│   │   │       │   ├── product-create/
│   │   │       │   └── product-edit/
│   │   │       │
│   │   │       └── admin/              # Admin dashboard
│   │   │           ├── dashboard/
│   │   │           ├── user-approvals/
│   │   │           ├── gig-approvals/
│   │   │           ├── product-approvals/
│   │   │           └── categories/
│   │   │
│   │   └── assets/                     # Static assets (images, icons)
│   │
│   ├── android/                        # Capacitor-generated Android project
│   │   └── app/
│   │       └── build/
│   │           └── outputs/
│   │               └── apk/
│   │                   └── debug/
│   │                       └── app-debug.apk   # Built APK
│   │
│   └── www/                            # Production build output (gitignored)
│
└── docs/                              # (Optional) Additional documentation
```

---

## 11. Technology Stack Summary

### Frontend (Presentation Layer)

| Technology | Version | Role |
|---|---|---|
| **Ionic Framework** | 8.x | Mobile-first UI component library (tabs, modals, lists, forms, headers) |
| **Angular** | 20.x | Full-featured SPA framework (components, services, routing, HTTP client) |
| **Capacitor** | 8.x | Native bridge for Android/iOS (APK build, camera, file system) |
| **TypeScript** | 5.x | Type-safe superset of JavaScript |
| **RxJS** | 7.x | Reactive extensions (HTTP requests, polling, event handling) |
| **SCSS / CSS3** | — | Custom styling with Ionic theming |
| **PWA** | — | Progressive Web App support (installable, offline-ready via service workers) |

### Backend (API Layer)

| Technology | Version | Role |
|---|---|---|
| **Python** | 3.12+ | Programming language |
| **Flask** | 3.x | Lightweight WSGI web framework |
| **Flask-PyMongo** | 3.x | MongoDB connector for Flask |
| **Flask-JWT-Extended** | 4.x | JWT token creation, validation, and refresh |
| **Flask-CORS** | 5.x | Cross-Origin Resource Sharing (allows frontend at port 8100 to call backend at 5001) |
| **Werkzeug** | 3.x | Password hashing (`generate_password_hash`, `check_password_hash`) |
| **PyJWT** | 2.x | Low-level JWT encode/decode |
| **PyMongo** | 4.x | Native MongoDB driver for Python |

### Database (Data Layer)

| Technology | Version | Role |
|---|---|---|
| **MongoDB** | 7.x | NoSQL document database (BSON documents, schemaless) |
| **MongoDB Atlas** | — | Optional cloud hosting |

### DevOps & Infrastructure

| Technology | Version | Role |
|---|---|---|
| **Docker** | Latest | Container runtime |
| **Docker Compose** | Latest | Multi-container orchestration |
| **Nginx** | Latest | Static file serving for production frontend (reverse proxy inside container) |
| **Gradle** | — | Android APK build system |

### Authentication Flow

```
                            ┌──────────────────────────────────────────┐
                            │          JWT Authentication              │
                            │                                          │
Client                     │  Server                                  │
  │                        │    │                                      │
  │── POST /api/auth/login ──►  │                                      │
  │  {email, password}     │    │                                      │
  │                        │    │  Verify password hash                │
  │                        │    │  Create JWT payload:                 │
  │                        │    │  { sub: user_id,                     │
  │                        │    │    role: 'freelancer',               │
  │                        │    │    exp: now + 24h }                  │
  │◄── {access_token, user} ──  │                                      │
  │                        │    │                                      │
  │── GET /api/gigs ───────────►│                                      │
  │  Authorization:       │    │                                      │
  │  Bearer <token>       │    │  Decode + verify JWT                 │
  │                        │    │  Set g.current_user                 │
  │◄── {gigs array} ───────────│                                      │
  │                        │    │                                      │
  └────────────────────────┴────┴──────────────────────────────────────┘
```

### Frontend-Backend Communication Pattern

```
┌─────────────────────────────────────────────────────────┐
│              HTTP Request/Response Cycle                 │
│                                                         │
│  Angular HttpClient ──► HttpInterceptor ──► Flask API   │
│       (Service)           (Adds JWT)       (Route +     │
│                                                  Auth)  │
│                              │                          │
│                          localStorage ◄── JWT Token     │
│                          (AuthService)                  │
└─────────────────────────────────────────────────────────┘
```

---

## 12. Troubleshooting

### Common Issues & Solutions

#### Port Conflicts

| Issue | Symptom | Solution |
|---|---|---|
| **Port 5000 blocked** | Backend fails to start on Windows | Backend uses port **5001** (not 5000) to avoid IIS conflict. Verify `run.py` uses `port=5001`. |
| **Port 5001 in use** | `OSError: [Errno 98]` or `Address already in use` | Find the process: `netstat -ano \| findstr :5001` then kill it: `taskkill /PID <pid> /F`. |
| **Port 80 in use** | Docker frontend doesn't start | Change the host port in `docker-compose.yml` from `80:80` to e.g. `8080:80`. |

#### Docker Issues

| Issue | Solution |
|---|---|
| **Empty database after `docker compose up`** | Run `docker compose exec backend python seed.py` to seed fresh data. |
| **Volume persistence causing stale data** | Run `docker compose down -v` to delete volumes, then `docker compose up -d` to start fresh. |
| **Container exits immediately** | Check logs: `docker compose logs backend` or `docker compose logs frontend`. |
| **MongoDB connection refused** | Ensure MongoDB container is healthy: `docker compose ps mongodb`. The backend may need a restart if it started before MongoDB was ready: `docker compose restart backend`. |

#### Windows-Specific Issues

| Issue | Solution |
|---|---|
| **Unicode/encoding errors** | Set UTF-8 encoding before running Python: `$env:PYTHONIOENCODING='utf-8'` |
| **Long file path errors** | Enable long paths: `git config --system core.longpaths true` or move the repo closer to root (e.g., `C:\FreelanceHub`). |
| **Docker Desktop not running** | Start Docker Desktop from the Start menu. Ensure WSL2 or Hyper-V backend is enabled. |
| **Gradle build fails** | Ensure Java JDK 21 is installed: `java -version`. Set `JAVA_HOME` environment variable. |

#### CORS Issues

The backend has CORS enabled for all origins, but if you encounter CORS errors in the browser console:

1. Verify the frontend is calling the correct backend URL (`http://localhost:5001/api`).
2. Check `config.py` has `CORS_ORIGINS = "*"`.
3. Ensure `Flask-CORS` is initialized in `app.py`.
4. If using `ionic serve`, it runs on port 8100 (which should be allowed by `*`).

#### Form Input Styling

All forms in the frontend use **custom-styled `<div>`-based inputs** rather than Ionic's built-in `<ion-input>` component. This was done to achieve a cleaner, more consistent look across the app. If you see unstyled input fields, check that `global.scss` is properly imported and the custom input styles are being applied.

#### File Upload Issues

| Issue | Solution |
|---|---|
| **Upload fails silently** | Check the backend `uploads/products/` directory exists and is writable. |
| **Large file upload fails** | Flask has a default 16 MB max content length. Increase it in `config.py`: `MAX_CONTENT_LENGTH = 50 * 1024 * 1024` (50 MB). |
| **Download token invalid** | Ensure the token is a valid UUID v4 string. Tokens are generated server-side with `uuid.uuid4()`. |

#### Application Not Loading

| Issue | Solution |
|---|---|
| **Blank screen in browser** | Open the browser console (F12). Check for JavaScript errors. Ensure the frontend build succeeded. |
| **White screen on mobile** | If using Capacitor, run `npx cap copy` and rebuild. Ensure the `www/` directory is up-to-date. |
| **Routes not working** | Check `app-routing.module.ts` for correct lazy-loading paths. Ensure `AuthGuard` is not blocking the route unintentionally. |

### Quick Debugging Commands

```bash
# Check if backend is running and responding
curl http://localhost:5001/api/auth/me

# Check if MongoDB is accessible from backend
docker compose exec backend python -c "
from database import mongo
print('Collections:', mongo.db.list_collection_names())
print('Users count:', mongo.db.users.count_documents({}))
"

# View backend logs in real-time
docker compose logs -f backend

# Check all running containers
docker compose ps

# Check network connectivity between containers
docker compose exec frontend curl -s http://backend:5001/api/auth/me
```

---

<div align="center">
  <hr style="width: 50%;" />
  <p>
    <strong>FreelanceHub</strong> — Built with Ionic, Angular, Flask & MongoDB<br/>
    A hybrid mobile freelance marketplace platform for university project evaluation.
  </p>
  <p>
    <sub>Last updated: May 2026</sub>
  </p>
</div>
