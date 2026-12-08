<?php
declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

$configPath = getenv('NGA_FIN_CONFIG') ?: dirname(__DIR__, 2) . '/nga-fin-config.php';
if (!is_file($configPath)) {
    fwrite(STDERR, "Private database config not found. Set NGA_FIN_CONFIG to its server-only path.\n");
    exit(1);
}
$config = require $configPath;
$pdo = new PDO($config['dsn'], $config['username'], $config['password'], [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES => false,
]);

function prompt(string $label): string
{
    fwrite(STDOUT, $label);
    return trim((string)fgets(STDIN));
}

function promptPassword(): string
{
    fwrite(STDOUT, 'Initial password (12+ characters): ');
    $hideInput = DIRECTORY_SEPARATOR !== '\\' && function_exists('shell_exec') && function_exists('posix_isatty') && posix_isatty(STDIN);
    if ($hideInput) shell_exec('stty -echo');
    try {
        $password = trim((string)fgets(STDIN));
    } finally {
        if ($hideInput) {
            shell_exec('stty echo');
            fwrite(STDOUT, "\n");
        }
    }
    return $password;
}

$email = strtolower(prompt('Staff email: '));
$fullName = prompt('Staff full name: ');
$role = prompt('Role (enterprise_support, finance_verifier, provisioning_admin): ');
$allowedRoles = ['enterprise_support', 'finance_verifier', 'provisioning_admin'];
if (!filter_var($email, FILTER_VALIDATE_EMAIL) || $fullName === '' || !in_array($role, $allowedRoles, true)) {
    fwrite(STDERR, "Invalid email, name, or staff role.\n");
    exit(1);
}
$password = promptPassword();
if (strlen($password) < 12) {
    fwrite(STDERR, "Password must contain at least 12 characters.\n");
    exit(1);
}

$userId = sprintf('%04x%04x-%04x-4%03x-%04x-%012x', random_int(0, 0xffff), random_int(0, 0xffff), random_int(0, 0xffff), random_int(0, 0x0fff), random_int(0, 0x3fff) | 0x8000, random_int(0, 0xffffffffffff));
$pdo->beginTransaction();
try {
    $insertUser = $pdo->prepare('INSERT INTO users (id, email, full_name, password_hash) VALUES (?, ?, ?, ?)');
    $insertUser->execute([$userId, $email, $fullName, password_hash($password, PASSWORD_DEFAULT)]);
    $insertRole = $pdo->prepare('INSERT INTO platform_staff (user_id, role) VALUES (?, ?)');
    $insertRole->execute([$userId, $role]);
    $pdo->commit();
} catch (Throwable $error) {
    if ($pdo->inTransaction()) $pdo->rollBack();
    fwrite(STDERR, "Could not create staff account: " . $error->getMessage() . "\n");
    exit(1);
}

fwrite(STDOUT, "Created staff account {$email} with role {$role}. Deliver the initial password only through a private channel.\n");
