#!/bin/bash

echo "========================================"
echo "  RemoteDesk - Servidor Local"
echo "========================================"
echo ""

# Obtener IP local
if [[ "$OSTYPE" == "darwin"* ]]; then
    # macOS
    IP=$(ifconfig | grep "inet " | grep -v 127.0.0.1 | awk '{print $2}' | head -n1)
else
    # Linux
    IP=$(hostname -I | awk '{print $1}')
fi

echo "Tu IP local es: $IP"
echo ""
echo "Los clientes deben conectarse a: ws://$IP:8080"
echo ""
echo "Iniciando servidor..."
echo ""

cd "$(dirname "$0")/signaling-server"
npm start
