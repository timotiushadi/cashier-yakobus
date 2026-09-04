<?php

/*
|--------------------------------------------------------------------------
| Flattened-docroot front controller
|--------------------------------------------------------------------------
|
| This is a copy of public/index.php with every path adjusted from
| __DIR__.'/../xxx' to __DIR__.'/xxx'. It exists because both the staging
| and production cPanel domains point their Document Root directly at the
| app root instead of at public/ - so this file, not public/index.php,
| is what Apache actually serves. The CI/CD pipeline copies this file to
| the server root as index.php on every deploy so this stays version
| controlled instead of a one-off hand edit made directly on the server.
|
| Keep this in sync with public/index.php's logic (just not its paths) -
| if a future Laravel upgrade changes public/index.php, mirror the change
| here too.
|
*/

use Illuminate\Contracts\Http\Kernel;
use Illuminate\Http\Request;

define('LARAVEL_START', microtime(true));

/*
|--------------------------------------------------------------------------
| Check If The Application Is Under Maintenance
|--------------------------------------------------------------------------
|
| If the application is in maintenance / demo mode via the "down" command
| we will load this file so that any pre-rendered content can be shown
| instead of starting the framework, which could cause an exception.
|
*/

if (file_exists($maintenance = __DIR__.'/storage/framework/maintenance.php')) {
    require $maintenance;
}

/*
|--------------------------------------------------------------------------
| Register The Auto Loader
|--------------------------------------------------------------------------
|
| Composer provides a convenient, automatically generated class loader for
| this application. We just need to utilize it! We'll simply require it
| into the script here so we don't need to manually load our classes.
|
*/

require __DIR__.'/vendor/autoload.php';

/*
|--------------------------------------------------------------------------
| Run The Application
|--------------------------------------------------------------------------
|
| Once we have the application, we can handle the incoming request using
| the application's HTTP kernel. Then, we will send the response back
| to this client's browser, allowing them to enjoy our application.
|
*/

$app = require_once __DIR__.'/bootstrap/app.php';

$kernel = $app->make(Kernel::class);

$response = $kernel->handle(
    $request = Request::capture()
)->send();

$kernel->terminate($request, $response);
