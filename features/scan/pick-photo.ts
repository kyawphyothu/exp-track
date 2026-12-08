import * as ImagePicker from "expo-image-picker";

import { UserError } from "@/lib/errors";

export type PhotoSource = "camera" | "library";
export type PickedPhoto = { uri: string; width: number; height: number };

/** Opens the camera or the photo picker; returns null if the user backs out. */
export async function pickPhoto(source: PhotoSource): Promise<PickedPhoto | null> {
  if (source === "camera") {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      throw new UserError("Camera access is off. Allow it for BillFly in Android settings, or choose a photo instead.");
    }
  }
  const options: ImagePicker.ImagePickerOptions = { mediaTypes: ["images"], quality: 1 };
  const result =
    source === "camera"
      ? await ImagePicker.launchCameraAsync(options)
      : await ImagePicker.launchImageLibraryAsync(options);
  const asset = result.canceled ? undefined : result.assets[0];
  return asset ? { uri: asset.uri, width: asset.width, height: asset.height } : null;
}
