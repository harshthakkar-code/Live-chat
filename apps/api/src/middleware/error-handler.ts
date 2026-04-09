import type { ErrorHandler } from "hono";
import { AppError } from "../lib/errors.js";

export const errorHandler: ErrorHandler = (err, c) => {
  console.error(`[Error] ${err.message}`, err.stack);

  if (err instanceof AppError) {
    return c.json(
      {
        success: false,
        error: { message: err.message, code: err.code },
      },
      err.statusCode as 400
    );
  }

  return c.json(
    {
      success: false,
      error: { message: "Internal server error", code: "INTERNAL_ERROR" },
    },
    500
  );
};
