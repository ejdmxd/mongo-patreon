export default {
  backendUrl: import.meta.env.VITE_BACKEND_URL || 'http://localhost:5001',
keycloak: {
  baseUrl: import.meta.env.VITE_KEYCLOAK_BASE_URL,
    realm: import.meta.env.VITE_KEYCLOAK_REALM,
    clientId: import.meta.env.VITE_KEYCLOAK_CLIENT_ID,
    redirectUri: location.origin + '/login-callback',
}
}
