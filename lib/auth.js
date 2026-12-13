import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

// Returns the logged in user's role ("coordinator" or "depot"),
// or null if nobody is logged in
export async function getUserRole()
{
  const session = await getServerSession(authOptions);

  if (!session) return null;

  return session.user.role;
}