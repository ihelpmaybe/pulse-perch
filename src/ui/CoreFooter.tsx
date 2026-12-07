/**
 * Fine-print footer — privacy boast only.
 * Tip jar + Hub/Surveys/Socials/X live on HubFooter (universal footer).
 */
import { t } from "../i18n/en";

/** Official core + scan + PUMP.tires — no GoPulse. Used by OtherSoftwareModal. */
export const FOOTER_CORE_IDS = [
  "pulsechain",
  "hex",
  "pulsex",
  "provex",
  "bridge",
  "pump-tires",
  "scan",
] as const;

export function CoreFooter() {
  return (
    // Complementary — tip jar (HubFooter/footer.js) stays the only contentinfo
    <aside className="core-footer" aria-label="Privacy">
      <p className="core-footer-boast">{t("noCollect")}</p>
    </aside>
  );
}
