<?php
// Formulário de contato. Guarda em dados/mensagens.csv (pasta privada) e envia por e-mail.
require __DIR__ . '/lib.php';
so_post();
limite_de_envios('contact');

$nome = limpar($_POST['nome'] ?? '', 120);
$email = limpar($_POST['email'] ?? '', 160);
$tipo = limpar($_POST['tipo'] ?? '', 60);
$msg = trim(strip_tags($_POST['mensagem'] ?? ''));
$msg = mb_substr($msg, 0, 4000);

if (mb_strlen($nome) < 2 || !filter_var($email, FILTER_VALIDATE_EMAIL) || mb_strlen($msg) < 5) {
    responder(false, 'Confira nome, e-mail e mensagem.', 422);
}
guardar_csv('mensagens.csv', [$nome, $email, $tipo, $msg]);
$ok = enviar_aviso("Contato pelo site: $tipo", "Nome: $nome\nE-mail: $email\nTipo: $tipo\n\n$msg\n", $email);
responder(true, $ok ? 'Mensagem enviada! Respondemos em até 2 dias úteis.' : 'Mensagem recebida! Respondemos em até 2 dias úteis.');
