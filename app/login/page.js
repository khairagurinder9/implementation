"use client";

import { signIn, useSession, getSession } from "next-auth/react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();
  const { status } = useSession();

  // If user is already logged in, redirect to /
  useEffect(() => {
    // Only redirect if already logged in before submitting the form
    if (status === "authenticated" && !email && !password) {
      router.push("/");
    }
  }, [status, router, email, password]);

  async function handleSubmit(e) {
    e.preventDefault();

    if (email == "" || password == "") {
      setError("Please enter your email and password.");
      return;
    }

    const res = await signIn("credentials", {
      redirect: false,
      email,
      password,
    });

    if (!res.error) {
      // Send each role to its own page
      const session = await getSession();
      if (session.user.role == "coordinator") router.push("/coordinator");
      else router.push("/depot");
    }
    else {
      setError("Invalid email or password.");
    }
  }

  if (status === "loading") return <p>Checking session...</p>;

  return (
    <div className="card">
      <h2>Staff Login</h2>
      <p>For the Equipment Coordinator and Depot Staff only. Requesters don't need an account.</p>
      {error && <p className="error">{error}</p>}
      <form onSubmit={handleSubmit}>
        <label htmlFor="email">Email</label>
        <input id="email" type="text" value={email}
               onChange={(e) => setEmail(e.target.value)} />
        <label htmlFor="password">Password</label>
        <input id="password" type="password" value={password}
               onChange={(e) => setPassword(e.target.value)} />
        <input type="submit" value="Login" />
      </form>
    </div>
  );
}