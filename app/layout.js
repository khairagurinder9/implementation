import NavBar from "../components/NavBar.js";
import SessionWrapper from "./SessionWrapper";
import "./globals.css";

export default function RootLayout({ children })
{
  return (
    <html lang="en">
      <body>
        <SessionWrapper>
          <header className="site-header">
            <div className="container">
              <h1 className="site-title">Campus AV & Equipment Loans</h1>
              <NavBar />
            </div>
          </header>

          <main className="container">
            {children}
          </main>

          <footer className="site-footer">
            Equipment Depot &middot; Facilities Office
          </footer>
        </SessionWrapper>
      </body>
    </html>
  );
}