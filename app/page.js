import Link from "next/link";

export default function HomePage()
{
  return (
    <div>
      <div className="card">
        <h2>Borrow campus equipment</h2>
        <p>Staff and faculty can borrow AV gear, laptop carts and other equipment
           for classes, events and meetings. No account is needed to make a request.</p>
        <Link href="/request"><button>Request Equipment</button></Link>
      </div>

      <h2>How it works</h2>
      <div className="card-grid">
        <div className="card">
          <h3>1. Browse</h3>
          <p>See what you can borrow on the <Link href="/equipment">equipment list</Link>.</p>
        </div>
        <div className="card">
          <h3>2. Request</h3>
          <p><Link href="/request">Submit a request</Link> and get a tracking code.</p>
        </div>
        <div className="card">
          <h3>3. Check status</h3>
          <p>Use your code to <Link href="/status">check your request</Link> at any time.</p>
        </div>
        <div className="card">
          <h3>4. Pick up and return</h3>
          <p>Once it's approved, pick the item up at the Equipment Depot and return it by the end date.</p>
        </div>
      </div>
    </div>
  );
}