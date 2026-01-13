export class ApiError extends Error {
  status: number;
  data: unknown;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}
