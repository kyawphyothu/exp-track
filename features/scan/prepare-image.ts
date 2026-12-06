import { ImageManipulator, SaveFormat } from "expo-image-manipulator";

// Claude reads images up to about this size at full detail; larger only costs more upload and tokens.
const MAX_EDGE = 1568;

export async function prepareImage(photo: { uri: string; width: number; height: number }): Promise<string> {
  const context = ImageManipulator.manipulate(photo.uri);
  if (Math.max(photo.width, photo.height) > MAX_EDGE) {
    context.resize(photo.width >= photo.height ? { width: MAX_EDGE } : { height: MAX_EDGE });
  }
  const image = await context.renderAsync();
  const result = await image.saveAsync({ format: SaveFormat.JPEG, compress: 0.8, base64: true });
  if (!result.base64) throw new Error("Image has no base64 data");
  return result.base64;
}
