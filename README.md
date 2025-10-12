# NairaPay API

This is the backend API for the NairaPay application, built with Node.js, Express, and TypeScript. It handles payment processing and other backend services, integrating with the Openfort platform.

## Getting Started

These instructions will get you a copy of the project up and running on your local machine for development and testing purposes.

### Prerequisites

Make sure you have the following installed on your system:

-   [Node.js](httpss://nodejs.org/) (v18 or higher recommended)
-   [pnpm](https://pnpm.io/)

### Installation

1.  Clone the repository:

    ```sh
    git clone <repository-url>
    cd nairapay-api
    ```

2.  Install the dependencies:

    ```sh
    pnpm install
    ```

3.  Create a `.env` file in the root of the project and add the necessary environment variables. You can use the `.env.example` as a template.
    ```sh
    cp .env.example .env
    ```

### Environment Variables

The following environment variables are required for the application to run:

-   `PORT`: The port the server will listen on (e.g., `8081`).
-   `OPENFORT_SECRET_KEY`: Your secret key from the Openfort dashboard.
-   `CLIENT_DOMAIN`: The domain of your client application for CORS configuration (e.g., `localhost:3000 or your-app.com`).
-   `NODE_ENV`: The application environment (`development` or `production`).

## Usage

### Development

To run the server in development mode with hot-reloading, use the following command:

```sh
pnpm run dev
```

The server will start, and you can view the logs in the console. It uses `nodemon` to automatically restart on file changes.

### Building for Production

To build the TypeScript source code into JavaScript for production, run:

```sh
pnpm run build
```

This will compile the files into the `dist/` directory as specified in your [`tsconfig.json`](tsconfig.json).

### Starting the Production Server

After building the project, you can start the production server with:

```sh
pnpm run start
```

This will run the compiled JavaScript from the `dist/` directory.

## API Endpoints

The main entry point for the API is `/api`.

-   `GET /`: A health check endpoint to verify that the API is running.
    -   **Response:**
        ```json
        {
            "message": "API is up and running"
        }
        ```
-   `/api`: All application-specific routes are prefixed with `/api`. These are defined in the [`src/routes/index.ts`](src/routes/index.ts) file.

## Key Technologies

-   **[Express.js](https://expressjs.com/)**: A fast, unopinionated, minimalist web framework for Node.js.
-   **[TypeScript](https://www.typescriptlang.org/)**: A typed superset of JavaScript that compiles to plain JavaScript.
-   **[Openfort](https://www.openfort.xyz/)**: Used for handling blockchain transactions.
-   **[Morgan](https://github.com/expressjs/morgan)**: HTTP request logger middleware.
-   **[CORS](https://github.com/expressjs/cors)**: Middleware for enabling Cross-Origin Resource Sharing.
-   **[Dotenv](https://github.com/motdotla/dotenv)**: For loading environment variables from a `.env` file.
-   **[ESLint](https://eslint.org/)**: For identifying and reporting on patterns found in ECMAScript/JavaScript code.
-   **[Prettier](https://prettier.io/)**: An opinionated code formatter.
