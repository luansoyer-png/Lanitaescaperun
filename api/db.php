<?php
/**
 * SUPER LANITA RUN — API de Banco de Dados de Contas e Saves (Login / Cadastro / Save)
 * Funciona automaticamente em servidores com PHP, sincronizando com o IndexedDB/localStorage do cliente.
 */
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('Pragma: no-cache');

$dbFile = __DIR__ . '/accounts_db.json';
if (!file_exists($dbFile)) {
  file_put_contents($dbFile, json_encode(new stdClass()));
}

$raw = file_get_contents('php://input');
$body = json_decode($raw, true);
if (!is_array($body)) {
  $body = [];
}

$action = isset($body['action']) ? $body['action'] : (isset($_GET['action']) ? $_GET['action'] : '');
$username = isset($body['username']) ? strtolower(trim($body['username'])) : '';
$password = isset($body['password']) ? $body['password'] : '';

$accounts = json_decode(file_get_contents($dbFile), true);
if (!is_array($accounts)) {
  $accounts = [];
}

function buildLeaderboard($accounts) {
  $list = [];
  foreach ($accounts as $uname => $acc) {
    $save = isset($acc['saveData']) && is_array($acc['saveData']) ? $acc['saveData'] : [];
    $score = isset($save['highScore']) ? (int)$save['highScore'] : 0;
    $charId = isset($save['selectedCharacter']) ? $save['selectedCharacter'] : 'personagem01';
    $list[] = [
      'username' => $uname,
      'displayName' => isset($acc['displayName']) ? $acc['displayName'] : $uname,
      'score' => $score,
      'selectedCharacter' => $charId,
      'updatedAt' => isset($acc['updatedAt']) ? (int)$acc['updatedAt'] : 0
    ];
  }
  usort($list, function ($a, $b) {
    if ($b['score'] !== $a['score']) {
      return $b['score'] - $a['score'];
    }
    return $b['updatedAt'] - $a['updatedAt'];
  });
  return $list;
}

if ($action === 'register') {
  if (strlen($username) < 2) {
    echo json_encode(['ok' => false, 'error' => 'O login deve ter pelo menos 2 caracteres.']);
    exit;
  }
  if (isset($accounts[$username])) {
    echo json_encode(['ok' => false, 'error' => 'Este login ja esta cadastrado!']);
    exit;
  }
  $saveData = isset($body['saveData']) && is_array($body['saveData']) ? $body['saveData'] : [];
  $accounts[$username] = [
    'username' => $username,
    'displayName' => isset($body['displayName']) ? $body['displayName'] : $username,
    'passwordHash' => password_hash($password, PASSWORD_DEFAULT),
    'saveData' => $saveData,
    'updatedAt' => time()
  ];
  file_put_contents($dbFile, json_encode($accounts, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE), LOCK_EX);
  echo json_encode(['ok' => true, 'account' => [
    'username' => $username,
    'displayName' => $accounts[$username]['displayName'],
    'saveData' => $accounts[$username]['saveData']
  ]]);
  exit;
}

if ($action === 'login') {
  if (!isset($accounts[$username])) {
    echo json_encode(['ok' => false, 'error' => 'Usuario nao encontrado! Crie uma conta primeiro.']);
    exit;
  }
  $acc = $accounts[$username];
  if (!password_verify($password, $acc['passwordHash'])) {
    echo json_encode(['ok' => false, 'error' => 'Senha incorreta!']);
    exit;
  }
  echo json_encode(['ok' => true, 'account' => [
    'username' => $acc['username'],
    'displayName' => $acc['displayName'],
    'saveData' => $acc['saveData']
  ]]);
  exit;
}

if ($action === 'save') {
  if (!isset($accounts[$username])) {
    echo json_encode(['ok' => false, 'error' => 'Conta nao encontrada.']);
    exit;
  }
  if (isset($body['saveData']) && is_array($body['saveData'])) {
    $accounts[$username]['saveData'] = $body['saveData'];
    $accounts[$username]['updatedAt'] = time();
    file_put_contents($dbFile, json_encode($accounts, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE), LOCK_EX);
  }
  echo json_encode(['ok' => true, 'leaderboard' => buildLeaderboard($accounts), 'syncedAt' => time()]);
  exit;
}

if ($action === 'sync_scores' || $action === 'leaderboard') {
  $changed = false;
  if ($username !== '' && isset($accounts[$username])) {
    if (isset($body['saveData']) && is_array($body['saveData'])) {
      $accounts[$username]['saveData'] = $body['saveData'];
      $accounts[$username]['updatedAt'] = time();
      $changed = true;
    } elseif (isset($body['score'])) {
      $newScore = (int)$body['score'];
      $curScore = isset($accounts[$username]['saveData']['highScore']) ? (int)$accounts[$username]['saveData']['highScore'] : 0;
      if ($newScore >= $curScore) {
        $accounts[$username]['saveData']['highScore'] = $newScore;
        $accounts[$username]['updatedAt'] = time();
        $changed = true;
      }
    }
  }
  if ($changed) {
    file_put_contents($dbFile, json_encode($accounts, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE), LOCK_EX);
  }
  echo json_encode([
    'ok' => true,
    'leaderboard' => buildLeaderboard($accounts),
    'syncedAt' => time()
  ]);
  exit;
}

echo json_encode(['ok' => false, 'error' => 'Acao desconhecida.']);

