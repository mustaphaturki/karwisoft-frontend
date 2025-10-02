#!/bin/bash

echo "🚀 Démarrage du build et déploiement Docker..."

# Vérifier si Docker est installé
if ! command -v docker &> /dev/null; then
    echo "❌ Docker n'est pas installé. Veuillez l'installer d'abord."
    exit 1
fi

# Vérifier si Docker Compose est installé
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose n'est pas installé. Veuillez l'installer d'abord."
    exit 1
fi

echo "📦 Construction de l'image Docker..."
docker-compose build

if [ $? -eq 0 ]; then
    echo "✅ Image construite avec succès!"
    
    echo "🔄 Arrêt des conteneurs existants..."
    docker-compose down
    
    echo "🚀 Démarrage de l'application..."
    docker-compose up -d
    
    if [ $? -eq 0 ]; then
        echo "✅ Application démarrée avec succès!"
        echo "🌐 Votre application est accessible sur: http://localhost:3000"
        echo "📊 Pour voir les logs: docker-compose logs -f"
        echo "🛑 Pour arrêter: docker-compose down"
    else
        echo "❌ Erreur lors du démarrage de l'application"
        exit 1
    fi
else
    echo "❌ Erreur lors de la construction de l'image"
    exit 1
fi
