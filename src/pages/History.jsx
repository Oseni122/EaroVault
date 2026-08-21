import { useEffect, useState } from "react";

import {
  getTransactionHistory,
  getCurrentWallet,
  shortenAddress,
} from "../utils/web";


// ============================================================
//                    HISTORY PAGE
// ============================================================

export default function History() {

  const [history, setHistory] = useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [wallet, setWallet] =
    useState(null);

  const [filter, setFilter] =
    useState("all");


  // ============================================================
  //                    LOAD HISTORY
  // ============================================================

  const loadHistory = async () => {

    try {

      setLoading(true);
      setError("");

      const currentWallet =
        await getCurrentWallet();


      // --------------------------------------------------------
      // WALLET NOT CONNECTED
      // --------------------------------------------------------

      if (!currentWallet) {

        setWallet(null);
        setHistory([]);

        return;
      }


      setWallet(currentWallet);


      // --------------------------------------------------------
      // GET BLOCKCHAIN HISTORY
      // --------------------------------------------------------

      const transactions =
        await getTransactionHistory();


      setHistory(
        Array.isArray(transactions)
          ? transactions
          : []
      );

    }

    catch (err) {

      console.error(
        "Failed to load transaction history:",
        err
      );

      setError(
        err?.message ||
        "Failed to load transaction history."
      );

      setHistory([]);

    }

    finally {

      setLoading(false);

    }

  };


  // ============================================================
  //                    INITIAL LOAD
  // ============================================================

  useEffect(() => {

    loadHistory();

  }, []);


  // ============================================================
  //                    METAMASK EVENTS
  // ============================================================

  useEffect(() => {

    if (!window.ethereum) {
      return;
    }


    const handleAccountsChanged = () => {

      setFilter("all");

      loadHistory();

    };


    const handleChainChanged = () => {

      setFilter("all");

      loadHistory();

    };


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


  // ============================================================
  //                    FILTER HISTORY
  // ============================================================

  const filteredHistory =
    history.filter((item) => {

      if (filter === "all") {
        return true;
      }


      if (filter === "swap") {

        return item.category === "swap";

      }


      if (filter === "liquidity") {

        return item.category === "liquidity";

      }


      if (filter === "vault") {

        return item.category === "vault";

      }


      return true;

    });


  // ============================================================
  //                    TRANSACTION COUNTS
  // ============================================================

  const totalTransactions =
    history.length;


  const swapCount =
    history.filter(
      (item) =>
        item.category === "swap"
    ).length;


  const liquidityCount =
    history.filter(
      (item) =>
        item.category === "liquidity"
    ).length;


  const vaultCount =
    history.filter(
      (item) =>
        item.category === "vault"
    ).length;


  // ============================================================
  //                    FORMAT DATE
  // ============================================================

  const formatDate = (date) => {

    if (!date) {
      return "-";
    }


    const transactionDate =
      date instanceof Date
        ? date
        : new Date(date);


    if (
      Number.isNaN(
        transactionDate.getTime()
      )
    ) {

      return "-";

    }


    return transactionDate.toLocaleString(
      "en-US",
      {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }
    );

  };


  // ============================================================
  //                    TYPE ICON
  // ============================================================

  const getTypeIcon = (item) => {

    // ----------------------------------------------------------
    // SWAP
    // ----------------------------------------------------------

    if (
      item.category === "swap"
    ) {

      return "⇄";

    }


    // ----------------------------------------------------------
    // LIQUIDITY ADDED
    // ----------------------------------------------------------

    if (
      item.type ===
      "Liquidity Added"
    ) {

      return "+";

    }


    // ----------------------------------------------------------
    // LIQUIDITY REMOVED
    // ----------------------------------------------------------

    if (
      item.type ===
      "Liquidity Removed"
    ) {

      return "−";

    }


    // ----------------------------------------------------------
    // VAULT DEPOSIT
    // ----------------------------------------------------------

    if (
      item.type ===
      "Vault Deposit" ||
      item.type ===
      "Deposit"
    ) {

      return "↓";

    }


    // ----------------------------------------------------------
    // VAULT WITHDRAW
    // ----------------------------------------------------------

    if (
      item.type ===
      "Vault Withdrawal" ||
      item.type ===
      "Withdrawal" ||
      item.type ===
      "Withdraw"
    ) {

      return "↑";

    }


    return "•";

  };


  // ============================================================
  //                    TYPE CLASS
  // ============================================================

  const getTypeClass = (item) => {

    // SWAP

    if (
      item.category === "swap"
    ) {

      return "swap";

    }


    // LIQUIDITY ADDED

    if (
      item.type ===
      "Liquidity Added"
    ) {

      return "added";

    }


    // LIQUIDITY REMOVED

    if (
      item.type ===
      "Liquidity Removed"
    ) {

      return "removed";

    }


    // VAULT DEPOSIT

    if (
      item.type ===
      "Vault Deposit" ||
      item.type ===
      "Deposit"
    ) {

      return "deposit";

    }


    // VAULT WITHDRAW

    if (
      item.type ===
      "Vault Withdrawal" ||
      item.type ===
      "Withdrawal" ||
      item.type ===
      "Withdraw"
    ) {

      return "withdraw";

    }


    return "default";

  };


  // ============================================================
  //                    CATEGORY LABEL
  // ============================================================

  const getCategoryLabel = (item) => {

    if (
      item.category === "swap"
    ) {

      return "SWAP";

    }


    if (
      item.category === "liquidity"
    ) {

      return "LIQUIDITY";

    }


    if (
      item.category === "vault"
    ) {

      return "VAULT";

    }


    return "TRANSACTION";

  };


  // ============================================================
  //                    OPEN TRANSACTION
  // ============================================================

  const openTransaction = (hash) => {

    if (!hash) {
      return;
    }


    window.open(
      `https://sepolia.etherscan.io/tx/${hash}`,
      "_blank",
      "noopener,noreferrer"
    );

  };


  // ============================================================
  //                    WALLET NOT CONNECTED
  // ============================================================

  if (!wallet && !loading) {

    return (

      <div className="history-page">


        {/* ====================================================
            HEADER
        ==================================================== */}

        <div className="history-header">

          <div className="history-header-content">

            <span className="history-eyebrow">
              EAROVAULT
            </span>

            <h1>
              Transaction History
            </h1>

            <p>
              View your swaps, liquidity
              and vault activity.
            </p>

          </div>

        </div>


        {/* ====================================================
            EMPTY
        ==================================================== */}

        <div className="history-empty">

          <div className="history-empty-icon">
            ⇄
          </div>


          <span className="history-empty-eyebrow">
            WALLET REQUIRED
          </span>


          <h2>
            Wallet Not Connected
          </h2>


          <p>
            Connect your wallet from the
            Dashboard to view your
            transaction history.
          </p>

        </div>

      </div>

    );

  }


  // ============================================================
  //                    PAGE
  // ============================================================

  return (

    <div className="history-page">


      {/* ======================================================
          HEADER
      ====================================================== */}

      <div className="history-header">

        <div className="history-header-content">

          <span className="history-eyebrow">
            EAROVAULT
          </span>

          <h1>
            Transaction History
          </h1>

          <p>
            Track your swaps, liquidity
            and vault activity.
          </p>

        </div>


        {/* REFRESH */}

        <button
          type="button"
          className="history-refresh"
          onClick={loadHistory}
          disabled={loading}
        >

          <span className="history-refresh-icon">
            ↻
          </span>

          {loading
            ? "Loading..."
            : "Refresh"
          }

        </button>

      </div>


      {/* ======================================================
          WALLET
      ====================================================== */}

      {wallet && (

        <div className="history-wallet">

          <div className="history-wallet-info">

            <span>
              Connected Wallet
            </span>

            <strong>
              {shortenAddress(wallet)}
            </strong>

          </div>


          <span className="history-wallet-status">

            <span className="history-status-dot"></span>

            Connected

          </span>

        </div>

      )}


      {/* ======================================================
          STATISTICS
      ====================================================== */}

      <div className="history-stats">


        {/* TOTAL */}

        <div className="history-stat-card">

          <span>
            Total Activity
          </span>

          <strong>
            {totalTransactions}
          </strong>

          <small>
            Transactions
          </small>

        </div>


        {/* SWAPS */}

        <div className="history-stat-card">

          <div className="history-stat-top">

            <span>
              Swaps
            </span>

            <span className="history-stat-icon swap">
              ⇄
            </span>

          </div>

          <strong>
            {swapCount}
          </strong>

          <small>
            Token swaps
          </small>

        </div>


        {/* LIQUIDITY */}

        <div className="history-stat-card">

          <div className="history-stat-top">

            <span>
              Liquidity
            </span>

            <span className="history-stat-icon liquidity">
              +
            </span>

          </div>

          <strong>
            {liquidityCount}
          </strong>

          <small>
            Pool activity
          </small>

        </div>


        {/* VAULT */}

        <div className="history-stat-card">

          <div className="history-stat-top">

            <span>
              Vault
            </span>

            <span className="history-stat-icon vault">
              ↓
            </span>

          </div>

          <strong>
            {vaultCount}
          </strong>

          <small>
            Deposits & withdrawals
          </small>

        </div>

      </div>


      {/* ======================================================
          FILTER BAR
      ====================================================== */}

      <div className="history-toolbar">

        <div className="history-filter-label">
          Activity
        </div>


        <div className="history-filters">


          {/* ALL */}

          <button
            type="button"
            className={
              filter === "all"
                ? "active"
                : ""
            }
            onClick={() =>
              setFilter("all")
            }
          >
            All
          </button>


          {/* SWAPS */}

          <button
            type="button"
            className={
              filter === "swap"
                ? "active"
                : ""
            }
            onClick={() =>
              setFilter("swap")
            }
          >
            Swaps
          </button>


          {/* LIQUIDITY */}

          <button
            type="button"
            className={
              filter === "liquidity"
                ? "active"
                : ""
            }
            onClick={() =>
              setFilter("liquidity")
            }
          >
            Liquidity
          </button>


          {/* VAULT */}

          <button
            type="button"
            className={
              filter === "vault"
                ? "active"
                : ""
            }
            onClick={() =>
              setFilter("vault")
            }
          >
            Vault
          </button>

        </div>


        {/* RESULT COUNT */}

        <span className="history-result-count">

          {filteredHistory.length}

          {" "}

          {filteredHistory.length === 1
            ? "transaction"
            : "transactions"
          }

        </span>

      </div>


      {/* ======================================================
          ERROR
      ====================================================== */}

      {error && (

        <div className="history-error">

          <span className="history-error-icon">
            !
          </span>

          <div>

            <strong>
              Unable to load history
            </strong>

            <p>
              {error}
            </p>

          </div>

        </div>

      )}


      {/* ======================================================
          LOADING
      ====================================================== */}

      {loading ? (

        <div className="history-loading">

          <div className="history-spinner"></div>

          <p>
            Loading transaction history...
          </p>

        </div>

      ) : filteredHistory.length === 0 ? (


        /* ====================================================
           EMPTY
        ==================================================== */

        <div className="history-empty">

          <div className="history-empty-icon">
            ◷
          </div>


          <span className="history-empty-eyebrow">
            {filter === "all"
              ? "NO ACTIVITY"
              : `${filter.toUpperCase()} ACTIVITY`
            }
          </span>


          <h2>
            No Transactions Yet
          </h2>


          <p>

            {filter === "all"

              ? "Your swaps, liquidity and vault transactions will appear here."

              : `Your ${filter} transactions will appear here once you start using EaroVault.`

            }

          </p>

        </div>

      ) : (


        /* ====================================================
           TRANSACTION LIST
        ==================================================== */

        <div className="history-list">


          {filteredHistory.map((item, index) => (

            <div
              className="history-card"
              key={
                item.id ||
                item.transactionHash ||
                index
              }
            >


              {/* ==================================================
                  ICON
              ================================================== */}

              <div
                className={`history-icon ${getTypeClass(item)}`}
              >

                {getTypeIcon(item)}

              </div>


              {/* ==================================================
                  MAIN
              ================================================== */}

              <div className="history-main">


                {/* TITLE */}

                <div className="history-title-row">

                  <div className="history-title-group">

                    <h3>
                      {item.type ||
                        "Transaction"
                      }
                    </h3>


                    <span
                      className={`history-category ${getTypeClass(item)}`}
                    >
                      {getCategoryLabel(item)}
                    </span>

                  </div>


                  <span className="history-status">

                    {item.status ||
                      "Success"
                    }

                  </span>

                </div>


                {/* DESCRIPTION */}

                {item.description && (

                  <p className="history-description">

                    {item.description}

                  </p>

                )}


                {/* ==================================================
                    SWAP AMOUNT
                ================================================== */}

                {item.category === "swap" && (

                  <div className="history-amount swap-amount">

                    <div className="history-token-amount">

                      <strong>
                        {item.amountIn}
                      </strong>

                      <span>
                        {item.tokenIn}
                      </span>

                    </div>


                    <span className="history-amount-arrow">
                      →
                    </span>


                    <div className="history-token-amount">

                      <strong>
                        {item.amountOut}
                      </strong>

                      <span>
                        {item.tokenOut}
                      </span>

                    </div>

                  </div>

                )}


                {/* ==================================================
                    LIQUIDITY
                ================================================== */}

                {item.category === "liquidity" && (

                  <div className="history-amount">

                    <span>
                      {item.amount}
                    </span>

                  </div>

                )}


                {/* ==================================================
                    VAULT
                ================================================== */}

                {item.category === "vault" && (

                  <div className="history-amount">

                    <span>
                      {item.amount ||
                        "—"
                      }
                    </span>

                  </div>

                )}


                {/* DETAILS */}

                {item.details && (

                  <p className="history-details">

                    {item.details}

                  </p>

                )}


                {/* DATE */}

                <div className="history-date">

                  {formatDate(item.date)}

                </div>

              </div>


              {/* ==================================================
                  ACTION
              ================================================== */}

              <div className="history-action">

                <button
                  type="button"
                  onClick={() =>
                    openTransaction(
                      item.transactionHash
                    )
                  }
                  disabled={
                    !item.transactionHash
                  }
                >

                  View

                  <span>
                    ↗
                  </span>

                </button>

              </div>

            </div>

          ))}

        </div>

      )}


      {/* ======================================================
          FOOTER INFORMATION
      ====================================================== */}

      {!loading &&
        history.length > 0 && (

        <div className="history-footer">

          <div className="history-footer-icon">
            ✓
          </div>

          <div>

            <strong>
              Blockchain Activity
            </strong>

            <p>
              Transaction records are associated
              with your connected wallet and can
              be verified on Sepolia Etherscan.
            </p>

          </div>

        </div>

      )}

    </div>

  );

}