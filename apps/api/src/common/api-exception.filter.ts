import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Response } from 'express';

@Catch()
export class ApiExceptionFilter implements ExceptionFilter<unknown> {
  private readonly logger = new Logger(ApiExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const isHttpException = exception instanceof HttpException;
    const statusCode = isHttpException
      ? exception.getStatus()
      : HttpStatus.INTERNAL_SERVER_ERROR;
    if (!isHttpException) this.logger.error(exception);
    const response = isHttpException ? exception.getResponse() : null;
    const details =
      typeof response === 'object' && response !== null ? response : null;
    const message =
      details &&
      'message' in details &&
      (typeof details.message === 'string' ||
        (Array.isArray(details.message) &&
          details.message.every((item) => typeof item === 'string')))
        ? details.message
        : isHttpException
          ? exception.message
          : 'Internal server error';
    const statusName = HttpStatus[statusCode] ?? 'ERROR';
    const error = statusName
      .toLowerCase()
      .split('_')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');

    host
      .switchToHttp()
      .getResponse<Response>()
      .status(statusCode)
      .json({ statusCode, message, error });
  }
}
