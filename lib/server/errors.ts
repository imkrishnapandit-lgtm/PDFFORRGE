import "server-only";

export class HttpError extends Error {
  constructor(public status: number, public code: string, message: string) {
    super(message);
  }
}

export const Errors = {
  unauthorized: (message = "You must be signed in.") => new HttpError(401, "unauthorized", message),
  forbidden: (message = "You don't have access to this.") => new HttpError(403, "forbidden", message),
  notFound: (message = "Not found.") => new HttpError(404, "not_found", message),
  badRequest: (message: string) => new HttpError(400, "bad_request", message),
  invalidCredentials: () => new HttpError(401, "invalid_credentials", "Invalid email or password."),
  conflict: (message: string) => new HttpError(409, "conflict", message),
};

/** Standard error → NextResponse JSON body shape used across every route handler. */
export function errorBody(err: unknown): { status: number; body: { code: string; message: string } } {
  if (err instanceof HttpError) {
    return { status: err.status, body: { code: err.code, message: err.message } };
  }
  // eslint-disable-next-line no-console
  console.error(err);
  return { status: 500, body: { code: "internal_error", message: "Something went wrong." } };
}
