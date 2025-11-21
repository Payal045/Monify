// app/api/auth/[...nextauth]/route.ts
import NextAuth from "next-auth";
import type { NextAuthOptions, User, Session } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import clientPromise from "../../../../lib/mongodb";
import { verifyPassword } from "../../../../lib/auth";
import type { JWT } from "next-auth/jwt";

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "text", placeholder: "you@example.com" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials) return null;
        const { email, password } = credentials;

        const client = await clientPromise;
        const db = client.db("monify");
        const users = db.collection("users");

        const user = await users.findOne({ email: email.toLowerCase() });
        if (!user) return null;

        const isValid = await verifyPassword(password, user.passwordHash);
        if (!isValid) return null;

        return {
          id: String(user._id),
          name: user.name,
          email: user.email,
        } as User;
      },
    }),
  ],
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  callbacks: {
    // jwt callback: token and optional user
    async jwt({ token, user }: { token: JWT; user?: User | undefined }): Promise<JWT> {
      if (user && (user as any).id) {
        token.id = (user as any).id;
      }
      return token;
    },

    // session callback: attaches token.id to session.user.id
    async session({ session, token }: { session: Session; token: JWT }): Promise<Session> {
      if (token && session.user) {
        // token.id may be undefined, so keep it optional
        (session.user as any).id = token.id as string | undefined;
      }
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
