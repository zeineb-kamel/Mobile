import http.client
import json

conn = http.client.HTTPConnection('localhost', 5001, timeout=5)

# Test categories
conn.request('GET', '/api/categories')
r = conn.getresponse()
body = r.read().decode('utf-8', errors='replace')
print('GET /api/categories =>', r.status)
if r.status == 200:
    print('  Response:', body[:300])
else:
    print('  Error body (first 500 chars):', body[:500])
conn.close()
