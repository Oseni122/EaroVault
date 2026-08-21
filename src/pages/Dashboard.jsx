import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  connectWallet,
  isSepolia,
  getCurrentWallet,
  getEthBalance,
  getTokenBalances,
  switchSepolia,
  shortenAddress,
} from "../utils/web";

import {
  EARO_ADDRESS,
  USDT_ADDRESS,
} from "../Contracts/Contract";


function Dashboard() {

  // =========================================================
  // WALLET
  // =========================================================

  const [wallet, setWallet] = useState(null);
  const [networkCorrect, setNetworkCorrect] = useState(false);

  // =========================================================
  // BALANCES
  // =========================================================

  const [ethBalance, setEthBalance] = useState("0");
  const [earoBalance, setEaroBalance] = useState("0");
  const [usdtBalance, setUsdtBalance] = useState("0");

  // =========================================================
  // UI
  // =========================================================

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");


  // =========================================================
  // CHECK NETWORK
  // =========================================================

  async function checkNetwork() {

    try {

      const correct = await isSepolia();

      setNetworkCorrect(correct);

      return correct;

    } catch (error) {

      console.error("Network error:", error);

      setNetworkCorrect(false);

      return false;

    }

  }


  // =========================================================
  // LOAD WALLET DATA
  // =========================================================

  async function loadWalletData() {

    if (!wallet) return;

    try {

      setLoading(true);
      setErrorMessage("");

      const eth =
        await getEthBalance();

      const earo =
        await getTokenBalances(
          EARO_ADDRESS
        );

      const usdt =
        await getTokenBalances(
          USDT_ADDRESS
        );

      setEthBalance(eth);
      setEaroBalance(earo);
      setUsdtBalance(usdt);

    } catch (error) {

      console.error(
        "Balance error:",
        error
      );

      setErrorMessage(
        "Unable to load your wallet balances."
      );

    } finally {

      setLoading(false);

    }

  }


  // =========================================================
  // CONNECT WALLET
  // =========================================================

  async function handleConnectWallet() {

    try {

      setErrorMessage("");
      setLoading(true);

      const address =
        await connectWallet();

      setWallet(address);

      await checkNetwork();

    } catch (error) {

      console.error(
        "Wallet connection error:",
        error
      );

      setErrorMessage(
        error?.message ||
        "Failed to connect wallet."
      );

    } finally {

      setLoading(false);

    }

  }


  // =========================================================
  // INITIALIZE WALLET
  // =========================================================

  async function initializeWallet() {

    try {

      const address =
        await getCurrentWallet();

      if (address) {

        setWallet(address);

        await checkNetwork();

      }

    } catch (error) {

      console.error(
        "Wallet initialization error:",
        error
      );

    }

  }


  // =========================================================
  // SWITCH NETWORK
  // =========================================================

  async function handleSwitchNetwork() {

    try {

      setErrorMessage("");

      await switchSepolia();

      await checkNetwork();

    } catch (error) {

      console.error(
        "Switch network error:",
        error
      );

      setErrorMessage(
        error?.message ||
        "Failed to switch network."
      );

    }

  }


  // =========================================================
  // COPY WALLET
  // =========================================================

  async function copyWallet() {

    if (!wallet) return;

    try {

      await navigator.clipboard.writeText(
        wallet
      );

    } catch (error) {

      console.error(
        "Copy wallet error:",
        error
      );

    }

  }


  // =========================================================
  // INITIAL PAGE LOAD
  // =========================================================

  useEffect(() => {

    initializeWallet();

  }, []);


  // =========================================================
  // LOAD BALANCES
  // =========================================================

  useEffect(() => {

    if (
      wallet &&
      networkCorrect
    ) {

      loadWalletData();

    }

  }, [
    wallet,
    networkCorrect
  ]);


  // =========================================================
  // METAMASK EVENTS
  // =========================================================

  useEffect(() => {

    if (!window.ethereum) return;


    function handleAccountsChanged(
      accounts
    ) {

      if (
        !accounts ||
        accounts.length === 0
      ) {

        setWallet(null);

        setEthBalance("0");
        setEaroBalance("0");
        setUsdtBalance("0");

        return;

      }

      setWallet(accounts[0]);

    }


    function handleChainChanged() {

      checkNetwork();

    }


    window.ethereum.on(
      "accountsChanged",
      handleAccountsChanged
    );

    window.ethereum.on(
      "chainChanged",
      handleChainChanged
    );


    return () => {

      window.ethereum.removeListener(
        "accountsChanged",
        handleAccountsChanged
      );

      window.ethereum.removeListener(
        "chainChanged",
        handleChainChanged
      );

    };

  }, []);


  // =========================================================
  // NOT CONNECTED
  // =========================================================

  if (!wallet) {

    return (

      <div className="ev-dashboard">

        <section className="ev-welcome">

          <div className="ev-welcome-glow" />

          <div className="ev-eyebrow">
            EaroVault Protocol
          </div>

          <h1>
            Your gateway to
            <span> decentralized finance.</span>
          </h1>

          <p>
            Swap assets, provide liquidity,
            explore the vault and manage your
            Web3 portfolio from one secure interface.
          </p>

          <button
            className="ev-primary-button ev-welcome-button"
            onClick={handleConnectWallet}
            disabled={loading}
          >

            <span>
              {loading
                ? "Connecting..."
                : "Connect Wallet"
              }
            </span>

            <span className="ev-button-arrow">
              →
            </span>

          </button>

          <div className="ev-welcome-meta">

            <span>
              <i />
              Sepolia Network
            </span>

            <span>
              Non-custodial
            </span>

            <span>
              On-chain
            </span>

          </div>

        </section>

        {errorMessage && (

          <div className="ev-alert ev-alert-danger">
            {errorMessage}
          </div>

        )}

      </div>

    );

  }


  // =========================================================
  // DASHBOARD
  // =========================================================

  return (

    <div className="ev-dashboard">


      {/* =====================================================
          ERROR
      ====================================================== */}

      {errorMessage && (

        <div className="ev-alert ev-alert-danger">
          {errorMessage}
        </div>

      )}


      {/* =====================================================
          WRONG NETWORK
      ====================================================== */}

      {!networkCorrect && (

        <section className="ev-network-warning">

          <div className="ev-warning-symbol">
            !
          </div>

          <div>

            <strong>
              Wrong network
            </strong>

            <p>
              Please switch your wallet to
              Sepolia to use EaroVault.
            </p>

          </div>

          <button
            className="ev-warning-button"
            onClick={handleSwitchNetwork}
          >
            Switch to Sepolia
          </button>

        </section>

      )}


      {networkCorrect && (

        <>

          {/* =================================================
              DASHBOARD HEADER
          ================================================= */}

          <section className="ev-dashboard-header">

            <div>

              <div className="ev-eyebrow">
                EaroVault Dashboard
              </div>

              <h1>
                Welcome back.
                <span>
                  {" "}Manage your assets.
                </span>
              </h1>

              <p>
                Monitor your portfolio and
                access the EaroVault protocol.
              </p>

            </div>


            <div className="ev-header-status">

              <div className="ev-network-status">

                <span className="ev-live-dot" />

                <span>
                  Sepolia
                </span>

              </div>


              <button
                className="ev-wallet-address"
                onClick={copyWallet}
                title="Copy wallet address"
              >

                <span>
                  {shortenAddress(wallet)}
                </span>

                <span className="ev-copy-icon">
                  ⧉
                </span>

              </button>

            </div>

          </section>


          {/* =================================================
              PORTFOLIO HERO
          ================================================= */}

          <section className="ev-portfolio">

            <div className="ev-portfolio-glow" />

            <div className="ev-portfolio-main">

              <div className="ev-portfolio-label">

                <span>
                  Total Portfolio
                </span>

                <span className="ev-live-label">
                  LIVE
                </span>

              </div>


              <div className="ev-portfolio-amount">

                <span className="ev-dollar">
                  $
                </span>

                <strong>
                  —
                </strong>

                <small>
                  USD
                </small>

              </div>


              <p className="ev-portfolio-note">
                USD valuation will appear when
                live token price feeds are connected.
              </p>

            </div>


            <div className="ev-portfolio-side">

              <div className="ev-portfolio-stat">

                <span>
                  Network
                </span>

                <strong>
                  Sepolia
                </strong>

              </div>

              <div className="ev-portfolio-stat">

                <span>
                  Wallet status
                </span>

                <strong className="ev-green">
                  ● Connected
                </strong>

              </div>

            </div>


            <div className="ev-portfolio-lines">

              <span />
              <span />
              <span />
              <span />
              <span />
              <span />
              <span />
              <span />

            </div>

          </section>


          {/* =================================================
              ASSETS
          ================================================= */}

          <section className="ev-dashboard-section">

            <div className="ev-section-header">

              <div>

                <div className="ev-section-label">
                  PORTFOLIO
                </div>

                <h2>
                  Your assets
                </h2>

              </div>

              <span className="ev-section-count">
                03 Assets
              </span>

            </div>


            <div className="ev-assets">

              {/* ETH */}

              <article className="ev-asset">

                <div className="ev-asset-header">

                  <div className="ev-token">

                    <div className="ev-token-logo ev-token-eth">
                      Ξ
                    </div>

                    <div>

                      <strong>
                        Ethereum
                      </strong>

                      <span>
                        ETH
                      </span>

                    </div>

                  </div>

                  <span className="ev-token-tag">
                    Native
                  </span>

                </div>


                <div className="ev-asset-value">

                  <strong>
                    {loading
                      ? "..."
                      : ethBalance
                    }
                  </strong>

                  <span>
                    ETH
                  </span>

                </div>


                <div className="ev-asset-footer">

                  <span>
                    Ethereum Network
                  </span>

                  <span>
                    Wallet
                  </span>

                </div>

              </article>


              {/* EARO */}

              <article className="ev-asset ev-asset-earo">

                <div className="ev-asset-header">

                  <div className="ev-token">

                    <div className="ev-token-logo ev-token-earo">
                      E
                    </div>

                    <div>

                      <strong>
                        Earo
                      </strong>

                      <span>
                        EARO
                      </span>

                    </div>

                  </div>

                  <span className="ev-token-tag ev-gold-tag">
                    Protocol
                  </span>

                </div>


                <div className="ev-asset-value">

                  <strong>
                    {loading
                      ? "..."
                      : earoBalance
                    }
                  </strong>

                  <span>
                    EARO
                  </span>

                </div>


                <div className="ev-asset-footer">

                  <span>
                    EaroVault Token
                  </span>

                  <span>
                    ERC-20
                  </span>

                </div>

              </article>


              {/* USDT */}

              <article className="ev-asset">

                <div className="ev-asset-header">

                  <div className="ev-token">

                    <div className="ev-token-logo ev-token-usdt">
                      $
                    </div>

                    <div>

                      <strong>
                        Tether USD
                      </strong>

                      <span>
                        USDT
                      </span>

                    </div>

                  </div>

                  <span className="ev-token-tag">
                    Stablecoin
                  </span>

                </div>


                <div className="ev-asset-value">

                  <strong>
                    {loading
                      ? "..."
                      : usdtBalance
                    }
                  </strong>

                  <span>
                    USDT
                  </span>

                </div>


                <div className="ev-asset-footer">

                  <span>
                    USD Stablecoin
                  </span>

                  <span>
                    ERC-20
                  </span>

                </div>

              </article>

            </div>

          </section>


          {/* =================================================
              ACTIONS
          ================================================= */}

          <section className="ev-dashboard-section">

            <div className="ev-section-header">

              <div>

                <div className="ev-section-label">
                  PROTOCOL
                </div>

                <h2>
                  Explore EaroVault
                </h2>

              </div>

            </div>


            <div className="ev-product-grid">


              {/* MINISWAP */}

              <Link
                to="/swap"
                className="ev-product-card ev-product-swap"
              >

                <div className="ev-product-icon">
                  ⇄
                </div>

                <div className="ev-product-content">

                  <span>
                    TRADE
                  </span>

                  <h3>
                    MiniSwap
                  </h3>

                  <p>
                    Exchange ETH, EARO and
                    USDT directly on-chain.
                  </p>

                </div>

                <div className="ev-product-arrow">
                  →
                </div>

              </Link>


              {/* LIQUIDITY */}

              <Link
                to="/liquidity"
                className="ev-product-card"
              >

                <div className="ev-product-icon">
                  ◈
                </div>

                <div className="ev-product-content">

                  <span>
                    LIQUIDITY
                  </span>

                  <h3>
                    Liquidity
                  </h3>

                  <p>
                    Provide liquidity and interact
                    with EaroVault pools.
                  </p>

                </div>

                <div className="ev-product-arrow">
                  →
                </div>

              </Link>


              {/* VAULT */}

              <Link
                to="/vault"
                className="ev-product-card"
              >

                <div className="ev-product-icon">
                  ◇
                </div>

                <div className="ev-product-content">

                  <span>
                    EARN
                  </span>

                  <h3>
                    Vault
                  </h3>

                  <p>
                    Explore the EaroVault ecosystem
                    and manage your positions.
                  </p>

                </div>

                <div className="ev-product-arrow">
                  →
                </div>

              </Link>


              {/* HISTORY */}

              <Link
                to="/history"
                className="ev-product-card"
              >

                <div className="ev-product-icon">
                  ◷
                </div>

                <div className="ev-product-content">

                  <span>
                    ACTIVITY
                  </span>

                  <h3>
                    History
                  </h3>

                  <p>
                    Review your previous blockchain
                    transactions and activity.
                  </p>

                </div>

                <div className="ev-product-arrow">
                  →
                </div>

              </Link>

            </div>

          </section>


          {/* =================================================
              WALLET + PROTOCOL
          ================================================= */}

          <section className="ev-bottom-grid">


            {/* WALLET */}

            <div className="ev-info-card">

              <div className="ev-info-card-header">

                <div>

                  <span>
                    WALLET
                  </span>

                  <h3>
                    Connected wallet
                  </h3>

                </div>

                <div className="ev-connected-badge">

                  <i />

                  Connected

                </div>

              </div>


              <div className="ev-address-box">

                <span>
                  Wallet address
                </span>

                <strong>
                  {shortenAddress(wallet)}
                </strong>

                <button
                  onClick={copyWallet}
                >
                  Copy
                </button>

              </div>


              <div className="ev-info-row">

                <span>
                  Network
                </span>

                <strong>
                  Sepolia
                </strong>

              </div>


              <div className="ev-info-row">

                <span>
                  Wallet status
                </span>

                <strong className="ev-green">
                  Active
                </strong>

              </div>

            </div>


            {/* PROTOCOL */}

            <div className="ev-info-card">

              <div className="ev-info-card-header">

                <div>

                  <span>
                    PROTOCOL
                  </span>

                  <h3>
                    EaroVault status
                  </h3>

                </div>

                <div className="ev-live-pill">
                  LIVE
                </div>

              </div>


              <div className="ev-protocol-stat">

                <div className="ev-protocol-icon">
                  ◉
                </div>

                <div>

                  <strong>
                    EaroVault
                  </strong>

                  <span>
                    Decentralized protocol
                  </span>

                </div>

                <span className="ev-status-online">
                  Operational
                </span>

              </div>


              <div className="ev-protocol-stat">

                <div className="ev-protocol-icon">
                  ◈
                </div>

                <div>

                  <strong>
                    MiniSwap
                  </strong>

                  <span>
                    Token exchange
                  </span>

                </div>

                <span className="ev-status-online">
                  Operational
                </span>

              </div>


              <div className="ev-protocol-stat">

                <div className="ev-protocol-icon">
                  ◇
                </div>

                <div>

                  <strong>
                    Liquidity
                  </strong>

                  <span>
                    Pool management
                  </span>

                </div>

                <span className="ev-status-online">
                  Operational
                </span>

              </div>

            </div>

          </section>


          {/* =================================================
              FOOTER MESSAGE
          ================================================= */}

          <div className="ev-dashboard-footer">

            <span>
              EaroVault
            </span>

            <span>
              Built for decentralized finance
            </span>

            <span>
              Sepolia Testnet
            </span>

          </div>

        </>

      )}

    </div>

  );

}


export default Dashboard;