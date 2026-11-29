export interface AuthenticatedUser {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  roles: string[];
  token: string;
}

export interface SignInRequest {
  email: string;
  password: string;
}

export interface SignUpRequest {
  firstName: string;
  lastName: string;
  birthDate: string;
  email: string;
  password: string;
  roles?: string[];
}

export interface ResetPasswordRequest {
  email: string;
}
