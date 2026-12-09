export class NoAttemptsLeftError extends Error {
    constructor(message = "No attempts left") {
        super(message)
        this.name = "NoAttemptsLeftError"
    }
}
