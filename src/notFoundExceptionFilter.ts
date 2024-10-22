import { Catch, NotFoundException, ExceptionFilter, ArgumentsHost } from '@nestjs/common';
import { envConfigObj } from './config';

@Catch(NotFoundException)
export class NotFoundExceptionFilter implements ExceptionFilter {
    catch(_exception: NotFoundException, host: ArgumentsHost) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse();
        response.redirect(`${envConfigObj().general.frontendHost}/#/not-found`);
    }
}
