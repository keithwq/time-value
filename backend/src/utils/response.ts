export function success(data: any, message: string = 'success'): object {
  return {
    code: 0,
    message,
    data,
  };
}

export function error(code: number, message: string, errors?: any[]): object {
  const response: any = {
    code,
    message,
  };

  if (errors && errors.length > 0) {
    response.errors = errors;
  }

  return response;
}
