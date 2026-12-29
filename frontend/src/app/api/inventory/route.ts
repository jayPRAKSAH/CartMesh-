import { forward } from "@/lib/services";
export function GET() {
  return forward("inventory", "/inventory");
}
