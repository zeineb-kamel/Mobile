import http.client, json, sys

def req(method, path, token=None, body=None):
    conn = http.client.HTTPConnection('localhost', 5001, timeout=5)
    headers = {'Content-Type': 'application/json'}
    if token:
        headers['Authorization'] = 'Bearer {}'.format(token)
    b = json.dumps(body).encode() if body else None
    conn.request(method, path, body=b, headers=headers)
    r = conn.getresponse()
    data = r.read().decode()
    conn.close()
    return r.status, json.loads(data) if data else {}

s1, d1 = req('POST', '/api/auth/login', body={'email': 'admin@freelancehub.com', 'password': 'admin123'})
at = d1.get('access_token', '')
s2, d2 = req('POST', '/api/auth/login', body={'email': 'ahmed.benali@email.com', 'password': 'password123'})

s3, d3 = req('GET', '/api/gigs')
s4, d4 = req('GET', '/api/categories')
s5, d5 = req('GET', '/api/products')
s6, d6 = req('GET', '/api/offers')
s7, d7 = req('GET', '/api/profiles')

print('STATUS | Admin Login:', s1, '| Freelancer Login:', s2)
print('DATA   | Gigs:', len(d3.get('gigs',[])), '| Cats:', len(d4.get('categories',[])))
print('       | Products:', len(d5.get('products',[])), '| Offers:', len(d6.get('offers',[])))
print('       | Profiles:', len(d7.get('profiles',[])))

for g in d3.get('gigs', []):
    fn = g.get('freelancer', {}).get('full_name', '?')
    print('  GIG:', g['title'], '$'+str(g['price']), '-', fn)

for p in d5.get('products', []):
    print('  PROD:', p['title'], '$'+str(p['price']))

for o in d6.get('offers', []):
    cn = o.get('client', {}).get('full_name', '?')
    print('  OFF:', o['title'], '$'+str(o['budget']), '-', cn)

for p in d7.get('profiles', [])[:2]:
    print('  PROF:', p.get('full_name','?'), p.get('skills',[])[:3])
