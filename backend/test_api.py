#!/usr/bin/env python
import sys
import os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

# Test the fixed path
from api.marketplace_routes import load_tickets

print("Testing load_tickets()...")
try:
    data = load_tickets()
    print(f"✅ Successfully loaded tickets")
    print(f"   - owned_tickets: {len(data.get('owned_tickets', []))} items")
    print(f"   - listed_tickets: {len(data.get('listed_tickets', []))} items")
    print(f"   - available_flights: {len(data.get('available_flights', []))} items")
    print(f"\nFlights:")
    for flight in data.get('available_flights', [])[:2]:
        print(f"   - {flight['flightNumber']}: {flight['route']}")
except Exception as e:
    print(f"❌ Error: {e}")
    import traceback
    traceback.print_exc()
