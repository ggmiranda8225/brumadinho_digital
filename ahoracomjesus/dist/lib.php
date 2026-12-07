<?php
// Funções comuns aos formulários. Edite apenas as constantes abaixo, se necessário.
const DESTINO = 'contato@ahoracomjesus.com.br';      // caixa que recebe os avisos
const REMETENTE = 'contato@ahoracomjesus.com.br';    // precisa existir no cPanel (evita cair no spam)

function quer_json(): bool {
    return (isset($_SERVER['HTTP_ACCEPT']) && strpos($_SERVER['HTTP_ACCEPT'], 'application/json') !== false);
}
function responder(bool $ok, string $mensagem, int $status = 200): void {
    if (quer_json()) {
        http_response_code($ok ? 200 : $status);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['ok' => $ok, 'message' => $mensagem], JSON_UNESCAPED_UNICODE);
    } else {
        header('Location: ' . ($ok ? '/obrigado.html' : '/contato.html'));
    }
    exit;
}
function limpar(string $v, int $max = 500): string {
    $v = trim(strip_tags($v));
    $v = str_replace(["\r", "\n"], ' ', $v);
    return mb_substr($v, 0, $max);
}
function so_post(): void {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') { responder(false, 'Método não permitido.', 405); }
    if (!empty($_POST['website'])) { responder(true, 'Recebido.'); } // isca anti-robô (campo oculto)
}
function limite_de_envios(string $nome): void {
    // no máximo 5 envios por hora por visitante
    $dir = __DIR__ . '/dados';
    if (!is_dir($dir)) { @mkdir($dir, 0755, true); }
    $arq = $dir . '/rate_' . md5($nome . ($_SERVER['REMOTE_ADDR'] ?? '')) . '.json';
    $agora = time(); $lista = [];
    if (is_file($arq)) { $lista = json_decode((string)file_get_contents($arq), true) ?: []; }
    $lista = array_values(array_filter($lista, fn($t) => $t > $agora - 3600));
    if (count($lista) >= 5) { responder(false, 'Muitas tentativas. Tente novamente mais tarde.', 429); }
    $lista[] = $agora; @file_put_contents($arq, json_encode($lista), LOCK_EX);
}
function guardar_csv(string $arquivo, array $linha): void {
    $dir = __DIR__ . '/dados';
    if (!is_dir($dir)) { @mkdir($dir, 0755, true); }
    $novo = !is_file("$dir/$arquivo");
    $fh = @fopen("$dir/$arquivo", 'a');
    if (!$fh) { return; }
    flock($fh, LOCK_EX);
    if ($novo) { fwrite($fh, "\xEF\xBB\xBF"); }
    fputcsv($fh, array_merge([date('Y-m-d H:i:s')], $linha), ';');
    flock($fh, LOCK_UN); fclose($fh);
}
function enviar_aviso(string $assunto, string $texto, string $responder_para = ''): bool {
    $cab = "From: A Hora com Jesus <" . REMETENTE . ">\r\n";
    if ($responder_para && filter_var($responder_para, FILTER_VALIDATE_EMAIL)) { $cab .= "Reply-To: $responder_para\r\n"; }
    $cab .= "Content-Type: text/plain; charset=UTF-8\r\n";
    return @mail(DESTINO, '=?UTF-8?B?' . base64_encode($assunto) . '?=', $texto, $cab);
}
