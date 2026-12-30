export const IDENTITY_SERVICE = 'http://10.7.17.237.nip.io:8081'

const AUTH_EXCHANGE_URL = `${IDENTITY_SERVICE}/api/v1/auth/exchange`

const CURRENT_USER_URL = `${IDENTITY_SERVICE}/api/v1/users/me`

const ACCESS_REQUEST_URL = `${IDENTITY_SERVICE}/api/v1/auth/access-request`

export const AUTH_SESSION_URL = `${IDENTITY_SERVICE}/api/v1/auth/session`

export const CSRF_URL = `${IDENTITY_SERVICE}/api/v1/auth/csrf`

export type AuthUserStatus =
  | 'ACTIVE'
  | 'PENDING'
  | 'DEACTIVATED'
  | 'SUSPENDED'
  | 'PENDING_APPROVAL'

export type PlatformRole =
  | 'SYSTEM_ADMIN'
  | 'MANAGER'
  | 'LEAD'
  | 'DEVELOPER'
  | 'TESTER'

export interface AuthUser {
  id: string
  fullName: string
  jobTitle: string
  profileImageUrl: string
  email: string
  accountStatus: AuthUserStatus
  platformRole?: PlatformRole
  createdAt: string
  updatedAt: string
  lastLoginAt: string
}

interface AuthTokenResponse {
  access_token?: string
  accessToken?: string
}

export interface AuthSession {
  id: string
  email: string
  fullName: string
  jobTitle: string
  profileImageUrl: string
  platformRole: PlatformRole
  accountStatus: AuthUserStatus
  createdAt: string
  updatedAt: string
  lastLoginAt: string
}

interface CsrfResponse {
  headerName: string
  token: string
  parameterName?: string
}

let accessToken: string | null = null

export const setAccessToken = (token: string) => {
  accessToken = token
}

export const getAccessToken = () => accessToken

export const clearAccessToken = () => {
  accessToken = null
}

// Exchange Google authorization code for PTMS access token
export const exchangeAuthCode = async (code: string): Promise<string> => {
  const response = await fetch(
    `${AUTH_EXCHANGE_URL}?code=${encodeURIComponent(code)}`,
    {
      method: 'POST',
      credentials: 'include',
      headers: {
        Accept: 'application/json'
      }
    }
  )

  if (!response.ok) {
    throw new Error('Unable to exchange authentication code.')
  }

  const data = (await response.json()) as AuthTokenResponse

  const token = data.access_token ?? data.accessToken

  if (!token) {
    throw new Error('Access token was not returned by the server.')
  }

  setAccessToken(token)

  return token
}

// Get current PTMS user using bearer token
export const getCurrentUser = async (): Promise<AuthUser> => {
  const token = getAccessToken()

  if (!token) {
    throw new Error('Access token is missing.')
  }

  const response = await fetch(CURRENT_USER_URL, {
    method: 'GET',
    credentials: 'include',
    headers: {
      Accept: 'application/json',
      Authorization: `Bearer ${token}`
    }
  })

  if (!response.ok) {
    throw new Error('Unable to retrieve your account details.')
  }

  return (await response.json()) as AuthUser
}

// Authenticated API requests using PTMS bearer token
export const authenticatedFetch = async (
  url: string,
  options: RequestInit = {}
): Promise<Response> => {
  const token = getAccessToken()

  if (!token) {
    throw new Error('You are not authenticated.')
  }

  const headers = new Headers(options.headers)

  headers.set('Authorization', `Bearer ${token}`)
  headers.set('Accept', 'application/json')

  return fetch(url, {
    ...options,
    headers,
    credentials: 'include'
  })
}

// Verify current Google OIDC session
export const getAuthSession = async (): Promise<AuthSession> => {
  const response = await fetch(AUTH_SESSION_URL, {
    method: 'GET',
    credentials: 'include',
    headers: {
      Accept: 'application/json'
    }
  })

  if (!response.ok) {
    throw new Error(`Session check failed: ${response.status}`)
  }

  return (await response.json()) as AuthSession
}

// Retrieve CSRF token from backend
export const getCsrfToken = async (): Promise<CsrfResponse> => {
  const response = await fetch(CSRF_URL, {
    method: 'GET',
    credentials: 'include',
    headers: {
      Accept: 'application/json'
    }
  })

  if (!response.ok) {
    throw new Error(`CSRF token request failed: ${response.status}`)
  }

  return (await response.json()) as CsrfResponse
}

// Submit access request using Google OIDC session and CSRF token
export const requestAccess = async (note: string): Promise<void> => {
  console.log('===== requestAccess started =====')

  // Get CSRF token
  const csrf = await getCsrfToken()

  console.log('CSRF response:', {
    headerName: csrf.headerName,
    tokenReceived: Boolean(csrf.token)
  })

  if (!csrf.token || !csrf.headerName) {
    throw new Error('Invalid CSRF token returned by backend.')
  }

  const response = await fetch(ACCESS_REQUEST_URL, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      [csrf.headerName]: csrf.token
    },
    body: JSON.stringify(note.trim() ? { note: note.trim() } : {})
  })

  console.log('Access request status:', response.status)

  if (!response.ok) {
    const errorText = await response.text()

    throw new Error(errorText || `Access request failed (${response.status})`)
  }
}
