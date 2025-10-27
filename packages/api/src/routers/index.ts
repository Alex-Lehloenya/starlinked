import type { RouterClient } from "@orpc/server";
import { protectedProcedure, publicProcedure } from "../index";
import { equipmentRouter } from "./equipment";
import { invoiceRouter } from "./invoices";
import { jobRouter } from "./jobs";
import { locationRouter } from "./locations";
import { organizationRouter } from "./organizations";
import { quoteRouter } from "./quotes";
import { todoRouter } from "./todo";
import { toolRouter } from "./tools";

export const appRouter = {
  healthCheck: publicProcedure.handler(() => "OK"),
  privateData: protectedProcedure.handler(({ context }) => ({
    message: "This is private",
    user: context.session?.user,
  })),
  todo: todoRouter,
  organizations: organizationRouter,
  locations: locationRouter,
  jobs: jobRouter,
  quotes: quoteRouter,
  invoices: invoiceRouter,
  equipment: equipmentRouter,
  tools: toolRouter,
};
export type AppRouter = typeof appRouter;
export type AppRouterClient = RouterClient<typeof appRouter>;
