import { router, type Href, type NativeStackNavigationOptions } from "expo-router";

import { IconButton, type IconName } from "@/components/common";

type Options = NativeStackNavigationOptions;
type Params = Record<string, unknown> | undefined;
export type RouteOptions = (props: { route: { params?: object } }) => Options;

/** A page that slides in from the right (the stack default). */
export function page(title: string, extra: Options = {}): Options {
  return { title, ...extra };
}

/** A form that rises like a sheet; Android ignores presentation without its own animation. */
export function form(title: string, extra: Options = {}): Options {
  return { title, presentation: "modal", animation: "slide_from_bottom", ...extra };
}

/** Builds options from the route params, so the header is right from the first frame instead of after loading. */
export function fromParams(build: (params: Params) => Options): RouteOptions {
  return ({ route }) => build(route.params as Params);
}

/** A header icon button declared with the route, so it slides in with the header rather than popping in after. */
export function headerAction(icon: IconName, label: string, href: Href): Options {
  return { headerRight: () => <IconButton icon={icon} label={label} onPress={() => router.push(href)} /> };
}

export function paramString(params: Params, key: string): string | undefined {
  const value = params?.[key];
  return typeof value === "string" && value.length > 0 ? value : undefined;
}
