import axios, { type AxiosRequestConfig } from "axios";
import type { ApiResponse } from "./common.types";

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export interface HttpOptions extends Omit<AxiosRequestConfig, "url" | "method" | "data"> {
  params?: Record<string, string | number | boolean | undefined>;
}

export class HttpError extends Error {
  status: number;
  data?: unknown;

  constructor(status: number, message: string, data?: unknown) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

const API_BASE_URL =
  typeof window === "undefined"
    ? process.env.NEXT_PUBLIC_API_URL ?? process.env.NEXT_SERVER_API_URL
    : process.env.NEXT_PUBLIC_API_URL;

const client = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

async function request<T, B = unknown>(
  method: HttpMethod,
  url: string,
  body?: B,
  options?: HttpOptions,
) {
  try {
    const response = await client.request<ApiResponse<T>>({
      url,
      method,
      data: body,
      ...options,
    });

    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new HttpError(
        error.response?.status ?? 500,
        error.response?.data?.error?.message ?? error.message,
        error.response?.data,
      );
    }

    throw error;
  }
}

export const get = <T>(url: string, options?: HttpOptions) =>
  request<T>("GET", url, undefined, options);

export const post = <T, B>(url: string, body?: B, options?: HttpOptions) =>
  request<T, B>("POST", url, body, options);

export const put = <T, B>(url: string, body?: B, options?: HttpOptions) =>
  request<T, B>("PUT", url, body, options);

export const patch = <T, B>(url: string, body?: B, options?: HttpOptions) =>
  request<T, B>("PATCH", url, body, options);

export const del = <T>(url: string, options?: HttpOptions) =>
  request<T>("DELETE", url, undefined, options);
