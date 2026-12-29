// Same shape as utils/AppError.js in the backend
export class AppError extends Error {
  constructor(message, statusCode, errors) {
    super(message);
    this.statusCode = statusCode;
    this.status = statusCode < 500 ? "fail" : "error";
    this.isOperational = true;
    this.errors = errors;
  }
}

// A business-rule failure tied to one input, reported like a yup error
export const fieldError = (field, message) =>
  new AppError("Validation failed", 400, [{ field, message }]);
