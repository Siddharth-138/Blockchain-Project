#!/usr/bin/env python
import sys
import os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

# Test the compensation endpoint
from api.compensation_routes import load_compensations_db

print("Testing load_compensations_db()...")
try:
    claims = load_compensations_db()
    print(f"✅ Successfully loaded compensations")
    print(f"   - Total claims: {len(claims)} items")
    
    # Group by address
    addresses = {}
    for claim in claims:
        addr = claim.get('address', 'unknown')
        if addr not in addresses:
            addresses[addr] = []
        addresses[addr].append(claim)
    
    print(f"\nClaims by address:")
    for addr, addr_claims in list(addresses.items())[:3]:
        print(f"   - {addr}: {len(addr_claims)} claims")
        for claim in addr_claims[:1]:
            print(f"      • Status: {claim.get('status')}, Type: {claim.get('compensationType')}")
    
except Exception as e:
    print(f"❌ Error: {e}")
    import traceback
    traceback.print_exc()
