import { vendorSubcategories } from "./vendorSubcategories";
import { readDemoSetting, writeDemoSetting } from "../services/marketplaceDemoStore";

export function readServiceCatalog() {
  const initial = Object.entries(vendorSubcategories).flatMap(([category, names]) =>
    names.map((name, index) => ({ id: `service-${category}-${index}`, name, category }))
  );
  return readDemoSetting("admin_service_catalog", initial);
}

export function saveServiceCatalog(catalog) {
  writeDemoSetting("admin_service_catalog", catalog);
}

export function getDashboardServiceNames(category) {
  return readServiceCatalog().filter((service) => service.category === category && service.active !== false).map((service) => service.name);
}
