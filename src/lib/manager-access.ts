import { prisma } from "./db";

// A Property Admin may edit a manager they created, OR any manager assigned to a property they own
// (including managers the Super Admin created and assigned).
export async function adminCanEditManager(adminId: string, manager: { id: string; createdById: string | null }) {
  if (manager.createdById === adminId) return true;
  const link = await prisma.propertyManager.findFirst({
    where: { managerId: manager.id, property: { ownerId: adminId } },
    select: { id: true },
  });
  return !!link;
}
