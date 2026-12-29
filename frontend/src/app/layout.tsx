import "@fontsource-variable/inter";
import "./globals.css";
import { Workspace } from "@/components/Workspace";
export const metadata = {
  title: "CartMesh · Storefront",
  description: "Browse inventory and place orders on CartMesh.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Workspace>{children}</Workspace>
      </body>
    </html>
  );
}
