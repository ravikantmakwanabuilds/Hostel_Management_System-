import { useState } from "react";
import "./login.css";

export default function LoginPage({ onSubmit, error, loading }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(email, password);
  };

  return (
    <div className="lp">
      <section className="lp-left">
        <div className="lp-left-content">
          <div className="lp-brand">
            <div className="lp-logo">S</div>
            <div>
              <h2>Shaktikrupa Residency</h2>
              <span>Hostel Management Portal</span>
            </div>
          </div>

          <div>
            <h1>
              Your Home Away <br /> From Home
            </h1>
            <p className="lp-sub">
              Manage rooms, students, fees and complaints in one secure place.
            </p>
            <ul className="lp-features">
              <li>🛏️ Smart room allocation</li>
              <li>💳 Easy fee tracking</li>
              <li>📣 Quick complaint resolution</li>
            </ul>
          </div>

          <div className="lp-owner">
            <img src="/raviraj.jpg" alt="Raviraj" />
            <div>
              <strong>Raviraj Makwana </strong>
              <span>Owner &amp; Founder</span>
            </div>
          </div>
        </div>
      </section>

      <section className="lp-right">
        <form className="lp-form" onSubmit={handleSubmit}>
          <p className="lp-eyebrow">WELCOME BACK</p>
          <h2>Sign in to your account</h2>
          <p className="lp-muted">Enter your credentials to access the portal.</p>

          <label>Email address</label>
          <input
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label>Password</label>
          <div className="lp-pass">
            <input
              type={show ? "text" : "password"}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button type="button" onClick={() => setShow(!show)}>
              {show ? "Hide" : "Show"}
            </button>
          </div>

          {error && <div className="lp-error">{error}</div>}

          <button className="lp-submit" type="submit" disabled={loading}>
            {loading ? "Signing in..." : "Sign in securely"}
          </button>

          <p className="lp-footer">
            © 2026 Shaktikrupa Residency • Managed by Raviraj Makwana
          </p>
        </form>
      </section>
    </div>
  );
}