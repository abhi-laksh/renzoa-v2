import { APP_VERSION, AUTH_PATHS } from "../common/constants";

export const openApiDocument = {
  openapi: "3.1.0",
  info: {
    title: "Renzoa API",
    version: APP_VERSION,
  },
  paths: {
    "/health": {
      get: {
        summary: "Health check",
        responses: {
          "200": {
            description: "API is healthy",
          },
        },
      },
    },
    [`${AUTH_PATHS.basePath}${AUTH_PATHS.session}`]: {
      get: {
        summary: "Get current session if present",
        responses: {
          "200": {
            description: "Returns the current session or null",
          },
        },
      },
    },
    [`${AUTH_PATHS.basePath}${AUTH_PATHS.me}`]: {
      get: {
        summary: "Get current authenticated user",
        responses: {
          "200": {
            description: "Authenticated user session payload",
          },
          "401": {
            description: "Unauthorized",
          },
        },
      },
    },
  },
} as const;
