import { cacheLife } from "next/cache";
import { supabase } from "@/lib/supabase";

export type Product = {
  id: number;
  item_number: string;
  product_name: string | null;
  brand: string | null;
  quantity: number | null;
  reorder_level: number | null;
  item_source: string | null;
  unit: string | null;
  selling_price: number | null;
  online_price: number | null;
  category: string | null;
  image_path: string | null;
  image_url: string | null;
};

const listedBrands = [
  "3m", "abb", "ac30", "airtac", "airwork", "amcells", "anly", "aoasis",
  "aotoro", "armak", "atdc-yc", "autonics", "bend", "berm", "chimei",
  "chint", "control a", "control a (OEM)", "cumarks", "delta", "duraflex",
  "flexcon", "folinn", "fotek", "fuji", "fujipipes", "fullcell", "gates",
  "gewiss", "geya", "gtric", "h", "hailing", "hanco", "hanyoung", "happy",
  "helukanel", "himel", "hongda", "idec", "ifm", "jihn", "julong", "jfx",
  "jyio", "kelever", "kilomega", "kinco", "kinee", "koten", "kumwell",
  "kunpeng", "lctc", "lmk", "local", "ls", "mcgill", "meanwell", "megawire",
  "mettler toledo", "mitsubishi", "mypin", "O111ROM", "O11Rom", "oem",
  "oem/Berm", "Omch", "Omron", "p", "panasonic", "penn-union",
  "pepperl+fuchs", "phelps dodge", "philflex", "powerflex", "powtran",
  "richland", "rxlg", "samwha", "sanwoo", "sb", "schneider", "sicoma",
  "siemens", "sm", "smc", "sompom", "songo", "suntree", "supmeter", "svl",
  "taxnele", "thermowell", "veikong", "wam", "wce", "weinview", "wixim",
  "wonkedg", "xitold", "wonkedq", "xrkc", "ybly", "yuken", "zemic",
];

export async function getProducts(limit?: number) {
  "use cache";
  cacheLife("hours");

  let query = supabase
    .from("products")
    .select("*")
    .order("quantity", { ascending: false, nullsFirst: false })
    .order("product_name", { ascending: true });

  if (limit) query = query.limit(limit);

  const { data, error } = await query;

  if (error) {
    console.error("Error loading products:", error.message);
    return [];
  }

  return (data ?? []) as Product[];
}

export async function getProduct(id: string) {
  "use cache";
  cacheLife("hours");

  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error("Error loading product:", error.message);
    return null;
  }

  return data as Product | null;
}

export async function getCategories() {
  "use cache";
  cacheLife("hours");

  const { data, error } = await supabase
    .from("products")
    .select("category")
    .not("category", "is", null)
    .order("category");

  if (error) return [];

  return [...new Set(
    (data ?? [])
      .map((item) => item.category)
      .filter((category): category is string => Boolean(category))
  )];
}

export async function getBrands() {
  "use cache";
  cacheLife("hours");

  const { data, error } = await supabase
    .from("products")
    .select("brand")
    .not("brand", "is", null)
    .order("brand");

  if (error) {
    console.error("Error loading product brands:", error.message);
    return listedBrands;
  }

  const brands = new Map(
    listedBrands.map((brand) => [brand.toLowerCase(), brand])
  );

  for (const item of data ?? []) {
    const brand = item.brand?.trim();
    if (brand && !brands.has(brand.toLowerCase())) {
      brands.set(brand.toLowerCase(), brand);
    }
  }

  return [...brands.values()];
}