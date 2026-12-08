<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, private');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: same-origin');

final class ApiError extends RuntimeException
{
    public function __construct(public readonly int $status, string $message)
    {
        parent::__construct($message);
    }
}

function respond(array $data, int $status = 200): never
{
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

function fail(int $status, string $message): never
{
    throw new ApiError($status, $message);
}

function uuid(): string
{
    $bytes = random_bytes(16);
    $bytes[6] = chr((ord($bytes[6]) & 0x0f) | 0x40);
    $bytes[8] = chr((ord($bytes[8]) & 0x3f) | 0x80);
    $hex = bin2hex($bytes);
    return substr($hex, 0, 8) . '-' . substr($hex, 8, 4) . '-' . substr($hex, 12, 4) . '-' . substr($hex, 16, 4) . '-' . substr($hex, 20);
}

function loadConfig(): array
{
    $configuredPath = getenv('NGA_FIN_CONFIG');
    $candidates = array_filter([
        $configuredPath ?: null,
        dirname(__DIR__, 2) . '/nga-fin-config.php',
        dirname(__DIR__) . '/nga-fin-config.php',
    ]);
    foreach ($candidates as $path) {
        if (is_file($path)) {
            $config = require $path;
            if (is_array($config)) return $config;
        }
    }
    fail(503, 'Database configuration is missing. Ask the site administrator to configure the private PHP settings file.');
}

function database(array $config): PDO
{
    static $pdo = null;
    if ($pdo instanceof PDO) return $pdo;
    try {
        $pdo = new PDO($config['dsn'], $config['username'], $config['password'], [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]);
    } catch (Throwable $error) {
        error_log('NGA-Fin database connection failed: ' . $error->getMessage());
        fail(503, 'The application database is unavailable.');
    }
    return $pdo;
}

function requestBody(): array
{
    $decoded = json_decode(file_get_contents('php://input') ?: '', true);
    return is_array($decoded) ? $decoded : [];
}

function requireCsrf(): void
{
    $provided = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
    $expected = $_SESSION['csrf_token'] ?? '';
    if (!is_string($provided) || $expected === '' || !hash_equals($expected, $provided)) {
        fail(403, 'Your session expired. Reload the page and try again.');
    }
}

function currentUser(PDO $pdo): array
{
    $userId = $_SESSION['user_id'] ?? '';
    if (!is_string($userId) || $userId === '') fail(401, 'Sign in to continue.');
    $statement = $pdo->prepare('SELECT id, email, full_name, password_change_required FROM users WHERE id = ?');
    $statement->execute([$userId]);
    $user = $statement->fetch();
    if (!$user) {
        $_SESSION = [];
        session_destroy();
        fail(401, 'Your session is no longer valid. Sign in again.');
    }
    return $user;
}

function platformRoles(PDO $pdo, string $userId): array
{
    $statement = $pdo->prepare('SELECT role FROM platform_staff WHERE user_id = ? ORDER BY role');
    $statement->execute([$userId]);
    return array_column($statement->fetchAll(), 'role');
}

function requirePlatformRole(PDO $pdo, string $userId, string $role): void
{
    if (!in_array($role, platformRoles($pdo, $userId), true)) fail(403, 'You do not have permission to perform this action.');
}

function membershipRole(PDO $pdo, string $userId, string $organizationId): string
{
    $statement = $pdo->prepare('SELECT role FROM organization_memberships WHERE user_id = ? AND organization_id = ?');
    $statement->execute([$userId, $organizationId]);
    $role = $statement->fetchColumn();
    if (!is_string($role)) fail(403, 'You are not a member of this organization.');
    return $role;
}

function requireOrganizationRole(PDO $pdo, string $userId, string $organizationId, array $roles): string
{
    $role = membershipRole($pdo, $userId, $organizationId);
    if (!in_array($role, $roles, true)) fail(403, 'Your organization role cannot perform this action.');
    return $role;
}

function audit(PDO $pdo, string $organizationId, ?string $actorId, string $action, string $entity, ?string $entityId): void
{
    $statement = $pdo->prepare('INSERT INTO audit_logs (id, organization_id, actor_id, action, entity, entity_id) VALUES (?, ?, ?, ?, ?, ?)');
    $statement->execute([uuid(), $organizationId, $actorId, $action, $entity, $entityId]);
}

function salesAudit(PDO $pdo, string $saleId, ?string $actorId, string $action, ?string $previous, ?string $next, ?string $reference): void
{
    $statement = $pdo->prepare('INSERT INTO enterprise_sales_audit (id, sale_id, actor_id, action, previous_status, new_status, payment_reference) VALUES (?, ?, ?, ?, ?, ?, ?)');
    $statement->execute([uuid(), $saleId, $actorId, $action, $previous, $next, $reference]);
}

function rateLimit(PDO $pdo, string $action, string $identity, int $maximum, int $minutes): void
{
    $minutes = max(1, min(1440, $minutes));
    $bucket = hash('sha256', strtolower($identity));
    $cleanup = $pdo->prepare('DELETE FROM auth_rate_limits WHERE created_at < DATE_SUB(UTC_TIMESTAMP(), INTERVAL 1 DAY)');
    $cleanup->execute();
    $check = $pdo->prepare('SELECT COUNT(*) FROM auth_rate_limits WHERE bucket_hash = ? AND action = ? AND created_at >= DATE_SUB(UTC_TIMESTAMP(), INTERVAL ' . $minutes . ' MINUTE)');
    $check->execute([$bucket, $action, $minutes]);
    if ((int)$check->fetchColumn() >= $maximum) fail(429, 'Too many attempts. Please wait and try again.');
    $insert = $pdo->prepare('INSERT INTO auth_rate_limits (bucket_hash, action) VALUES (?, ?)');
    $insert->execute([$bucket, $action]);
}

function inviteAccept(PDO $pdo, string $userId, string $email, string $rawToken): string
{
    if (!preg_match('/^[a-f0-9]{64}$/', $rawToken)) fail(400, 'Invalid invitation link.');
    $tokenHash = hash('sha256', $rawToken);
    $pdo->beginTransaction();
    try {
        $statement = $pdo->prepare('SELECT id, organization_id, email, role, expires_at, accepted_at FROM organization_invites WHERE token_hash = ? FOR UPDATE');
        $statement->execute([$tokenHash]);
        $invite = $statement->fetch();
        if (!$invite || $invite['accepted_at'] !== null || strtotime($invite['expires_at'] . ' UTC') <= time()) {
            fail(400, 'This invitation is invalid, expired, or already used.');
        }
        if ($invite['role'] !== 'executive_director') fail(410, 'Role accounts are created by the Executive Director.');
        if (strcasecmp($invite['email'], $email) !== 0) fail(403, 'Sign in using the email address this invitation was sent to.');
        $ownerCheck = $pdo->prepare('SELECT COUNT(*) FROM organization_memberships WHERE organization_id = ? AND role = \'executive_director\'');
        $ownerCheck->execute([$invite['organization_id']]);
        if ((int)$ownerCheck->fetchColumn() > 0) fail(409, 'This organization already has an Executive Director.');
        $membershipId = uuid();
        $insert = $pdo->prepare('INSERT INTO organization_memberships (id, organization_id, user_id, role) VALUES (?, ?, ?, ?)');
        $insert->execute([$membershipId, $invite['organization_id'], $userId, $invite['role']]);
        $update = $pdo->prepare('UPDATE organization_invites SET accepted_by = ?, accepted_at = UTC_TIMESTAMP() WHERE id = ? AND accepted_at IS NULL');
        $update->execute([$userId, $invite['id']]);
        if ($update->rowCount() !== 1) fail(409, 'This invitation has already been used.');
        $pdo->commit();
        return $invite['organization_id'];
    } catch (Throwable $error) {
        if ($pdo->inTransaction()) $pdo->rollBack();
        throw $error;
    }
}

function bootstrap(PDO $pdo): array
{
    $user = $_SESSION['user_id'] ?? null;
    if (!$user) return ['user' => null, 'platformRoles' => [], 'organizations' => []];
    $profile = currentUser($pdo);
    $profile['password_change_required'] = (bool)$profile['password_change_required'];
    $roles = platformRoles($pdo, $profile['id']);
    $statement = $pdo->prepare('SELECT o.*, m.id AS membership_id, m.user_id, m.role AS membership_role, m.created_at AS membership_created_at FROM organization_memberships m JOIN organizations o ON o.id = m.organization_id WHERE m.user_id = ? ORDER BY o.name');
    $statement->execute([$profile['id']]);
    $organizations = array_map(static function (array $row): array {
        $organization = $row;
        unset($organization['membership_id'], $organization['user_id'], $organization['membership_role'], $organization['membership_created_at']);
        return [
            'organization' => $organization,
            'membership' => [
                'id' => $row['membership_id'],
                'organization_id' => $row['id'],
                'user_id' => $row['user_id'],
                'role' => $row['membership_role'],
                'created_at' => $row['membership_created_at'],
            ],
        ];
    }, $statement->fetchAll());
    return ['user' => $profile, 'platformRoles' => $roles, 'organizations' => $organizations];
}

function workspaceData(PDO $pdo, string $userId, string $organizationId): array
{
    $role = membershipRole($pdo, $userId, $organizationId);
    $isOwner = $role === 'executive_director';
    $recordScope = $isOwner ? '' : ' AND created_by = ?';
    $recordParams = static fn (): array => $isOwner ? [$organizationId] : [$organizationId, $userId];
    $transactionScope = $isOwner
        ? ''
        : ' AND (t.entered_by = ? OR EXISTS (SELECT 1 FROM approvals a WHERE a.organization_id = t.organization_id AND a.entity_type = \'transaction\' AND a.entity_id = t.id AND a.approver_id = ? AND a.status = \'pending\'))';
    $transactionParams = $isOwner ? [$organizationId] : [$organizationId, $userId, $userId];
    $approvalScope = $isOwner ? '' : ' AND approver_id = ?';
    $approvalParams = $isOwner ? [$organizationId] : [$organizationId, $userId];
    $actorScope = $isOwner ? '' : ' AND actor_id = ?';
    $actorParams = $isOwner ? [$organizationId] : [$organizationId, $userId];
    $requesterScope = $isOwner ? '' : ' AND requested_by = ?';
    $requesterParams = $isOwner ? [$organizationId] : [$organizationId, $userId];
    $queries = [
        'projects' => ['SELECT * FROM projects WHERE organization_id = ?' . $recordScope . ' ORDER BY created_at DESC', $recordParams()],
        'grants' => ['SELECT * FROM grants WHERE organization_id = ?' . $recordScope . ' ORDER BY created_at DESC', $recordParams()],
        'transactions' => ['SELECT t.* FROM transactions t WHERE t.organization_id = ?' . $transactionScope . ' ORDER BY t.transaction_date DESC LIMIT 100', $transactionParams],
        'approvals' => ['SELECT a.*, t.description AS transaction_description, t.amount AS transaction_amount, t.currency AS transaction_currency, t.transaction_date AS transaction_date FROM approvals a LEFT JOIN transactions t ON t.organization_id = a.organization_id AND t.id = a.entity_id AND a.entity_type = \'transaction\' WHERE a.organization_id = ?' . $approvalScope . ' AND a.status = \'pending\' ORDER BY a.created_at DESC', $approvalParams],
        'auditLogs' => ['SELECT * FROM audit_logs WHERE organization_id = ?' . $actorScope . ' ORDER BY created_at DESC LIMIT 50', $actorParams],
        'purchaseOrders' => ['SELECT * FROM purchase_orders WHERE organization_id = ?' . $requesterScope . ' ORDER BY created_at DESC LIMIT 50', $requesterParams],
    ];
    $data = [];
    if ($isOwner) {
        $queries['memberships'] = ['SELECT m.*, u.email, u.full_name FROM organization_memberships m JOIN users u ON u.id = m.user_id WHERE m.organization_id = ? ORDER BY m.created_at', [$organizationId]];
    } else {
        $data['memberships'] = [];
    }
    foreach ($queries as $key => [$sql, $params]) {
        $statement = $pdo->prepare($sql);
        $statement->execute($params);
        $data[$key] = $statement->fetchAll();
    }
    if ($isOwner) {
        $statement = $pdo->prepare('SELECT id, organization_id, email, role, expires_at, created_by, accepted_by, accepted_at, created_at FROM organization_invites WHERE organization_id = ? ORDER BY created_at DESC');
        $statement->execute([$organizationId]);
        $data['invites'] = $statement->fetchAll();
    } else {
        $data['invites'] = [];
    }
    return $data;
}

function createPlanRequest(PDO $pdo, array $body): array
{
    $organization = trim((string)($body['organization'] ?? ''));
    $contact = trim((string)($body['contact'] ?? ''));
    $email = strtolower(trim((string)($body['email'] ?? '')));
    $phone = trim((string)($body['phone'] ?? ''));
    $registration = trim((string)($body['registration'] ?? ''));
    $reference = trim((string)($body['paymentReference'] ?? ''));
    if (mb_strlen($organization) < 2 || mb_strlen($organization) > 160) fail(422, 'Enter a valid organization name.');
    if (mb_strlen($contact) < 2 || mb_strlen($contact) > 120) fail(422, 'Enter a valid contact name.');
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) fail(422, 'Enter a valid contact email.');
    if (mb_strlen($phone) > 40 || mb_strlen($registration) > 80 || mb_strlen($reference) > 160) fail(422, 'One of the optional fields is too long.');
    $ip = (string)($_SERVER['REMOTE_ADDR'] ?? 'unknown');
    rateLimit($pdo, 'plan-request', $ip . '|' . $email, 4, 60);
    $duplicate = $pdo->prepare('SELECT COUNT(*) FROM enterprise_plan_sales WHERE email = ? AND status IN (\'requested\',\'payment_submitted\') AND created_at >= DATE_SUB(UTC_TIMESTAMP(), INTERVAL 10 MINUTE)');
    $duplicate->execute([$email]);
    if ((int)$duplicate->fetchColumn() > 0) fail(429, 'A recent request already exists for this email.');
    $id = uuid();
    $status = $reference === '' ? 'requested' : 'payment_submitted';
    $insert = $pdo->prepare('INSERT INTO enterprise_plan_sales (id, organization_name, registration_no, contact_name, email, phone, payment_reference, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
    $insert->execute([$id, $organization, $registration ?: null, $contact, $email, $phone ?: null, $reference ?: null, $status]);
    salesAudit($pdo, $id, null, 'request_submitted', null, $status, $reference ?: null);
    return ['saleId' => $id, 'status' => $status];
}

function createOrganizationUser(PDO $pdo, string $userId, array $body): array
{
    $organizationId = (string)($body['organizationId'] ?? '');
    requireOrganizationRole($pdo, $userId, $organizationId, ['executive_director']);
    $email = strtolower(trim((string)($body['email'] ?? '')));
    $fullName = trim((string)($body['fullName'] ?? ''));
    $role = (string)($body['role'] ?? '');
    $roles = ['finance_manager','accountant','finance_officer','programme_manager','procurement_officer','project_officer','auditor','board_member'];
    if (!filter_var($email, FILTER_VALIDATE_EMAIL) || mb_strlen($fullName) < 2 || mb_strlen($fullName) > 120 || !in_array($role, $roles, true)) {
        fail(422, 'Enter a valid name, email, and non-owner organization role.');
    }
    rateLimit($pdo, 'create-role-user', $organizationId . '|' . $email, 5, 60);
    $temporaryPassword = bin2hex(random_bytes(16));
    $newUserId = uuid();
    $membershipId = uuid();
    $pdo->beginTransaction();
    try {
        $insertUser = $pdo->prepare('INSERT INTO users (id, email, full_name, password_hash, password_change_required) VALUES (?, ?, ?, ?, 1)');
        $insertUser->execute([$newUserId, $email, $fullName, password_hash($temporaryPassword, PASSWORD_DEFAULT)]);
        $insertMembership = $pdo->prepare('INSERT INTO organization_memberships (id, organization_id, user_id, role) VALUES (?, ?, ?, ?)');
        $insertMembership->execute([$membershipId, $organizationId, $newUserId, $role]);
        audit($pdo, $organizationId, $userId, 'role_user_created', 'organization_memberships', $membershipId);
        $pdo->commit();
    } catch (Throwable $error) {
        if ($pdo->inTransaction()) $pdo->rollBack();
        if ($error instanceof PDOException && $error->getCode() === '23000') fail(409, 'An account already exists for this email.');
        throw $error;
    }
    return ['user' => ['id' => $newUserId, 'email' => $email, 'full_name' => $fullName, 'role' => $role], 'temporaryPassword' => $temporaryPassword];
}

function createOrganizationRecord(PDO $pdo, string $userId, array $body, string $table): array
{
    $organizationId = (string)($body['organizationId'] ?? '');
    $role = membershipRole($pdo, $userId, $organizationId);
    $id = uuid();
    if ($table === 'projects') {
        if (!in_array($role, ['executive_director','finance_manager','programme_manager'], true)) fail(403, 'Your role cannot create projects.');
        $name = trim((string)($body['name'] ?? ''));
        $code = strtoupper(trim((string)($body['code'] ?? '')));
        if ($name === '' || $code === '') fail(422, 'Project name and code are required.');
        $statement = $pdo->prepare('INSERT INTO projects (id, organization_id, created_by, name, code, donor) VALUES (?, ?, ?, ?, ?, ?)');
        $statement->execute([$id, $organizationId, $userId, $name, $code, trim((string)($body['donor'] ?? '')) ?: null]);
    } elseif ($table === 'grants') {
        if (!in_array($role, ['executive_director','finance_manager','programme_manager'], true)) fail(403, 'Your role cannot create grants.');
        $amount = filter_var($body['amount'] ?? null, FILTER_VALIDATE_FLOAT);
        if ($amount === false || $amount < 0 || trim((string)($body['donor'] ?? '')) === '') fail(422, 'Grant donor and a valid award amount are required.');
        $statement = $pdo->prepare('INSERT INTO grants (id, organization_id, created_by, project_id, donor, reference_no, award_amount, starts_on, ends_on) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');
        $statement->execute([$id, $organizationId, $userId, ($body['projectId'] ?? '') ?: null, trim((string)$body['donor']), trim((string)($body['reference'] ?? '')) ?: null, $amount, ($body['startsOn'] ?? '') ?: null, ($body['endsOn'] ?? '') ?: null]);
    } elseif ($table === 'budgets') {
        if (!in_array($role, ['executive_director','finance_manager','programme_manager'], true)) fail(403, 'Your role cannot create budgets.');
        $amount = filter_var($body['amount'] ?? null, FILTER_VALIDATE_FLOAT);
        $year = filter_var($body['fiscalYear'] ?? null, FILTER_VALIDATE_INT);
        if ($amount === false || $amount < 0 || $year === false) fail(422, 'Enter a valid budget amount and year.');
        $statement = $pdo->prepare('INSERT INTO budgets (id, organization_id, project_id, category, fiscal_year, amount, notes, created_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
        $statement->execute([$id, $organizationId, ($body['projectId'] ?? '') ?: null, trim((string)$body['category']), $year, $amount, trim((string)($body['notes'] ?? '')) ?: null, $userId]);
    } elseif ($table === 'purchase_orders') {
        if (!in_array($role, ['executive_director','finance_manager','finance_officer','procurement_officer'], true)) fail(403, 'Your role cannot create purchase requests.');
        $amount = filter_var($body['amount'] ?? null, FILTER_VALIDATE_FLOAT);
        if ($amount === false || $amount <= 0) fail(422, 'Enter a valid purchase amount.');
        $statement = $pdo->prepare('INSERT INTO purchase_orders (id, organization_id, project_id, reference_no, description, amount, requested_by, status) VALUES (?, ?, ?, ?, ?, ?, ?, \'submitted\')');
        $statement->execute([$id, $organizationId, ($body['projectId'] ?? '') ?: null, trim((string)$body['reference']), trim((string)$body['description']), $amount, $userId]);
    } else {
        fail(404, 'Unknown record type.');
    }
    audit($pdo, $organizationId, $userId, 'created', $table, $id);
    return ['id' => $id];
}

function createTransaction(PDO $pdo, string $userId, array $body): array
{
    $organizationId = (string)($body['organizationId'] ?? '');
    $role = membershipRole($pdo, $userId, $organizationId);
    $allowed = ['executive_director','finance_manager','accountant','finance_officer','project_officer'];
    if (!in_array($role, $allowed, true)) fail(403, 'Your role cannot create transactions.');
    $amount = filter_var($body['amount'] ?? null, FILTER_VALIDATE_FLOAT);
    $type = (string)($body['type'] ?? 'expense');
    if ($amount === false || $amount <= 0 || !in_array($type, ['income','expense','transfer'], true)) fail(422, 'Enter a valid transaction type and amount.');
    $status = $role === 'project_officer' ? 'draft' : 'submitted';
    $id = uuid();
    $statement = $pdo->prepare('INSERT INTO transactions (id, organization_id, project_id, grant_id, entered_by, transaction_date, transaction_type, category, description, vendor_name, amount, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
    $statement->execute([$id, $organizationId, ($body['projectId'] ?? '') ?: null, ($body['grantId'] ?? '') ?: null, $userId, ($body['date'] ?? '') ?: gmdate('Y-m-d'), $type, trim((string)$body['category']), trim((string)$body['description']), trim((string)($body['vendor'] ?? '')) ?: null, $amount, $status]);
    audit($pdo, $organizationId, $userId, 'created', 'transactions', $id);
    return ['id' => $id, 'status' => $status];
}

function approveTransaction(PDO $pdo, string $userId, array $body): array
{
    $organizationId = (string)($body['organizationId'] ?? '');
    requireOrganizationRole($pdo, $userId, $organizationId, ['executive_director']);
    $decision = (string)($body['decision'] ?? '');
    if (!in_array($decision, ['approved','rejected'], true)) fail(422, 'Decision must be approved or rejected.');
    $statement = $pdo->prepare('UPDATE transactions SET status = ?, approved_by = ?, updated_at = UTC_TIMESTAMP() WHERE id = ? AND organization_id = ? AND status = \'submitted\'');
    $statement->execute([$decision, $userId, (string)($body['transactionId'] ?? ''), $organizationId]);
    if ($statement->rowCount() !== 1) fail(409, 'Transaction is not awaiting review.');
    audit($pdo, $organizationId, $userId, $decision, 'transactions', (string)$body['transactionId']);
    return ['ok' => true];
}

function createApproval(PDO $pdo, string $userId, array $body): array
{
    $organizationId = (string)($body['organizationId'] ?? '');
    requireOrganizationRole($pdo, $userId, $organizationId, [
        'executive_director','finance_manager','accountant','finance_officer',
        'programme_manager','procurement_officer','project_officer',
    ]);
    $entityId = (string)($body['entityId'] ?? '');
    $approverId = (string)($body['approverId'] ?? '');
    if ($entityId === '' || $approverId === '' || $approverId === $userId) fail(422, 'Choose a different, valid approver and record.');
    $ownerRole = membershipRole($pdo, $userId, $organizationId) === 'executive_director';
    $transactionQuery = $pdo->prepare('SELECT entered_by FROM transactions WHERE organization_id = ? AND id = ?');
    $transactionQuery->execute([$organizationId, $entityId]);
    $transactionOwner = $transactionQuery->fetchColumn();
    if (!is_string($transactionOwner) || (!$ownerRole && $transactionOwner !== $userId)) fail(404, 'The transaction is unavailable to this account.');
    $approver = $pdo->prepare('SELECT role FROM organization_memberships WHERE organization_id = ? AND user_id = ?');
    $approver->execute([$organizationId, $approverId]);
    if (!in_array($approver->fetchColumn(), ['executive_director','finance_manager','board_member'], true)) {
        fail(422, 'The selected approver is not an eligible member of this organization.');
    }
    $id = uuid();
    $insert = $pdo->prepare('INSERT INTO approvals (id, organization_id, entity_type, entity_id, requested_by, approver_id) VALUES (?, ?, \'transaction\', ?, ?, ?)');
    $insert->execute([$id, $organizationId, $entityId, $userId, $approverId]);
    audit($pdo, $organizationId, $userId, 'requested', 'approvals', $id);
    return ['id' => $id];
}

function decideApproval(PDO $pdo, string $userId, array $body): array
{
    $organizationId = (string)($body['organizationId'] ?? '');
    $role = membershipRole($pdo, $userId, $organizationId);
    if (!in_array($role, ['executive_director','finance_manager','board_member'], true)) fail(403, 'Your role cannot decide approvals.');
    $decision = (string)($body['decision'] ?? '');
    if (!in_array($decision, ['approved','rejected'], true)) fail(422, 'Decision must be approved or rejected.');
    $statement = $pdo->prepare('UPDATE approvals SET status = ?, decided_at = UTC_TIMESTAMP() WHERE id = ? AND organization_id = ? AND approver_id = ? AND requested_by <> ? AND status = \'pending\'');
    $statement->execute([$decision, (string)($body['approvalId'] ?? ''), $organizationId, $userId, $userId]);
    if ($statement->rowCount() !== 1) fail(409, 'Approval is not pending, not assigned to you, or is a self-approval.');
    audit($pdo, $organizationId, $userId, $decision, 'approvals', (string)$body['approvalId']);
    return ['ok' => true];
}

function recordPayment(PDO $pdo, string $userId, array $body): array
{
    requirePlatformRole($pdo, $userId, 'finance_verifier');
    $saleId = (string)($body['saleId'] ?? '');
    $reference = strtoupper(trim((string)($body['reference'] ?? '')));
    if ($reference === '' || strlen($reference) > 160) fail(422, 'Enter a valid payment reference.');
    $pdo->beginTransaction();
    try {
        $select = $pdo->prepare('SELECT * FROM enterprise_plan_sales WHERE id = ? FOR UPDATE');
        $select->execute([$saleId]);
        $sale = $select->fetch();
        if (!$sale || !in_array($sale['status'], ['requested','payment_submitted'], true)) fail(409, 'Sale is not awaiting payment verification.');
        if ($sale['payment_reference'] !== null && strtoupper(trim($sale['payment_reference'])) !== $reference) fail(422, 'Verified reference must match the submitted reference.');
        $update = $pdo->prepare('UPDATE enterprise_plan_sales SET status = \'payment_verified\', payment_reference = ?, payment_verified_by = ?, payment_verified_at = UTC_TIMESTAMP() WHERE id = ?');
        $update->execute([$reference, $userId, $saleId]);
        salesAudit($pdo, $saleId, $userId, 'payment_verified', $sale['status'], 'payment_verified', $reference);
        $pdo->commit();
    } catch (Throwable $error) {
        if ($pdo->inTransaction()) $pdo->rollBack();
        if ($error instanceof PDOException && $error->getCode() === '23000') fail(409, 'That payment reference has already been used.');
        throw $error;
    }
    return ['ok' => true];
}

function provisionSale(PDO $pdo, string $userId, array $body, array $config): array
{
    requirePlatformRole($pdo, $userId, 'provisioning_admin');
    $saleId = (string)($body['saleId'] ?? '');
    $token = bin2hex(random_bytes(32));
    $pdo->beginTransaction();
    try {
        $select = $pdo->prepare('SELECT * FROM enterprise_plan_sales WHERE id = ? FOR UPDATE');
        $select->execute([$saleId]);
        $sale = $select->fetch();
        if (!$sale || $sale['status'] !== 'payment_verified') fail(409, 'Finance must verify payment before provisioning.');
        if ($sale['payment_verified_by'] === $userId) fail(403, 'A different staff account must provision this sale.');
        $organizationId = uuid();
        $insertOrganization = $pdo->prepare('INSERT INTO organizations (id, name, registration_no, currency, created_by) VALUES (?, ?, ?, \'NGN\', ?)');
        $insertOrganization->execute([$organizationId, $sale['organization_name'], $sale['registration_no'], $userId]);
        $inviteId = uuid();
        $invite = $pdo->prepare('INSERT INTO organization_invites (id, organization_id, email, role, token_hash, expires_at, created_by) VALUES (?, ?, ?, \'executive_director\', ?, DATE_ADD(UTC_TIMESTAMP(), INTERVAL 7 DAY), ?)');
        $invite->execute([$inviteId, $organizationId, $sale['email'], hash('sha256', $token), $userId]);
        $update = $pdo->prepare('UPDATE enterprise_plan_sales SET status = \'approved\', organization_id = ?, provisioned_by = ?, provisioned_at = UTC_TIMESTAMP() WHERE id = ?');
        $update->execute([$organizationId, $userId, $saleId]);
        salesAudit($pdo, $saleId, $userId, 'sale_provisioned', 'payment_verified', 'approved', $sale['payment_reference']);
        $pdo->commit();
        return ['ok' => true, 'organizationId' => $organizationId, 'inviteUrl' => rtrim((string)$config['app_origin'], '/') . '/?invite=' . rawurlencode($token)];
    } catch (Throwable $error) {
        if ($pdo->inTransaction()) $pdo->rollBack();
        throw $error;
    }
}

function route(PDO $pdo, array $config, string $method, string $action, array $body): array
{
    if ($method === 'GET' && $action === 'health') return ['available' => true];
    if ($method === 'GET' && $action === 'session') return bootstrap($pdo);
    if ($method === 'POST' && $action === 'plan-request') return createPlanRequest($pdo, $body);

    if ($method === 'POST' && $action === 'login') {
        $email = strtolower(trim((string)($body['email'] ?? '')));
        rateLimit($pdo, 'login', (string)($_SERVER['REMOTE_ADDR'] ?? 'unknown') . '|' . $email, 10, 15);
        $statement = $pdo->prepare('SELECT id, email, full_name, password_hash, password_change_required FROM users WHERE email = ?');
        $statement->execute([$email]);
        $user = $statement->fetch();
        if (!$user || !password_verify((string)($body['password'] ?? ''), $user['password_hash'])) fail(401, 'Email or password is incorrect.');
        session_regenerate_id(true);
        $_SESSION['user_id'] = $user['id'];
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
        $pdo->prepare('UPDATE users SET last_login_at = UTC_TIMESTAMP() WHERE id = ?')->execute([$user['id']]);
        unset($user['password_hash']);
        return ['user' => $user, 'csrfToken' => $_SESSION['csrf_token']];
    }

    if ($method === 'POST' && $action === 'signup') {
        $email = strtolower(trim((string)($body['email'] ?? '')));
        $fullName = trim((string)($body['fullName'] ?? ''));
        $password = (string)($body['password'] ?? '');
        $token = (string)($body['inviteToken'] ?? '');
        if (!filter_var($email, FILTER_VALIDATE_EMAIL) || $fullName === '' || strlen($password) < 12) fail(422, 'Enter a valid name/email and use a password of at least 12 characters.');
        if (!preg_match('/^[a-f0-9]{64}$/', $token)) fail(403, 'Account creation requires a valid organization invitation.');
        rateLimit($pdo, 'signup', (string)($_SERVER['REMOTE_ADDR'] ?? 'unknown') . '|' . $email, 5, 60);
        $userId = uuid();
        $pdo->beginTransaction();
        try {
            $inviteQuery = $pdo->prepare('SELECT id, organization_id, email, role FROM organization_invites WHERE token_hash = ? AND accepted_at IS NULL AND expires_at > UTC_TIMESTAMP() FOR UPDATE');
            $inviteQuery->execute([hash('sha256', $token)]);
            $invite = $inviteQuery->fetch();
            if (!$invite) fail(400, 'This invitation is invalid, expired, or already used.');
            if (strcasecmp($invite['email'], $email) !== 0) fail(403, 'Register using the email address this invitation was sent to.');
            if ($invite['role'] !== 'executive_director') fail(410, 'Role accounts are created by the Executive Director.');
            $ownerCheck = $pdo->prepare('SELECT COUNT(*) FROM organization_memberships WHERE organization_id = ? AND role = \'executive_director\'');
            $ownerCheck->execute([$invite['organization_id']]);
            if ((int)$ownerCheck->fetchColumn() > 0) fail(409, 'This organization already has an Executive Director.');
            $insert = $pdo->prepare('INSERT INTO users (id, email, full_name, password_hash, password_change_required) VALUES (?, ?, ?, ?, 0)');
            $insert->execute([$userId, $email, $fullName, password_hash($password, PASSWORD_DEFAULT)]);
            $membership = $pdo->prepare('INSERT INTO organization_memberships (id, organization_id, user_id, role) VALUES (?, ?, ?, ?)');
            $membership->execute([uuid(), $invite['organization_id'], $userId, $invite['role']]);
            $accept = $pdo->prepare('UPDATE organization_invites SET accepted_by = ?, accepted_at = UTC_TIMESTAMP() WHERE id = ? AND accepted_at IS NULL');
            $accept->execute([$userId, $invite['id']]);
            if ($accept->rowCount() !== 1) fail(409, 'This invitation has already been used.');
            $pdo->commit();
        } catch (Throwable $error) {
            if ($pdo->inTransaction()) $pdo->rollBack();
            if ($error instanceof PDOException && $error->getCode() === '23000') fail(409, 'An account already exists for this email. Sign in instead.');
            throw $error;
        }
        session_regenerate_id(true);
        $_SESSION['user_id'] = $userId;
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
        return ['user' => ['id' => $userId, 'email' => $email, 'full_name' => $fullName, 'password_change_required' => false], 'csrfToken' => $_SESSION['csrf_token']];
    }

    if ($method === 'POST' && $action === 'logout') {
        $_SESSION = [];
        session_regenerate_id(true);
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
        return ['ok' => true, 'csrfToken' => $_SESSION['csrf_token']];
    }

    $user = currentUser($pdo);
    $userId = $user['id'];

    if ($method === 'POST' && $action === 'change-password') {
        $currentPassword = (string)($body['currentPassword'] ?? '');
        $newPassword = (string)($body['newPassword'] ?? '');
        if (strlen($newPassword) < 12 || strlen($newPassword) > 1024) fail(422, 'Choose a password with at least 12 characters.');
        $passwordQuery = $pdo->prepare('SELECT password_hash FROM users WHERE id = ?');
        $passwordQuery->execute([$userId]);
        $passwordHash = $passwordQuery->fetchColumn();
        if (!is_string($passwordHash) || !password_verify($currentPassword, $passwordHash)) fail(403, 'The current password is incorrect.');
        if (password_verify($newPassword, $passwordHash)) fail(422, 'Choose a new password different from the temporary password.');
        $updatePassword = $pdo->prepare('UPDATE users SET password_hash = ?, password_change_required = 0 WHERE id = ?');
        $updatePassword->execute([password_hash($newPassword, PASSWORD_DEFAULT), $userId]);
        return ['ok' => true];
    }

    if ((int)$user['password_change_required'] === 1) fail(403, 'Change your temporary password before accessing the workspace.');

    if ($method === 'POST' && $action === 'accept-invite') {
        return ['organizationId' => inviteAccept($pdo, $userId, $user['email'], (string)($body['inviteToken'] ?? ''))];
    }
    if ($method === 'GET' && $action === 'workspace') {
        return workspaceData($pdo, $userId, (string)($_GET['organizationId'] ?? ''));
    }
    if ($method === 'POST' && $action === 'organization-user') return createOrganizationUser($pdo, $userId, $body);
    if ($method === 'POST' && $action === 'transaction') return createTransaction($pdo, $userId, $body);
    if ($method === 'POST' && $action === 'transaction-decision') return approveTransaction($pdo, $userId, $body);
    if ($method === 'POST' && $action === 'approval') return createApproval($pdo, $userId, $body);
    if ($method === 'POST' && $action === 'approval-decision') return decideApproval($pdo, $userId, $body);

    $recordActions = ['project' => 'projects', 'grant' => 'grants', 'budget' => 'budgets', 'purchase-order' => 'purchase_orders'];
    if ($method === 'POST' && isset($recordActions[$action])) return createOrganizationRecord($pdo, $userId, $body, $recordActions[$action]);

    if ($method === 'GET' && $action === 'sales') {
        if (!platformRoles($pdo, $userId)) fail(403, 'Platform staff access required.');
        return [
            'roles' => platformRoles($pdo, $userId),
            'sales' => $pdo->query('SELECT * FROM enterprise_plan_sales ORDER BY created_at DESC LIMIT 100')->fetchAll(),
            'auditEvents' => $pdo->query('SELECT * FROM enterprise_sales_audit ORDER BY created_at DESC LIMIT 500')->fetchAll(),
        ];
    }
    if ($method === 'POST' && $action === 'enterprise-verify') return recordPayment($pdo, $userId, $body);
    if ($method === 'POST' && $action === 'enterprise-provision') return provisionSale($pdo, $userId, $body, $config);
    if ($method === 'POST' && $action === 'enterprise-reject') {
        requirePlatformRole($pdo, $userId, 'enterprise_support');
        $saleId = (string)($body['saleId'] ?? '');
        $select = $pdo->prepare('SELECT status FROM enterprise_plan_sales WHERE id = ? FOR UPDATE');
        $pdo->beginTransaction();
        try {
            $select->execute([$saleId]);
            $status = $select->fetchColumn();
            if (!in_array($status, ['requested','payment_submitted'], true)) fail(409, 'Sale is not open for support review.');
            $pdo->prepare('UPDATE enterprise_plan_sales SET status = \'rejected\', rejected_by = ? WHERE id = ?')->execute([$userId, $saleId]);
            salesAudit($pdo, $saleId, $userId, 'request_rejected', (string)$status, 'rejected', null);
            $pdo->commit();
        } catch (Throwable $error) {
            if ($pdo->inTransaction()) $pdo->rollBack();
            throw $error;
        }
        return ['ok' => true];
    }
    fail(404, 'Unknown API action.');
}

try {
    $config = loadConfig();
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    if ($origin !== '' && isset($config['app_origin']) && rtrim($origin, '/') !== rtrim((string)$config['app_origin'], '/')) {
        fail(403, 'Cross-origin requests are not allowed.');
    }
    if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
        http_response_code(204);
        exit;
    }
    $secure = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || (($config['secure_cookies'] ?? true) === true);
    session_name('nga_fin_session');
    session_set_cookie_params(['lifetime' => 0, 'path' => '/', 'secure' => $secure, 'httponly' => true, 'samesite' => 'Lax']);
    session_start();
    if (!isset($_SESSION['csrf_token'])) $_SESSION['csrf_token'] = bin2hex(random_bytes(32));

    $pdo = database($config);
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
    $action = (string)($_GET['action'] ?? '');
    $body = $method === 'POST' ? requestBody() : [];
    if ($method === 'POST' && !in_array($action, ['plan-request'], true)) requireCsrf();
    $result = route($pdo, $config, $method, $action, $body);
    if (!isset($result['csrfToken'])) $result['csrfToken'] = $_SESSION['csrf_token'];
    respond($result);
} catch (ApiError $error) {
    respond(['error' => $error->getMessage()], $error->status);
} catch (Throwable $error) {
    error_log('NGA-Fin API error: ' . $error->getMessage());
    respond(['error' => 'The request could not be completed. Check the server log or contact the site administrator.'], 500);
}
