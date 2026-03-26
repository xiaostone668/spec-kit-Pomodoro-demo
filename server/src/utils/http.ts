import { Response } from "express";
import { ApiErrorShape } from "../types.js";

export function ok<T>(res: Response, data: T): void {
  res.json({ data });
}

export function fail(
  res: Response,
  status: number,
  code: string,
  message: string,
  details?: Record<string, unknown>
): void {
  const error: ApiErrorShape = { code, message, details };
  res.status(status).json({ error });
}
