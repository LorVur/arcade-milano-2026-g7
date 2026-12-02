const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

export interface UserSession {
  token: string;
  username: string;
  nomeVisualizzato: string;
  ruolo: 'ESPOSITORE' | 'STAFF' | 'DIREZIONE';
  idEspositore?: string;
  idStand?: string;
  codiceStand?: string;
}

export interface ValidateQrResponse {
  valido: boolean;
  message: string;
  ticketId?: string;
  codiceBiglietto?: string;
  codiceStand?: string;
  displayCategoria?: string;
  minorBlocked: boolean;
  fasciaEta?: string;
  provincia?: string;
  visiteStandTotali?: number;
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const rawUser = sessionStorage.getItem('arcade_user');
  const user: UserSession | null = rawUser ? JSON.parse(rawUser) : null;

  const headers = new Headers(options.headers || {});
  headers.set('Content-Type', 'application/json');
  if (user?.token) {
    headers.set('Authorization', `Bearer ${user.token}`);
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let errorMessage = `Errore HTTP ${response.status}`;
    try {
      const errData = await response.json();
      errorMessage = errData.message || errData.error || errorMessage;
    } catch {
      // ignora se il body non è JSON
    }
    const error = new Error(errorMessage) as Error & { status?: number };
    error.status = response.status;
    throw error;
  }

  return response.json() as Promise<T>;
}