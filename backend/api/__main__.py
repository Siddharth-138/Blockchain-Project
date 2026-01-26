"""
Flask application entry point for the API
"""

from api.app import app, blockchain, DUMMY_ACCOUNTS

if __name__ == '__main__':
    print("=" * 50)
    print("SkyGuard DAO Backend Starting...")
    print("=" * 50)
    print(f"✓ Blockchain initialized with {len(blockchain.chain)} blocks")
    print(f"✓ {len(DUMMY_ACCOUNTS)} dummy accounts created")
    print(f"✓ API server running on http://localhost:5000")
    print("=" * 50)
    print()
    
    # Run Flask app
    app.run(debug=True, port=5000, host='0.0.0.0')
