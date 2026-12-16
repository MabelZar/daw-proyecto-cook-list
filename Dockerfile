# Etapa 1: build con Maven
FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /app
COPY pom.xml .
RUN mvn -q dependency:go-offline
COPY src ./src
RUN mvn -q clean package -DskipTests

# Etapa 2: imagen de ejecucion
FROM eclipse-temurin:17-jre
WORKDIR /app
COPY --from=build /app/target/cook-list-0.0.1-SNAPSHOT.jar app.jar
EXPOSE 8080
# Render asigna $PORT en ejecucion; se mapea a SERVER_PORT de Spring. 8080 por defecto.
ENTRYPOINT ["sh", "-c", "SERVER_PORT=${PORT:-8080} java -jar app.jar"]
