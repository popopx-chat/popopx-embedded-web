import { SDK_MANIFEST, type TransportStatus } from "../content/generated/sdk-manifest";
import type { Locale } from "../content/types";

export const GITHUB_URL = "https://github.com/popopx-chat/popopx-embedded-web";

const STATUS_SHORT: Record<TransportStatus, Record<Locale, string>> = {
  reference: { en: "Reference", zh: "参考实现" },
  contract: { en: "Contract", zh: "契约" },
  custom: { en: "Custom", zh: "自定义" },
};

const MOBILE_VERIFICATION_LABELS: Record<string, Record<Locale, string>> = {
  compile_and_simulated: { en: "Compile & Simulated", zh: "编译与模拟验证" },
};

export function mobileProfileBadge(locale: Locale) {
  const profile = SDK_MANIFEST.mobile_profile;
  const ble = SDK_MANIFEST.transports.entries.find((entry) => entry.id === "ble-gatt");
  const status: TransportStatus = ble?.status ?? "reference";
  return {
    profile,
    label: ble ? ble.label[locale] : "BLE GATT",
    status: SDK_MANIFEST.transports.status_labels[status][locale],
    statusShort: STATUS_SHORT[status][locale],
    version: profile.profile_version,
    verification:
      MOBILE_VERIFICATION_LABELS[profile.verification_level]?.[locale] ??
      profile.verification_level.replace(/_/g, " "),
  };
}

export function scrollToSection(id: string, pushHash = true) {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: "smooth", block: "start" });
  if (pushHash && window.location.hash !== `#${id}`) {
    window.history.replaceState(null, "", `#${id}`);
  }
}

export function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT" ||
    target.isContentEditable
  );
}
