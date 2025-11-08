# Form Builder API

A powerful and flexible form builder system with admin panel capabilities. Built with Express.js, TypeScript, and MongoDB.

## Features

### Admin Features

- Create, edit, and delete forms
- Manage form fields with comprehensive field types
- Support for nested/conditional fields (radio/select options)
- Field validation (min/max, regex, required)
- Reorder fields via drag-and-drop (order management)
- View and manage form submissions
- Token-based authentication

### Public Features

- List available active forms
- Fetch form definitions for dynamic rendering
- Submit form responses with server-side validation
- Rate limiting for security

### Field Types Supported

- `text` - Single-line text input
- `textarea` - Multi-line text input
- `number` - Numeric input with min/max validation
- `email` - Email input with format validation
- `date` - Date picker
- `checkbox` - Boolean or multi-select
- `radio` - Single selection with optional nested fields
- `select` - Dropdown selection with optional nested fields
- `file` - allow pdf and image upload with 5 mb limit

**For complete API testing examples with JSON request bodies for every endpoint, see:**
## Project Structure

```
form-builder/
├── src/
│   ├── config/
│   │   └── database.ts          # MongoDB connection
│   ├── controllers/
│   │   ├── formController.ts    # Form & field management
│   │   └── submissionController.ts  # Form submissions
│   ├── middlewares/
│   │   ├── auth.ts              # Authentication middleware
│   │   ├── rateLimiter.ts       # Rate limiting
│   │   └── validator.ts         # Request validation
│   ├── models/
│   │   ├── Form.ts              # Form schema
│   │   ├── Submission.ts        # Submission schema
│   │   └── index.ts
│   ├── routes/
│   │   ├── adminRoutes.ts       # Admin API routes
│   │   ├── publicRoutes.ts      # Public API routes
│   │   └── index.ts
│   ├── types/
│   │   └── index.ts             # TypeScript interfaces
│   ├── utils/
│   │   ├── errorHandler.ts      # Error handling utilities
│   │   └── validation.ts        # Validation utilities
│   └── index.ts                 # Main application entry
├── .env.example
├── .gitignore
├── package.json
├── tsconfig.json
└── README.md
```

## Installation & Setup

### Prerequisites

