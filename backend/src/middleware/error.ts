import { Request, Response, NextFunction } from 'express';
import { error as errorResponse } from '../utils/response';

interface CustomError extends Error {
  code?: number;
  errors?: any[];
}

export function errorHandler(
  err: CustomError,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  console.error(err);

  const statusCode = err.code || 500;
  const message = err.message || 'Internal Server Error';

  res.status(statusCode).json(errorResponse(statusCode, message, err.errors));
}
