"""Call the sign-in callback of a FastAPI sample with an error and print the status and page it returns, as JSON.

The callback is the sample's own code. FastAPI, Starlette, Authlib and python-dotenv are replaced
by small stand-ins, so the test needs none of the sample's packages installed.
Usage: python3 -I fastapi_callback_error.py <path/to/app.py> <error text>
"""
import asyncio
import json
import os
import runpy
import secrets
import sys
import types


class OAuthError(Exception):
    """Stand-in for authlib's OAuthError."""

    def __init__(self, error=None, description=None, uri=None):
        super().__init__(error)
        self.error = error
        self.description = description
        self.uri = uri


class _OAuthClient:
    async def authorize_access_token(self, request, **kwargs):
        # Like Authlib's Starlette client: an error in the callback URL ends the sign-in with an
        # OAuthError that carries the error text exactly as received.
        error = request.query_params.get('error')
        if error:
            raise OAuthError(error=error, description=request.query_params.get('error_description'))
        raise AssertionError('this helper only sends callbacks that carry an error')


class OAuth:
    def __init__(self, *args, **kwargs):
        pass

    def register(self, name, **kwargs):
        setattr(self, name, _OAuthClient())


class FastAPI:
    """Stand-in that records the route handlers."""

    def __init__(self, *args, **kwargs):
        self.routes = {}

    def add_middleware(self, *args, **kwargs):
        pass

    def get(self, path, **kwargs):
        def add(handler):
            self.routes[path] = handler
            return handler
        return add


class HTMLResponse:
    def __init__(self, content='', status_code=200, **kwargs):
        self.body = content
        self.status_code = status_code


class _Unused:
    """Stand-in for the classes the callback does not use."""

    def __init__(self, *args, **kwargs):
        pass


class _CallbackRequest:
    def __init__(self, query_params):
        self.query_params = query_params
        self.session = {}


def _stub_module(name, **attributes):
    module = types.ModuleType(name)
    module.__dict__.update(attributes)
    sys.modules[name] = module


SAMPLE_SETTINGS = {
    'PROVIDER_CLIENT_ID': 'sample-client',
    'PROVIDER_CLIENT_SECRET': secrets.token_urlsafe(32),
    'PROVIDER_ISSUER': 'https://issuer.example',
    'FASTAPI_SECRET': secrets.token_urlsafe(32),
}

_stub_module('dotenv', dotenv_values=lambda *args, **kwargs: dict(SAMPLE_SETTINGS))
_stub_module('fastapi', FastAPI=FastAPI)
_stub_module('fastapi.templating', Jinja2Templates=_Unused)
_stub_module('starlette')
_stub_module('starlette.config', Config=_Unused)
_stub_module('starlette.requests', Request=_Unused)
_stub_module('starlette.middleware')
_stub_module('starlette.middleware.sessions', SessionMiddleware=_Unused)
_stub_module('starlette.responses', HTMLResponse=HTMLResponse, RedirectResponse=_Unused)
_stub_module('authlib')
_stub_module('authlib.integrations')
_stub_module('authlib.integrations.starlette_client', OAuth=OAuth, OAuthError=OAuthError)

sample = runpy.run_path(os.path.abspath(sys.argv[1]), run_name='sample_under_test')
callback = sample['app'].routes['/auth']
response = asyncio.run(callback(_CallbackRequest({'error': sys.argv[2]})))
sys.stdout.write(json.dumps({'status': response.status_code, 'body': response.body}))
