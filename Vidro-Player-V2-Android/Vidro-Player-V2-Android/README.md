# Vidro Player V2.1 — edição leve

Esta revisão utiliza como interface-base o `Vidro Player (1).zip` enviado (com exclusão de faixas e categorias) e preserva a ponte Android da V2.0.

## Alterações
- Editar capa por música: selecionar foto, zoom, posição horizontal e vertical e recorte quadrado de 512 px (JPEG 84%).
- Editar título e artista pelo menu `⋯` na biblioteca ou botão **Editar música** no painel do disco.
- Excluir músicas e categorias com confirmação (já presente no ZIP leve enviado).
- Conserva Cover Flow, Liquid Glass e integração Android Media3 existente.
- Imagens editadas são otimizadas durante o recorte; geração de `dist/` somente ao compilar, evitando duplicação no ZIP-fonte.

**Limites atuais:** músicas importadas por seletor web e seus metadados editados vivem na sessão e precisam ser importados novamente após reiniciar. O player nativo de arquivos Android ainda é separado do acervo web e das edições de capa/artista; não alterei essa integração para evitar regressões. A busca Spotify permanece como abertura externa.

## Compilar APK no GitHub
Mantenha a pasta `Vidro-Player-V2-Android/` diretamente no repositório `Music` e o workflow existente em `.github/workflows/android-apk.yml`. Substitua o conteúdo da pasta do projeto com o deste ZIP e envie as alterações para `main` (o GitHub Actions poderá executar automaticamente).

O APK gerado deve ser validado no aparelho quanto à edição, exclusão e reprodução em segundo plano.

## Desenvolvimento
`npm install` e `npm run build`; depois `npm run android:add`, `npm run android:sync` e compile com `android/gradlew assembleDebug`.
