// Shared by the server query and the /properties filter UI. No database import here, so the client can use it.
export const PAGE_SIZE = 12;

// Exact names, same as the property form presets, so the database can match them.
export const AMENITY_FILTERS = ["Parking", "Gym", "Lift", "Wi-Fi", "Swimming pool", "24x7 security", "Power backup", "Laundry"] as const;

export const TYPE_FILTERS = ["All", "Apartment", "PG", "Building"] as const;
export const SORT_FILTERS = ["All", "Featured", "Newest", "Price low to high", "Price high to low"] as const;
export const FURNISHING_FILTERS = ["any", "Furnished", "Semi-furnished", "Unfurnished"] as const;
