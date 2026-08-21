import { useEffect, useState } from "react";

import {
  getLiquidityPools,
  getMyUSDTLPBalance,
  getMyETHLPBalance,
  getMyUSDTLPShare,
  getMyETHLPShare,
  getLiquidityAllowance,
  approveLiquidityToken,
  addEAROUSDTLiquidity,
  addEAROETHLiquidity,
  removeEAROUSDTLiquidity,
  removeEAROETHLiquidity,
} from "../utils/web";

import {
  EARO_ADDRESS,
  USDT_ADDRESS,
} from "../Contracts/Contract";


function Liquidity() {

  // ============================================================
  // POOLS
  // ============================================================

  const [pools, setPools] = useState(null);


  // ============================================================
  // USER LP
  // ============================================================

  const [usdtLP, setUsdtLP] = useState("0");
  const [ethLP, setEthLP] = useState("0");

  const [usdtShare, setUsdtShare] = useState("0");
  const [ethShare, setEthShare] = useState("0");


  // ============================================================
  // ADD LIQUIDITY
  // ============================================================

  const [earoUSDTAmount, setEaroUSDTAmount] = useState("");
  const [usdtAmount, setUsdtAmount] = useState("");

  const [earoETHAmount, setEaroETHAmount] = useState("");
  const [ethAmount, setEthAmount] = useState("");


  // ============================================================
  // REMOVE LIQUIDITY
  // ============================================================

  const [removeUSDTLP, setRemoveUSDTLP] = useState("");
  const [removeETHLP, setRemoveETHLP] = useState("");


  // ============================================================
  // APPROVAL
  // ============================================================

  const [earoApproved, setEaroApproved] = useState(false);
  const [usdtApproved, setUsdtApproved] = useState(false);


  // ============================================================
  // UI
  // ============================================================

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");


  // ============================================================
  // LOAD LIQUIDITY DATA
  // ============================================================

  async function loadLiquidityData() {

    try {

      setError("");

      const [
        poolData,
        myUSDTLP,
        myETHLP,
        myUSDTShare,
        myETHShare,
      ] = await Promise.all([

        getLiquidityPools(),

        getMyUSDTLPBalance(),

        getMyETHLPBalance(),

        getMyUSDTLPShare(),

        getMyETHLPShare(),

      ]);


      setPools(poolData);

      setUsdtLP(
        myUSDTLP.toString()
      );

      setEthLP(
        myETHLP.toString()
      );

      setUsdtShare(
        myUSDTShare.toString()
      );

      setEthShare(
        myETHShare.toString()
      );


      // ========================================================
      // EARO APPROVAL
      // ========================================================

      const earoAllowance =
        await getLiquidityAllowance(
          EARO_ADDRESS
        );

      setEaroApproved(
        earoAllowance > 0n
      );


      // ========================================================
      // USDT APPROVAL
      // ========================================================

      const usdtAllowance =
        await getLiquidityAllowance(
          USDT_ADDRESS
        );

      setUsdtApproved(
        usdtAllowance > 0n
      );


    } catch (error) {

      console.error(
        "Liquidity data error:",
        error
      );

      setError(
        error?.reason ||
        error?.shortMessage ||
        error?.message ||
        "Failed to load liquidity data."
      );

    }

  }


  // ============================================================
  // INITIAL LOAD
  // ============================================================

  useEffect(() => {

    loadLiquidityData();

  }, []);


  // ============================================================
  // APPROVE EARO
  // ============================================================

  async function handleApproveEARO() {

    try {

      setLoading(true);

      setError("");

      setMessage("");

      const amount =
        earoUSDTAmount ||
        earoETHAmount;


      if (!amount) {

        throw new Error(
          "Enter an EARO amount first."
        );

      }


      await approveLiquidityToken(
        EARO_ADDRESS,
        amount
      );


      setEaroApproved(true);

      setMessage(
        "EARO approval successful."
      );

    } catch (error) {

      console.error(
        "EARO approval error:",
        error
      );

      setError(
        error?.reason ||
        error?.shortMessage ||
        error?.message ||
        "EARO approval failed."
      );

    } finally {

      setLoading(false);

    }

  }


  // ============================================================
  // APPROVE USDT
  // ============================================================

  async function handleApproveUSDT() {

    try {

      setLoading(true);

      setError("");

      setMessage("");


      if (!usdtAmount) {

        throw new Error(
          "Enter a USDT amount first."
        );

      }


      await approveLiquidityToken(
        USDT_ADDRESS,
        usdtAmount
      );


      setUsdtApproved(true);

      setMessage(
        "USDT approval successful."
      );

    } catch (error) {

      console.error(
        "USDT approval error:",
        error
      );

      setError(
        error?.reason ||
        error?.shortMessage ||
        error?.message ||
        "USDT approval failed."
      );

    } finally {

      setLoading(false);

    }

  }


  // ============================================================
  // ADD EARO / USDT
  // ============================================================

  async function handleAddUSDTLiquidity() {

    try {

      if (
        !earoUSDTAmount ||
        !usdtAmount
      ) {

        throw new Error(
          "Enter both EARO and USDT amounts."
        );

      }


      setLoading(true);

      setError("");

      setMessage(
        "Preparing EARO/USDT liquidity..."
      );


      await addEAROUSDTLiquidity(
        earoUSDTAmount,
        usdtAmount
      );


      setMessage(
        "EARO/USDT liquidity added successfully."
      );


      setEaroUSDTAmount("");

      setUsdtAmount("");


      await loadLiquidityData();

    } catch (error) {

      console.error(
        "Add USDT liquidity error:",
        error
      );

      setError(
        error?.reason ||
        error?.shortMessage ||
        error?.message ||
        "Failed to add liquidity."
      );

    } finally {

      setLoading(false);

    }

  }


  // ============================================================
  // ADD EARO / ETH
  // ============================================================

  async function handleAddETHLiquidity() {

    try {

      if (
        !earoETHAmount ||
        !ethAmount
      ) {

        throw new Error(
          "Enter both EARO and ETH amounts."
        );

      }


      setLoading(true);

      setError("");

      setMessage(
        "Preparing EARO/ETH liquidity..."
      );


      await addEAROETHLiquidity(
        earoETHAmount,
        ethAmount
      );


      setMessage(
        "EARO/ETH liquidity added successfully."
      );


      setEaroETHAmount("");

      setEthAmount("");


      await loadLiquidityData();

    } catch (error) {

      console.error(
        "Add ETH liquidity error:",
        error
      );

      setError(
        error?.reason ||
        error?.shortMessage ||
        error?.message ||
        "Failed to add liquidity."
      );

    } finally {

      setLoading(false);

    }

  }


  // ============================================================
  // REMOVE EARO / USDT
  // ============================================================

  async function handleRemoveUSDTLiquidity() {

    try {

      if (!removeUSDTLP) {

        throw new Error(
          "Enter LP amount."
        );

      }


      setLoading(true);

      setError("");

      setMessage(
        "Preparing EARO/USDT liquidity removal..."
      );


      await removeEAROUSDTLiquidity(
        removeUSDTLP
      );


      setMessage(
        "EARO/USDT liquidity removed successfully."
      );


      setRemoveUSDTLP("");


      await loadLiquidityData();

    } catch (error) {

      console.error(
        "Remove USDT liquidity error:",
        error
      );

      setError(
        error?.reason ||
        error?.shortMessage ||
        error?.message ||
        "Failed to remove liquidity."
      );

    } finally {

      setLoading(false);

    }

  }


  // ============================================================
  // REMOVE EARO / ETH
  // ============================================================

  async function handleRemoveETHLiquidity() {

    try {

      if (!removeETHLP) {

        throw new Error(
          "Enter LP amount."
        );

      }


      setLoading(true);

      setError("");

      setMessage(
        "Preparing EARO/ETH liquidity removal..."
      );


      await removeEAROETHLiquidity(
        removeETHLP
      );


      setMessage(
        "EARO/ETH liquidity removed successfully."
      );


      setRemoveETHLP("");


      await loadLiquidityData();

    } catch (error) {

      console.error(
        "Remove ETH liquidity error:",
        error
      );

      setError(
        error?.reason ||
        error?.shortMessage ||
        error?.message ||
        "Failed to remove liquidity."
      );

    } finally {

      setLoading(false);

    }

  }


  // ============================================================
  // LOADING
  // ============================================================

  if (!pools) {

    return (

      <main className="ev-liquidity-page">

        <div className="ev-liquidity-loading">

          <div className="ev-liquidity-spinner" />

          <h1>
            Liquidity
          </h1>

          <p>
            Loading EaroVault liquidity pools...
          </p>

        </div>

      </main>

    );

  }


  // ============================================================
  // UI
  // ============================================================

  return (

    <main className="ev-liquidity-page">


      {/* ======================================================
          HEADER
      ======================================================= */}

      <header className="ev-liquidity-header">

        <div>

          <p className="ev-liquidity-eyebrow">
            EaroVault • Liquidity
          </p>

          <h1>
            Liquidity
          </h1>

          <p className="ev-liquidity-description">
            Provide assets to EaroVault pools and receive
            liquidity provider tokens representing your share.
          </p>

        </div>


        <div className="ev-liquidity-network">

          <span className="ev-liquidity-status-dot" />

          Sepolia

        </div>

      </header>


      {/* ======================================================
          STATUS
      ======================================================= */}

      {message && (

        <div className="ev-liquidity-message">

          <span className="ev-liquidity-message-icon">
            ✓
          </span>

          <div>

            <strong>
              Transaction update
            </strong>

            <p>
              {message}
            </p>

          </div>

        </div>

      )}


      {error && (

        <div className="ev-liquidity-error">

          <span className="ev-liquidity-message-icon">
            !
          </span>

          <div>

            <strong>
              Transaction issue
            </strong>

            <p>
              {error}
            </p>

          </div>

        </div>

      )}


      {/* ======================================================
          OVERVIEW
      ======================================================= */}

      <section className="ev-liquidity-overview">

        <div className="ev-liquidity-overview-card">

          <span>
            Active pools
          </span>

          <strong>
            2
          </strong>

          <small>
            EaroVault pools
          </small>

        </div>


        <div className="ev-liquidity-overview-card">

          <span>
            EARO / USDT
          </span>

          <strong>
            {pools.earoUSDTReserve?.toString()}
          </strong>

          <small>
            EARO reserve
          </small>

        </div>


        <div className="ev-liquidity-overview-card">

          <span>
            EARO / ETH
          </span>

          <strong>
            {pools.earoETHReserve?.toString()}
          </strong>

          <small>
            EARO reserve
          </small>

        </div>

      </section>


      {/* ======================================================
          POOLS
      ======================================================= */}

      <section className="ev-liquidity-pools">


        {/* ====================================================
            EARO / USDT
        ===================================================== */}

        <article className="ev-liquidity-pool-card">


          {/* POOL HEADER */}

          <div className="ev-liquidity-pool-header">

            <div className="ev-liquidity-pair">

              <div className="ev-liquidity-token-stack">

                <span className="ev-liquidity-token ev-earo">
                  E
                </span>

                <span className="ev-liquidity-token ev-usdt">
                  $
                </span>

              </div>


              <div>

                <h2>
                  EARO / USDT
                </h2>

                <p>
                  EaroVault stable liquidity pool
                </p>

              </div>

            </div>


            <span className="ev-liquidity-live">
              LIVE
            </span>

          </div>


          {/* POOL STATS */}

          <div className="ev-liquidity-stats">

            <div className="ev-liquidity-stat">

              <span>
                EARO reserve
              </span>

              <strong>
                {pools.earoUSDTReserve.toString()}
              </strong>

            </div>


            <div className="ev-liquidity-stat">

              <span>
                USDT reserve
              </span>

              <strong>
                {pools.usdtReserve.toString()}
              </strong>

            </div>


            <div className="ev-liquidity-stat">

              <span>
                My LP balance
              </span>

              <strong>
                {usdtLP}
              </strong>

            </div>


            <div className="ev-liquidity-stat">

              <span>
                Pool share
              </span>

              <strong className="ev-liquidity-gold">
                {usdtShare}%
              </strong>

            </div>

          </div>


          {/* ACTION GRID */}

          <div className="ev-liquidity-actions">


            {/* ADD LIQUIDITY */}

            <div className="ev-liquidity-action-card">

              <div className="ev-liquidity-action-heading">

                <div>

                  <h3>
                    Add liquidity
                  </h3>

                  <p>
                    Deposit both assets into the pool.
                  </p>

                </div>

                <span className="ev-liquidity-action-icon">
                  +
                </span>

              </div>


              <div className="ev-liquidity-input-group">

                <label>
                  EARO amount
                </label>

                <input
                  type="number"
                  min="0"
                  placeholder="0.00"
                  value={earoUSDTAmount}
                  onChange={(e) =>
                    setEaroUSDTAmount(
                      e.target.value
                    )
                  }
                />

              </div>


              <div className="ev-liquidity-input-group">

                <label>
                  USDT amount
                </label>

                <input
                  type="number"
                  min="0"
                  placeholder="0.00"
                  value={usdtAmount}
                  onChange={(e) =>
                    setUsdtAmount(
                      e.target.value
                    )
                  }
                />

              </div>


              {/* APPROVAL STATUS */}

              <div className="ev-liquidity-approval-row">

                <span>
                  EARO approval
                </span>

                <strong
                  className={
                    earoApproved
                      ? "ev-approved"
                      : "ev-not-approved"
                  }
                >
                  {earoApproved
                    ? "Approved ✓"
                    : "Required"
                  }
                </strong>

              </div>


              <div className="ev-liquidity-approval-row">

                <span>
                  USDT approval
                </span>

                <strong
                  className={
                    usdtApproved
                      ? "ev-approved"
                      : "ev-not-approved"
                  }
                >
                  {usdtApproved
                    ? "Approved ✓"
                    : "Required"
                  }
                </strong>

              </div>


              {/* APPROVAL BUTTONS */}

              <div className="ev-liquidity-button-row">

                {!earoApproved && (

                  <button
                    className="ev-liquidity-secondary-btn"
                    onClick={
                      handleApproveEARO
                    }
                    disabled={
                      loading ||
                      !earoUSDTAmount
                    }
                  >

                    {loading
                      ? "Approving..."
                      : "Approve EARO"
                    }

                  </button>

                )}


                {!usdtApproved && (

                  <button
                    className="ev-liquidity-secondary-btn"
                    onClick={
                      handleApproveUSDT
                    }
                    disabled={
                      loading ||
                      !usdtAmount
                    }
                  >

                    {loading
                      ? "Approving..."
                      : "Approve USDT"
                    }

                  </button>

                )}

              </div>


              <button
                className="ev-liquidity-primary-btn"
                onClick={
                  handleAddUSDTLiquidity
                }
                disabled={
                  loading ||
                  !earoUSDTAmount ||
                  !usdtAmount ||
                  !earoApproved ||
                  !usdtApproved
                }
              >

                {loading
                  ? "Adding liquidity..."
                  : "Add EARO / USDT Liquidity"
                }

              </button>

            </div>


            {/* REMOVE LIQUIDITY */}

            <div className="ev-liquidity-action-card ev-remove-card">

              <div className="ev-liquidity-action-heading">

                <div>

                  <h3>
                    Remove liquidity
                  </h3>

                  <p>
                    Withdraw your share from the pool.
                  </p>

                </div>

                <span className="ev-liquidity-action-icon ev-remove-icon">
                  −
                </span>

              </div>


              <div className="ev-liquidity-position">

                <span>
                  Your LP balance
                </span>

                <strong>
                  {usdtLP}
                </strong>

              </div>


              <div className="ev-liquidity-input-group">

                <label>
                  LP tokens to remove
                </label>

                <input
                  type="number"
                  min="0"
                  placeholder="0.00"
                  value={removeUSDTLP}
                  onChange={(e) =>
                    setRemoveUSDTLP(
                      e.target.value
                    )
                  }
                />

              </div>


              <div className="ev-liquidity-remove-note">

                <span>
                  !
                </span>

                <p>
                  Removing liquidity withdraws your
                  proportional share of the pool.
                </p>

              </div>


              <button
                className="ev-liquidity-danger-btn"
                onClick={
                  handleRemoveUSDTLiquidity
                }
                disabled={
                  loading ||
                  !removeUSDTLP
                }
              >

                {loading
                  ? "Removing..."
                  : "Remove Liquidity"
                }

              </button>

            </div>

          </div>

        </article>


        {/* ====================================================
            EARO / ETH
        ===================================================== */}

        <article className="ev-liquidity-pool-card">


          {/* POOL HEADER */}

          <div className="ev-liquidity-pool-header">

            <div className="ev-liquidity-pair">

              <div className="ev-liquidity-token-stack">

                <span className="ev-liquidity-token ev-earo">
                  E
                </span>

                <span className="ev-liquidity-token ev-eth">
                  Ξ
                </span>

              </div>


              <div>

                <h2>
                  EARO / ETH
                </h2>

                <p>
                  EaroVault native asset pool
                </p>

              </div>

            </div>


            <span className="ev-liquidity-live">
              LIVE
            </span>

          </div>


          {/* POOL STATS */}

          <div className="ev-liquidity-stats">

            <div className="ev-liquidity-stat">

              <span>
                EARO reserve
              </span>

              <strong>
                {pools.earoETHReserve.toString()}
              </strong>

            </div>


            <div className="ev-liquidity-stat">

              <span>
                ETH reserve
              </span>

              <strong>
                {pools.ethReserve.toString()}
              </strong>

            </div>


            <div className="ev-liquidity-stat">

              <span>
                My LP balance
              </span>

              <strong>
                {ethLP}
              </strong>

            </div>


            <div className="ev-liquidity-stat">

              <span>
                Pool share
              </span>

              <strong className="ev-liquidity-gold">
                {ethShare}%
              </strong>

            </div>

          </div>


          {/* ACTION GRID */}

          <div className="ev-liquidity-actions">


            {/* ADD */}

            <div className="ev-liquidity-action-card">

              <div className="ev-liquidity-action-heading">

                <div>

                  <h3>
                    Add liquidity
                  </h3>

                  <p>
                    Deposit EARO and ETH into the pool.
                  </p>

                </div>

                <span className="ev-liquidity-action-icon">
                  +
                </span>

              </div>


              <div className="ev-liquidity-input-group">

                <label>
                  EARO amount
                </label>

                <input
                  type="number"
                  min="0"
                  placeholder="0.00"
                  value={earoETHAmount}
                  onChange={(e) =>
                    setEaroETHAmount(
                      e.target.value
                    )
                  }
                />

              </div>


              <div className="ev-liquidity-input-group">

                <label>
                  ETH amount
                </label>

                <input
                  type="number"
                  min="0"
                  placeholder="0.00"
                  value={ethAmount}
                  onChange={(e) =>
                    setEthAmount(
                      e.target.value
                    )
                  }
                />

              </div>


              <div className="ev-liquidity-approval-row">

                <span>
                  EARO approval
                </span>

                <strong
                  className={
                    earoApproved
                      ? "ev-approved"
                      : "ev-not-approved"
                  }
                >
                  {earoApproved
                    ? "Approved ✓"
                    : "Required"
                  }
                </strong>

              </div>


              {!earoApproved && (

                <button
                  className="ev-liquidity-secondary-btn ev-full-btn"
                  onClick={
                    handleApproveEARO
                  }
                  disabled={
                    loading ||
                    !earoETHAmount
                  }
                >

                  {loading
                    ? "Approving..."
                    : "Approve EARO"
                  }

                </button>

              )}


              <button
                className="ev-liquidity-primary-btn"
                onClick={
                  handleAddETHLiquidity
                }
                disabled={
                  loading ||
                  !earoETHAmount ||
                  !ethAmount ||
                  !earoApproved
                }
              >

                {loading
                  ? "Adding liquidity..."
                  : "Add EARO / ETH Liquidity"
                }

              </button>

            </div>


            {/* REMOVE */}

            <div className="ev-liquidity-action-card ev-remove-card">

              <div className="ev-liquidity-action-heading">

                <div>

                  <h3>
                    Remove liquidity
                  </h3>

                  <p>
                    Withdraw your EARO/ETH position.
                  </p>

                </div>

                <span className="ev-liquidity-action-icon ev-remove-icon">
                  −
                </span>

              </div>


              <div className="ev-liquidity-position">

                <span>
                  Your LP balance
                </span>

                <strong>
                  {ethLP}
                </strong>

              </div>


              <div className="ev-liquidity-input-group">

                <label>
                  LP tokens to remove
                </label>

                <input
                  type="number"
                  min="0"
                  placeholder="0.00"
                  value={removeETHLP}
                  onChange={(e) =>
                    setRemoveETHLP(
                      e.target.value
                    )
                  }
                />

              </div>


              <div className="ev-liquidity-remove-note">

                <span>
                  !
                </span>

                <p>
                  You can remove only the LP tokens
                  belonging to your wallet.
                </p>

              </div>


              <button
                className="ev-liquidity-danger-btn"
                onClick={
                  handleRemoveETHLiquidity
                }
                disabled={
                  loading ||
                  !removeETHLP
                }
              >

                {loading
                  ? "Removing..."
                  : "Remove Liquidity"
                }

              </button>

            </div>

          </div>

        </article>

      </section>


      {/* ======================================================
          INFORMATION
      ======================================================= */}

      <section className="ev-liquidity-info">

        <div className="ev-liquidity-info-icon">
          ✓
        </div>

        <div>

          <h3>
            How liquidity works
          </h3>

          <p>
            Liquidity providers deposit both assets into
            a pool. In return, they receive LP tokens that
            represent their share of that pool.
          </p>

        </div>

      </section>

    </main>

  );

}


export default Liquidity;