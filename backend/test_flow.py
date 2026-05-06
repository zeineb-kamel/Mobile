import http.client, json, sys

BASE = 'localhost', 5001

def req(method, path, token=None, body=None):
    try:
        conn = http.client.HTTPConnection(*BASE, timeout=5)
        headers = {'Content-Type': 'application/json'}
        if token:
            headers['Authorization'] = 'Bearer {}'.format(token)
        b = json.dumps(body).encode() if body else None
        conn.request(method, path, body=b, headers=headers)
        r = conn.getresponse()
        data = r.read().decode()
        conn.close()
        return r.status, json.loads(data) if data else {}
    except Exception as e:
        return 0, {'error': str(e)}

# First try register, then login if already exists
print("1. Setup Freelancer...")
s, d = req('POST', '/api/auth/register', body={
    'email': 'freelancer@test.com', 'password': 'test123',
    'full_name': 'John Freelancer', 'role': 'freelancer'
})
if s == 400:
    s, d = req('POST', '/api/auth/login', body={
        'email': 'freelancer@test.com', 'password': 'test123'
    })
freelancer_token = d.get('access_token', '')
print("  Token obtained:", freelancer_token[:20] if freelancer_token else "NO")

print("2. Setup Client...")
s, d = req('POST', '/api/auth/register', body={
    'email': 'client@test.com', 'password': 'test123',
    'full_name': 'Jane Client', 'role': 'client'
})
if s == 400:
    s, d = req('POST', '/api/auth/login', body={
        'email': 'client@test.com', 'password': 'test123'
    })
client_token = d.get('access_token', '')
client_id = d.get('user', {}).get('_id', '')
print("  Token obtained:", client_token[:20] if client_token else "NO")

print("3. Test Authenticated Endpoints...")
s, d = req('GET', '/api/auth/me', token=freelancer_token)
print(f"  GET /api/auth/me -> {s}")
if s == 200:
    u = d.get('user', {})
    print(f"  User: {u.get('full_name')} - {u.get('role')}")
else:
    print(f"  FAIL: {d}")

print("4. Update Profile...")
s, d = req('PUT', '/api/auth/profile', token=freelancer_token, body={
    'bio': 'Expert Python developer',
    'skills': ['Python', 'Flask', 'MongoDB']
})
print(f"  PUT /api/auth/profile -> {s}")

print("5. Create Gig...")
s, d = req('POST', '/api/gigs', token=freelancer_token, body={
    'title': 'Build a Flask API',
    'description': 'I will build a complete REST API',
    'price': 500.0,
    'tags': ['Python', 'Flask', 'API']
})
print(f"  POST /api/gigs -> {s}")
gig_id = d.get('gig', {}).get('_id', '')
print(f"  Gig ID: {gig_id}")

print("6. Create Offer...")
s, d = req('POST', '/api/offers', token=client_token, body={
    'title': 'Need a mobile app',
    'description': 'Looking for freelancer',
    'budget': 2000.0,
    'deadline': '2026-06-01'
})
print(f"  POST /api/offers -> {s}")
offer_id = d.get('offer', {}).get('_id', '')
print(f"  Offer ID: {offer_id}")

print("7. Submit Proposal...")
s, d = req('POST', '/api/proposals', token=freelancer_token, body={
    'offer_id': offer_id,
    'amount': 1800.0,
    'message': 'I can build this!'
})
print(f"  POST /api/proposals -> {s}")
print(f"  Response: {d}")

print("8. Send Message...")
s, d = req('POST', '/api/messages', token=freelancer_token, body={
    'receiver_id': client_id,
    'content': 'Hello! Interested in your project'
})
print(f"  POST /api/messages -> {s}")

print("9. Create Product...")
s, d = req('POST', '/api/products', token=freelancer_token, body={
    'title': 'Flask Starter Kit',
    'description': 'Complete Flask boilerplate',
    'version': '1.0.0',
    'license_type': 'MIT',
    'price': 49.99,
    'tags': ['Flask', 'Python']
})
print(f"  POST /api/products -> {s}")

print("10. Create Category...")
s, d = req('POST', '/api/categories', body={
    'name': 'Web Development',
    'type': 'gig'
})
print(f"  POST /api/categories -> {s}")

print("\nDONE!")
