'use client'

import styles from "./NavBar.module.css";
import { usePathname } from 'next/navigation';
import { useSession, signOut } from "next-auth/react";
import Link from 'next/link';

export default function NavBar()
{
  const pathname = usePathname();
  const { data: session } = useSession();
  const role = session?.user?.role;

  return (
    <nav>
      <ul className={styles.nav_list}>
        <li>
          <Link className={pathname === '/' ? styles.active : ''} href="/">
            Home
          </Link>
        </li>
        <li>
          <Link className={pathname === '/equipment' ? styles.active : ''} href="/equipment">
            Equipment
          </Link>
        </li>
        <li>
          <Link className={pathname === '/request' ? styles.active : ''} href="/request">
            Request Equipment
          </Link>
        </li>
        <li>
          <Link className={pathname.startsWith('/status') ? styles.active : ''} href="/status">
            Check Status
          </Link>
        </li>

        {role == "coordinator" &&
          <li>
            <Link className={pathname.startsWith('/coordinator') ? styles.active : ''} href="/coordinator">
              Coordinator
            </Link>
          </li>}

        {role == "depot" &&
          <li>
            <Link className={pathname === '/depot' ? styles.active : ''} href="/depot">
              Depot
            </Link>
          </li>}

        {session
          ? <li>
              <button className={styles.logout} onClick={() => signOut({ callbackUrl: "/" })}>
                Logout ({session.user.name})
              </button>
            </li>
          : <li>
              <Link className={pathname === '/login' ? styles.active : ''} href="/login">
                Staff Login
              </Link>
            </li>}
      </ul>
    </nav>
  );
}
