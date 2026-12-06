import {
  isShowcase,
  PERCH_INSTALL,
  PERCH_RELEASES,
} from "../showcase";

/** Pages peek — same posture as HEXmob / Heart’s Archive. */
export function ShowcaseBanner() {
  if (!isShowcase()) return null;
  return (
    <div className="showcase-banner" role="status">
      <strong>Showcase only</strong>
      {" — "}
      look around here. Do not Connect a Trezor on this page.
      {" "}
      <a href={PERCH_RELEASES} target="_blank" rel="noreferrer">
        Download the Windows zip
      </a>
      {" → run "}
      <code>Open-Pulse-Perch.cmd</code>
      {" on your PC · "}
      <a href={PERCH_INSTALL} target="_blank" rel="noreferrer">
        full install notes
      </a>
      .
    </div>
  );
}
