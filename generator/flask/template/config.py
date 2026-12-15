import os
import hashlib

PROVIDER_CLIENT_ID = os.getenv('PROVIDER_CLIENT_ID')
PROVIDER_CLIENT_SECRET = os.getenv('PROVIDER_CLIENT_SECRET')
PROVIDER_ISSUER = os.getenv('PROVIDER_ISSUER')
FLASK_SECRET = os.getenv('FLASK_SECRET')

# Sessions are signed with FLASK_SECRET. Older versions of these samples shipped example secrets in
# .env.example. Those values are public, so refuse to start with an empty value or any of them.
# SHA-256, the same list as generator/envSecrets.mjs.
PUBLISHED_EXAMPLE_SHA256 = {
    'be04c778c7d7bd7d2f70e755dbb0b78438e7a6567e70a224a6f91f4877c7a087',
    '0b5d12538f457de218725a47dc6876de638908e2bb7eb721abd755b4ecbeb442',
}
if not FLASK_SECRET or hashlib.sha256(FLASK_SECRET.encode()).hexdigest() in PUBLISHED_EXAMPLE_SHA256:
    raise RuntimeError('FLASK_SECRET must be a unique random value. Generate one with: '
                       'python -c "import secrets; print(secrets.token_urlsafe(32))"')
