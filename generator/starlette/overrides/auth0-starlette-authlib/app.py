import json
import hashlib
from starlette.config import Config
from starlette.applications import Starlette
from starlette.middleware.sessions import SessionMiddleware
from starlette.responses import HTMLResponse, RedirectResponse
from starlette.templating import Jinja2Templates
from authlib.integrations.starlette_client import OAuth
import urllib.parse

config = Config('.env')
CONF_URL = config('PROVIDER_ISSUER',default='') + '/.well-known/openid-configuration'
SECRET=config('STARLETTE_SECRET',default='')

# Sessions are signed with STARLETTE_SECRET. Older versions of these samples shipped example secrets in
# .env.example. Those values are public, so refuse to start with an empty value or any of them.
# SHA-256, the same list as generator/envSecrets.mjs.
PUBLISHED_EXAMPLE_SHA256 = {
    'be04c778c7d7bd7d2f70e755dbb0b78438e7a6567e70a224a6f91f4877c7a087',
    '0b5d12538f457de218725a47dc6876de638908e2bb7eb721abd755b4ecbeb442',
}
if not SECRET or hashlib.sha256(SECRET.encode()).hexdigest() in PUBLISHED_EXAMPLE_SHA256:
    raise RuntimeError('STARLETTE_SECRET must be a unique random value. Generate one with: '
                       'python -c "import secrets; print(secrets.token_urlsafe(32))"')

app = Starlette(debug=True)
app.add_middleware(SessionMiddleware, secret_key=SECRET)

oauth = OAuth(config)
oauth.register(
    name='auth0',
    client_id=config('PROVIDER_CLIENT_ID'),
    client_secret=config('PROVIDER_CLIENT_SECRET'),
    server_metadata_url=CONF_URL,
    client_kwargs={
        'scope': 'openid offline_access email profile',
        'token_endpoint_auth_method': 'client_secret_post',
    }
)


templates = Jinja2Templates(directory='templates')

@app.route('/')
async def homepage(request):
    user = request.session.get('user')
    if user:
        user = json.dumps(user,sort_keys=True, indent=4)
    return templates.TemplateResponse("home.html", {"request": request,"user": user})


@app.route('/login')
async def login(request):
    redirect_uri = request.url_for('auth')
    return await oauth.auth0.authorize_redirect(request, redirect_uri)


@app.route('/auth')
async def auth(request):
    token = await oauth.auth0.authorize_access_token(request)
    user = token.get('userinfo')
    if user:
        request.session['user'] = user
    return RedirectResponse(url='/')


@app.route('/logout')
async def logout(request):
    request.session.pop('user', None)

# If the 'client_id' parameter is included and the 'returnTo URL' is not set, the server returns the user to the first 'Allowed Logout URLs' set in the Auth0 Application Setting.

    params = {
        'client_id': config('PROVIDER_CLIENT_ID',default=''),
        'returnTo': request.base_url.replace(path='/')
    }
    logout_url = f"{config('PROVIDER_ISSUER',default='')}/v2/logout?{urllib.parse.urlencode(params)}"
    
    return RedirectResponse(url=logout_url)


if __name__ == '__main__':
    import uvicorn
    uvicorn.run(app, host='127.0.0.1', port=8301)
