## Seamless Affinidi Login Integration in Laravel

Building a Laravel Web Application with Affinidi Login Integration via HybridAuth.

## Prerequisites
Your local machine should have [PHP 8.2 or higher](https://www.php.net/downloads), on a patched release (8.2.35, 8.3.36, 8.4.27, 8.5.12 or later), and [Composer](https://getcomposer.org/download/) installed.

## Learning 

**Laravel**
Laravel is a web application framework with expressive, elegant syntax. 
Laravel is accessible, powerful, and provides tools required for large, robust applications.

Laravel has the most extensive and thorough [documentation](https://laravel.com/docs).

**HybridAuth**

https://hybridauth.github.io/

<br>

## Setup & Run application

Open the generated app in VS code or your favourite editor

 1. Install the dependencies by executing the below command in terminal
    ```
    composer install
    ```
 2. Create the `.env` file in the sample application by running the following command
    ```
    cp .env.example .env
    ```
    Then give the app its own key (the app refuses to serve pages while `APP_KEY` holds the key older versions of this sample published):
    ```
    php artisan key:generate
    ```
 3. Create [Affinidi Login Configuration](https://docs.affinidi.com/docs/affinidi-login/login-configuration/#create-login-configuration) by giving name as `Laravel App` and `Redirect URIs` as `http://localhost:8020/login/affinidi/callback`. Sample response is given below
    ```
    {
        ...
        "auth": {
            "clientId": "<AUTH.CLIENT_ID>",
            "clientSecret": "<AUTH.CLIENT_SECRET>",
            "issuer": "https://<PROJECT_ID>.apse1.login.affinidi.io"
        }
        ...
    }
    ```
    **Important**: Safeguard the Client ID and Client Secret and Issuer; you'll need them for setting up your environment variables. Remember, the Client Secret will be provided only once.

    **Note**: By default Login Configuration will requests only `Email VC`, if you want to request email and profile VC, you can refer PEX query under `docs\loginConfig.json` and execute the below affinidi CLI command to update PEX
    ```
    affinidi login update-config --id <CONFIGURATION_ID> -f docs\loginConfig.json
    ```
 
 4. Update below environment variables in `.env` based on the auth credentials received from the Login Configuration created earlier:
    ```
    PROVIDER_CLIENT_ID="<AUTH.CLIENT_ID>"
    PROVIDER_CLIENT_SECRET="<AUTH.CLIENT_SECRET>"
    PROVIDER_ISSUER="<AUTH.CLIENT_ISSUER>"
    ```
    Sample values looks like below
    ```
    PROVIDER_CLIENT_ID="xxxxx-xxxxx-xxxxx-xxxxx-xxxxx"
    PROVIDER_CLIENT_SECRET="xxxxxxxxxxxxxxx"
    PROVIDER_ISSUER="https://yyyy-yyy-yyy-yyyy.apse1.login.affinidi.io"
    ```
5. Run the application
    ```
    php artisan serve
    ```
6. Open the [http://localhost:8020/](http://localhost:8020/), which displays login page 
    **Important**: You might error on redirect URL mismatch if you are using `http://127.0.0.1:8020/` instead of `http://localhost:8020/`. 
7. Click on `Affinidi Login` button to initiate OAuth2 login flow with Affinidi Vault



## Important Snippets

1. Config file for Affinidi provider settings, check here [hybridauth.php](config/hybridauth.php)

2. Check [LoginRegisterController.php](app/Http/Controllers/LoginRegisterController.php) class for Initiate login, Callback and Logout.
