import { storage } from "./firebase";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";

export async function uploadToFirebase(
  file: File,
  path: string,
): Promise<string> {
  //   const storageRef = ref(storage, `${path}/${Date.now()}_${file.name}`);
  //   const snapshot = await uploadBytes(storageRef, file);
  //   const downloadURL = await getDownloadURL(snapshot.ref);
  //   return downloadURL;
  return "https://d3f1iyfxxz8i1e.cloudfront.net/courses/course_image/8877b4de0cb8.jpg";
}
