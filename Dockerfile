# 1. Aşama: Maven imajını Docker Hub yerine AWS Public ECR'dan çekiyoruz
FROM public.ecr.aws/docker/library/maven:3.8.5-openjdk-17 AS build
WORKDIR /app
COPY pom.xml .
COPY src ./src
RUN mvn clean package -DskipTests

# 2. Aşama: OpenJDK yerine güncel ve resmi Temurin imajını kullanıyoruz
FROM eclipse-temurin:17-jdk-jammy
WORKDIR /app
COPY --from=build /app/target/*.jar app.jar

EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]