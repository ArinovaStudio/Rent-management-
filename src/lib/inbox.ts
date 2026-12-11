import type { Prisma } from "@prisma/client";

export const VIEWING_TYPES = ["In-Person", "Video Tour"] as const;
export type ViewingType = (typeof VIEWING_TYPES)[number];

export type ResponseKind = "confirm" | "reschedule" | "decline";
export const RESPONSE_LABEL: Record<ResponseKind, string> = { confirm: "Confirm visit", reschedule: "Suggest another time", decline: "Can't host" };

export type VisitResponse = {
  kind: ResponseKind; subject: string; date: string; time: string; type: ViewingType; place: string; message: string;
};

export type Visit = {
  id: string;
  ticket: string;        // e.g. VST-GRE-48210000: the 3 letters come from the property name
  propertyId: string;
  propertyName: string;
  propertyAddress: string;
  name: string; email: string; phone: string;
  unit: string | null;
  viewingType: ViewingType;
  date: string;          // preferred date, YYYY-MM-DD
  message: string | null;
  createdAt: string;     // ISO
  read: boolean;
  respondedAt: string | null;
  response: VisitResponse | null;
};

export type InquiryResponse = { subject: string; message: string };

export type Inquiry = {
  id: string;
  ticket: string;        // e.g. INQ-GRE-48210000
  propertyId: string;
  propertyName: string;
  name: string; email: string; phone: string | null;
  message: string | null;
  createdAt: string;     // ISO
  read: boolean;
  respondedAt: string | null;
  response: InquiryResponse | null;
};

export const SORT_OPTIONS = [{ value: "newest", label: "Newest first" }, { value: "oldest", label: "Oldest first" }];

export const inboxPropertyWhere = (me: { id: string; role: string }): Prisma.PropertyWhereInput =>
  me.role === "PROPERTY_MANAGER"
    ? { managers: { some: { managerId: me.id } } }
    : { OR: [{ ownerId: me.id }, { coOwners: { some: { userId: me.id } } }] };
