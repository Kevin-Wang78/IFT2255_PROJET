
# Construction du frontend

FROM node:24-bookworm-slim AS frontend-build

WORKDIR /app/monCheminement

COPY monCheminement/package*.json ./
RUN npm ci

COPY monCheminement/ ./

ENV VITE_BASE_URL=http://localhost:7070

RUN npm run build



# Construction du backend

FROM maven:3.9-eclipse-temurin-25 AS backend-build

WORKDIR /app/server

COPY server/pom.xml ./
COPY server/src ./src

RUN mvn -B clean package dependency:copy-dependencies \
    -DoutputDirectory=target/dependency



# Image finale

FROM maven:3.9-eclipse-temurin-25 AS runtime

# Ajouter Node.js pour exécuter le frontend
COPY --from=frontend-build /usr/local/ /usr/local/

WORKDIR /app

# Copier le frontend compilé
COPY --from=frontend-build /app/monCheminement/package.json ./monCheminement/package.json
COPY --from=frontend-build /app/monCheminement/node_modules ./monCheminement/node_modules
COPY --from=frontend-build /app/monCheminement/build ./monCheminement/build

# Copier le backend compilé et ses dépendances
COPY --from=backend-build /app/server/target/classes ./server/target/classes
COPY --from=backend-build /app/server/target/dependency ./server/target/dependency

# Créer le fichier .env utilisé par Dotenv
RUN mkdir -p /app/server /app/data \
    && printf 'DATA_PATH=/app/data/ift2255.db\n' > /app/server/.env

EXPOSE 5173 7070

# Démarrer le backend et le frontend
CMD ["sh", "-c", "cd /app/server && java -cp 'target/classes:target/dependency/*' org.udem.ift2255.Main & cd /app/monCheminement && HOST=0.0.0.0 PORT=5173 npm run start"]