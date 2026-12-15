# Reference applications to integrate Affinidi Login and Affinidi Vault

This repository contains multiple sample applications to get you started on integrating Affinidi Login and Affinidi Vault in your tech stack.

## Samples

### Integrating Affinidi Login directly

- [affinidi-nextjs-nextauthjs](./samples/affinidi-nextjs-nextauthjs)

  Uses [NextJS](https://nextjs.org/docs) and [NextAuthJS](https://next-auth.js.org/getting-started/introduction) with a custom Affinidi provider.

- [affinidi-django-authlib](./samples/affinidi-django-authlib)

  Uses [Django](https://www.djangoproject.com/) and [Authlib](https://docs.authlib.org/en/latest/client/django.html#django-client) with a custom Affinidi provider.

- [affinidi-flask-authlib](./samples/affinidi-flask-authlib)

  Uses [Flask](https://flask.palletsprojects.com/) and [Authlib](https://docs.authlib.org/en/latest/client/flask.html) with a custom Affinidi provider.

- [affinidi-fastapi-authlib](./samples/affinidi-fastapi-authlib)

  Uses [FastApi](https://fastapi.tiangolo.com/) and [Authlib](https://docs.authlib.org/en/latest/client/fastapi.html) with a custom Affinidi provider.

- [affinidi-starlette-authlib](./samples/affinidi-starlette-authlib)

  Uses [starlette](https://www.starlette.io/) and [Authlib](https://docs.authlib.org/en/latest/client/starlette.html) with a custom Affinidi provider.

- [affinidi-laravel-socialite](./samples/affinidi-laravel-socialite)

  Uses [PHP Laravel](https://laravel.com/) and [Socialite](https://laravel.com/docs/10.x/socialite) with a custom Affinidi provider.

- [affinidi-laravel-hybridauth](./samples/affinidi-laravel-hybridauth)

  Uses [PHP Laravel](https://laravel.com/) and [Hybridauth](https://hybridauth.github.io/) with a custom Affinidi provider.

- [affinidi-dotnet-openidconnect](./samples/affinidi-dotnet-openidconnect)

  Uses [Dotnet](https://dotnet.microsoft.com/en-us/download/) and [OpenIdConnect](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.authentication.openidconnect?view=aspnetcore-8.0) with a custom Affinidi provider.

- [affinidi-java-springboot](./samples/affinidi-java-springboot)

  Uses [Java](https://www.oracle.com/java/technologies/java-se-glance.html) and [Springboot](https://spring.io/) with a custom Affinidi provider.


### Integrating Affinidi Login through Auth0

- [auth0-nextjs-nextauthjs](./samples/auth0-nextjs-nextauthjs)

  Uses [NextJS](https://nextjs.org/docs) and [NextAuthJS](https://next-auth.js.org/getting-started/introduction) with the [Auth0 provider](https://next-auth.js.org/providers/auth0).

- [auth0-django-authlib](./samples/auth0-django-authlib)

  Uses [Django](https://www.djangoproject.com/) and [Authlib](https://docs.authlib.org/en/latest/client/django.html#django-client) with the [Auth0 provider](https://next-auth.js.org/providers/auth0).

## Tests

`npm test` in the repository root checks the samples' security defaults. It needs Node.js 22.18 or newer and Python 3.10 or newer (set `PYTHON` if your interpreter is not called `python3`). Install the root packages first with `npm ci --ignore-scripts`, which skips installing every sample. CI runs the same tests on every pull request.

## Read More

Explore our [documentation](https://docs.affinidi.com/docs/) and [labs](https://docs.affinidi.com/labs/) to learn more about integrating Affinidi Login and Affinidi Vault.

## Telemetry

Affinidi collects usage data to improve our products and services. For information on what data we collect and how we use your data, please refer to our [Privacy Notice](https://www.affinidi.com/privacy-notice).

## Feedback, Support, and Community

[Click here](https://github.com/affinidi/reference-app-affinidi-vault/issues) to create a ticket and we will get on it right away. If you are facing technical or other issues, you can [Contact Support](https://share.hsforms.com/1i-4HKZRXSsmENzXtPdIG4g8oa2v).

## FAQ

### What can I develop?

You are only limited by your imagination! Affinidi Reference Applications are a toolbox with which you can build software apps for personal or commercial use.

### Is there anything I should not develop?

We only provide the tools - how you use them is largely up to you. We have no control over what you develop with our tools - but please use our tools responsibly!

We hope that you would not develop anything that contravenes any applicable laws or regulations. Your projects should also not infringe on Affinidi’s or any third party’s intellectual property (for instance, misusing other parties’ data, code, logos, etc).

### What responsibilities do I have to my end-users?

Please ensure that you have in place your own terms and conditions, privacy policies, and other safeguards to ensure that the projects you build are secure for your end users.

If you are processing personal data, please protect the privacy and other legal rights of your end-users and store their personal or sensitive information securely.

Some of our components would also require you to incorporate our end-user notices into your terms and conditions.

### Are Affinidi Reference Applications free for use?

Affinidi Reference Applications are free, so come onboard and experiment with our tools and see what you can build! We may bill for certain components in the future, but we will inform you beforehand.

### Do I need to provide you with anything?

From time to time, we may request certain information from you to ensure that you are complying with the [Terms and Conditions](https://www.affinidi.com/terms-conditions).

### Can I share my developer’s account with others?

When you create a developer’s account with us, we will issue you your private login credentials. Please do not share this with anyone else, as you would be responsible for activities that happen under your account. If you have friends who are interested, ask them to sign up – let's build together!

## _Disclaimer_

_Please note that this FAQ is provided for informational purposes only and is not to be considered a legal document. For the legal terms and conditions governing your use of the Affinidi Reference Applications, please refer to our [Terms and Conditions](https://www.affinidi.com/terms-conditions)._
