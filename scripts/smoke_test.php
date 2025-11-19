<?php
/**
 * Simple smoke test script for MBDS APIs.
 * Usage:
 *  php scripts/smoke_test.php --base="http://localhost/MBDS - Calculator" --user=admin --pass=secret --case=1
 * Or set environment variables: MBDS_BASE, MBDS_USER, MBDS_PASS
 *
 * The script will:
 *  - Login
 *  - Call cases:list
 *  - Call cases:stats
 *  - Optionally save and fetch a draft if --case provided
 *
 * Exits with code 0 on success, non-zero on failure.
 */

function parseArgs($argv) {
    $out = [];
    $len = count($argv);
    for ($i = 0; $i < $len; $i++) {
        $arg = $argv[$i];
        if ($arg === '--skip-auth') {
            $out['skip-auth'] = true;
            continue;
        }
        if (preg_match('/^--([^=]+)=(.*)$/', $arg, $m)) {
            $out[$m[1]] = $m[2];
            continue;
        }
        // support --key value (separate arg)
        if (preg_match('/^--([^=]+)$/', $arg, $m) && isset($argv[$i+1]) && strpos($argv[$i+1], '--') !== 0) {
            $out[$m[1]] = $argv[$i+1];
            $i++; // skip next
            continue;
        }
    }
    return $out;
}

$args = parseArgs($argv);
$base = $args['base'] ?? getenv('MBDS_BASE') ?? 'http://localhost/MBDS - Calculator';
$user = $args['user'] ?? getenv('MBDS_USER') ?? null;
$pass = $args['pass'] ?? getenv('MBDS_PASS') ?? null;
$caseId = isset($args['case']) ? intval($args['case']) : null;
$skipAuth = !empty($args['skip-auth']);

if (!$skipAuth && (!$user || !$pass)) {
    fwrite(STDERR, "Missing credentials. Provide --user and --pass or set MBDS_USER/MBDS_PASS, or run with --skip-auth.\n");
    exit(2);
}

$cookieFile = sys_get_temp_dir() . DIRECTORY_SEPARATOR . 'mbds_smoke_cookies.txt';
@unlink($cookieFile);

function curlJson($url, $method = 'GET', $data = null, $cookieFile = null) {
    $ch = curl_init();
    $headers = [
        'Accept: application/json',
        'X-Requested-With: XMLHttpRequest'
    ];

    $opts = [
        CURLOPT_URL => $url,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_HTTPHEADER => $headers,
        CURLOPT_CUSTOMREQUEST => $method,
        CURLOPT_FOLLOWLOCATION => true,
        CURLOPT_HEADER => false,
    ];

    if ($cookieFile) {
        $opts[CURLOPT_COOKIEJAR] = $cookieFile;
        $opts[CURLOPT_COOKIEFILE] = $cookieFile;
    }

    if ($data !== null) {
        $opts[CURLOPT_POSTFIELDS] = json_encode($data);
        $headers[] = 'Content-Type: application/json';
        $opts[CURLOPT_HTTPHEADER] = $headers;
    }

    curl_setopt_array($ch, $opts);

    // Capture verbose output for debugging
    $verboseStream = fopen('php://temp', 'w+');
    if ($verboseStream !== false) {
        curl_setopt($ch, CURLOPT_VERBOSE, true);
        curl_setopt($ch, CURLOPT_STDERR, $verboseStream);
    }

    $resp = curl_exec($ch);
    $err = curl_error($ch);
    $code = curl_getinfo($ch, CURLINFO_HTTP_CODE);

    // Read verbose output
    $curlVerbose = null;
    if (isset($verboseStream) && $verboseStream !== false) {
        rewind($verboseStream);
        $curlVerbose = stream_get_contents($verboseStream);
        fclose($verboseStream);
    }

    curl_close($ch);
    // Always include raw response and curl error (if any) for better debugging
    $result = [
        'ok' => $code >= 200 && $code < 400,
        'status' => $code,
        'raw' => $resp,
        'curl_error' => $err
    ];

    if ($resp) {
        $decoded = @json_decode($resp, true);
    } else {
        $decoded = null;
    }

    $result['body'] = $decoded;

    // If curl reported an error, mark as not ok and include error message
    if ($err) {
        $result['ok'] = false;
        $result['error'] = $err;
    }

    // attach verbose output for deeper debugging
    $result['curl_verbose'] = $curlVerbose;

    return $result;
}

