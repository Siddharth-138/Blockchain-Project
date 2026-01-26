# Flight Booking Feature Documentation

## Overview
The flight booking feature allows users to browse available flights and book them. Booked flights are automatically converted into owned tickets visible in the "My Tickets" section.

## Features

### 1. Browse Available Flights
- View all available flights for booking
- See flight details: flight number, airline, route, time, duration, class, price
- Check available seat count
- One-click booking action

### 2. Book a Flight
- Select a flight from available options
- Choose your preferred seat
- Instant confirmation
- Automatic ticket creation in your "My Tickets" section

### 3. View Bookings
- See all your recent bookings in "My Tickets" tab
- View booking confirmation status
- Track booking date and time

## Database Structure

### Available Flights (in tickets.json)
```json
{
  "available_flights": [
    {
      "id": "FLT001",
      "flightNumber": "AA4521",
      "airline": "American Airlines",
      "route": "JFK → LAX",
      "date": "2026-02-15",
      "departTime": "08:00",
      "arrivalTime": "11:30",
      "duration": "5h 30m",
      "price": 250,
      "class": "Economy",
      "availableSeats": 12
    }
  ]
}
```

### Bookings (in tickets.json)
```json
{
  "bookings": [
    {
      "id": "BKG001",
      "passenger": "0x...",
      "flightId": "FLT001",
      "flightNumber": "AA4521",
      "airline": "American Airlines",
      "route": "JFK → LAX",
      "date": "2026-02-15",
      "seat": "12A",
      "class": "Economy",
      "price": 250,
      "bookingDate": "2026-01-26 10:30:00",
      "status": "confirmed"
    }
  ]
}
```

## API Endpoints

### GET /api/flights/available
Get all available flights for booking
**Response:**
```json
{
  "flights": [...],
  "count": 4
}
```

### POST /api/flights/book
Book a flight and create a ticket
**Request:**
```json
{
  "passenger": "0x...",
  "flightId": "FLT001",
  "seat": "12A"
}
```
**Response:**
```json
{
  "message": "Flight booked successfully",
  "booking": { ... },
  "ticket": { ... }
}
```

### GET /api/bookings/<address>
Get user's bookings
**Response:**
```json
{
  "bookings": [...],
  "count": 2
}
```

## Frontend Flow

### Marketplace Tabs (4 tabs)
1. **Browse Tickets** - Buy secondhand tickets from marketplace
2. **Book Flights** - Book new flights directly
3. **My Tickets** - View owned tickets + recent bookings
4. **Sell Ticket** - List owned tickets for sale

### Booking Process
1. Navigate to Marketplace → "Book Flights" tab
2. Browse available flights with detailed info
3. Click "Select & Book This Flight"
4. Choose your seat number
5. Confirm booking
6. Ticket automatically appears in "My Tickets" section

### My Tickets Section Now Shows:
- **Owned Tickets Grid** - All your tickets (purchased, booked, traded)
- **Recent Bookings** - Separate section showing confirmed bookings with ✓ status
- **Currently Listed** - Tickets you're selling on the marketplace

## Service Methods

### marketplaceService
- `getAvailableFlights()` - Fetch all bookable flights
- `bookFlight(passenger, flightId, seat)` - Create a booking
- `getUserBookings(address)` - Get user's booking history
- Plus existing methods: getMyTickets, getMarketplaceListings, listTicket, buyTicket, delistTicket

## Data Flow

```
User selects "Book Flights"
    ↓
Views available_flights from tickets.json
    ↓
Clicks "Select & Book This Flight"
    ↓
API POST /api/flights/book
    ↓
Creates booking record in bookings array
    ↓
Creates ticket in owned_tickets array
    ↓
Ticket appears in My Tickets section
    ↓
Booking appears in Recent Bookings section
```

## Sample Available Flights (Initial Data)

1. **AA4521** - American Airlines - JFK → LAX
   - Date: 2026-02-15, 08:00-11:30 (5h 30m)
   - Economy: $250 | 12 seats available

2. **UA2341** - United Airlines - SFO → ORD
   - Date: 2026-02-18, 10:00-16:45 (4h 45m)
   - Business: $580 | 8 seats available

3. **DL456** - Delta Airlines - LHR → CDG
   - Date: 2026-02-20, 14:00-15:30 (1h 30m)
   - Economy: $120 | 25 seats available

4. **BA789** - British Airways - BOM → DXB
   - Date: 2026-02-22, 23:30-01:30 (2h)
   - Economy: $180 | 18 seats available

## User Experience

### Booking a Flight
- Clean, intuitive grid layout
- Flight information clearly displayed
- One-click "Select & Book" action
- Instant confirmation message
- Automatic redirect to My Tickets

### Managing Bookings
- View all bookings in "My Tickets" tab
- See booking status and confirmation time
- Option to sell booked tickets
- Easy transition between buying and selling

## Future Enhancements
- Seat selection interface with visual cabin layout
- Booking cancellation with refunds
- Booking modification (change seat, date)
- Return flights booking
- Passenger details collection
- E-ticket generation and download
- Email confirmation notifications
- Payment integration
- Multi-passenger bookings
