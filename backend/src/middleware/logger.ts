import { Request, Response, NextFunction } from 'express';

export function requestLogger(req: Request, res: Response, next: NextFunction): void {
  const timestamp = new Date().toISOString();
  const startTime = Date.now();

  console.log(`[${timestamp}] ${req.method} ${req.path} - Started`);

  res.on('finish', () => {
    const duration = Date.now() - startTime;
    const level = res.statusCode >= 400 ? 'ERROR' : 'INFO';
    console.log(`[${timestamp}] ${req.method} ${req.path} - ${res.statusCode} - ${duration}ms [${level}]`);
  });

  next();
}

export function errorLogger(err: Error, req: Request, _res: Response, next: NextFunction): void {
  console.error(`[ERROR] ${req.method} ${req.path}:`, err);
  next(err);
}
