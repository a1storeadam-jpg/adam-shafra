import { TRPCError } from "@trpc/server";
import { z } from "zod";
import type { User } from "../drizzle/schema";
import { createWork, deleteWork, listWorks, updateWork } from "./db";
import { publicProcedure, router } from "./_core/trpc";

const adminProcedure = publicProcedure.use(async ({ ctx, next }) => {
  if (!ctx.a1Admin) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: "يلزم تسجيل الدخول لإدارة الأعمال." });
  }
  return next({ ctx: { ...ctx, a1Admin: true } });
});

const imageSource = z.string().refine(
  value => value.startsWith("data:image/") || /^https?:\/\//.test(value),
  "اختر صورة صحيحة أو رابط صورة صالحاً."
).refine(value => value.length <= 7_000_000, "حجم الصورة كبير جداً.");

const workInput = z.object({
  title: z.string().trim().min(2, "اسم العمل قصير جداً.").max(160, "اسم العمل طويل جداً."),
  imageData: imageSource,
  description: z.string().trim().min(2, "أضف وصفاً مختصراً للعمل.").max(5000, "الوصف طويل جداً."),
});

export const appRouter = router({
  auth: router({
    me: publicProcedure.query((): User | null => null),
    logout: publicProcedure.mutation(() => ({ success: true as const })),
  }),
  site: router({
    session: publicProcedure.query(({ ctx }) => ({ authenticated: ctx.a1Admin })),
  }),
  works: router({
    list: publicProcedure.query(() => listWorks()),
    create: adminProcedure.input(workInput).mutation(({ input }) => createWork(input)),
    update: adminProcedure.input(workInput.extend({ id: z.number().int().positive() })).mutation(({ input }) => {
      const { id, ...data } = input;
      return updateWork(id, data);
    }),
    remove: adminProcedure.input(z.object({ id: z.number().int().positive() })).mutation(({ input }) => deleteWork(input.id)),
  }),
});

export type AppRouter = typeof appRouter;