- Node.js (v16 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

### Step 1: Install Dependencies

```bash
npm install
```

### Step 2: Environment Configuration

Create a `.env` file in the root directory:


Edit `.env` with your configuration:

```env
# Server Configuration
PORT=3000
NODE_ENV=development

# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/form-builder

# Admin Authentication
ADMIN_TOKEN=your-secret-admin-token-here
JWT_SECRET=your-jwt-secret-key-here

# CORS
CORS_ORIGIN=http://localhost:3000

### Step 3: Run the Application

**Development Mode** (with auto-reload):

```bash
npm run dev
```

**Production Mode**:

```bash
# Build TypeScript
npm run build

# Start server
npm start
```

The server will start on `http://localhost:3000`

## API Documentation

### Base URL

```
http://localhost:3000/api
```

### Authentication

Admin endpoints require authentication via Bearer token:

```
Authorization: Bearer your-secret-admin-token-here
```

---

## Public API Endpoints

### 1. List Available Forms

**GET** `/api/public/forms`

Returns all active forms (title and description only).

**Response:**

```json
{
  "success": true,
  "count": 2,
  "data": [
    {
      "_id": "65abc123...",
      "title": "Contact Form",
      "description": "Get in touch with us"
    }
  ]
}
```

### 2. Get Form Details

**GET** `/api/public/forms/:id`

Returns complete form definition including all fields.

**Response:**

```json
{
  "success": true,
  "data": {
    "_id": "65abc123...",
    "title": "Contact Form",
    "description": "Get in touch with us",
    "fields": [
      {
        "_id": "65abc456...",
        "label": "Full Name",
        "type": "text",
        "name": "fullName",
        "required": true,
        "order": 0,
        "validation": {
          "min": 2,
          "max": 100
        }
      },
      {
        "_id": "65abc789...",
        "label": "Email",
        "type": "email",
        "name": "email",
        "required": true,
        "order": 1
      }
    ]
  }
}
```

### 3. Submit Form

**POST** `/api/public/forms/:id/submit`

Submit form responses.

**Request Body:**

```json
{
  "responses": {
    "fullName": "John Doe",
    "email": "john@example.com",
    "message": "Hello!"
  }
}
```

**Response (Success):**

```json
{
  "success": true,
  "message": "Form submitted successfully",
  "data": {
    "submissionId": "65abc999..."
  }
}
```

**Response (Validation Error):**

```json
{
  "success": false,
  "error": "Validation failed",
  "errors": {
    "email": "Email is required",
    "fullName": "Full Name must be at least 2 characters"
  }
}
```

---

## Admin API Endpoints

All admin endpoints require authentication header.

### Form Management

#### 1. Create Form

**POST** `/api/admin/forms`

**Request Body:**

```json
{
  "title": "Contact Form",
  "description": "Get in touch with us",
  "isActive": true,
  "fields": [
    {
      "label": "Full Name",
      "type": "text",
      "name": "fullName",
      "required": true,
      "order": 0,
      "validation": {
        "min": 2,
        "max": 100
      }
    },
    {
      "label": "Email",
      "type": "email",
      "name": "email",
      "required": true,
      "order": 1
    },
    {
      "label": "Preferred Contact Method",
      "type": "radio",
      "name": "contactMethod",
      "required": true,
      "order": 2,
      "options": [
        {
          "value": "email",
          "label": "Email",
          "nestedFields": [
            {
              "label": "Best Time to Email",
              "type": "select",
              "name": "emailTime",
              "required": true,
              "order": 0,
              "options": [
                { "value": "morning", "label": "Morning" },
                { "value": "afternoon", "label": "Afternoon" }
              ]
            }
          ]
        },
        {
          "value": "phone",
          "label": "Phone",
          "nestedFields": [
            {
              "label": "Phone Number",
              "type": "text",
              "name": "phoneNumber",
              "required": true,
              "order": 0
            }
          ]
        }
      ]
    }
  ]
}
```

#### 2. Get All Forms

**GET** `/api/admin/forms?isActive=true`


#### 3. Update Form

**PUT** `/api/admin/forms/:id`

**Request Body:**

```json
{
  "title": "Updated Contact Form",
  "isActive": false
}
```

#### 4. Delete Form

**DELETE** `/api/admin/forms/:id`

### Field Management

#### 5. Add Field to Form

**POST** `/api/admin/forms/:id/fields`

**Request Body:**

```json
{
  "label": "Phone Number",
  "type": "text",
  "name": "phone",
  "required": false,
  "order": 3,
  "validation": {
    "regex": "^[0-9]{10}$",
    "regexMessage": "Phone must be 10 digits"
  }
}
```

#### 7. Update Field

**PUT** `/api/admin/forms/:id/fields/:fieldId`

#### 8. Delete Field

**DELETE** `/api/admin/forms/:id/fields/:fieldId`

#### 9. Reorder Fields

**POST** `/api/admin/forms/:id/fields/reorder`

**Request Body:**

```json
{
  "fieldOrders": [
    { "fieldId": "65abc456...", "order": 0 },
    { "fieldId": "65abc789...", "order": 1 },
    { "fieldId": "65abc012...", "order": 2 }
  ]
}
```

### Submission Management

#### 10. Get All Submissions

**GET** `/api/admin/submissions?page=1&limit=50&formId=65abc123...`

#### 11. Get Form Submissions

**GET** `/api/admin/forms/:id/submissions?page=1&limit=50`

**Response:**

```json
{
  "success": true,
  "data": [
    {
      "_id": "65abc999...",
      "formId": "65abc123...",
      "responses": {
        "fullName": "John Doe",
        "email": "john@example.com"
      },
      "submittedAt": "2024-01-15T10:30:00.000Z",
      "ipAddress": "192.168.1.1"
    }
  ],
  "pagination": {
    "total": 100,
    "page": 1,
    "pages": 2,
    "limit": 50
  }
}
```


---

## Validation Rules

### Field Validation

- **Text/Textarea**: min/max length, regex pattern
- **Number**: min/max value
- **Email**: automatic email format validation
- **Date**: valid date format
- **Radio/Select**: value must be in options
- **Required**: field must have a value

### Nested Fields

When a radio or select field is chosen, nested fields can be conditionally required based on the selected option.

Example: If user selects "Phone" as contact method, the "Phone Number" nested field becomes required.

---

## Security Features

1. **Authentication**: Token-based admin authentication
2. **Input Sanitization**: XSS prevention on all inputs
3. **Helmet.js**: Security headers
4. **CORS**: Configurable origin restrictions
5. **Validation**: Server-side validation for all inputs

---

## Testing the API

### Using cURL

**Create a Form:**

```bash
curl -X POST http://localhost:3000/api/admin/forms \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer your-secret-admin-token-here" \
  -d '{
    "title": "Test Form",
    "description": "A test form",
    "fields": [
      {
        "label": "Name",
        "type": "text",
        "name": "name",
        "required": true,
        "order": 0
      }
    ]
  }'
```

**Submit a Form:**

```bash
curl -X POST http://localhost:3000/api/public/forms/FORM_ID/submit \
  -H "Content-Type: application/json" \
  -d '{
    "responses": {
      "name": "John Doe"
    }
  }'
```

### Using Postman

1. Import the API endpoints
2. Set environment variable `ADMIN_TOKEN`
3. Use Bearer token authentication for admin routes

---

## Error Handling

All errors follow this format:

```json
{
  "success": false,
  "error": "Error message here"
}
```

Validation errors include details:

```json
{
  "success": false,
  "error": "Validation failed",
  "errors": {
    "fieldName": "Error message for this field"
  }
}
```

---

### Code Structure Guidelines

- Controllers handle business logic
- Models define data schemas
- Routes define API endpoints
- Middlewares handle cross-cutting concerns
- Utils contain reusable functions

---

## Deployment

### Environment Variables for Production

```env
NODE_ENV=production
PORT=3000
MONGODB_URI=mongodb://your-production-db
ADMIN_TOKEN=strong-random-token
CORS_ORIGIN=https://your-frontend-domain.com
```

### Using Docker (Optional)

Create `Dockerfile`:

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

Build and run:

```bash
docker build -t form-builder .
docker run -p 3000:3000 --env-file .env form-builder
```

---