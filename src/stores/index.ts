import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Line } from "@/types";
export type CartLine = Line & { selected: boolean };
type State = {
  cart: CartLine[];
  favorites: string[];
  recent: string[];
  token: string;
  dark: boolean;
  code: string;
};
export const initial: State = {
  cart: [],
  favorites: [],
  recent: [],
  token: "",
  dark: false,
  code: "",
};
export const useStore = create<State>()(persist(() => initial, { name: "hg" }));
export const update = useStore.setState;
export const toast = create<{ message: string }>(() => ({ message: "" }));
let timer: ReturnType<typeof setTimeout>;
export function notify(message: string) {
  clearTimeout(timer);
  toast.setState({ message });
  timer = setTimeout(() => toast.setState({ message: "" }), 3300);
}
