// Ogni errore sa già quale status HTTP deve restituire.
// Per un errore nuovo basta una classe di 3 righe: l'error handler non va toccato.
export class HttpError extends Error {
    constructor(public status: number, name: string, message: string) {
        super(message);
        this.name = name;
    }
}

export class BadRequestError extends HttpError {
    constructor(message = 'Richiesta non valida') { super(400, 'BadRequest', message); }
}

export class UnauthorizedError extends HttpError {
    constructor(message = 'Non autenticato') { super(401, 'Unauthorized', message); }
}

export class ForbiddenError extends HttpError {
    constructor(message = 'Operazione non permessa') { super(403, 'Forbidden', message); }
}

export class NotFoundError extends HttpError {
    constructor(message = 'Entity not found') { super(404, 'NotFound', message); }
}

export class UserExistsError extends HttpError {
    constructor() { super(400, 'UserExists', 'email già registrata'); }
}
