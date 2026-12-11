import { randomInt } from "crypto";

// Ticket number for a visit request: VST-<3 letters of the property name>-<8 random digits>.
// The letters tie the ticket to its property, the digits are random. Server only.
// `digits` is only for the sample data, so its tickets stay the same on every page load.
export function makeVisitTicket(propertyName: string, digits?: number) {
  const prop = propertyName.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 3) || "PRP";
  return `VST-${prop}-${String(digits ?? randomInt(0, 100_000_000)).padStart(8, "0")}`;
}
