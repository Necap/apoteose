# Como editar o site do Apoteose

O site tem um painel de edição em **https://necap.github.io/apoteose/admin/**.
Por ele, qualquer pessoa da equipe troca textos, fotos, vídeos, áudios e
eventos sem mexer em código. O painel é gratuito (Sveltia CMS) e guarda tudo
no próprio repositório do GitHub.

## Antes de começar (uma vez por pessoa)

1. Crie uma conta gratuita no [GitHub](https://github.com/signup).
2. Peça a quem administra o núcleo para convidar sua conta para a organização
   **necap** com permissão de escrita no repositório `apoteose`.
3. Aceite o convite que chega por e-mail.

## Entrar no painel

Abra **necap.github.io/apoteose/admin/**.

Clique em **Entrar com GitHub** (*Sign in with GitHub*, se o navegador
estiver em inglês) e autorize o app **Painel Apoteose NECAP** na primeira vez.
O navegador lembra o login.

Se o login com GitHub falhar, há uma alternativa: **Entrar Usando Token de
Acesso** (*Sign In Using Access Token*).
  1. Abra [github.com/settings/tokens/new](https://github.com/settings/tokens/new?scopes=repo&description=Painel%20Apoteose).
  2. Em *Expiration*, escolha a validade, deixe marcado **repo**
     e clique em **Generate token**, no fim da página.
  3. Copie o código que começa com `ghp_` e cole no painel.
  Não compartilhe esse código com ninguém.

## O que dá para editar

No menu da esquerda há uma página para cada parte do site:

| Página do painel | O que muda no site |
|---|---|
| Capa (topo do site) | Título grande, frase, botões, fotos do fundo e palavras da faixa em movimento |
| Em destaque | Os cards de artigos, vídeos, áudios e notícias |
| Sobre | Título e texto da faixa azul |
| Próximos eventos | A agenda (o site mostra todos os eventos futuros e esconde os que já passaram) |
| Labcast (podcast) | Texto, botão, imagem e lista de episódios com player |
| Newsletter, contato e créditos | Texto da newsletter, Instagram, e-mail e créditos das fotos |

## Passo a passo

1. Clique na página que quer mudar.
2. Altere os campos. Cada campo tem uma explicação curta embaixo.
3. Clique em **Salvar**. O site atualiza sozinho em 1 a 2 minutos.
   Se não aparecer, recarregue a página do site.

### Adicionar um card em "Em destaque"
Clique em **Adicionar card**, escolha o tipo, escreva o título e envie a
imagem de capa. Depois escolha o que acontece ao clicar no card:

- **Vídeo:** cole o link do YouTube ou do Vimeo. O vídeo abre numa janela no
  próprio site. Também dá para enviar um vídeo curto (até 10 MB), mas o
  YouTube é melhor para vídeos longos.
- **Áudio:** envie um MP3 (até 10 MB) ou cole um link do Spotify ou do
  SoundCloud. O áudio toca numa janela no próprio site.
- **Link:** para artigos, PDFs e matérias. Abre em outra aba.

O primeiro card da lista aparece grande. Para mudar a ordem, use o botão
**Reordenar** da lista. Para tirar um card, use **Remover** no próprio card.

### Adicionar um episódio do Labcast
Em **Labcast**, clique em **Adicionar episódio**. O novo entra no topo da
lista. Envie o MP3 (até 10 MB) ou cole o link do Spotify, SoundCloud ou YouTube.
Áudios do NotebookLM costumam passar desse tamanho e dão o erro
"NetworkError" ao salvar. Nesse caso, converta para MP3 com qualidade menor
(64 kbps, mono) ou publique o episódio fora do site e cole o link.

### Cadastrar um evento
Em **Próximos eventos**, clique em **Adicionar evento** e preencha data,
tipo, título, local, horário e, se houver, o link de inscrição. Os eventos
que já passaram somem do site sozinhos.

### Fotos
- Prefira fotos na horizontal. O painel reduz e converte as fotos sozinho.
- Preencha sempre a **descrição da imagem**: ela é lida por quem usa leitor
  de tela.
- Use só fotos do núcleo ou com licença livre e adicione o crédito em
  **Newsletter, contato e créditos**.

### Itálico nos títulos
Nos títulos da Capa, do Sobre e da Newsletter, coloque `*asteriscos*` em volta
das palavras que devem ficar em itálico. Exemplo:
`O carnaval é um *pensamento* sobre o Brasil.`

## Desfazer um erro
Cada vez que alguém salva, o GitHub guarda uma versão. Para voltar atrás,
peça a quem administra o repositório, ou edite de novo o campo no painel.

---

## Para quem administra: como o botão "Entrar com GitHub" funciona

Já configurado em 15/12/2026: autenticador no Cloudflare Workers
(`https://sveltia-cms-auth.mirela-motta-paiva.workers.dev`, conta Cloudflare
da Mirela) e GitHub App **Painel Apoteose NECAP** na organização Necap.
Os passos abaixo servem para refazer a configuração, se um dia for preciso.

1. Crie uma conta gratuita na [Cloudflare](https://dash.cloudflare.com/sign-up).
2. Publique o autenticador pelo botão
   [Deploy to Cloudflare](https://deploy.workers.cloudflare.com/?url=https://github.com/sveltia/sveltia-cms-auth)
   e anote o endereço criado (`https://sveltia-cms-auth.ALGUMA-COISA.workers.dev`).
3. Crie um GitHub App pela
   [página pré-preenchida](https://github.com/settings/apps/new?name=Painel+Apoteose&url=https://github.com/sveltia/sveltia-cms-auth&webhook_active=false&contents=write&pull_requests=write).
   Em *Callback URL*, coloque o endereço do passo 2 seguido de `/callback`.
   Crie o app, copie o **Client ID** e gere um **Client secret**.
   Depois instale o app no repositório `necap/apoteose`.
4. Na Cloudflare, abra o Worker > **Settings** > **Variables and Secrets** e
   adicione `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` (marcado como secreto)
   e `ALLOWED_DOMAINS` = `necap.github.io` (e o domínio próprio, quando houver,
   separado por vírgula). Salve e publique.
5. No arquivo `admin/config.yml`, coloque o endereço do passo 2 na linha
   `base_url`.

O plano gratuito da Cloudflare atende com folga o uso do painel.
Instruções originais: https://github.com/sveltia/sveltia-cms-auth

## Newsletter

1. No painel, abra **Newsletter (modelo do e-mail)** e preencha assunto, edição, abertura, destaque, texto livre e assinatura. Clique em **Save**.
2. Os próximos eventos e o episódio mais novo do Labcast entram sozinhos. Para tirar uma dessas partes, desligue a chave correspondente.
3. Clique no botão azul **Ver newsletter**, no canto de baixo do painel (ou abra `necap.github.io/apoteose/newsletter/`). Espere cerca de 1 minuto depois de salvar e recarregue a página.
4. Clique em **Copiar assunto** e **Copiar e-mail** e cole num e-mail novo do Gmail, do Brevo ou do Mailchimp.
