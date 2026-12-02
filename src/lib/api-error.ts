export const NETWORK_ERROR = "Could not reach the server. Check your internet connection and try again. Your changes were not saved.";

export function statusMessage(status: number): string {
  if (status === 401) return "Your session has expired. Please sign in again.";
  if (status === 403) return "You do not have permission to do this.";
  if (status === 404) return "We could not find this. It may have been deleted. Refresh the page and try again.";
  if (status === 408 || status === 504) return "The server took too long to answer. Please try again. If you were uploading files, try fewer or smaller files.";
  if (status === 409) return "Someone else changed this at the same time. Refresh the page and try again.";
  if (status === 413) return "The files you are sending are too large in total. Remove some files or choose smaller ones and try again.";
  if (status === 429) return "Too many attempts. Please wait a minute and try again.";
  if (status >= 500) return "Something went wrong on our side. Your changes may not have been saved. Please try again, and contact support if it keeps happening.";
  return `The request could not be completed (error ${status}). Please check what you entered and try again.`;
}

export function apiError(res: Response, body?: unknown): string {
  const own = body && typeof body === "object" ? (body as { error?: unknown }).error : null;
  if (typeof own === "string" && own.trim()) return own.trim();
  return statusMessage(res.status);
}
