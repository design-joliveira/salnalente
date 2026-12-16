#!/bin/bash
cd "$(dirname "$0")"

PORT=8765
# O parâmetro com a hora evita que o Chrome abra uma versão antiga guardada em cache
URL="http://127.0.0.1:${PORT}/ordenar.html?v=$(date +%s)"

# Se a porta já estiver em uso, o servidor precisa ser desta mesma pasta.
# Um servidor antigo de outra pasta faria a curadoria não encontrar as fotos.
# Confere comparando o ordenar.html que ele entrega com o desta pasta.
if lsof -nP -iTCP:"$PORT" -sTCP:LISTEN >/dev/null 2>&1; then
  if curl -sf "$URL" | cmp -s - ordenar.html; then
    echo "Servidor desta pasta já está rodando na porta ${PORT}."
  else
    echo "❌ A porta ${PORT} já está ocupada por outro servidor, de outra pasta."
    echo "   Ele não entrega os arquivos desta pasta, então as fotos não aparecem."
    echo "   Feche a janela desse servidor (Ctrl+C) e execute este comando de novo."
    echo
    read -r -p "Pressione Enter para fechar..." _
    exit 1
  fi
else
  echo "Subindo servidor em ${URL}"
  echo "Deixe esta janela aberta enquanto estiver curando as fotos."
  echo "Para encerrar: Ctrl+C"
  echo
  python3 -m http.server "$PORT" --bind 127.0.0.1 &
  SERVER_PID=$!
  trap 'kill $SERVER_PID 2>/dev/null' EXIT
  sleep 0.4
fi

open -a "Google Chrome" "$URL" 2>/dev/null || open "$URL"

# Se acabamos de subir o servidor, mantém o terminal aberto com os logs
if [ -n "${SERVER_PID:-}" ]; then
  wait "$SERVER_PID"
fi
