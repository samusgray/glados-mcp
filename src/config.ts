export interface Config {
  apiUrl: string;
  apiToken: string;
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const apiUrl = env.GLADOS_API_URL?.trim();
  const apiToken = env.GLADOS_API_TOKEN?.trim();

  if (!apiUrl) {
    throw new Error(
      "Missing GLADOS_API_URL. Set it in your environment (e.g. https://glados.sh). See .env.example.",
    );
  }
  if (!apiToken) {
    throw new Error(
      "Missing GLADOS_API_TOKEN. Generate one in glados.sh → Settings → MCP Access and set it. See .env.example.",
    );
  }

  return { apiUrl: apiUrl.replace(/\/+$/, ""), apiToken };
}
