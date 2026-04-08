import * as tus from "tus-js-client";
import { getVimeoUploadLink } from "@/app/actions/vimeo";

export async function uploadToVimeo(
  file: File,
  name: string,
  description: string,
  onProgress?: (progress: number) => void,
): Promise<string> {
  // 1. Get the upload link from Vimeo via Server Action
  //   const { upload_link, link } = await getVimeoUploadLink(
  //     file.size,
  //     name,
  //     description,
  //   );

  //   // 2. Use tus-js-client to upload the file
  //   return new Promise((resolve, reject) => {
  //     const upload = new tus.Upload(file, {
  //       uploadUrl: upload_link,
  //       endpoint: upload_link, // For Vimeo, the uploadUrl is the endpoint
  //       retryDelays: [0, 3000, 5000, 10000, 20000],
  //       metadata: {
  //         filename: file.name,
  //         filetype: file.type,
  //       },
  //       onError: (error) => {
  //         console.error("Failed because: " + error);
  //         reject(error);
  //       },
  //       onProgress: (bytesUploaded, bytesTotal) => {
  //         const percentage = (bytesUploaded / bytesTotal) * 100;
  //         if (onProgress) onProgress(percentage);
  //       },
  //       onSuccess: () => {
  //         console.log(
  //           "Download %s from %s",
  //           (upload.file as File).name,
  //           upload.url,
  //         );
  //         resolve(link); // This is the Vimeo video link (e.g., https://vimeo.com/123456)
  //       },
  //     });

  //     upload.start();
  //   });
  return "https://vimeo.com/76979871";
}
