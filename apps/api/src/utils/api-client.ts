import { hc } from "hono/client";
import type { AppType } from "../index.js";

export const createApiClient = (baseUrl = "http://localhost:8000") =>
  hc<AppType>(baseUrl, {
    init: {
      credentials: "include",
    },
  });

export const apiClient = createApiClient();
