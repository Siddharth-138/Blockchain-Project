import json

# Read current tickets file
with open('backend/tickets.json', 'r') as f:
    data = json.load(f)

# Add available flights if not present
if 'available_flights' not in data:
    data['available_flights'] = [
        {
            'id': '1',
            'flightNumber': 'AA4521',
            'airline': 'American Airlines',
            'route': 'JFK → LAX',
            'date': '2026-02-15',
            'departTime': '10:30 AM',
            'arrivalTime': '1:45 PM',
            'duration': '5h 15m',
            'availableSeats': 45,
            'price': 350,
            'class': 'Economy'
        },
        {
            'id': '2',
            'flightNumber': 'UA2389',
            'airline': 'United Airlines',
            'route': 'SFO → SEA',
            'date': '2026-02-20',
            'departTime': '2:15 PM',
            'arrivalTime': '3:30 PM',
            'duration': '2h 15m',
            'availableSeats': 62,
            'price': 280,
            'class': 'Economy'
        },
        {
            'id': '3',
            'flightNumber': 'BA1205',
            'airline': 'British Airways',
            'route': 'LHR → CDG',
            'date': '2026-02-22',
            'departTime': '7:00 AM',
            'arrivalTime': '8:30 AM',
            'duration': '1h 30m',
            'availableSeats': 38,
            'price': 220,
            'class': 'Economy'
        },
        {
            'id': '4',
            'flightNumber': 'EK501',
            'airline': 'Emirates',
            'route': 'DXB → BOM',
            'date': '2026-02-25',
            'departTime': '11:00 PM',
            'arrivalTime': '3:30 AM',
            'duration': '2h 30m',
            'availableSeats': 55,
            'price': 380,
            'class': 'Business'
        }
    ]

# Write back
with open('backend/tickets.json', 'w') as f:
    json.dump(data, f, indent=2)

print('✓ Added available flights to tickets.json')
print(f'  Total available flights: {len(data["available_flights"])}')
