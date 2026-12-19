export type CateringCategory = {
  _id: string;
  name: string;
  slug: string;
  description: string;
  image?: string;
};

export type PackageMenuItem = {
  name: string;
  description: string;
  category: "Appetizer" | "Main Course" | "Dessert" | "Beverage";
  image?: string;
};

export type PackageReview = {
  customerName: string;
  rating: number;
  comment: string;
  createdAt: string;
};

export type CateringPackage = {
  _id: string;
  name: string;
  description: string;
  categoryId: string;
  images: string[];
  pricePerPerson: number;
  minimumGuests: number;
  menuItems: PackageMenuItem[];
  additionalInfo: string;
  category: { id: string; name: string; slug: string } | null;
  manager: {
    id: string;
    name: string;
    image: string | null;
    businessName?: string;
    businessDescription?: string;
    businessPhone?: string;
    businessAddress?: string;
    businessImage?: string;
  } | null;
  reviews?: PackageReview[];
  reviewSummary?: { count: number; averageRating: number };
};

export type PackageQuery = {
  page?: number;
  limit?: number;
  search?: string;
  categoryId?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: "newest" | "price_asc" | "price_desc";
};

type PackageListResponse = {
  success: true;
  packages: CateringPackage[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
};

type CategoryListResponse = {
  success: true;
  categories: CateringCategory[];
};

type PackageResponse = { success: true; package: CateringPackage; reviews?: PackageReview[]; reviewSummary?: { count: number; averageRating: number } };

const apiBaseUrl = (process.env.CATERPRO_API_URL ?? "http://localhost:5000").replace(/\/$/, "");

export function packageListUrl(query: PackageQuery = {}) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== "") params.set(key, String(value));
  }
  const suffix = params.size ? `?${params.toString()}` : "";
  return `${apiBaseUrl}/api/packages${suffix}`;
}

async function requestJson<T>(url: string): Promise<T> {
  const response = await fetch(url, { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`CaterPro catalog request failed (${response.status})`);
  }
  return (await response.json()) as T;
}

export function getPackages(query: PackageQuery = {}) {
  return requestJson<PackageListResponse>(packageListUrl(query));
}

export function getCategories() {
  return requestJson<CategoryListResponse>(`${apiBaseUrl}/api/packages/categories`);
}

export async function getTestimonials(): Promise<HomeTestimonial[]> {
  try {
    const result = await requestJson<TestimonialListResponse>(`${apiBaseUrl}/api/packages/testimonials`);
    return Array.isArray(result.testimonials) ? result.testimonials : [];
  } catch {
    return [];
  }
}

export async function getPackage(packageId: string): Promise<CateringPackage | null> {
  const response = await fetch(
    `${apiBaseUrl}/api/packages/${encodeURIComponent(packageId)}`,
    { cache: "no-store" },
  );
  if (response.status === 404) return null;
  if (!response.ok) {
    throw new Error(`CaterPro package request failed (${response.status})`);
  }
  const result = (await response.json()) as PackageResponse;
  return { ...result.package, reviews: result.reviews ?? [], reviewSummary: result.reviewSummary ?? { count: 0, averageRating: 0 } };
}

export type HomeTestimonial = {
  customerName: string;
  rating: number;
  comment: string;
  createdAt?: string;
  packageName?: string;
  categoryName?: string | null;
};

type TestimonialListResponse = {
  success: true;
  testimonials: HomeTestimonial[];
};

export function formatPrice(price: number) {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(price);
}
