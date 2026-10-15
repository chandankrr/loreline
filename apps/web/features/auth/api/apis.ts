import type { TApiClient } from "@/api/api-client";

import { authStore } from "../stores/auth-store";
import type {
  TCurrentUserResponse,
  TForgotPasswordPayload,
  TForgotPasswordResponse,
  TLoginPayload,
  TLoginResponse,
  TLogoutResponse,
  TRefreshResponse,
  TRegisterPayload,
  TRegisterResponse,
  TResendEmailVerificationPayload,
  TResendEmailVerificationResponse,
  TResetPasswordPayload,
  TResetPasswordResponse,
  TVerifyEmailPayload,
  TVerifyEmailResponse,
} from "./types";

let sessionRequest: Promise<{
  accessToken: string;
  user: TCurrentUserResponse;
} | null> | null = null;

export const fetchSession = async ({
  api,
}: {
  api: TApiClient;
}): Promise<{ accessToken: string; user: TCurrentUserResponse } | null> => {
  if (sessionRequest) return sessionRequest;

  sessionRequest = (async () => {
    try {
      const { accessToken } = await refresh({ api });
      authStore.setAccessToken(accessToken);

      const user = await currentUser({ api });

      return { accessToken, user };
    } catch {
      return null;
    } finally {
      sessionRequest = null;
    }
  })();

  return sessionRequest;
};

export const register = async ({
  api,
  data,
}: {
  api: TApiClient;
  data: TRegisterPayload;
}): Promise<TRegisterResponse> => {
  const res = await api.authentication.register({ body: data });

  if (res.status === 201) {
    return res.body;
  }

  throw res.body;
};

export const login = async ({
  api,
  data,
}: {
  api: TApiClient;
  data: TLoginPayload;
}): Promise<TLoginResponse> => {
  const res = await api.authentication.login({ body: data });

  if (res.status === 200) {
    return res.body;
  }

  throw res.body;
};

export const logout = async ({
  api,
}: {
  api: TApiClient;
}): Promise<TLogoutResponse> => {
  const res = await api.authentication.logout({
    body: undefined,
  });

  if (res.status === 204) {
    return res.body;
  }

  throw res.body;
};

export const refresh = async ({
  api,
}: {
  api: TApiClient;
}): Promise<TRefreshResponse> => {
  const res = await api.authentication.refreshToken({
    body: undefined,
  });

  if (res.status === 200) {
    return res.body;
  }

  throw res.body;
};

export const currentUser = async ({
  api,
}: {
  api: TApiClient;
}): Promise<TCurrentUserResponse> => {
  const res = await api.authentication.me();

  if (res.status === 200) {
    return res.body;
  }

  throw res.body;
};

export const verifyEmail = async ({
  api,
  data,
}: {
  api: TApiClient;
  data: TVerifyEmailPayload;
}): Promise<TVerifyEmailResponse> => {
  const res = await api.authentication.verifyEmail({ body: data });

  if (res.status === 200) {
    return res.body;
  }

  throw res.body;
};

export const resendEmailVerification = async ({
  api,
  data,
}: {
  api: TApiClient;
  data: TResendEmailVerificationPayload;
}): Promise<TResendEmailVerificationResponse> => {
  const res = await api.authentication.resendEmailVerification({
    body: data,
  });

  if (res.status === 200) {
    return res.body;
  }

  throw res.body;
};

export const forgotPassword = async ({
  api,
  data,
}: {
  api: TApiClient;
  data: TForgotPasswordPayload;
}): Promise<TForgotPasswordResponse> => {
  const res = await api.authentication.forgotPassword({ body: data });

  if (res.status === 200) {
    return res.body;
  }

  throw res.body;
};

export const resetPassword = async ({
  api,
  data,
}: {
  api: TApiClient;
  data: TResetPasswordPayload;
}): Promise<TResetPasswordResponse> => {
  const res = await api.authentication.resetPassword({ body: data });

  if (res.status === 200) {
    return res.body;
  }

  throw res.body;
};
