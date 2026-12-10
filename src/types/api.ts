export type ServiceGroup = 'HOME_PROJECT' | 'INDIVIDUAL_SERVICE';

export interface Category {
  id: number;
  name: string;
  description: string | null;
  serviceGroup: ServiceGroup;
  imageUrl: string | null;
  parentId?: number | null;
  subcategories?: Category[];
  active?: boolean;
  /** Position the admin gave it. The list already arrives in display order. */
  displayOrder?: number;
  /** A Feather icon name. May be one this app does not know. */
  icon?: string;
  blurb?: string;
  scope?: string;
  browseGroup?: string;
  typicalJobs?: string[];
}

export interface ApiErrorBody {
  status?: number;
  error?: string;
  message?: string;
  fieldErrors?: { field?: string; message?: string }[];
}
