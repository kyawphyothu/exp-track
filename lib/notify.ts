import { ToastAndroid } from "react-native";

export function notify(message: string) {
  ToastAndroid.show(message, ToastAndroid.SHORT);
}
