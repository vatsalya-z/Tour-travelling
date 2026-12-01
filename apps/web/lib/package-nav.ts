export interface PackageNavLink {
  name: string;
  href: string;
}

export const PACKAGE_NAV_LINKS: PackageNavLink[] = [
  { name: "All Tour Packages", href: "/packages" },
  { name: "Rajasthan Tour Packages", href: "/packages?search=rajasthan" },
  { name: "Odisha Tour Packages", href: "/packages?search=odisha" },
  { name: "Kashmir Tour Packages", href: "/packages?search=kashmir" },
];

export const FOOTER_PACKAGE_LINKS: PackageNavLink[] = [
  { name: "Rajasthan Tour Packages", href: "/packages?search=rajasthan" },
  { name: "Odisha Tour Packages", href: "/packages?search=odisha" },
  { name: "Kashmir Tour Packages", href: "/packages?search=kashmir" },
];

export function usePackageNavLinks(): PackageNavLink[] {
  return PACKAGE_NAV_LINKS;
}
