# PassengerManager Backend API

A RESTful API backend for managing passengers, built with Node.js, Express, and MongoDB.

## Features

- Full CRUD operations for passengers
- JWT-based edit link generation with 15-minute expiry
- MongoDB database integration
- CORS enabled for frontend communication
- Comprehensive error handling

## Prerequisites

- Node.js (v16 or higher)
- MongoDB (local installation or MongoDB Atlas)
- npm or yarn

## Installation

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the backend directory (copy from `.env.example`):
```bash
cp .env.example .env
```

4. Update the `.env` file with your configuration:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/passenger-manager
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
```

## Configuration

### Environment Variables

- `PORT`: Server port (default: 5000)
- `NODE_ENV`: Environment mode (development/production)
- `MONGODB_URI`: MongoDB connection string
  - Local: `mongodb://localhost:27017/passenger-manager`
  - Atlas: `mongodb+srv://username:password@cluster.mongodb.net/passenger-manager`
- `JWT_SECRET`: Secret key for signing JWT tokens (use a strong random string in production)

## Running the Server

### Development Mode
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

The server will start on `http://localhost:5000` (or your configured PORT).

## API Endpoints

### Passengers

- `GET /api/passengers` - Get all passengers
- `GET /api/passengers/:id` - Get a single passenger by ID
- `POST /api/passengers` - Create a new passenger
- `PUT /api/passengers/:id` - Update a passenger
- `DELETE /api/passengers/:id` - Delete a passenger

### Edit Links

- `POST /api/passengers/:id/generate-link` - Generate an edit link token (expires in 15 minutes)
- `GET /api/passengers/validate-link/:token` - Validate an edit link token and get passenger data

### Health Check

- `GET /api/health` - Server health check

## Request/Response Examples

### Create Passenger
```bash
POST /api/passengers
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "+1234567890",
  "seatNumber": "12A",
  "notes": "Vegetarian meal"
}
```

### Generate Edit Link
```bash
POST /api/passengers/:id/generate-link

Response:
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expiresIn": "15 minutes",
  "message": "Edit link generated successfully"
}
```

### Validate Edit Link
```bash
GET /api/passengers/validate-link/:token

Response (Success):
{
  "success": true,
  "passengerId": "507f1f77bcf86cd799439011",
  "data": { ... passenger data ... }
}

Response (Expired):
{
  "success": false,
  "message": "Link has expired"
}
```

## Error Handling

The API returns standard HTTP status codes:

- `200` - Success
- `201` - Created
- `400` - Bad Request (validation errors)
- `404` - Not Found
- `500` - Internal Server Error

Error response format:
```json
{
  "success": false,
  "message": "Error message here"
}
```

## Database Schema

### Passenger Model

```javascript
{
  name: String (required),
  email: String (required, validated),
  phone: String (required),
  seatNumber: String (required),
  notes: String (optional),
  createdAt: Date (auto),
  updatedAt: Date (auto)
}
```

## Testing

### Manual Testing with cURL

```bash
# Get all passengers
curl http://localhost:5000/api/passengers

# Create a passenger
curl -X POST http://localhost:5000/api/passengers \
  -H "Content-Type: application/json" \
  -d '{"name":"John Doe","email":"john@example.com","phone":"1234567890","seatNumber":"12A"}'

# Generate edit link
curl -X POST http://localhost:5000/api/passengers/:id/generate-link

# Validate link
curl http://localhost:5000/api/passengers/validate-link/:token
```

## Troubleshooting

### MongoDB Connection Issues

1. Ensure MongoDB is running:
```bash
# Check if MongoDB is running
mongosh
```

2. Verify the connection string in `.env`

3. Check MongoDB logs for connection errors

### Port Already in Use

Change the `PORT` in `.env` file or kill the process using the port:
```bash
# Find process using port 5000
lsof -i :5000
# Kill the process
kill -9 <PID>
```

## Security Notes

- Never commit `.env` file to version control
- Use a strong, random `JWT_SECRET` in production
- Consider adding rate limiting for production
- Enable HTTPS in production
- Add authentication/authorization for admin operations

## License

ISC

