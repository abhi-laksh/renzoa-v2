import { TRPCError } from "@trpc/server";
import { setCookie, deleteCookie } from "hono/cookie";
import { router, publicProcedure, protectedProcedure } from "../../trpc/trpc";
import {
  googleSignInInput,
  devSignInInput,
  sessionSchema,
  userSchema,
} from "./schema";
import {
  signInWithGoogle,
  signSession,
  SESSION_COOKIE_NAME,
  SESSION_COOKIE_MAX_AGE,
} from "./service";

export const authRouter = router({
  googleSignIn: publicProcedure
    .input(googleSignInInput)
    .output(sessionSchema)
    .mutation(async ({ input, ctx }) => {
      const result = await signInWithGoogle(input.code, {
        repo: ctx.authRepo,
        kv: ctx.kv,
        googleClientId: ctx.env.GOOGLE_CLIENT_ID,
        googleClientSecret: ctx.env.GOOGLE_CLIENT_SECRET,
        googleRedirectUri: ctx.env.GOOGLE_REDIRECT_URI,
        jwtSecret: ctx.env.JWT_SECRET,
      });

      const isProd = ctx.env.ENV === "prod";
      setCookie(ctx.honoCtx, SESSION_COOKIE_NAME, result.sessionToken, {
        httpOnly: true,
        secure: isProd,
        sameSite: isProd ? "None" : "Lax",
        path: "/",
        domain: ctx.env.COOKIE_DOMAIN || undefined,
        maxAge: SESSION_COOKIE_MAX_AGE,
      });

      return result;
    }),

  // DEV ONLY: simulate Google signup without real OAuth. Gated to ENV==="dev".
  devSignIn: publicProcedure
    .input(devSignInInput)
    .output(sessionSchema)
    .mutation(async ({ input, ctx }) => {
      if (ctx.env.ENV !== "dev") {
        throw new TRPCError({ code: "FORBIDDEN", message: "devSignIn disabled" });
      }
      const user = await ctx.authRepo.upsertByGoogleSub({
        sub: `dev-${input.email}`,
        email: input.email,
        name: input.name ?? "Dev User",
      });
      const sessionToken = await signSession(user, ctx.env.JWT_SECRET);
      setCookie(ctx.honoCtx, SESSION_COOKIE_NAME, sessionToken, {
        httpOnly: true,
        secure: false,
        sameSite: "Lax",
        path: "/",
        domain: ctx.env.COOKIE_DOMAIN || undefined,
        maxAge: SESSION_COOKIE_MAX_AGE,
      });
      return { sessionToken, user };
    }),

  me: protectedProcedure.output(userSchema).query(({ ctx }) => ctx.user),

  signOut: publicProcedure.mutation(({ ctx }) => {
    deleteCookie(ctx.honoCtx, SESSION_COOKIE_NAME, {
      path: "/",
      domain: ctx.env.COOKIE_DOMAIN || undefined,
    });
    return { ok: true };
  }),
});
