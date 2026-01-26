import os
import json
import uuid
from datetime import datetime
from pathlib import Path
from flask import Blueprint, request, jsonify

marketplace_routes = Blueprint('marketplace_routes', __name__)

# Get the path to tickets.json relative to the backend directory
BACKEND_DIR = Path(__file__).parent.parent
TICKETS_DB = BACKEND_DIR / 'tickets.json'

def load_tickets():
    """Load tickets database"""
    if TICKETS_DB.exists():
        with open(TICKETS_DB, 'r') as f:
            return json.load(f)
    return {"owned_tickets": [], "listed_tickets": [], "purchase_history": []}

def save_tickets(data):
    """Save tickets database"""
    with open(TICKETS_DB, 'w') as f:
        json.dump(data, f, indent=2)

@marketplace_routes.route('/api/tickets/my-tickets/<address>', methods=['GET'])
def get_my_tickets(address):
    """Get user's owned tickets"""
    try:
        data = load_tickets()
        owned = [t for t in data.get('owned_tickets', []) if t['owner'] == address]
        listed = [t for t in data.get('listed_tickets', []) if t['seller'] == address]
        
        return jsonify({
            'owned_tickets': owned,
            'listed_tickets': listed
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@marketplace_routes.route('/api/marketplace/listings', methods=['GET'])
def get_marketplace_listings():
    """Get all tickets listed for sale"""
    try:
        data = load_tickets()
        listings = data.get('listed_tickets', [])
        return jsonify({'listings': listings, 'count': len(listings)}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@marketplace_routes.route('/api/tickets/list', methods=['POST'])
def list_ticket_for_sale():
    """List a ticket for sale"""
    try:
        req_data = request.json
        seller = req_data.get('seller')
        ticket_id = req_data.get('ticketId')
        listing_price = req_data.get('listingPrice')
        
        if not all([seller, ticket_id, listing_price]):
            return jsonify({'error': 'Missing required fields'}), 400
        
        data = load_tickets()
        
        # Find the owned ticket
        owned_ticket = None
        for t in data.get('owned_tickets', []):
            if t['id'] == ticket_id and t['owner'] == seller:
                owned_ticket = t
                break
        
        if not owned_ticket:
            return jsonify({'error': 'Ticket not found or not owned by seller'}), 404
        
        # Create listing
        listing = {
            'id': f'LST{str(uuid.uuid4())[:8].upper()}',
            'ticketId': ticket_id,
            'seller': seller,
            'flightNumber': owned_ticket['flightNumber'],
            'route': owned_ticket['route'],
            'date': owned_ticket['date'],
            'seat': owned_ticket['seat'],
            'class': owned_ticket['class'],
            'originalPrice': owned_ticket['price'],
            'listingPrice': listing_price,
            'airline': owned_ticket['airline'],
            'listedDate': datetime.now().strftime('%Y-%m-%d'),
            'discount': round(((owned_ticket['price'] - listing_price) / owned_ticket['price']) * 100)
        }
        
        data['listed_tickets'].append(listing)
        save_tickets(data)
        
        return jsonify({
            'message': 'Ticket listed successfully',
            'listing': listing
        }), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@marketplace_routes.route('/api/tickets/buy', methods=['POST'])
def buy_ticket():
    """Buy a listed ticket"""
    try:
        req_data = request.json
        listing_id = req_data.get('listingId')
        buyer = req_data.get('buyer')
        
        if not listing_id or not buyer:
            return jsonify({'error': 'Missing required fields'}), 400
        
        data = load_tickets()
        
        # Find the listing
        listing = None
        listing_idx = None
        for idx, l in enumerate(data.get('listed_tickets', [])):
            if l['id'] == listing_id:
                listing = l
                listing_idx = idx
                break
        
        if not listing:
            return jsonify({'error': 'Listing not found'}), 404
        
        # Create purchase history entry
        purchase = {
            'id': f'PUR{str(uuid.uuid4())[:8].upper()}',
            'listing': listing,
            'buyer': buyer,
            'seller': listing['seller'],
            'purchasePrice': listing['listingPrice'],
            'purchaseDate': datetime.now().strftime('%Y-%m-%d %H:%M:%S'),
            'status': 'completed'
        }
        
        # Add ticket to buyer's owned tickets
        new_ticket = {
            'id': f'TKT{str(uuid.uuid4())[:8].upper()}',
            'owner': buyer,
            'flightNumber': listing['flightNumber'],
            'route': listing['route'],
            'date': listing['date'],
            'seat': listing['seat'],
            'class': listing['class'],
            'price': listing['listingPrice'],
            'airline': listing['airline'],
            'status': 'owned',
            'purchaseSource': 'marketplace'
        }
        
        data['owned_tickets'].append(new_ticket)
        data['purchase_history'].append(purchase)
        data['listed_tickets'].pop(listing_idx)
        
        save_tickets(data)
        
        return jsonify({
            'message': 'Ticket purchased successfully',
            'ticket': new_ticket,
            'purchase': purchase
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@marketplace_routes.route('/api/tickets/delist/<listing_id>', methods=['DELETE'])
def delist_ticket(listing_id):
    """Remove a ticket from marketplace listing"""
    try:
        data = load_tickets()
        
        listing_idx = None
        for idx, l in enumerate(data.get('listed_tickets', [])):
            if l['id'] == listing_id:
                listing_idx = idx
                break
        
        if listing_idx is None:
            return jsonify({'error': 'Listing not found'}), 404
        
        listing = data['listed_tickets'].pop(listing_idx)
        save_tickets(data)
        
        return jsonify({
            'message': 'Ticket delisted successfully',
            'listing': listing
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@marketplace_routes.route('/api/tickets/create', methods=['POST'])
def create_ticket():
    """Create a new ticket for a user"""
    try:
        req_data = request.json
        owner = req_data.get('owner')
        flight_data = req_data.get('flightData')
        
        if not owner or not flight_data:
            return jsonify({'error': 'Missing required fields'}), 400
        
        data = load_tickets()
        
        ticket = {
            'id': f'TKT{str(uuid.uuid4())[:8].upper()}',
            'owner': owner,
            'flightNumber': flight_data.get('flightNumber'),
            'route': flight_data.get('route'),
            'date': flight_data.get('date'),
            'seat': flight_data.get('seat'),
            'class': flight_data.get('class', 'Economy'),
            'price': flight_data.get('price', 0),
            'airline': flight_data.get('airline'),
            'status': 'owned'
        }
        
        data['owned_tickets'].append(ticket)
        save_tickets(data)
        
        return jsonify({
            'message': 'Ticket created successfully',
            'ticket': ticket
        }), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@marketplace_routes.route('/api/flights/available', methods=['GET'])
def get_available_flights():
    """Get all available flights for booking"""
    try:
        data = load_tickets()
        flights = data.get('available_flights', [])
        return jsonify({'flights': flights, 'count': len(flights)}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@marketplace_routes.route('/api/flights/book', methods=['POST'])
def book_flight():
    """Book a flight and create a ticket"""
    try:
        req_data = request.json
        passenger = req_data.get('passenger')
        flight_id = req_data.get('flightId')
        seat = req_data.get('seat')
        
        if not all([passenger, flight_id, seat]):
            return jsonify({'error': 'Missing required fields'}), 400
        
        data = load_tickets()
        
        # Find the flight
        flight = None
        for f in data.get('available_flights', []):
            if f['id'] == flight_id:
                flight = f
                break
        
        if not flight:
            return jsonify({'error': 'Flight not found'}), 404
        
        # Create booking record
        booking = {
            'id': f'BKG{str(uuid.uuid4())[:8].upper()}',
            'passenger': passenger,
            'flightId': flight_id,
            'flightNumber': flight['flightNumber'],
            'airline': flight['airline'],
            'route': flight['route'],
            'date': flight['date'],
            'seat': seat,
            'class': flight['class'],
            'price': flight['price'],
            'bookingDate': datetime.now().strftime('%Y-%m-%d %H:%M:%S'),
            'status': 'confirmed'
        }
        
        # Create ticket from booking
        ticket = {
            'id': f'TKT{str(uuid.uuid4())[:8].upper()}',
            'owner': passenger,
            'flightNumber': flight['flightNumber'],
            'route': flight['route'],
            'date': flight['date'],
            'seat': seat,
            'class': flight['class'],
            'price': flight['price'],
            'airline': flight['airline'],
            'status': 'owned',
            'bookingSource': 'booking'
        }
        
        if 'bookings' not in data:
            data['bookings'] = []
        
        data['bookings'].append(booking)
        data['owned_tickets'].append(ticket)
        save_tickets(data)
        
        return jsonify({
            'message': 'Flight booked successfully',
            'booking': booking,
            'ticket': ticket
        }), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@marketplace_routes.route('/api/bookings/<address>', methods=['GET'])
def get_user_bookings(address):
    """Get user's bookings"""
    try:
        data = load_tickets()
        bookings = [b for b in data.get('bookings', []) if b['passenger'] == address]
        return jsonify({'bookings': bookings, 'count': len(bookings)}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500
