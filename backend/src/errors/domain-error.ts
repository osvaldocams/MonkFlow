export type DomainErrorStatus = 404 | 422;

export class DomainError extends Error {
    readonly statusCode: DomainErrorStatus;

    constructor(message: string, statusCode: DomainErrorStatus = 422) {
        super(message);
        this.name = "DomainError";
        this.statusCode = statusCode;
    }
}
