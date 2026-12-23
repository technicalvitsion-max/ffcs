import { compressImageToDataUrl } from "@/lib/compressImage";
import { storage } from "@/lib/firebase";
import { deleteObject, getDownloadURL, ref, uploadBytes } from "firebase/storage";

export class ImageService {
  static async uploadImage(
    file: File,
    requestId: string
  ): Promise<{ url: string; path: string }> {
    try {
      const dataUrl = await compressImageToDataUrl(file);
      const response = await fetch(dataUrl);
      const blob = await response.blob();
      const path = `proofs/${requestId}.jpg`;
      const imageRef = ref(storage, path);
      await uploadBytes(imageRef, blob, { contentType: "image/jpeg" });

      return {
        url: await getDownloadURL(imageRef),
        path,
      };
    } catch (error) {
      console.error("Image processing error:", error);
      throw error instanceof Error
        ? `Could not upload image proof: ${error.message}`
        : "Could not upload image proof. Please try again with a valid photo.";
    }
  }

  static async deleteImage(path: string) {
    try {
      await deleteObject(ref(storage, path));
    } catch (error) {
      console.warn("Could not delete proof image:", error);
    }
    return null;
  }
}
