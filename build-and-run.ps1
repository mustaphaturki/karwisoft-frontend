Write-Host "🚀 Démarrage du build et déploiement Docker..." -ForegroundColor Green

# Vérifier si Docker est installé
try {
    $dockerVersion = docker --version
    Write-Host "✅ Docker détecté: $dockerVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Docker n'est pas installé. Veuillez l'installer d'abord." -ForegroundColor Red
    exit 1
}

# Vérifier si Docker Compose est installé
try {
    $composeVersion = docker-compose --version
    Write-Host "✅ Docker Compose détecté: $composeVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Docker Compose n'est pas installé. Veuillez l'installer d'abord." -ForegroundColor Red
    exit 1
}

Write-Host "📦 Construction de l'image Docker..." -ForegroundColor Yellow
docker-compose build

if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Image construite avec succès!" -ForegroundColor Green
    
    Write-Host "🔄 Arrêt des conteneurs existants..." -ForegroundColor Yellow
    docker-compose down
    
    Write-Host "🚀 Démarrage de l'application..." -ForegroundColor Yellow
    docker-compose up -d
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Application démarrée avec succès!" -ForegroundColor Green
        Write-Host "🌐 Votre application est accessible sur: http://localhost:3000" -ForegroundColor Cyan
        Write-Host "📊 Pour voir les logs: docker-compose logs -f" -ForegroundColor White
        Write-Host "🛑 Pour arrêter: docker-compose down" -ForegroundColor White
    } else {
        Write-Host "❌ Erreur lors du démarrage de l'application" -ForegroundColor Red
        exit 1
    }
} else {
    Write-Host "❌ Erreur lors de la construction de l'image" -ForegroundColor Red
    exit 1
}
