# Marketplace Documentation

## Overview
The marketplace system allows users to buy and sell flight tickets peer-to-peer on the SkyGuard DAO platform.

## Features

### 1. Browse Tickets
- View all available tickets listed for sale by other users
- See discounted prices and savings percentage
- Quick purchase with one click
- Filter by flight, route, date, and class

### 2. My Tickets
- View all owned flight tickets
- See tickets currently listed for sale
- Quick action to sell any owned ticket
- Remove listings with one click

### 3. Sell Tickets
- List any owned ticket for sale
- Set custom listing price
- Automatic discount calculation
- Instant market availability

## Database Structure

### tickets.json
```json
{
  "owned_tickets": [
    {
      "id": "TKT001",
      "owner": "0x...",
      "flightNumber": "AA4521",
      "route": "JFK → LAX",
      "date": "2026-02-15",
      "seat": "12A",
      "class": "Economy",
      "price": 250,
      "airline": "American Airlines",
      "status": "owned"
    }
  ],
  "listed_tickets": [
    {
      "id": "LST001",
      "ticketId": "TKT001",
      "seller": "0x...",
      "flightNumber": "AA4521",
      "route": "JFK → LAX",
      "date": "2026-02-15",
      "seat": "12A",
      "class": "Economy",
      "originalPrice": 250,
      "listingPrice": 180,
      "airline": "American Airlines",
      "listedDate": "2026-01-26",
      "discount": 28
    }
  ],
  "purchase_history": [
    {
      "id": "PUR001",
      "listing": { ... },
      "buyer": "0x...",
      "seller": "0x...",
      "purchasePrice": 180,
      "purchaseDate": "2026-01-26 10:30:00",
      "status": "completed"
    }
  ]
}
```

## API Endpoints

### GET /api/tickets/my-tickets/<address>
Get user's owned and listed tickets
**Response:**
```json
{
  "owned_tickets": [...],
  "listed_tickets": [...]
}
```

### GET /api/marketplace/listings
Get all available marketplace listings
**Response:**
```json
{
  "listings": [...],
  "count": 5
}
```

### POST /api/tickets/list
List a ticket for sale
**Request:**
```json
{
  "seller": "0x...",
  "ticketId": "TKT001",
  "listingPrice": 180
}
```

### POST /api/tickets/buy
Purchase a listed ticket
**Request:**
```json
{
  "listingId": "LST001",
  "buyer": "0x..."
}
```

### DELETE /api/tickets/delist/<listing_id>
Remove a ticket from marketplace
**Response:**
```json
{
  "message": "Ticket delisted successfully",
  "listing": { ... }
}
```

### POST /api/tickets/create
Create a new ticket
**Request:**
```json
{
  "owner": "0x...",
  "flightData": {
    "flightNumber": "AA4521",
    "route": "JFK → LAX",
    "date": "2026-02-15",
    "seat": "12A",
    "class": "Economy",
    "price": 250,
    "airline": "American Airlines"
  }
}
```

## Frontend Components

### Marketplace Tabs
- **Browse Tickets**: Shop and purchase discounted tickets
- **My Tickets**: Manage owned tickets and current listings
- **Sell Ticket**: List tickets for sale with custom pricing

### UI Features
- Responsive grid layout (1 column mobile, 2 columns desktop)
- Color-coded sections (Blue for browse, Green for sell, etc.)
- Real-time discount calculations
- Empty states with helpful messages
- Loading states for async operations
- Success/error dialogs

## Usage Flow

### Selling a Ticket
1. Navigate to Marketplace tab
2. Click "Sell Ticket" sub-tab
3. Select a ticket from dropdown
4. Enter desired listing price
5. View auto-calculated discount
6. Click "List Ticket for Sale"

### Buying a Ticket
1. Navigate to Marketplace tab
2. Click "Browse Tickets" sub-tab
3. View available listings with discounts
4. Click "Buy Ticket" button
5. Ticket is transferred to your ownership

### Managing Listings
1. Navigate to Marketplace tab
2. Click "My Tickets" sub-tab
3. View "Currently Listed for Sale" section
4. Click "Remove Listing" to delist

## Data Persistence
- All ticket data persists in `backend/tickets.json`
- Owned tickets are user-specific (by address)
- Listings are temporary until purchased or delisted
- Purchase history is tracked permanently

## Future Enhancements
- Ticket pricing history and trends
- Advanced search and filtering
- User ratings and reviews
- Scheduled listings (list for specific date/time)
- Bulk operations (list multiple tickets)
- Analytics dashboard
- Fraud detection system
