# Gerar um APK sem instalar Android Studio

Este pacote inclui `.github/workflows/android-apk.yml`, que usa o GitHub Actions para gerar um **APK de teste (debug)** na nuvem.

1. Crie um repositório **privado** no GitHub (sem README inicial).
2. Extraia este ZIP. Envie **o conteúdo** da pasta `Vidro-Player-V2-Android` para a raiz do repositório, preservando a pasta oculta `.github`.
3. Abra a aba **Actions** no repositório e selecione **Gerar APK Android**.
4. Clique em **Run workflow** (ou aguarde a execução iniciada pelo envio dos arquivos).
5. Ao terminar com sucesso, abra a execução e baixe o artifact **Vidro-Player-V2-APK-debug**.
6. Extraia esse artifact: dentro estará `app-debug.apk`, que pode ser instalado no Android.

**Limites e segurança:** um APK debug é apenas para testes; não está assinado para publicação na Play Store. O Android pode pedir autorização para instalar aplicativos desse tipo. Instale apenas o APK do seu próprio repositório. A compilação e o funcionamento de áudio/tela bloqueada ainda precisam ser testados em um aparelho real. Se a execução falhar, envie o erro da etapa vermelha para corrigirmos.

**Spotify:** a conta gratuita não habilita reprodução integrada pela Web API. O APK mantém o acesso à busca oficial; o áudio em segundo plano implementado usa arquivos locais.
