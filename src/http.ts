export class ApiError extends Error {
  status?: number;
  constructor(message: string, status?: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export class HttpClient {
  constructor(
    private readonly baseUrl: string,
    private readonly token: string,
  ) {}

  async request<T>(
    method: string,
    path: string,
    opts: { query?: Record<string, string | undefined>; body?: unknown } = {},
  ): Promise<T> {
    const qs = this.queryString(opts.query);
    const url = `${this.baseUrl}${path}${qs}`;

    const headers: Record<string, string> = {
      Authorization: `Bearer ${this.token}`,
    };
    let body: string | undefined;
    if (opts.body !== undefined) {
      headers["Content-Type"] = "application/json";
      body = JSON.stringify(opts.body);
    }

    let res: Response;
    try {
      res = await fetch(url, { method, headers, body });
    } catch {
      throw new ApiError(
        `Could not reach glados.sh at ${this.baseUrl}. Check GLADOS_API_URL and your network.`,
      );
    }

    if (res.ok) {
      try {
        return (await res.json()) as T;
      } catch {
        throw new ApiError("glados.sh returned a response that could not be parsed as JSON.");
      }
    }
    throw this.mapError(res.status);
  }

  private queryString(query?: Record<string, string | undefined>): string {
    if (!query) return "";
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries(query)) {
      if (v !== undefined && v !== "") params.append(k, v);
    }
    const s = params.toString();
    return s ? `?${s}` : "";
  }

  private mapError(status: number): ApiError {
    if (status === 401) {
      return new ApiError(
        "MCP token invalid or expired — regenerate it in glados.sh → Settings → MCP Access.",
        401,
      );
    }
    if (status === 404) {
      return new ApiError("Not found (or it isn't yours).", 404);
    }
    return new ApiError(`glados.sh returned an error (HTTP ${status}).`, status);
  }
}
