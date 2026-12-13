import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcrypt";
import { openDB } from "@/lib/db";

export const authOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "text" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {

        const db = await openDB();

        // Try to find user by email
        const user = await db.get("SELECT * FROM Users WHERE email = ?", [
          credentials.email
        ]);

        if (!user) {
          console.log("No user found for", credentials.email);
          return null;
        }

        // Compare passwords
        const valid = await bcrypt.compare(credentials.password, user.password);
        if (!valid) {
          console.log("Invalid password");
          return null;
        }

        console.log("Login successful:", user.email);
        return { id: String(user.id), email: user.email, name: user.name, role: user.role };
      }
    })
  ],

  // Carry the custom role field through to the session object
  callbacks: {
    async jwt({ token, user }) {
      // user is only set right after logging in, so copy the role into the JWT
      if (user) token.role = user.role;
      return token;
    },
    async session({ session, token }) {
      // make the role available as session.user.role
      session.user.role = token.role;
      return session;
    }
  },

  session: {
    strategy: "jwt"
  },

  pages: {
    signIn: "/login"
  }
};

// Create the route handlers
const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };