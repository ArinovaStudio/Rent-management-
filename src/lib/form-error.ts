export function errorSection(msg: string): string | null {
  const m = msg.toLowerCase();
  if (/specifications/.test(m)) return "specifications";
  if (/video|mp4|webm|upload up to \d+ images|cover photo/.test(m)) return "photos";
  if (/ownership|authori[sz]ed|proof/.test(m)) return "documents";
  if (/map location|latitude|longitude/.test(m)) return "location";
  if (/co-owner|manager/.test(m)) return "listing";
  if (/name, address and city|property type/.test(m)) return "basics";
  if (/description/.test(m)) return "description";
  if (/photo|floor|flat|room|seat|bedroom|bathroom|washroom|occupan|bhk|people/.test(m)) return "rooms";
  if (/rent|price/.test(m)) return "rent";
  return null;
}
