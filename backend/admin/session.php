<?php
const ADMIN_COOKIE_NAME = 'admin_session';
const ADMIN_SESSION_TTL = 86400; // 24 jam

function base64url_encode(string $data): string {
    return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
}

function base64url_decode(string $data): string|false {
    $remainder = strlen($data) % 4;
    if ($remainder) {
        $data .= str_repeat('=', 4 - $remainder);
    }
    return base64_decode(strtr($data, '-_', '+/'), true);
}

function get_session_secret(): string {
    $secret = getenv('SESSION_SECRET') ?: getenv('APP_SECRET');
    if ($secret) {
        return $secret;
    }

    // Fallback deterministik dari env DB agar konsisten lintas serverless function
    return hash('sha256', implode('|', [
        getenv('DB_HOST') ?: '',
        getenv('DB_NAME') ?: '',
        getenv('DB_USER') ?: '',
        getenv('DB_PASS') ?: '',
        'kedai-kopi-admin-session',
    ]));
}

function is_secure_request(): bool {
    if (getenv('VERCEL')) {
        return true;
    }
    if (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') {
        return true;
    }
    return ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https';
}

function create_admin_session(int|string $userId, string $name): string {
    $payload = [
        'sub' => $userId,
        'name' => $name,
        'is_admin' => true,
        'iat' => time(),
        'exp' => time() + ADMIN_SESSION_TTL,
    ];

    $encodedPayload = base64url_encode(json_encode($payload));
    $signature = hash_hmac('sha256', $encodedPayload, get_session_secret(), true);

    return $encodedPayload . '.' . base64url_encode($signature);
}

function set_admin_session_cookie(string $token): void {
    setcookie(ADMIN_COOKIE_NAME, $token, [
        'expires' => time() + ADMIN_SESSION_TTL,
        'path' => '/',
        'secure' => is_secure_request(),
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
}

function clear_admin_session_cookie(): void {
    setcookie(ADMIN_COOKIE_NAME, '', [
        'expires' => time() - 3600,
        'path' => '/',
        'secure' => is_secure_request(),
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
}

function get_admin_session(): ?array {
    $token = $_COOKIE[ADMIN_COOKIE_NAME] ?? '';
    if ($token === '' || !str_contains($token, '.')) {
        return null;
    }

    [$encodedPayload, $encodedSig] = explode('.', $token, 2);
    $expectedSig = base64url_encode(hash_hmac('sha256', $encodedPayload, get_session_secret(), true));

    if (!hash_equals($expectedSig, $encodedSig)) {
        return null;
    }

    $json = base64url_decode($encodedPayload);
    if ($json === false) {
        return null;
    }

    $payload = json_decode($json, true);
    if (!is_array($payload)) {
        return null;
    }

    if (empty($payload['is_admin']) || ($payload['exp'] ?? 0) < time()) {
        return null;
    }

    return $payload;
}
?>
