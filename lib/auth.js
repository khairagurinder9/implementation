// I, Gurinder Khaira, student number 000937465, certify that this material is my original work.
// No other person's work has been used without due acknowledgement and I have not made my work available to anyone else.

import { getServerSession } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcrypt";
import { openDB } from "@/lib/db";

// next-auth settings (moved here from the route file, because
// a route.js file may only export GET, POST, etc. in Next.js 16)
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

// Returns the logged in user's role ("coordinator" or "depot"),
// or null if nobody is logged in
export async function getUserRole()
{
  const session = await getServerSession(authOptions);

  if (!session) return null;

  return session.user.role;
}