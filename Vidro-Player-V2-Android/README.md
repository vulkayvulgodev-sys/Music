# Vidro Player V2.0 — Android

Baseado **somente** no `Vidro Player.zip` enviado (interface Liquid Glass + Cover Flow) e na versão mobile do mesmo arquivo. Não utiliza o projeto F1.

## O que está incluído

- Cover Flow, Liquid Glass, biblioteca, controles e player da versão mobile original.
- Pesquisa do Spotify: o campo **Spotify** abre a busca no catálogo oficial, no navegador ou no aplicativo Spotify. **Não é busca integrada pela Web API.**
- Importação de arquivos locais no player HTML (modo de demonstração/navegador).
- **Android nativo:** botão `Áudio em fundo` para selecionar um ou vários arquivos de áudio e reproduzi-los via Jetpack Media3 / `MediaSessionService` + ExoPlayer, com notificações e controles de mídia do Android. O áudio não depende de a WebView permanecer ativa.

**Importante:** o player HTML e o player Android são dois modos de reprodução separados nesta V2.0. Os controles do Android são exibidos no painel `Áudio em fundo`, não estão sincronizados com as capas originais do Cover Flow. A integração visual completa é uma etapa posterior. O serviço tem estado em memória e precisa ser alimentado com arquivos novamente depois de um encerramento completo do processo; as permissões dos arquivos selecionados são persistidas quando o provedor permite.

## Spotify e conta gratuita

O Spotify restringe a Web API para novos aplicativos em Development Mode a proprietários com Premium (atualização de fevereiro de 2026). Logo, uma conta gratuita não permite ativar a busca por API para um novo aplicativo. A V2 não utiliza tokens falsos, scraping de áudio, nem contorna anúncios ou DRM. O botão de busca abre o Spotify oficial, onde o áudio é reproduzido segundo as regras do plano Free. Se o app Spotify reproduzir no fundo, os controles de bloqueio pertencem ao Spotify, e não ao Vidro Player.

## Executar versão web / prévia

Requisitos: Node.js, npm.

```sh
npm install
npm start
```

A prévia web não dispõe do plugin Media3 (o botão nativo não aparece); use Android Studio para validar o áudio em segundo plano.

## Criar Android com Capacitor

Requisitos: JDK e SDK Android compatíveis com Capacitor 7, Android Studio, Node.js e npm.

```sh
npm install
npm run android:add
npm run android:sync
npm run android:open
```

O comando `android:add` cria o projeto Android e aplica automaticamente as classes `NativeAudioPlugin.java` e `PlaybackService.java`, registra o plugin na `MainActivity`, adiciona Media3 ao Gradle e declara o serviço `mediaPlayback` e permissões no AndroidManifest.

Na primeira execução, aguarde o Gradle baixar os componentes Media3. Em seguida, use **Run** no Android Studio com um aparelho Android conectado. Para gerar APK de teste, utilize **Build > Build APK(s)**.

Em uma atualização posterior da interface (`www/`) execute `npm run android:sync`. Se recriar a pasta `android/`, execute `npm run android:prepare` antes da sincronização.

## Cenários de teste essenciais

1. Abrir a interface em Android; verificar se o Cover Flow responde ao toque.
2. Abrir **Áudio em fundo** > **Adicionar músicas** e selecionar MP3s locais.
3. Bloquear a tela e verificar continuidade do áudio e controles play/pause/próxima na notificação/tela bloqueada.
4. Conectar fones Bluetooth e verificar botões de mídia.
5. Pausar, retomar e alternar faixas com o app em segundo plano.
6. Testar arquivos grandes, mudança de orientação e interrupção por chamadas telefônicas.

## Limitações e estado da validação

- Não foi compilado nem executado no Android Studio neste ambiente; o código do serviço Android está preparado, mas **não há APK pronto** e podem ser necessários pequenos ajustes de Gradle conforme o ambiente.
- A reprodução de arquivos locais foi implementada com Media3, não com streaming de Spotify.
- A reprodução com tela bloqueada depende da configuração de energia e das políticas do aparelho; versões recentes do Android suportam esse modelo pelo MediaSessionService.
- A interface web da V1 mantém seus limites de persistência e compatibilidade de arquivos.
- Caso o Android Studio indique versão diferente de Media3 necessária, ajuste os dois artefatos `androidx.media3` para a mesma versão.

Fontes oficiais: https://developer.android.com/media/media3/session/background-playback ; https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide
