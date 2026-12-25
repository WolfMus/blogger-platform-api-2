import { Injectable, Logger, NestMiddleware } from '@nestjs/common';
import { NextFunction, Response, Request } from 'express';

@Injectable()
export class LoggerMiddleware implements NestMiddleware {
  private readonly logger = new Logger('HTTP');

  use(req: Request, res: Response, next: NextFunction) {
    const { method, originalUrl } = req;
    const start = Date.now();

    res.on('finish', () => {
      const { statusCode } = res;
      const duration = Date.now() - start;
      const WHITE = '\x1b[97m';
      const RESET = '\x1b[0m';
      this.logger.log(
        `${WHITE}${method} ${originalUrl} ${statusCode} +${duration}ms${RESET}`,
      );
    });

    next();
  }
}
