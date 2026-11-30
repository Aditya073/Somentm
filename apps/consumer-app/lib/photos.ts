import * as ImagePicker from 'expo-image-picker';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

const MAX_SIDE = 512;
export type Photo = { uri: string; dataUri: string };

async function downscale(uri: string): Promise<Photo> {
  const ref = await ImageManipulator.manipulate(uri).resize({ width: MAX_SIDE }).renderAsync();
  const out = await ref.saveAsync({ format: SaveFormat.JPEG, compress: 0.7, base64: true });
  return { uri: out.uri, dataUri: `data:image/jpeg;base64,${out.base64 ?? ''}` };
}

const options: ImagePicker.ImagePickerOptions = {
  mediaTypes: ['images'],
  allowsEditing: true,
  aspect: [1, 1],
  quality: 0.7,
};

export async function takePhoto(): Promise<Photo | null> {
  const perm = await ImagePicker.requestCameraPermissionsAsync();
  if (!perm.granted) return null;
  const res = await ImagePicker.launchCameraAsync(options);
  return res.canceled ? null : downscale(res.assets[0].uri);
}

export async function pickPhoto(): Promise<Photo | null> {
  const res = await ImagePicker.launchImageLibraryAsync(options);
  return res.canceled ? null : downscale(res.assets[0].uri);
}