import os
import hashlib

PROVIDER_CLIENT_ID = os.getenv('PROVIDER_CLIENT_ID')
PROVIDER_CLIENT_SECRET = os.getenv('PROVIDER_CLIENT_SECRET')
PROVIDER_ISSUER = os.getenv('PROVIDER_ISSUER')
FLASK_SECRET = os.getenv('FLASK_SECRET')

# Sessions are signed with FLASK_SECRET. Refuse to start with an empty value or the example value
# that older versions of this sample shipped in .env.example (that value is public).
if not FLASK_SECRET or hashlib.sha256(FLASK_SECRET.encode()).hexdigest() == 'be04c778c7d7bd7d2f70e755dbb0b78438e7a6567e70a224a6f91f4877c7a087':
    raise RuntimeError('FLASK_SECRET must be a unique random value. Generate one with: '
                       'python -c "import secrets; print(secrets.token_urlsafe(32))"')
