# Publicar no HostGator (cPanel)

O site pronto está na pasta **`dist/`**. Ela é o conteúdo exato de `public_html/`.

## Passo a passo
1. Faça backup do site atual (cPanel → *Backup* ou *Gerenciador de Arquivos* → compactar `public_html`).
2. Compacte a pasta `dist/` em `.zip` **(o conteúdo dela, não a pasta)**.
3. cPanel → **Gerenciador de Arquivos** → `public_html` → **Carregar** o `.zip` → **Extrair**.
   (Se os arquivos antigos forem substituídos, as páginas novas passam a valer na hora.)
4. Confirme que existem em `public_html`: `index.html`, `.htaccess` (arquivo oculto: ative "Mostrar arquivos ocultos"), `subscribe.php`, `contact.php`, `lib.php`, pasta `dados/`, `assets/`.
5. SSL: cPanel → *SSL/TLS Status* → *Run AutoSSL* (o `.htaccess` já força HTTPS e remove o `www`).
6. Crie (se não existir) o e-mail **contato@ahoracomjesus.com.br** em cPanel → *Contas de E-mail*. É dele que saem os avisos dos formulários (evita cair no spam).
7. Teste: cadastre-se no formulário da página inicial e envie uma mensagem em `/contato.html`.

## Formulários (PHP)
- `subscribe.php` e `contact.php` validam, bloqueiam robôs (campo oculto + limite de 5 envios/hora), avisam por e-mail e guardam em `dados/leads.csv` e `dados/mensagens.csv`.
- A pasta `dados/` é bloqueada ao público pelo `.htaccess` dela. Baixe os CSVs pelo Gerenciador de Arquivos / FTP (abrem no Excel).
- Para trocar e-mails de destino/remetente edite as duas constantes no topo de `lib.php`.

## Pix
O código "copia e cola" é gerado no navegador (padrão BR Code com CRC válido) a partir da chave `contato@ahoracomjesus.com.br`,
recebedor "A Hora com Jesus", cidade "SAO PAULO". **Confirme que essa chave Pix existe em seu banco** ou altere em `build/data.json` (campo `pix`) e gere de novo.

## Alterar o site depois
Requer Node 22: `node build/build.mjs` regenera `dist/`. Conteúdo em `build/content.mjs` e `build/data.json`; visual em `src/css/site.css`.

## Google
- AdSense (`ca-pub-4051316824579160`) foi mantido em todas as páginas.
- Envie `https://ahoracomjesus.com.br/sitemap.xml` no Google Search Console.
