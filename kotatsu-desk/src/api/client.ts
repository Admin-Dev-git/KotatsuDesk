import { storage } from './storage';
import type { AuthTokens, ServerAbout } from '@/types';

const GRAPHQL_URL = '/api/graphql';

interface GraphQLResponse<T> {
  data?: T;
  errors?: Array<{ message: string }>;
}

let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  const refreshToken = storage.getRefreshToken();
  if (!refreshToken) return null;

  const response = await fetch(GRAPHQL_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({
      query: `
        mutation RefreshToken($refreshToken: String!) {
          refreshToken(input: { refreshToken: $refreshToken }) {
            accessToken
          }
        }
      `,
      variables: { refreshToken },
    }),
  });

  const json = (await response.json()) as GraphQLResponse<{
    refreshToken: { accessToken: string };
  }>;

  const accessToken = json.data?.refreshToken?.accessToken;
  if (accessToken) {
    storage.setAccessToken(accessToken);
    return accessToken;
  }

  storage.clearAuth();
  return null;
}

export async function graphqlRequest<T>(
  query: string,
  variables?: Record<string, unknown>,
  retry = true,
): Promise<T> {
  const accessToken = storage.getAccessToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  const response = await fetch(GRAPHQL_URL, {
    method: 'POST',
    headers,
    credentials: 'include',
    body: JSON.stringify({ query, variables }),
  });

  const json = (await response.json()) as GraphQLResponse<T>;

  const isUnauthorized = json.errors?.some((error) =>
    error.message.includes('UnauthorizedException'),
  );

  if (isUnauthorized && retry) {
    if (!refreshPromise) {
      refreshPromise = refreshAccessToken().finally(() => {
        refreshPromise = null;
      });
    }

    const newToken = await refreshPromise;
    if (newToken) {
      return graphqlRequest<T>(query, variables, false);
    }
    throw new Error('Session expired. Please log in again.');
  }

  if (json.errors?.length) {
    throw new Error(json.errors.map((error) => error.message).join(', '));
  }

  if (!json.data) {
    throw new Error('Empty GraphQL response');
  }

  return json.data;
}

export async function login(username: string, password: string): Promise<AuthTokens> {
  const data = await graphqlRequest<{ login: AuthTokens }>(
    `
      mutation Login($username: String!, $password: String!) {
        login(input: { username: $username, password: $password }) {
          accessToken
          refreshToken
        }
      }
    `,
    { username, password },
    false,
  );

  storage.setAccessToken(data.login.accessToken);
  storage.setRefreshToken(data.login.refreshToken);
  return data.login;
}

export async function getServerAbout(): Promise<ServerAbout> {
  const data = await graphqlRequest<{
    aboutServer: { authMode: string; version: string };
  }>(
    `
      query AboutServer {
        aboutServer {
          authMode
          version
        }
      }
    `,
    undefined,
    false,
  );

  return {
    authMode: data.aboutServer.authMode,
    serverVersion: data.aboutServer.version,
  };
}

export function logout() {
  storage.clearAuth();
}
