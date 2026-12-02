import { prisma } from "./db";

// Records something a user did to a property, for the "Recent activity" card on their profile.
// Never throws: a failed log must not break the save that already went through.
// These actions are only for the owner's activity card. They are not review decisions, so the approval history leaves them out.
export const ACTIVITY_ACTIONS = ["PROPERTY_EDITED", "CO_OWNER_ADDED", "ROOM_ALLOCATED"];

export async function logActivity(
  actorId: string,
  propertyId: string,
  action: "PROPERTY_EDITED" | "CO_OWNER_ADDED" | "ROOM_ALLOCATED",
  status: string,
  note: string | null = null,
) {
  try {
    await prisma.auditEvent.create({
      data: { subjectType: "PROPERTY", subjectId: propertyId, actorId, action, fromStatus: status, toStatus: status, note },
    });
  } catch (err) {
    console.error("Could not record activity", action, propertyId, err);
  }
}
