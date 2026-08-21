import { useEffect, useState } from "react";

import {
  EARO_ADDRESS,
  USDT_ADDRESS,
} from "../Contracts/Contract";

import {
  getCurrentWallet,
  getEthBalance,
  getTokenBalances,
  getPoolReserves,
  getVaultContract,
  swapETHForEARO,
  swapEAROForETH,
  swapEAROForUSDT,
  swapUSDTForEARO,
} from "../utils/web";


// =========================================================
// TOKEN CONFIGURATION
// =========================================================

const TOKENS = {
  ETH: {
    symbol: "ETH",
    address: null,
    decimals: 18,
  },

  EARO: {
    symbol: "EARO",
    address: EARO_ADDRESS,
    decimals: 18,
  },

  USDT: {
    symbol: "USDT",
    address: USDT_ADDRESS,
    decimals: 6,
  },
};


// =========================================================
// MINI SWAP
// =========================================================

function MiniSwap() {

  // =========================================================
  // WALLET
  // =========================================================

  const [wallet, setWallet] = useState(null);


  // =========================================================
  // TOKENS
  // =========================================================

  const [fromToken, setFromToken] =
    useState("EARO");

  const [toToken, setToToken] =
    useState("USDT");


  // =========================================================
  // AMOUNTS
  // =========================================================

  const [amountIn, setAmountIn] =
    useState("");

  const [amountOut, setAmountOut] =
    useState("0");


  // =========================================================
  // BALANCES
  // =========================================================

  const [fromBalance, setFromBalance] =
    useState("0");

  const [toBalance, setToBalance] =
    useState("0");


  // =========================================================
  // SLIPPAGE
  // =========================================================

  const [slippage, setSlippage] =
    useState("0.5");


  // =========================================================
  // UI STATE
  // =========================================================

  const [loading, setLoading] =
    useState(false);

  const [loadingQuote, setLoadingQuote] =
    useState(false);

  const [errorMessage, setErrorMessage] =
    useState("");

  const [status, setStatus] =
    useState("");


  // =========================================================
  // INITIALIZE WALLET
  // =========================================================

  async function initialize() {

    try {

      const address =
        await getCurrentWallet();

      setWallet(address);

    } catch (error) {

      console.error(
        "Wallet initialization error:",
        error
      );

    }

  }


  // =========================================================
  // LOAD BALANCES
  // =========================================================

  async function loadBalances() {

    if (!wallet) {
      return;
    }

    try {

      setErrorMessage("");


      // -----------------------------------------------------
      // FROM BALANCE
      // -----------------------------------------------------

      if (fromToken === "ETH") {

        const balance =
          await getEthBalance();

        setFromBalance(balance);

      } else {

        const balance =
          await getTokenBalances(
            TOKENS[fromToken].address
          );

        setFromBalance(balance);

      }


      // -----------------------------------------------------
      // TO BALANCE
      // -----------------------------------------------------

      if (toToken === "ETH") {

        const balance =
          await getEthBalance();

        setToBalance(balance);

      } else {

        const balance =
          await getTokenBalances(
            TOKENS[toToken].address
          );

        setToBalance(balance);

      }

    } catch (error) {

      console.error(
        "Balance error:",
        error
      );

      setErrorMessage(
        error?.reason ||
        error?.shortMessage ||
        error?.message ||
        "Failed to load balances."
      );

    }

  }


  // =========================================================
  // GET RESERVES FOR CURRENT PAIR
  // =========================================================

  async function getReservesForPair() {

    const reserves =
      await getPoolReserves();


    // -------------------------------------------------------
    // EARO → USDT
    // -------------------------------------------------------

    if (
      fromToken === "EARO" &&
      toToken === "USDT"
    ) {

      return {

        reserveIn: reserves[0],

        reserveOut: reserves[1],

      };

    }


    // -------------------------------------------------------
    // USDT → EARO
    // -------------------------------------------------------

    if (
      fromToken === "USDT" &&
      toToken === "EARO"
    ) {

      return {

        reserveIn: reserves[1],

        reserveOut: reserves[0],

      };

    }


    // -------------------------------------------------------
    // ETH → EARO
    // -------------------------------------------------------

    if (
      fromToken === "ETH" &&
      toToken === "EARO"
    ) {

      return {

        reserveIn: reserves[4],

        reserveOut: reserves[3],

      };

    }


    // -------------------------------------------------------
    // EARO → ETH
    // -------------------------------------------------------

    if (
      fromToken === "EARO" &&
      toToken === "ETH"
    ) {

      return {

        reserveIn: reserves[3],

        reserveOut: reserves[4],

      };

    }


    throw new Error(
      "Unsupported token pair."
    );

  }


  // =========================================================
  // LOAD SWAP QUOTE
  // =========================================================

  async function loadQuote() {

    if (
      !amountIn ||
      Number(amountIn) <= 0
    ) {

      setAmountOut("0");

      return;

    }


    try {

      setLoadingQuote(true);

      setErrorMessage("");


      // =====================================================
      // GET RESERVES
      // =====================================================

      const {
        reserveIn,
        reserveOut
      } =
        await getReservesForPair();


      // =====================================================
      // CHECK LIQUIDITY
      // =====================================================

      if (
        reserveIn === 0n ||
        reserveOut === 0n
      ) {

        setAmountOut("0");

        setErrorMessage(
          "There is no liquidity for this pair."
        );

        return;

      }


      // =====================================================
      // IMPORT ETHERS
      // =====================================================

      const {
        ethers
      } =
        await import("ethers");


      // =====================================================
      // CONVERT INPUT TO RAW UNITS
      // =====================================================

      const amountInRaw =
        ethers.parseUnits(
          amountIn.toString(),
          TOKENS[fromToken].decimals
        );


      // =====================================================
      // GET VAULT CONTRACT
      //
      // IMPORTANT:
      // ONLY getVaultContract() IS USED.
      // THERE IS NO getSwapContract().
      // =====================================================

      const contract =
        await getVaultContract();


      // =====================================================
      // GET AMOUNT OUT
      // =====================================================

      const amountOutRaw =
        await contract.getAmountOut(
          amountInRaw,
          reserveIn,
          reserveOut
        );


      // =====================================================
      // FORMAT OUTPUT
      // =====================================================

      const formatted =
        ethers.formatUnits(
          amountOutRaw,
          TOKENS[toToken].decimals
        );


      setAmountOut(
        Number(formatted).toFixed(6)
      );

    } catch (error) {

      console.error(
        "Quote error:",
        error
      );

      setAmountOut("0");

      setErrorMessage(
        error?.reason ||
        error?.shortMessage ||
        error?.message ||
        "Unable to calculate quote."
      );

    } finally {

      setLoadingQuote(false);

    }

  }


  // =========================================================
  // HANDLE SWAP
  // =========================================================

  async function handleSwap() {

    try {

      setLoading(true);

      setErrorMessage("");

      setStatus(
        "Preparing swap..."
      );


      // =====================================================
      // WALLET CHECK
      // =====================================================

      if (!wallet) {

        throw new Error(
          "Connect your wallet first."
        );

      }


      // =====================================================
      // AMOUNT CHECK
      // =====================================================

      if (
        !amountIn ||
        Number(amountIn) <= 0
      ) {

        throw new Error(
          "Enter an amount."
        );

      }


      // =====================================================
      // BALANCE CHECK
      // =====================================================

      if (
        Number(amountIn) >
        Number(fromBalance)
      ) {

        throw new Error(
          `Insufficient ${fromToken} balance.`
        );

      }


      // =====================================================
      // GET RESERVES
      // =====================================================

      const {
        reserveIn,
        reserveOut
      } =
        await getReservesForPair();


      // =====================================================
      // LIQUIDITY CHECK
      // =====================================================

      if (
        reserveIn === 0n ||
        reserveOut === 0n
      ) {

        throw new Error(
          "This pool has no liquidity."
        );

      }


      // =====================================================
      // IMPORT ETHERS
      // =====================================================

      const {
        ethers
      } =
        await import("ethers");


      // =====================================================
      // GET VAULT CONTRACT
      //
      // IMPORTANT:
      // ONLY getVaultContract() IS USED.
      // =====================================================

      const contract =
        await getVaultContract();


      // =====================================================
      // INPUT AMOUNT
      // =====================================================

      const amountInRaw =
        ethers.parseUnits(
          amountIn.toString(),
          TOKENS[fromToken].decimals
        );


      // =====================================================
      // GET QUOTED OUTPUT
      // =====================================================

      const quotedAmountOut =
        await contract.getAmountOut(
          amountInRaw,
          reserveIn,
          reserveOut
        );


      // =====================================================
      // SLIPPAGE
      // =====================================================

      const slippageNumber =
        Number(slippage);


      if (
        Number.isNaN(slippageNumber) ||
        slippageNumber < 0 ||
        slippageNumber >= 100
      ) {

        throw new Error(
          "Slippage must be between 0% and 99.99%."
        );

      }


      const slippageBps =
        BigInt(
          Math.round(
            slippageNumber * 100
          )
        );


      // =====================================================
      // MINIMUM OUTPUT
      // =====================================================

      const minAmountOut =
        (
          quotedAmountOut *
          (10000n - slippageBps)
        ) /
        10000n;


      let result;


      // =====================================================
      // ETH → EARO
      // =====================================================

      if (
        fromToken === "ETH" &&
        toToken === "EARO"
      ) {

        setStatus(
          "Confirm ETH → EARO swap in MetaMask..."
        );


        result =
          await swapETHForEARO(
            amountIn,
            ethers.formatEther(
              minAmountOut
            )
          );

      }


      // =====================================================
      // EARO → ETH
      // =====================================================

      else if (
        fromToken === "EARO" &&
        toToken === "ETH"
      ) {

        setStatus(
          "Confirm EARO → ETH swap in MetaMask..."
        );


        result =
          await swapEAROForETH(
            amountIn,
            ethers.formatEther(
              minAmountOut
            )
          );

      }


      // =====================================================
      // EARO → USDT
      // =====================================================

      else if (
        fromToken === "EARO" &&
        toToken === "USDT"
      ) {

        setStatus(
          "Confirm EARO → USDT swap in MetaMask..."
        );


        result =
          await swapEAROForUSDT(
            amountIn,
            ethers.formatUnits(
              minAmountOut,
              TOKENS.USDT.decimals
            )
          );

      }


      // =====================================================
      // USDT → EARO
      // =====================================================

      else if (
        fromToken === "USDT" &&
        toToken === "EARO"
      ) {

        setStatus(
          "Confirm USDT → EARO swap in MetaMask..."
        );


        result =
          await swapUSDTForEARO(
            amountIn,
            ethers.formatUnits(
              minAmountOut,
              TOKENS.EARO.decimals
            )
          );

      }


      // =====================================================
      // UNSUPPORTED
      // =====================================================

      else {

        throw new Error(
          "Unsupported token pair."
        );

      }


      // =====================================================
      // SUCCESS
      // =====================================================

      console.log(
        "Swap result:",
        result
      );


      setStatus(
        "Swap successful!"
      );


      setAmountIn("");

      setAmountOut("0");


      // =====================================================
      // REFRESH BALANCES
      // =====================================================

      await loadBalances();

    } catch (error) {

      console.error(
        "Swap error:",
        error
      );


      const message =
        error?.reason ||
        error?.shortMessage ||
        error?.message ||
        "Swap failed.";


      const lowerMessage =
        message.toLowerCase();


      // =====================================================
      // APPROVAL ERROR
      // =====================================================

      if (
        lowerMessage.includes("allowance") ||
        lowerMessage.includes("transferfrom") ||
        lowerMessage.includes("insufficient allowance") ||
        lowerMessage.includes(
          "erc20: transfer amount exceeds allowance"
        )
      ) {

        setErrorMessage(
          `You need to approve ${fromToken} before swapping.`
        );

      }


      // =====================================================
      // INSUFFICIENT BALANCE
      // =====================================================

      else if (
        lowerMessage.includes("insufficient") &&
        lowerMessage.includes("balance")
      ) {

        setErrorMessage(
          `Insufficient ${fromToken} balance.`
        );

      }


      // =====================================================
      // USER REJECTED
      // =====================================================

      else if (
        lowerMessage.includes("user rejected") ||
        lowerMessage.includes("user denied") ||
        lowerMessage.includes("rejected the request")
      ) {

        setErrorMessage(
          "Transaction was rejected in MetaMask."
        );

      }


      // =====================================================
      // GENERIC ERROR
      // =====================================================

      else {

        setErrorMessage(
          message
        );

      }

    } finally {

      setLoading(false);

    }

  }


  // =========================================================
  // SWITCH TOKENS
  // =========================================================

  function switchTokens() {

    const old =
      fromToken;


    setFromToken(
      toToken
    );


    setToToken(
      old
    );


    setAmountIn("");

    setAmountOut("0");

    setErrorMessage("");

    setStatus("");

  }


  // =========================================================
  // INITIALIZE
  // =========================================================

  useEffect(() => {

    initialize();

  }, []);


  // =========================================================
  // LOAD BALANCES
  // =========================================================

  useEffect(() => {

    if (wallet) {

      loadBalances();

    }

  }, [
    wallet,
    fromToken,
    toToken
  ]);


  // =========================================================
  // AUTO QUOTE
  // =========================================================

  useEffect(() => {

    const timer =
      setTimeout(
        () => {

          loadQuote();

        },
        400
      );


    return () =>
      clearTimeout(timer);

  }, [
    amountIn,
    fromToken,
    toToken
  ]);


    // =========================================================
  // UI
  // =========================================================

  return (

    <main className="ev-swap-page">

      {/* =====================================================
          PAGE HEADER
      ====================================================== */}

      <section className="ev-swap-header">

        <div>

          <p className="ev-eyebrow">
            EaroVault Exchange
          </p>

          <h1>
            Mini<span>Swap</span>
          </h1>

          <p className="ev-swap-description">
            Trade assets instantly through the EaroVault
            liquidity network.
          </p>

        </div>


        <div className="ev-swap-network">

          <span className="ev-status-dot" />

          Sepolia

        </div>

      </section>


      {/* =====================================================
          ERROR
      ====================================================== */}

      {errorMessage && (

        <div className="ev-swap-alert ev-swap-alert-error">

          <div className="ev-swap-alert-icon">
            !
          </div>

          <div>

            <strong>
              Transaction issue
            </strong>

            <p>
              {errorMessage}
            </p>

          </div>

        </div>

      )}


      {/* =====================================================
          SUCCESS / STATUS
      ====================================================== */}

      {status && !errorMessage && (

        <div className="ev-swap-alert ev-swap-alert-status">

          <div className="ev-swap-alert-icon">
            ✓
          </div>

          <div>

            <strong>
              Swap status
            </strong>

            <p>
              {status}
            </p>

          </div>

        </div>

      )}


      {/* =====================================================
          MAIN SWAP AREA
      ====================================================== */}

      <section className="ev-swap-layout">


        {/* ===================================================
            SWAP CARD
        ==================================================== */}

        <div className="ev-swap-card">

          <div className="ev-swap-card-header">

            <div>

              <h2>
                Swap tokens
              </h2>

              <p>
                Select assets and enter an amount.
              </p>

            </div>


            <div className="ev-swap-settings">

              <span>
                ⚙
              </span>

            </div>

          </div>


          {/* =================================================
              FROM
          ================================================== */}

          <div className="ev-token-box">

            <div className="ev-token-box-top">

              <span className="ev-token-label">
                From
              </span>

              <span className="ev-token-balance">
                Balance:{" "}
                <strong>
                  {fromBalance}
                </strong>{" "}
                {fromToken}
              </span>

            </div>


            <div className="ev-token-input-row">

              <input
                className="ev-token-amount"
                type="number"
                min="0"
                placeholder="0.0"
                value={amountIn}
                onChange={(e) => {

                  setAmountIn(
                    e.target.value
                  );

                  setErrorMessage("");

                }}
              />


              <div className="ev-token-select-wrap">

                <div
                  className={
                    `ev-swap-token-icon ev-${fromToken.toLowerCase()}`
                  }
                >

                  {fromToken === "ETH"
                    ? "Ξ"
                    : fromToken === "USDT"
                    ? "$"
                    : "E"
                  }

                </div>


                <select
                  className="ev-token-select"
                  value={fromToken}
                  onChange={(e) => {

                    setFromToken(
                      e.target.value
                    );

                    setAmountIn("");

                    setAmountOut("0");

                    setErrorMessage("");

                    setStatus("");

                  }}
                >

                  <option value="ETH">
                    ETH
                  </option>

                  <option value="EARO">
                    EARO
                  </option>

                  <option value="USDT">
                    USDT
                  </option>

                </select>

              </div>

            </div>


            <div className="ev-token-usd-row">

              <span>
                {fromToken === "ETH"
                  ? "Native Ethereum"
                  : fromToken === "EARO"
                  ? "Earo Token"
                  : "Tether USD"
                }
              </span>

            </div>

          </div>


          {/* =================================================
              SWITCH BUTTON
          ================================================== */}

          <div className="ev-swap-switch-row">

            <button
              className="ev-swap-switch"
              onClick={switchTokens}
              disabled={loading}
              title="Switch tokens"
            >

              ⇅

            </button>

          </div>


          {/* =================================================
              TO
          ================================================== */}

          <div className="ev-token-box ev-token-box-output">

            <div className="ev-token-box-top">

              <span className="ev-token-label">
                To
              </span>

              <span className="ev-token-balance">
                Balance:{" "}
                <strong>
                  {toBalance}
                </strong>{" "}
                {toToken}
              </span>

            </div>


            <div className="ev-token-input-row">

              <input
                className="ev-token-amount"
                type="text"
                readOnly
                value={
                  loadingQuote
                    ? "Calculating..."
                    : amountOut
                }
              />


              <div className="ev-token-select-wrap">

                <div
                  className={
                    `ev-swap-token-icon ev-${toToken.toLowerCase()}`
                  }
                >

                  {toToken === "ETH"
                    ? "Ξ"
                    : toToken === "USDT"
                    ? "$"
                    : "E"
                  }

                </div>


                <select
                  className="ev-token-select"
                  value={toToken}
                  onChange={(e) => {

                    setToToken(
                      e.target.value
                    );

                    setAmountOut("0");

                    setErrorMessage("");

                    setStatus("");

                  }}
                >

                  <option value="ETH">
                    ETH
                  </option>

                  <option value="EARO">
                    EARO
                  </option>

                  <option value="USDT">
                    USDT
                  </option>

                </select>

              </div>

            </div>


            <div className="ev-token-usd-row">

              <span>
                {toToken === "ETH"
                  ? "Native Ethereum"
                  : toToken === "EARO"
                  ? "Earo Token"
                  : "Tether USD"
                }
              </span>

            </div>

          </div>


          {/* =================================================
              SWAP DETAILS
          ================================================== */}

          <div className="ev-swap-details">

            <div className="ev-swap-detail-row">

              <span>
                Exchange rate
              </span>

              <strong>
                {amountIn && Number(amountIn) > 0
                  ? `1 ${fromToken} ≈ ${
                      (
                        Number(amountOut) /
                        Number(amountIn)
                      ).toFixed(6)
                    } ${toToken}`
                  : `1 ${fromToken} → — ${toToken}`
                }
              </strong>

            </div>


            <div className="ev-swap-detail-row">

              <span>
                Estimated receive
              </span>

              <strong>
                {amountOut} {toToken}
              </strong>

            </div>


            <div className="ev-swap-detail-row">

              <span>
                Slippage tolerance
              </span>

              <div className="ev-slippage-control">

                <input
                  type="number"
                  min="0"
                  max="50"
                  step="0.1"
                  value={slippage}
                  onChange={(e) =>
                    setSlippage(
                      e.target.value
                    )
                  }
                />

                <span>
                  %
                </span>

              </div>

            </div>


            <div className="ev-swap-detail-row">

              <span>
                Minimum received
              </span>

              <strong>

                {amountOut &&
                Number(amountOut) > 0

                  ? (
                      Number(amountOut) *
                      (
                        1 -
                        Number(slippage) /
                        100
                      )
                    ).toFixed(6)

                  : "—"
                }

                {" "}

                {toToken}

              </strong>

            </div>

          </div>


          {/* =================================================
              SWAP BUTTON
          ================================================== */}

          <button
            className="ev-main-swap-btn"
            onClick={handleSwap}
            disabled={
              loading ||
              !wallet ||
              !amountIn ||
              Number(amountIn) <= 0 ||
              Number(amountIn) >
                Number(fromBalance) ||
              loadingQuote ||
              Number(amountOut) <= 0
            }
          >

            {loading ? (

              <>
                <span className="ev-spinner" />

                Processing transaction...

              </>

            ) : !wallet ? (

              "Connect Wallet to Swap"

            ) : loadingQuote ? (

              "Calculating Quote..."

            ) : !amountIn ? (

              "Enter an amount"

            ) : Number(amountIn) >
              Number(fromBalance) ? (

              `Insufficient ${fromToken} Balance`

            ) : (

              <>
                Swap {fromToken}

                <span>
                  →
                </span>

                {toToken}
              </>

            )}

          </button>


          {/* =================================================
              WALLET MESSAGE
          ================================================== */}

          {!wallet && (

            <div className="ev-swap-wallet-message">

              <span>
                ◉
              </span>

              Connect your wallet to start trading.

            </div>

          )}

        </div>


        {/* ===================================================
            SIDE INFORMATION
        ==================================================== */}

        <aside className="ev-swap-info">


          {/* =================================================
              MARKET CARD
          ================================================== */}

          <div className="ev-swap-info-card">

            <div className="ev-info-card-heading">

              <span>
                Pool information
              </span>

              <span className="ev-live-badge">
                LIVE
              </span>

            </div>


            <div className="ev-pool-line">

              <div className="ev-pool-icons">

                <span className="ev-mini-token ev-earo">
                  E
                </span>

                <span className="ev-mini-token ev-usdt">
                  $
                </span>

              </div>


              <div>

                <strong>
                  EARO / USDT
                </strong>

                <span>
                  EaroVault liquidity pool
                </span>

              </div>

            </div>


            <div className="ev-info-stat">

              <span>
                Trading
              </span>

              <strong>
                Active
              </strong>

            </div>


            <div className="ev-info-stat">

              <span>
                Network
              </span>

              <strong>
                Sepolia
              </strong>

            </div>

          </div>


          {/* =================================================
              SECURITY CARD
          ================================================== */}

          <div className="ev-swap-info-card ev-security-card">

            <div className="ev-security-icon">
              ✓
            </div>


            <div>

              <strong>
                Non-custodial trading
              </strong>

              <p>
                Your assets remain in your wallet
                until a transaction is approved.
              </p>

            </div>

          </div>


          {/* =================================================
              SUPPORTED TOKENS
          ================================================== */}

          <div className="ev-swap-info-card">

            <div className="ev-info-card-heading">

              <span>
                Supported assets
              </span>

            </div>


            <div className="ev-supported-token">

              <span className="ev-mini-token ev-eth">
                Ξ
              </span>

              <div>

                <strong>
                  Ethereum
                </strong>

                <span>
                  ETH
                </span>

              </div>

            </div>


            <div className="ev-supported-token">

              <span className="ev-mini-token ev-earo">
                E
              </span>

              <div>

                <strong>
                  Earo
                </strong>

                <span>
                  EARO
                </span>

              </div>

            </div>


            <div className="ev-supported-token">

              <span className="ev-mini-token ev-usdt">
                $
              </span>

              <div>

                <strong>
                  Tether USD
                </strong>

                <span>
                  USDT
                </span>

              </div>

            </div>

          </div>

        </aside>

      </section>

    </main>

  );

}


export default MiniSwap;