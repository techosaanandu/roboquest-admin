"use server";

import { Vimeo } from "@vimeo/vimeo";

const CLIENT_ID = process.env.VIMEO_CLIENT_ID;
const CLIENT_SECRET = process.env.VIMEO_CLIENT_SECRET;
const ACCESS_TOKEN = process.env.VIMEO_ACCESS_TOKEN;

const client = new Vimeo(CLIENT_ID!, CLIENT_SECRET!, ACCESS_TOKEN!);

export async function getVimeoUploadLink(
  size: number,
  name: string,
  description: string,
) {
  return new Promise<{ upload_link: string; link: string; uri: string }>(
    (resolve, reject) => {
      client.request(
        {
          method: "POST",
          path: "/me/videos",
          body: {
            upload: {
              approach: "tus",
              size: size,
            },
            name: name,
            description: description,
          },
        },
        (error: any, body: any, statusCode: number) => {
          if (error) return reject(error);
          if (statusCode !== 200 && statusCode !== 201)
            return reject(new Error(`Vimeo API error: ${statusCode}`));

          resolve({
            upload_link: body.upload.upload_link,
            link: body.link,
            uri: body.uri,
          });
        },
      );
    },
  );
}
