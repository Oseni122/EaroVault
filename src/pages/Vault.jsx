
import { useEffect, useState } from "react";

import {
  getCurrentWallet,

  getUserVaultBalances,
  getVaultStats,
  depositEARO,
  depositUSDT,
  withdrawEARO,
  withdrawUSDT
} from "../utils/web";


// =============================================================
//                         VAULT PAGE
// =============================================================

export default function Vault() {

  // ===========================================================
  //                         STATE
  // ===========================================================

  const [wallet, setWallet] = useState(null);

  // Wallet balances
  const [walletEaroBalance, setWalletEaroBalance] = useState("0");
  const [walletUsdtBalance, setWalletUsdtBalance] = useState("0");

  // User vault balances
  const [earoBalance, setEaroBalance] = useState("0");
  const [usdtBalance, setUsdtBalance] = useState("0");

  // Total vault balances
  const [totalEARO, setTotalEARO] = useState("0");
  const [totalUSDT, setTotalUSDT] = useState("0");

  // Selected token
  const [selectedToken, setSelectedToken] = useState("EARO");

  // Amount
  const [amount, setAmount] = useState("");

  // Deposit / Withdraw
  const [action, setAction] = useState("deposit");

  // UI
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");


  // ===========================================================
  //                       LOAD VAULT DATA
  // ===========================================================

  async function loadVault() {

    try {

      setError("");

      const currentWallet =
        await getCurrentWallet();

      setWallet(currentWallet);


      // ---------------------------------------------------------
      // No wallet connected
      // ---------------------------------------------------------

      if (!currentWallet) {

        setWalletEaroBalance("0");
        setWalletUsdtBalance("0");

        setEaroBalance("0");
        setUsdtBalance("0");

        setTotalEARO("0");
        setTotalUSDT("0");

        return;
      }


      // ---------------------------------------------------------
      // Load wallet token balances
      // ---------------------------------------------------------

      try {

        const walletBalances =
          await getWalletTokenBalances(
            currentWallet
          );

        setWalletEaroBalance(
          walletBalances?.earo ?? "0"
        );

        setWalletUsdtBalance(
          walletBalances?.usdt ?? "0"
        );

      } catch (walletError) {

        console.warn(
          "Unable to load wallet token balances:",
          walletError
        );

        setWalletEaroBalance("0");
        setWalletUsdtBalance("0");
      }


      // ---------------------------------------------------------
      // Load user's vault balances
      // ---------------------------------------------------------

      const balances =
        await getUserVaultBalances();

      setEaroBalance(
        balances?.earo ?? "0"
      );

      setUsdtBalance(
        balances?.usdt ?? "0"
      );


      // ---------------------------------------------------------
      // Load total vault balances
      // ---------------------------------------------------------

      const stats =
        await getVaultStats();

      setTotalEARO(
        stats?.totalEARO ?? "0"
      );

      setTotalUSDT(
        stats?.totalUSDT ?? "0"
      );

    } catch (err) {

      console.error(
        "Vault loading error:",
        err
      );

      setError(
        err?.reason ||
        err?.shortMessage ||
        err?.message ||
        "Unable to load vault."
      );
    }
  }


  // ===========================================================
  //                       INITIAL LOAD
  // ===========================================================

  useEffect(() => {

    loadVault();

  }, []);


  // ===========================================================
  //                    WALLET ACCOUNT CHANGES
  // ===========================================================

  useEffect(() => {

    if (!window.ethereum) {
      return;
    }

    const handleAccountsChanged = () => {

      setAmount("");
      setMessage("");
      setError("");

      loadVault();
    };

    window.ethereum.on(
      "accountsChanged",
      handleAccountsChanged
    );

    return () => {

      window.ethereum.removeListener(
        "accountsChanged",
        handleAccountsChanged
      );
    };

  }, []);


  // ===========================================================
  //                       FORMAT NUMBER
  // ===========================================================

  function formatNumber(value) {

    const number =
      Number(value);

    if (!Number.isFinite(number)) {
      return "0";
    }

    return number.toLocaleString(
      undefined,
      {
        maximumFractionDigits: 4
      }
    );
  }


  // ===========================================================
  //                       SHORT ADDRESS
  // ===========================================================

  function shortenAddress(address) {

    if (!address) {
      return "";
    }

    return `${address.slice(
      0,
      6
    )}...${address.slice(-4)}`;
  }


  // ===========================================================
  //                    GET DISPLAY BALANCE
  // ===========================================================

  function getSelectedBalance() {

    // Deposit = wallet balance

    if (action === "deposit") {

      if (selectedToken === "EARO") {
        return walletEaroBalance;
      }

      return walletUsdtBalance;
    }


    // Withdraw = vault balance

    if (selectedToken === "EARO") {
      return earoBalance;
    }

    return usdtBalance;
  }


  // ===========================================================
  //                     GET VAULT BALANCE
  // ===========================================================

  function getSelectedVaultBalance() {

    if (selectedToken === "EARO") {
      return earoBalance;
    }

    return usdtBalance;
  }


  // ===========================================================
  //                     GET WALLET BALANCE
  // ===========================================================

  function getSelectedWalletBalance() {

    if (selectedToken === "EARO") {
      return walletEaroBalance;
    }

    return walletUsdtBalance;
  }


  // ===========================================================
  //                       HANDLE ACTION
  // ===========================================================

  async function handleAction() {

    try {

      setError("");
      setMessage("");


      // -------------------------------------------------------
      // Check wallet
      // -------------------------------------------------------

      if (!wallet) {

        setError(
          "Please connect your wallet first."
        );

        return;
      }


      // -------------------------------------------------------
      // Check amount
      // -------------------------------------------------------

      if (!amount) {

        setError(
          "Please enter an amount."
        );

        return;
      }


      const numericAmount =
        Number(amount);


      if (
        !Number.isFinite(
          numericAmount
        ) ||
        numericAmount <= 0
      ) {

        setError(
          "Enter a valid amount."
        );

        return;
      }


      // -------------------------------------------------------
      // Check balance
      // -------------------------------------------------------

      const availableBalance =
        Number(
          getSelectedBalance()
        );


      if (
        numericAmount >
        availableBalance
      ) {

        if (action === "deposit") {

          setError(
            `Insufficient ${selectedToken} wallet balance.`
          );

        } else {

          setError(
            `Insufficient ${selectedToken} vault balance.`
          );
        }

        return;
      }


      // -------------------------------------------------------
      // Start transaction
      // -------------------------------------------------------

      setLoading(true);


      // =======================================================
      //                         DEPOSIT
      // =======================================================

      if (action === "deposit") {

        setMessage(
          `Preparing ${selectedToken} deposit...`
        );


        // EARO

        if (selectedToken === "EARO") {

          await depositEARO(
            amount
          );

        }

        // USDT

        else {

          await depositUSDT(
            amount
          );
        }


        setMessage(
          `${selectedToken} deposited successfully.`
        );
      }


      // =======================================================
      //                        WITHDRAW
      // =======================================================

      else {

        setMessage(
          `Preparing ${selectedToken} withdrawal...`
        );


        // EARO

        if (selectedToken === "EARO") {

          await withdrawEARO(
            amount
          );

        }

        // USDT

        else {

          await withdrawUSDT(
            amount
          );
        }


        setMessage(
          `${selectedToken} withdrawn successfully.`
        );
      }


      // -------------------------------------------------------
      // Clear amount
      // -------------------------------------------------------

      setAmount("");


      // -------------------------------------------------------
      // Reload balances
      // -------------------------------------------------------

      await loadVault();

    } catch (err) {

      console.error(
        "Vault transaction error:",
        err
      );


      // MetaMask rejected

      if (
        err?.code === 4001 ||
        err?.code === "ACTION_REJECTED"
      ) {

        setError(
          "Transaction rejected in MetaMask."
        );

      } else {

        setError(
          err?.reason ||
          err?.shortMessage ||
          err?.message ||
          "Transaction failed."
        );
      }

    } finally {

      setLoading(false);
    }
  }


  // ===========================================================
  //                           UI
  // ===========================================================

  return (

    <div className="vault-page">


      {/* =====================================================
                            HEADER
      ===================================================== */}

      <div className="vault-header">

        <div className="vault-header-content">

          <span className="vault-eyebrow">
            EAROVAULT
          </span>

          <h1>
            Vault
          </h1>

          <p>
            Securely deposit, manage and
            withdraw your EARO and USDT.
          </p>

        </div>


        {wallet && (

          <div className="vault-wallet">

            <span className="vault-wallet-label">
              Connected Wallet
            </span>

            <strong>
              {shortenAddress(wallet)}
            </strong>

          </div>

        )}

      </div>


      {/* =====================================================
                       ERROR MESSAGE
      ===================================================== */}

      {error && (

        <div className="vault-message error">

          <span className="vault-message-icon">
            !
          </span>

          <div>

            <strong>
              Transaction Error
            </strong>

            <p>
              {error}
            </p>

          </div>

        </div>

      )}


      {/* =====================================================
                      SUCCESS MESSAGE
      ===================================================== */}

      {message && (

        <div className="vault-message success">

          <span className="vault-message-icon">
            ✓
          </span>

          <div>

            <strong>
              Success
            </strong>

            <p>
              {message}
            </p>

          </div>

        </div>

      )}


      {/* =====================================================
                        VAULT STATS
      ===================================================== */}

      <div className="vault-stats">


        {/* MY EARO */}

        <div className="vault-stat-card">

          <div className="vault-stat-top">

            <span>
              My EARO
            </span>

            <span className="vault-token-badge">
              EARO
            </span>

          </div>

          <strong>
            {formatNumber(
              earoBalance
            )}
          </strong>

          <small>
            Deposited in Vault
          </small>

        </div>


        {/* MY USDT */}

        <div className="vault-stat-card">

          <div className="vault-stat-top">

            <span>
              My USDT
            </span>

            <span className="vault-token-badge">
              USDT
            </span>

          </div>

          <strong>
            {formatNumber(
              usdtBalance
            )}
          </strong>

          <small>
            Deposited in Vault
          </small>

        </div>


        {/* TOTAL EARO */}

        <div className="vault-stat-card">

          <div className="vault-stat-top">

            <span>
              Total EARO
            </span>

            <span className="vault-stat-label">
              VAULT
            </span>

          </div>

          <strong>
            {formatNumber(
              totalEARO
            )}
          </strong>

          <small>
            Total EARO held by Vault
          </small>

        </div>


        {/* TOTAL USDT */}

        <div className="vault-stat-card">

          <div className="vault-stat-top">

            <span>
              Total USDT
            </span>

            <span className="vault-stat-label">
              VAULT
            </span>

          </div>

          <strong>
            {formatNumber(
              totalUSDT
            )}
          </strong>

          <small>
            Total USDT held by Vault
          </small>

        </div>

      </div>


      {/* =====================================================
                       MAIN VAULT AREA
      ===================================================== */}

      <div className="vault-main">


        {/* ===================================================
                         VAULT ACTION CARD
        =================================================== */}

        <div className="vault-card">


          {/* CARD HEADER */}

          <div className="vault-card-header">

            <div>

              <span className="vault-card-eyebrow">
                ASSET MANAGEMENT
              </span>

              <h2>
                {action === "deposit"
                  ? "Deposit Assets"
                  : "Withdraw Assets"
                }
              </h2>

              <p>
                {action === "deposit"
                  ? "Move tokens from your wallet into the Vault."
                  : "Move your deposited tokens back to your wallet."
                }
              </p>

            </div>

          </div>


          {/* =================================================
                         ACTION SWITCH
          ================================================= */}

          <div className="vault-tabs">

            <button
              type="button"
              className={
                action === "deposit"
                  ? "active"
                  : ""
              }
              onClick={() => {

                setAction("deposit");
                setAmount("");
                setError("");
                setMessage("");

              }}
            >

              <span className="vault-tab-icon">
                ↓
              </span>

              Deposit

            </button>


            <button
              type="button"
              className={
                action === "withdraw"
                  ? "active"
                  : ""
              }
              onClick={() => {

                setAction("withdraw");
                setAmount("");
                setError("");
                setMessage("");

              }}
            >

              <span className="vault-tab-icon">
                ↑
              </span>

              Withdraw

            </button>

          </div>


          {/* =================================================
                         TOKEN SELECTOR
          ================================================= */}

          <div className="vault-field">

            <label>
              Select Token
            </label>

            <div className="vault-token-select">

              <select
                value={selectedToken}
                onChange={(e) => {

                  setSelectedToken(
                    e.target.value
                  );

                  setAmount("");
                  setError("");
                  setMessage("");

                }}
              >

                <option value="EARO">
                  EARO
                </option>

                <option value="USDT">
                  USDT
                </option>

              </select>

              <span className="vault-select-badge">
                {selectedToken}
              </span>

            </div>

          </div>


          {/* =================================================
                            BALANCE
          ================================================= */}

          <div className="vault-balance-panel">

            <div>

              <span>
                {action === "deposit"
                  ? "Wallet Balance"
                  : "Vault Balance"
                }
              </span>

              <strong>
                {formatNumber(
                  getSelectedBalance()
                )}{" "}
                {selectedToken}
              </strong>

            </div>

            <div>

              <span>
                {action === "deposit"
                  ? "In Vault"
                  : "In Wallet"
                }
              </span>

              <strong>

                {action === "deposit"
                  ? formatNumber(
                      getSelectedVaultBalance()
                    )
                  : formatNumber(
                      getSelectedWalletBalance()
                    )
                }{" "}

                {selectedToken}

              </strong>

            </div>

          </div>


          {/* =================================================
                            AMOUNT
          ================================================= */}

          <div className="vault-field">

            <div className="amount-label">

              <label>
                Amount
              </label>

              <span>
                Available:{" "}
                {formatNumber(
                  getSelectedBalance()
                )}{" "}
                {selectedToken}
              </span>

            </div>


            <div className="amount-input">

              <input
                type="number"
                min="0"
                step="any"
                placeholder="0.00"
                value={amount}
                onChange={(e) => {

                  setAmount(
                    e.target.value
                  );

                  setError("");

                }}
              />

              <span>
                {selectedToken}
              </span>

            </div>

          </div>


          {/* =================================================
                            MAX
          ================================================= */}

          <div className="vault-max-row">

            <button
              type="button"
              className="max-button"
              onClick={() => {

                setAmount(
                  getSelectedBalance()
                );

              }}
            >
              MAX
            </button>

          </div>


          {/* =================================================
                         ACTION BUTTON
          ================================================= */}

          <button
            type="button"
            className="vault-action-button"
            onClick={handleAction}
            disabled={
              loading ||
              !wallet
            }
          >

            {loading

              ? "Processing..."

              : action === "deposit"

                ? `Deposit ${selectedToken}`

                : `Withdraw ${selectedToken}`

            }

          </button>


          {/* =================================================
                       WALLET NOTICE
          ================================================= */}

          {!wallet && (

            <div className="vault-notice">

              <span>
                ⓘ
              </span>

              <p>
                Connect your wallet from the
                Dashboard to use the Vault.
              </p>

            </div>

          )}


          {/* TRANSACTION NOTICE */}

          {wallet && (

            <div className="vault-security-note">

              <span>
                🔒
              </span>

              <p>
                Transactions require confirmation
                in your connected wallet.
              </p>

            </div>

          )}

        </div>


        {/* ===================================================
                        SIDE INFORMATION
        =================================================== */}

        <div className="vault-side-card">

          <span className="vault-card-eyebrow">
            YOUR POSITION
          </span>

          <h2>
            Vault Overview
          </h2>

          <p>
            Manage your deposited assets and
            monitor your available balances.
          </p>


          {/* EARO */}

          <div className="vault-side-balance">

            <div>

              <span>
                EARO
              </span>

              <small>
                Vault Balance
              </small>

            </div>

            <strong>
              {formatNumber(
                earoBalance
              )}
            </strong>

          </div>


          {/* USDT */}

          <div className="vault-side-balance">

            <div>

              <span>
                USDT
              </span>

              <small>
                Vault Balance
              </small>

            </div>

            <strong>
              {formatNumber(
                usdtBalance
              )}
            </strong>

          </div>


          {/* WALLET */}

          <div className="vault-side-wallet">

            <span>
              Wallet
            </span>

            <strong>
              {wallet
                ? shortenAddress(wallet)
                : "Not connected"
              }
            </strong>

          </div>

        </div>

      </div>


      {/* =====================================================
                         INFORMATION
      ===================================================== */}

      <div className="vault-info">

        <div className="vault-info-header">

          <span className="vault-card-eyebrow">
            VAULT GUIDE
          </span>

          <h2>
            How the Vault works
          </h2>

          <p>
            A simple way to securely manage
            your EARO and USDT inside EaroVault.
          </p>

        </div>


        <div className="vault-info-grid">


          {/* 01 */}

          <div className="vault-info-item">

            <span className="vault-info-number">
              01
            </span>

            <h3>
              Deposit
            </h3>

            <p>
              Select EARO or USDT, enter the
              amount and confirm the transaction
              in your wallet.
            </p>

          </div>


          {/* 02 */}

          <div className="vault-info-item">

            <span className="vault-info-number">
              02
            </span>

            <h3>
              Secure Balance
            </h3>

            <p>
              Your deposited tokens are tracked
              by the Vault against your connected
              wallet address.
            </p>

          </div>


          {/* 03 */}

          <div className="vault-info-item">

            <span className="vault-info-number">
              03
            </span>

            <h3>
              Withdraw
            </h3>

            <p>
              Choose the asset and amount you
              want to withdraw, then confirm the
              transaction.
            </p>

          </div>

        </div>

      </div>


      {/* =====================================================
                         FOOTER NOTE
      ===================================================== */}

      <div className="vault-footer-note">

        <span>
          EaroVault
        </span>

        <p>
          Always verify the selected token,
          amount and transaction details before
          confirming in your wallet.
        </p>

      </div>

    </div>
  );
}