function check($label, $result) {
    if (!$result['ok']) {
        fwrite(STDERR, "[FAIL] $label - HTTP {$result['status']}\n");
        if (!empty($result['curl_error'])) {
            fwrite(STDERR, "curl_error: {$result['curl_error']}\n");
        }
        if (!empty($result['curl_verbose'])) {
            fwrite(STDERR, "--- curl verbose ---\n");
            fwrite(STDERR, $result['curl_verbose'] . "\n");
            fwrite(STDERR, "--- end verbose ---\n");
        }
        if (!empty($result['body'])) {
            fwrite(STDERR, json_encode($result['body'], JSON_PRETTY_PRINT) . "\n");
        } else {
            fwrite(STDERR, ($result['raw'] ?? '') . "\n");
        }
        exit(1);
    }
    fwrite(STDOUT, "[OK] $label\n");
}

// Normalize base URL (remove trailing slash)
$base = rtrim($base, '/');
fwrite(STDOUT, "Base: [$base]\n");

if (!$skipAuth) {
    // 1) Login
    $loginUrl = $base . '/api/auth.php?action=login';
    $loginRes = curlJson($loginUrl, 'POST', ['username' => $user, 'password' => $pass], $cookieFile);
    if (!$loginRes['ok']) {
        fwrite(STDERR, "Login failed: HTTP {$loginRes['status']}\n");
        fwrite(STDERR, ($loginRes['raw'] ?? '') . "\n");
        exit(1);
    }
    if (is_array($loginRes['body']) && isset($loginRes['body']['success']) && $loginRes['body']['success'] === true) {
        fwrite(STDOUT, "[OK] login\n");
    } else {
        fwrite(STDERR, "[FAIL] login - unexpected response:\n");
        fwrite(STDERR, json_encode($loginRes['body'], JSON_PRETTY_PRINT) . "\n");
        exit(1);
    }
} else {
    fwrite(STDOUT, "[SKIP] login (skip-auth enabled)\n");
}

// 2) cases:list
// 2) cases:list
$listUrl = $base . '/api/cases.php?action=list';
fwrite(STDOUT, "Requesting: $listUrl\n");
$listRes = curlJson($listUrl, 'GET', null, $skipAuth ? null : $cookieFile);
check('cases:list', $listRes);

// 3) cases:stats
// 3) cases:stats
$statsUrl = $base . '/api/cases.php?action=stats';
fwrite(STDOUT, "Requesting: $statsUrl\n");
$statsRes = curlJson($statsUrl, 'GET', null, $skipAuth ? null : $cookieFile);
check('cases:stats', $statsRes);

// 4) optional: save & fetch draft
if ($caseId) {
    if ($skipAuth) {
        fwrite(STDOUT, "[SKIP] drafts:save (skip-auth) - will only attempt latest if public\n");
        $latestUrl = $base . '/api/drafts.php?action=latest&case_id=' . $caseId;
        $latestRes = curlJson($latestUrl, 'GET', null, null);
        check('drafts:latest', $latestRes);
    } else {
        $saveUrl = $base . '/api/drafts.php?action=save';
        $sampleData = ['notes' => 'Smoke test draft', 'test' => true];
        $saveRes = curlJson($saveUrl, 'POST', ['case_id' => $caseId, 'draft_name' => 'Smoke Test', 'data' => $sampleData], $cookieFile);
        check('drafts:save', $saveRes);

        $latestUrl = $base . '/api/drafts.php?action=latest&case_id=' . $caseId;
        $latestRes = curlJson($latestUrl, 'GET', null, $cookieFile);
        check('drafts:latest', $latestRes);
    }
}

fwrite(STDOUT, "All smoke tests passed.\n");
exit(0);
