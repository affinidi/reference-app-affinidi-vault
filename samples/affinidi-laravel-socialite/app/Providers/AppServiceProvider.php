<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;
use Laravel\Socialite\Contracts\Factory;

class AppServiceProvider extends ServiceProvider
{
    /**
     * SHA-256 of the example values that older versions of these samples shipped in .env.example.
     * They are public: with one of them as APP_KEY, anyone can sign and read this app's cookies.
     */
    private const PUBLISHED_EXAMPLE_SHA256 = [
        'be04c778c7d7bd7d2f70e755dbb0b78438e7a6567e70a224a6f91f4877c7a087',
        '0b5d12538f457de218725a47dc6876de638908e2bb7eb721abd755b4ecbeb442',
    ];

    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // Refuse to serve pages with a published APP_KEY. Console commands still run, so that
        // "php artisan key:generate" can replace it.
        if (! $this->app->runningInConsole()
            && in_array(hash('sha256', (string) config('app.key')), self::PUBLISHED_EXAMPLE_SHA256, true)) {
            throw new \RuntimeException(
                'APP_KEY is a value older versions of this sample published. Run "php artisan key:generate", then restart.'
            );
        }
        $socialite = $this->app->make(Factory::class);

        //Setup affinidi driver
        \Affinidi\SocialiteProvider\AffinidiSocialite::extend($socialite);
    }
}
