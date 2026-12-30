// Each request returns the "data" part of the server response plus its message
export const data = (request) => request.then((res) => ({ ...res.data.data, message: res.data.message }));
