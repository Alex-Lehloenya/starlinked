import { z } from "zod";

const MAX_LOCATION_NAME_LENGTH = 255;
const MAX_ADDRESS_LENGTH = 500;
const MAX_CITY_LENGTH = 100;
const MAX_STATE_LENGTH = 100;
const MAX_ZIP_LENGTH = 20;
const MAX_COUNTRY_LENGTH = 100;
const MAX_CONTACT_NAME_LENGTH = 255;
const MAX_PHONE_LENGTH = 50;

export const createLocationSchema = z.object({
  organizationId: z.string().min(1),
  name: z.string().min(1).max(MAX_LOCATION_NAME_LENGTH),
  address: z.string().min(1).max(MAX_ADDRESS_LENGTH),
  city: z.string().min(1).max(MAX_CITY_LENGTH),
  state: z.string().max(MAX_STATE_LENGTH).optional().nullable(),
  zipCode: z.string().min(1).max(MAX_ZIP_LENGTH),
  country: z.string().min(1).max(MAX_COUNTRY_LENGTH),
  latitude: z.string().optional().nullable(),
  longitude: z.string().optional().nullable(),
  contactName: z.string().max(MAX_CONTACT_NAME_LENGTH).optional().nullable(),
  contactEmail: z.string().email().optional().nullable(),
  contactPhone: z.string().max(MAX_PHONE_LENGTH).optional().nullable(),
  instructions: z.string().optional().nullable(),
  metadata: z.string().optional().nullable(),
});

export const updateLocationSchema = createLocationSchema.partial();

export const locationParamsSchema = z.object({
  id: z.string().min(1),
});
