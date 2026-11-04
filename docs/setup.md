# MEET - Development Setup Instructions

## Prerequisites
- **Node.js**: v18 or higher (for the frontend).
- **Java**: JDK 21 (for the backend).
- **Maven**: For building the Spring Boot backend.
- **MongoDB**: A local instance running on port `27017` OR a MongoDB Atlas connection string.

## Running the Backend (Spring Boot)
1. Open a terminal and navigate to the `backend` directory:
   ```bash
   cd backend
   ```
2. (Optional) If you are using MongoDB Atlas, set your environment variables before running:
   ```bash
   export MONGODB_URI=mongodb+srv://<user>:<password>@cluster0.mongodb.net/?retryWrites=true&w=majority
   export MONGODB_DATABASE=meet
   ```
   *If you do not set these, it will default to `mongodb://localhost:27017/meet`.*
3. Start the Spring Boot application:
   ```bash
   mvn spring-boot:run
   ```
4. Verify the backend is running by checking the Health API:
   Open your browser and navigate to: http://localhost:8080/api/health

## Running the Frontend (Next.js)
1. Open a new terminal and navigate to the `frontend` directory:
   ```bash
   cd frontend
   ```
2. Install dependencies (if you haven't already):
   ```bash
   npm install
   ```
3. Start the Next.js development server:
   ```bash
   npm run dev
   ```
4. Access the frontend dashboard in your browser:
   Open your browser and navigate to: http://localhost:3000
