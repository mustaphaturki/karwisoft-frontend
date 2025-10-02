# 🐳 Déploiement Docker - SmartInteract

Ce guide vous explique comment déployer votre application React/TypeScript avec Docker.

## 📋 Prérequis

- [Docker](https://docs.docker.com/get-docker/) installé sur votre machine
- [Docker Compose](https://docs.docker.com/compose/install/) installé sur votre machine

## 🚀 Déploiement rapide

### Option 1: Script automatique (recommandé)

#### Sur Windows (PowerShell) :
```powershell
.\build-and-run.ps1
```

#### Sur Linux/Mac :
```bash
chmod +x build-and-run.sh
./build-and-run.sh
```

### Option 2: Commandes manuelles

1. **Construire l'image :**
```bash
docker-compose build
```

2. **Démarrer l'application :**
```bash
docker-compose up -d
```

3. **Vérifier le statut :**
```bash
docker-compose ps
```

## 🌐 Accès à l'application

Une fois déployée, votre application sera accessible sur :
- **URL locale :** http://localhost:3000
- **Port :** 3000 (configurable dans `docker-compose.yml`)

## 📊 Commandes utiles

### Voir les logs en temps réel :
```bash
docker-compose logs -f
```

### Arrêter l'application :
```bash
docker-compose down
```

### Redémarrer l'application :
```bash
docker-compose restart
```

### Voir les conteneurs en cours d'exécution :
```bash
docker-compose ps
```

### Nettoyer les images et conteneurs :
```bash
docker-compose down --rmi all --volumes --remove-orphans
```

## 🔧 Configuration

### Modifier le port
Pour changer le port d'exposition, modifiez le fichier `docker-compose.yml` :
```yaml
ports:
  - "8081:80"  # Change 3000 par le port souhaité
```

### Variables d'environnement
Ajoutez des variables d'environnement dans `docker-compose.yml` :
```yaml
environment:
  - NODE_ENV=production
  - API_URL=https://api.example.com
```

## 🏗️ Architecture Docker

L'application utilise une approche multi-stage :

1. **Étape de build** : Node.js Alpine pour construire l'application
2. **Étape de production** : Nginx Alpine pour servir les fichiers statiques

### Avantages :
- ✅ Image finale légère (~20MB vs ~200MB)
- ✅ Sécurité renforcée (pas de Node.js en production)
- ✅ Performance optimisée avec Nginx
- ✅ Gzip compression et cache des assets

## 🐛 Dépannage

### L'application ne démarre pas
```bash
# Vérifier les logs
docker-compose logs

# Vérifier le statut des conteneurs
docker-compose ps

# Redémarrer
docker-compose restart
```

### Port déjà utilisé
```bash
# Vérifier quel processus utilise le port
netstat -ano | findstr :3000  # Windows
lsof -i :3000                 # Linux/Mac

# Changer le port dans docker-compose.yml
```

### Problèmes de permissions (Linux/Mac)
```bash
# Donner les bonnes permissions au script
chmod +x build-and-run.sh
```

## 📁 Structure des fichiers Docker

```
.
├── Dockerfile              # Configuration de l'image Docker
├── docker-compose.yml      # Orchestration des services
├── nginx.conf             # Configuration Nginx
├── .dockerignore          # Fichiers exclus du build
├── build-and-run.sh       # Script de déploiement (Linux/Mac)
├── build-and-run.ps1      # Script de déploiement (Windows)
└── DOCKER_README.md       # Ce fichier
```

## 🔒 Sécurité

L'image Docker inclut :
- Headers de sécurité HTTP
- Configuration Nginx sécurisée
- Utilisateur non-root dans le conteneur
- Health checks automatiques

## 📈 Monitoring

### Health Check
L'application expose un endpoint de santé :
- **URL :** http://localhost:3000/health
- **Réponse :** `healthy` si tout fonctionne

### Logs
Les logs sont disponibles via :
```bash
docker-compose logs -f app
```

## 🚀 Déploiement en production

Pour un déploiement en production, considérez :
- Utiliser un registre Docker privé
- Configurer HTTPS avec des certificats SSL
- Mettre en place un reverse proxy (Traefik, Nginx)
- Configurer la surveillance et l'alerting
- Utiliser des secrets Docker pour les variables sensibles

## 📞 Support

En cas de problème :
1. Vérifiez les logs : `docker-compose logs`
2. Consultez la documentation Docker
3. Vérifiez que tous les prérequis sont installés

---

**🎉 Votre application est maintenant containerisée et prête pour le déploiement !**
