<?php
// Cadastro do devocional diário. Guarda em dados/leads.csv (pasta privada) e avisa por e-mail.
require __DIR__ . '/lib.php';
so_post();
limite_de_envios('subscribe');

$nome = limpar($_POST['nome'] ?? '', 120);
$email = limpar($_POST['email'] ?? '', 160);
$wpp = preg_replace('/[^0-9+]/', '', $_POST['whatsapp'] ?? '');
$aceite = !empty($_POST['consent']);

if (mb_strlen($nome) < 2 || !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($wpp) < 10 || !$aceite) {
    responder(false, 'Confira nome, e-mail, WhatsApp com DDD e o aceite.', 422);
}
guardar_csv('leads.csv', [$nome, $email, $wpp, $_SERVER['REMOTE_ADDR'] ?? '']);
enviar_aviso('Novo cadastro no devocional diário', "Nome: $nome\nE-mail: $email\nWhatsApp: $wpp\n", $email);
responder(true, 'Cadastro feito! Você receberá seu devocional diário. Deus abençoe!');
