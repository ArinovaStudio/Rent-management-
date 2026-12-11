import type { Prisma } from "@prisma/client";
import type { Inquiry, InquiryResponse, Visit, ViewingType, VisitResponse } from "./inbox";

export const visitSelect = {
  id: true, ticket: true, propertyId: true, name: true, email: true, phone: true, unit: true,
  viewingType: true, date: true, message: true, createdAt: true, readAt: true, respondedAt: true, response: true,
  property: { select: { name: true, address: true, city: true } },
} satisfies Prisma.VisitRequestSelect;

export type VisitRow = Prisma.VisitRequestGetPayload<{ select: typeof visitSelect }>;

export const toVisit = (r: VisitRow): Visit => ({
  id: r.id, ticket: r.ticket, propertyId: r.propertyId,
  propertyName: r.property.name, propertyAddress: `${r.property.address}, ${r.property.city}`,
  name: r.name, email: r.email, phone: r.phone, unit: r.unit,
  viewingType: r.viewingType as ViewingType, date: r.date, message: r.message,
  createdAt: r.createdAt.toISOString(), read: !!r.readAt,
  respondedAt: r.respondedAt?.toISOString() ?? null,
  response: (r.response as VisitResponse | null) ?? null,
});

export const inquirySelect = {
  id: true, ticket: true, propertyId: true, name: true, email: true, phone: true, message: true,
  createdAt: true, readAt: true, respondedAt: true, response: true,
  property: { select: { name: true } },
} satisfies Prisma.InquirySelect;

export type InquiryRow = Prisma.InquiryGetPayload<{ select: typeof inquirySelect }>;

export const toInquiry = (r: InquiryRow): Inquiry => ({
  id: r.id, ticket: r.ticket, propertyId: r.propertyId, propertyName: r.property.name,
  name: r.name, email: r.email, phone: r.phone, message: r.message,
  createdAt: r.createdAt.toISOString(), read: !!r.readAt,
  respondedAt: r.respondedAt?.toISOString() ?? null,
  response: (r.response as InquiryResponse | null) ?? null,
});

export const todayIST = () => new Date(Date.now() + 5.5 * 3_600_000).toISOString().slice(0, 10);
