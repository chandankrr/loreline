import type { ServerInferResponseBody } from "@ts-rest/core";

import type { apiContract } from "@loreline/openapi/contracts";

import type { TRequests } from "@/api/types";

export type TRegisterPayload = TRequests["authentication"]["register"]["body"];
export type TRegisterResponse = ServerInferResponseBody<
  typeof apiContract.authentication.register,
  201
>;

export type TLoginPayload = TRequests["authentication"]["login"]["body"];
export type TLoginResponse = ServerInferResponseBody<
  typeof apiContract.authentication.login,
  200
>;

export type TLogoutPayload = TRequests["authentication"]["logout"]["body"];
export type TLogoutResponse = ServerInferResponseBody<
  typeof apiContract.authentication.logout,
  204
>;

export type TRefreshPayload =
  TRequests["authentication"]["refreshToken"]["body"];
export type TRefreshResponse = ServerInferResponseBody<
  typeof apiContract.authentication.refreshToken,
  200
>;

export type TVerifyEmailPayload =
  TRequests["authentication"]["verifyEmail"]["body"];
export type TVerifyEmailResponse = ServerInferResponseBody<
  typeof apiContract.authentication.verifyEmail,
  200
>;

export type TResendEmailVerificationPayload =
  TRequests["authentication"]["resendEmailVerification"]["body"];
export type TResendEmailVerificationResponse = ServerInferResponseBody<
  typeof apiContract.authentication.resendEmailVerification,
  200
>;

export type TForgotPasswordPayload =
  TRequests["authentication"]["forgotPassword"]["body"];
export type TForgotPasswordResponse = ServerInferResponseBody<
  typeof apiContract.authentication.forgotPassword,
  200
>;

export type TResetPasswordPayload =
  TRequests["authentication"]["resetPassword"]["body"];
export type TResetPasswordResponse = ServerInferResponseBody<
  typeof apiContract.authentication.resetPassword,
  200
>;

export type TCurrentUserResponse = ServerInferResponseBody<
  typeof apiContract.authentication.me
>;
