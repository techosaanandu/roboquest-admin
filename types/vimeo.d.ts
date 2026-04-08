declare module "@vimeo/vimeo" {
  export class Vimeo {
    constructor(clientId: string, clientSecret: string, accessToken: string);
    request(
      options: {
        method: string;
        path: string;
        query?: any;
        body?: any;
      },
      callback: (
        error: any,
        body: any,
        statusCode: number,
        headers: any,
      ) => void,
    ): void;
  }
}
