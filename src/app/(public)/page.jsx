import { ROUTES } from "@/constants/routes.constant";
import { redirect } from "next/navigation";

export default function PublicRootPage() {
  redirect(ROUTES.CAREERS);
}
