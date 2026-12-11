/* Release settings for the website. This is the only file to change on release day.
   Keep the quote marks. Save, then publish the site. */
window.PB_SETTINGS = {

  /* When version 5.0.2 comes out, in UTC (world time): year-month-day, T, 24-hour time, Z.
     Before this time the site shows a countdown. At this time it turns into the Download button.
     Empty ("") shows "Coming soon" with no countdown.
     If this changes, change DTSTART and DTEND in parts-bin-release.ics too (those are in UTC). */
  RELEASE_TIME: "2026-12-24T13:00:00Z",

  /* Where the installer goes. It is not online before the release. The Download button only
     appears once the time has come AND the file is really there. */
  INSTALLER_URL: "downloads/Parts-Bin-5.0.2-setup.exe",
  INSTALLER_SIZE: "5.8 MB",

  /* The SHA-256 checksum of that exact installer. Empty hides the checksum line. */
  INSTALLER_SHA256: "",

  /* The same for the Claude connector file. */
  CONNECTOR_URL: "downloads/parts-bin-connector.mcpb",
  CONNECTOR_SIZE: ""
};
