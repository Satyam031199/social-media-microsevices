# Social Media Microservices Application

A scalable, production-ready social media application built with microservices architecture using Node.js, Express, MongoDB, Redis, and RabbitMQ.

## Architecture Overview

The application is divided into five independent microservices:

- **API Gateway** - Routes requests and handles authentication
- **User Service** - Manages user accounts and authentication
- **Post Service** - Handles post creation and management
- **Media Service** - Manages media file uploads to AWS S3
- **Search Service** - Provides full-text search capabilities

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB
- **Caching**: Redis
- **Message Queue**: RabbitMQ
- **Storage**: AWS S3
- **Containerization**: Docker
- **API Documentation**: Swagger/OpenAPI
- **Logging**: Winston

## Features

- 🔐 JWT-based authentication
- 📝 Post creation and management
- 📊 Rate limiting (IP-based and Redis-based)
- 🔍 Full-text search functionality
- 📁 Media upload to AWS S3
- 💾 Redis caching
- 📨 Event-driven architecture using RabbitMQ
- 🐳 Docker containerization
- 📝 Comprehensive error logging
- ✅ Input validation

## Prerequisites

- Node.js 18 or higher
- Docker and Docker Compose
- MongoDB
- Redis
- RabbitMQ
- AWS Account (for S3)

## Installation

1. Clone the repository:
```bash
git clone https://github.com/Satyam031199/social-media-microsevices.git
cd social-media-microsevices
```

2. Install dependencies for each service:
```bash
cd api-gateway && npm install
cd ../user-service && npm install
cd ../post-service && npm install
cd ../media-service && npm install
cd ../search-service && npm install
```
   
## Development

Start the development environment:

```bash
# Start infrastructure services
docker-compose -f dev.docker-compose.yml up -d

# Start each service in development mode (in separate terminals)
cd api-gateway && npm run dev
cd user-service && npm run dev
cd post-service && npm run dev
cd media-service && npm run dev
cd search-service && npm run dev
```

## Production

Change the .env file for api-gateway and use the below variables

```bash
USER_SERVICE_URL=http://user-service:3001
POST_SERVICE_URL=http://post-service:3002
MEDIA_SERVICE_URL=http://media-service:3003
SEARCH_SERVICE_URL=http://search-service:3004
```

Deploy using Docker Compose:

```bash
docker-compose -f prod.docker-compose.yml up -d
```

## API Documentation

### Authentication Endpoints
- `POST /v1/auth/register` - Register new user
- `POST /v1/auth/login` - Login user
- `POST /v1/auth/refresh-token` - Refresh access token
- `POST /v1/auth/logout` - Logout user

### Post Endpoints
- `POST /v1/posts` - Create new post
- `GET /v1/posts` - Get all posts
- `GET /v1/posts/:id` - Get specific post
- `PUT /v1/posts/:id` - Update post
- `DELETE /v1/posts/:id` - Delete post

### Media Endpoints
- `POST /v1/media/upload` - Upload media file
- `GET /v1/media/:id` - Get media file
- `DELETE /v1/media/:id` - Delete media file

### Search Endpoints
- `GET /v1/search/posts?q=query` - Search posts

## Security Measures

- Request rate limiting (IP-based and Redis-based)
- JWT authentication
- Input validation using Joi
- Error handling middleware
- Helmet security headers
- CORS protection

## Error Handling

The application uses a centralized error handling mechanism with custom error classes and middleware. Errors are logged using Winston logger.

## Monitoring

- Winston for logging
- Morgan for HTTP request logging
- Custom middleware for rate limiting monitoring

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the ISC License.

## Author

Satyam031199