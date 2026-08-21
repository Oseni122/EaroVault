import { Link } from "react-router-dom";

function Navbar() {
  return (
    <header className="ev-navbar">

      {/* BRAND */}
      <Link to="/" className="ev-navbar-brand">

        <div className="ev-brand-mark">
          E
        </div>

        <div className="ev-brand-text">
          <span className="ev-brand-name">
            EaroVault
          </span>

          <span className="ev-brand-tagline">
            Decentralized Finance
          </span>
        </div>

      </Link>


      {/* NAVIGATION */}
      <nav className="ev-nav-links">

        <Link
          to="/"
          className="ev-nav-link"
        >
          Dashboard
        </Link>

        <Link
          to="/swap"
          className="ev-nav-link"
        >
          MiniSwap
        </Link>

        <Link
          to="/liquidity"
          className="ev-nav-link"
        >
          Liquidity
        </Link>

        <Link
          to="/vault"
          className="ev-nav-link"
        >
          Vault
        </Link>

        <Link
          to="/nft"
          className="ev-nav-link"
        >
          NFT
        </Link>

        <Link
          to="/history"
          className="ev-nav-link"
        >
          History
        </Link>

      </nav>


      {/* WALLET */}
      <button className="ev-connect-wallet">
        <span className="ev-wallet-icon">
          ◉
        </span>

        Connect Wallet
      </button>

    </header>
  );
}

export default Navbar;