import { ethers } from "ethers";

import {
  ERC20_ABI,
  SEPOLIA_CHAIN_ID,
  EAROVault_ADDRESS,
  EaroVault_ABI,
  EARO_ADDRESS,
  EAROVAULT__ABI,
  EAROVAULT__ADDRESS,

  USDT_ADDRESS,
} from "../Contracts/contract";


// ============================================================
// PROVIDER
// ============================================================

export function getProvider() {

  if (!window.ethereum) {
    throw new Error("MetaMask is not installed");
  }

  return new ethers.BrowserProvider(
    window.ethereum
  );
}


// ============================================================
// WALLET
// ============================================================

export async function connectWallet() {

  if (!window.ethereum) {
    throw new Error("MetaMask is not installed");
  }

  const accounts =
    await window.ethereum.request({
      method: "eth_requestAccounts",
    });

  if (!accounts || accounts.length === 0) {
    throw new Error("No wallet connected");
  }

  return accounts[0];
}


export async function getCurrentWallet() {

  if (!window.ethereum) {
    return null;
  }

  const accounts =
    await window.ethereum.request({
      method: "eth_accounts",
    });

  if (!accounts || accounts.length === 0) {
    return null;
  }

  return accounts[0];
}


// Compatibility function for Liquidity.jsx
export async function getUserAddress() {

  const wallet =
    await getCurrentWallet();

  if (!wallet) {
    throw new Error("Wallet is not connected");
  }

  return wallet;
}


// ============================================================
// ADDRESS
// ============================================================

export function shortenAddress(address) {

  if (!address) {
    return "";
  }

  return (
    address.slice(0, 6) +
    "..." +
    address.slice(-4)
  );
}


// ============================================================
// NETWORK
// ============================================================

export async function isSepolia() {

  if (!window.ethereum) {
    return false;
  }

  const chainId =
    await window.ethereum.request({
      method: "eth_chainId",
    });

  return (
    chainId.toLowerCase() ===
    SEPOLIA_CHAIN_ID.toLowerCase()
  );
}


export async function switchSepolia() {

  if (!window.ethereum) {
    throw new Error("MetaMask is not installed");
  }

  await window.ethereum.request({
    method: "wallet_switchEthereumChain",
    params: [
      {
        chainId: SEPOLIA_CHAIN_ID,
      },
    ],
  });
}


// ============================================================
// ETH BALANCE
// ============================================================

export async function getEthBalance() {

  const wallet =
    await getCurrentWallet();

  if (!wallet) {
    return "0";
  }

  const provider =
    getProvider();

  const balance =
    await provider.getBalance(
      wallet
    );

  return ethers.formatEther(
    balance
  );
}


// ============================================================
// ERC20 CONTRACT
// ============================================================

export async function getTokenContract(
  tokenAddress,
  withSigner = false
) {

  if (!tokenAddress) {
    throw new Error(
      "Token address is missing"
    );
  }

  const provider =
    getProvider();

  if (withSigner) {

    const signer =
      await provider.getSigner();

    return new ethers.Contract(
      tokenAddress,
      ERC20_ABI,
      signer
    );
  }

  return new ethers.Contract(
    tokenAddress,
    ERC20_ABI,
    provider
  );
}


// Compatibility name for Liquidity.jsx
export async function getERC20Contract(
  tokenAddress,
  withSigner = false
) {

  return await getTokenContract(
    tokenAddress,
    withSigner
  );
}


// ============================================================
// VAULT / DEX CONTRACT
// ============================================================

export async function getVaultContract(
  withSigner = false
) {

  const provider =
    getProvider();

  if (withSigner) {

    const signer =
      await provider.getSigner();

    return new ethers.Contract(
      EAROVault_ADDRESS,
      EaroVault_ABI,
      signer
    );
  }

  return new ethers.Contract(
    EAROVault_ADDRESS,
    EaroVault_ABI,
    provider
  );
}


// Compatibility name if another component uses getSwapContract
export async function getSwapContract(
  withSigner = false
) {

  return await getVaultContract(
    withSigner
  );
}


// ============================================================
// TOKEN DECIMALS
// ============================================================

export async function getTokenDecimals(
  tokenAddress
) {

  const token =
    await getTokenContract(
      tokenAddress
    );

  return await token.decimals();
}


// ============================================================
// TOKEN BALANCE
// ============================================================

export async function getTokenBalances(
  tokenAddress
) {

  if (!tokenAddress) {
    throw new Error(
      "Token address is missing"
    );
  }

  const wallet =
    await getCurrentWallet();

  if (!wallet) {
    return "0";
  }

  const token =
    await getTokenContract(
      tokenAddress
    );

  const decimals =
    await token.decimals();

  const balance =
    await token.balanceOf(
      wallet
    );

  return ethers.formatUnits(
    balance,
    decimals
  );
}


// ============================================================
// TOKEN ALLOWANCE
// ============================================================

export async function getTokenAllowance(
  tokenAddress
) {

  const wallet =
    await getCurrentWallet();

  if (!wallet) {
    return 0n;
  }

  const token =
    await getTokenContract(
      tokenAddress
    );

  return await token.allowance(
    wallet,
    EAROVault_ADDRESS
  );
}


// ============================================================
// LIQUIDITY ALLOWANCE
// Compatibility name used by Liquidity.jsx
// ============================================================

export async function getLiquidityAllowance(
  tokenAddress
) {

  return await getTokenAllowance(
    tokenAddress
  );
}


// ============================================================
// APPROVE TOKEN
// ============================================================

export async function approveToken(
  tokenAddress,
  amount
) {

  if (
    !amount ||
    Number(amount) <= 0
  ) {
    throw new Error(
      "Enter a valid approval amount"
    );
  }

  const token =
    await getTokenContract(
      tokenAddress,
      true
    );

  const decimals =
    await token.decimals();

  const amountRaw =
    ethers.parseUnits(
      amount.toString(),
      decimals
    );

  const tx =
    await token.approve(
      EAROVault_ADDRESS,
      amountRaw
    );

  return await tx.wait();
}


// ============================================================
// APPROVE MAXIMUM
// ============================================================

export async function approveTokenMax(
  tokenAddress
) {

  const token =
    await getTokenContract(
      tokenAddress,
      true
    );

  const tx =
    await token.approve(
      EAROVault_ADDRESS,
      ethers.MaxUint256
    );

  return await tx.wait();
}


// ============================================================
// LIQUIDITY APPROVAL
// Compatibility names used by Liquidity.jsx
// ============================================================

export async function approveLiquidityToken(
  tokenAddress,
  amount
) {

  return await approveToken(
    tokenAddress,
    amount
  );
}


export async function approveLiquidityTokenMax(
  tokenAddress
) {

  return await approveTokenMax(
    tokenAddress
  );
}


// ============================================================
// POOL RESERVES
// ============================================================

export async function getPoolReserves() {

  const vault =
    await getVaultContract();

  return await vault.getPools();
}


// ============================================================
// LIQUIDITY POOLS
// ============================================================

export async function getLiquidityPools() {

  const vault =
    await getVaultContract();

  const pools =
    await vault.getPools();

  return {

    earoUSDTReserve:
      pools.earoUSDTReserve ??
      pools[0],

    usdtReserve:
      pools.usdtReserve ??
      pools[1],

    totalUSDTLP:
      pools.totalUSDTLP ??
      pools[2],

    earoETHReserve:
      pools.earoETHReserve ??
      pools[3],

    ethReserve:
      pools.ethReserve ??
      pools[4],

    totalETHLP:
      pools.totalETHLP ??
      pools[5],
  };
}


// ============================================================
// SWAP QUOTE
// ============================================================

export async function getAmountOut(
  amountIn,
  reserveIn,
  reserveOut,
  inputDecimals,
  outputDecimals
) {

  if (
    !amountIn ||
    Number(amountIn) <= 0
  ) {
    return "0";
  }

  if (
    reserveIn === 0n ||
    reserveOut === 0n
  ) {
    return "0";
  }

  const vault =
    await getVaultContract();

  const amountInRaw =
    ethers.parseUnits(
      amountIn.toString(),
      inputDecimals
    );

  const amountOutRaw =
    await vault.getAmountOut(
      amountInRaw,
      reserveIn,
      reserveOut
    );

  return ethers.formatUnits(
    amountOutRaw,
    outputDecimals
  );
}


// ============================================================
// ETH → EARO
// ============================================================

export async function swapETHForEARO(
  amountIn,
  minAmountOut
) {

  const vault =
    await getVaultContract(true);

  const amountInRaw =
    ethers.parseEther(
      amountIn.toString()
    );

  const minAmountOutRaw =
    ethers.parseEther(
      minAmountOut.toString()
    );

  const tx =
    await vault.swapETHForEARO(
      minAmountOutRaw,
      {
        value: amountInRaw,
      }
    );

  return await tx.wait();
}


// ============================================================
// EARO → ETH
// ============================================================

export async function swapEAROForETH(
  amountIn,
  minAmountOut
) {

  const vault =
    await getVaultContract(true);

  const earoDecimals =
    await getTokenDecimals(
      EARO_ADDRESS
    );

  const amountInRaw =
    ethers.parseUnits(
      amountIn.toString(),
      earoDecimals
    );

  const minAmountOutRaw =
    ethers.parseEther(
      minAmountOut.toString()
    );

  const tx =
    await vault.swapEaroForETH(
      amountInRaw,
      minAmountOutRaw
    );

  return await tx.wait();
}


// ============================================================
// EARO → USDT
// ============================================================

export async function swapEAROForUSDT(
  amountIn,
  minAmountOut
) {

  const vault =
    await getVaultContract(true);

  const earoDecimals =
    await getTokenDecimals(
      EARO_ADDRESS
    );

  const usdtDecimals =
    await getTokenDecimals(
      USDT_ADDRESS
    );

  const amountInRaw =
    ethers.parseUnits(
      amountIn.toString(),
      earoDecimals
    );

  const minAmountOutRaw =
    ethers.parseUnits(
      minAmountOut.toString(),
      usdtDecimals
    );

  const tx =
    await vault.swapEaroForUSDT(
      amountInRaw,
      minAmountOutRaw
    );

  return await tx.wait();
}


// ============================================================
// USDT → EARO
// ============================================================

export async function swapUSDTForEARO(
  amountIn,
  minAmountOut
) {

  const vault =
    await getVaultContract(true);

  const usdtDecimals =
    await getTokenDecimals(
      USDT_ADDRESS
    );

  const earoDecimals =
    await getTokenDecimals(
      EARO_ADDRESS
    );

  const amountInRaw =
    ethers.parseUnits(
      amountIn.toString(),
      usdtDecimals
    );

  const minAmountOutRaw =
    ethers.parseUnits(
      minAmountOut.toString(),
      earoDecimals
    );

  const tx =
    await vault.swapUSDTForEARO(
      amountInRaw,
      minAmountOutRaw
    );

  return await tx.wait();
}


// ============================================================
// ADD EARO / USDT LIQUIDITY
// ============================================================

export async function addEAROUSDTLiquidity(
  earoAmount,
  usdtAmount
) {

  if (
    !earoAmount ||
    Number(earoAmount) <= 0
  ) {
    throw new Error(
      "Enter a valid EARO amount"
    );
  }

  if (
    !usdtAmount ||
    Number(usdtAmount) <= 0
  ) {
    throw new Error(
      "Enter a valid USDT amount"
    );
  }

  const vault =
    await getVaultContract(true);

  const earoDecimals =
    await getTokenDecimals(
      EARO_ADDRESS
    );

  const usdtDecimals =
    await getTokenDecimals(
      USDT_ADDRESS
    );

  const earoRaw =
    ethers.parseUnits(
      earoAmount.toString(),
      earoDecimals
    );

  const usdtRaw =
    ethers.parseUnits(
      usdtAmount.toString(),
      usdtDecimals
    );

  const tx =
    await vault.addLiquidity(
      earoRaw,
      usdtRaw
    );

  return await tx.wait();
}


// ============================================================
// ADD EARO / ETH LIQUIDITY
// ============================================================

export async function addEAROETHLiquidity(
  earoAmount,
  ethAmount
) {

  if (
    !earoAmount ||
    Number(earoAmount) <= 0
  ) {
    throw new Error(
      "Enter a valid EARO amount"
    );
  }

  if (
    !ethAmount ||
    Number(ethAmount) <= 0
  ) {
    throw new Error(
      "Enter a valid ETH amount"
    );
  }

  const vault =
    await getVaultContract(true);

  const earoDecimals =
    await getTokenDecimals(
      EARO_ADDRESS
    );

  const earoRaw =
    ethers.parseUnits(
      earoAmount.toString(),
      earoDecimals
    );

  const ethRaw =
    ethers.parseEther(
      ethAmount.toString()
    );

  const tx =
    await vault.addETHLiquidity(
      earoRaw,
      {
        value: ethRaw,
      }
    );

  return await tx.wait();
}


// ============================================================
// REMOVE EARO / USDT LIQUIDITY
// ============================================================

export async function removeEAROUSDTLiquidity(
  lpAmount
) {

  if (
    !lpAmount ||
    Number(lpAmount) <= 0
  ) {
    throw new Error(
      "Enter a valid LP amount"
    );
  }

  const vault =
    await getVaultContract(true);

  const tx =
    await vault.removeLiquidity(
      lpAmount
    );

  return await tx.wait();
}


// ============================================================
// REMOVE EARO / ETH LIQUIDITY
// ============================================================

export async function removeEAROETHLiquidity(
  lpAmount
) {

  if (
    !lpAmount ||
    Number(lpAmount) <= 0
  ) {
    throw new Error(
      "Enter a valid LP amount"
    );
  }

  const vault =
    await getVaultContract(true);

  const tx =
    await vault.removeETHLiquidity(
      lpAmount
    );

  return await tx.wait();
}


// ============================================================
// MY USDT LP BALANCE
// ============================================================

export async function getMyUSDTLPBalance() {

  const wallet =
    await getCurrentWallet();

  if (!wallet) {
    return 0n;
  }

  const vault =
    await getVaultContract();

  return await vault.getUSDTLPBalance(
    wallet
  );
}


// ============================================================
// MY ETH LP BALANCE
// ============================================================

export async function getMyETHLPBalance() {

  const wallet =
    await getCurrentWallet();

  if (!wallet) {
    return 0n;
  }

  const vault =
    await getVaultContract();

  return await vault.getETHLPBalance(
    wallet
  );
}


// ============================================================
// MY USDT POOL SHARE
// ============================================================

export async function getMyUSDTLPShare() {

  const wallet =
    await getCurrentWallet();

  if (!wallet) {
    return 0n;
  }

  const vault =
    await getVaultContract();

  return await vault.getUSDTLPShare(
    wallet
  );
}


// ============================================================
// MY ETH POOL SHARE
// ============================================================

export async function getMyETHLPShare() {

  const wallet =
    await getCurrentWallet();

  if (!wallet) {
    return 0n;
  }

  const vault =
    await getVaultContract();

  return await vault.getETHLPShare(
    wallet
  );
}


// ============================================================
// USDT REQUIRED FOR EARO
// ============================================================

export async function getUSDTRequiredForEARO(
  earoAmount
) {

  if (
    !earoAmount ||
    Number(earoAmount) <= 0
  ) {
    return "0";
  }

  const pools =
    await getLiquidityPools();

  if (
    pools.earoUSDTReserve === 0n
  ) {
    return "0";
  }

  const earoDecimals =
    await getTokenDecimals(
      EARO_ADDRESS
    );

  const usdtDecimals =
    await getTokenDecimals(
      USDT_ADDRESS
    );

  const earoRaw =
    ethers.parseUnits(
      earoAmount.toString(),
      earoDecimals
    );

  const usdtRaw =
    (
      earoRaw *
      pools.usdtReserve
    ) /
    pools.earoUSDTReserve;

  return ethers.formatUnits(
    usdtRaw,
    usdtDecimals
  );
}


// ============================================================
// EARO REQUIRED FOR ETH
// ============================================================

export async function getEARORequiredForETH(
  ethAmount
) {

  if (
    !ethAmount ||
    Number(ethAmount) <= 0
  ) {
    return "0";
  }

  const pools =
    await getLiquidityPools();

  if (
    pools.ethReserve === 0n
  ) {
    return "0";
  }

  const earoDecimals =
    await getTokenDecimals(
      EARO_ADDRESS
    );

  const ethRaw =
    ethers.parseEther(
      ethAmount.toString()
    );

  const earoRaw =
    (
      ethRaw *
      pools.earoETHReserve
    ) /
    pools.ethReserve;

  return ethers.formatUnits(
    earoRaw,
    earoDecimals
  );
}













// =============================================================
//                    GET VAULT CONTRACT
// =============================================================




// =============================================================
//                  GET VAULT READ CONTRACT
// =============================================================

export function getVaultReadContract() {
  const provider = getProvider();

  return new ethers.Contract(
    EAROVAULT_ADDRESS,
    EaroVault_ABI,
    provider
  );
}




// =============================================================
//                GET TOKEN READ CONTRACT
// =============================================================

export function getTokenReadContract(tokenAddress) {
  const provider = getProvider();

  return new ethers.Contract(
    tokenAddress,
    ERC20_ABI,
    provider
  );
}


// =============================================================
//                    CHECK WALLET
// =============================================================

function requireWallet() {
  if (!window.ethereum) {
    throw new Error("Please install MetaMask");
  }
}


// =============================================================
//                  APPROVE EARO FOR VAULT
// =============================================================

export async function approveEARO(
  earoTokenAddress,
  amount
) {
  requireWallet();

  const token = await getTokenContract(
    earoTokenAddress
  );

  const decimals = await token.decimals();

  const parsedAmount = ethers.parseUnits(
    amount.toString(),
    decimals
  );

  const tx = await token.approve(
    EAROVAULT_ADDRESS,
    parsedAmount
  );

  return await tx.wait();
}


// =============================================================
//                  APPROVE USDT FOR VAULT
// =============================================================

export async function approveUSDT(
  usdtTokenAddress,
  amount
) {
  requireWallet();

  const token = await getTokenContract(
    usdtTokenAddress
  );

  const decimals = await token.decimals();

  const parsedAmount = ethers.parseUnits(
    amount.toString(),
    decimals
  );

  const tx = await token.approve(
    EAROVAULT_ADDRESS,
    parsedAmount
  );

  return await tx.wait();
}


// =============================================================
//                   CHECK EARO ALLOWANCE
// =============================================================

export async function getEAROAllowance(
  earoTokenAddress
) {
  const wallet = await getCurrentWallet();

  if (!wallet) {
    return 0n;
  }

  const token = getTokenReadContract(
    earoTokenAddress
  );

  return await token.allowance(
    wallet,
    EAROVAULT_ADDRESS
  );
}


// =============================================================
//                   CHECK USDT ALLOWANCE
// =============================================================

export async function getUSDTAllowance(
  usdtTokenAddress
) {
  const wallet = await getCurrentWallet();

  if (!wallet) {
    return 0n;
  }

  const token = getTokenReadContract(
    usdtTokenAddress
  );

  return await token.allowance(
    wallet,
    EAROVAULT_ADDRESS
  );
}


// =============================================================
//                       DEPOSIT EARO
// =============================================================

export async function depositEARO(
  earoTokenAddress,
  amount
) {
  requireWallet();

  const vault = await getVaultContract();

  const token = getTokenReadContract(
    earoTokenAddress
  );

  const decimals = await token.decimals();

  const parsedAmount = ethers.parseUnits(
    amount.toString(),
    decimals
  );

  // Check allowance
  const wallet = await getCurrentWallet();

  const allowance = await token.allowance(
    wallet,
    EAROVAULT_ADDRESS
  );

  // Automatically approve if necessary
  if (allowance < parsedAmount) {
    const signer = await getSigner();

    const tokenWithSigner = new ethers.Contract(
      earoTokenAddress,
      ERC20_ABI,
      signer
    );

    const approveTx = await tokenWithSigner.approve(
      EAROVAULT_ADDRESS,
      parsedAmount
    );

    await approveTx.wait();
  }

  const tx = await vault.depositEARO(
    parsedAmount
  );

  return await tx.wait();
}


// =============================================================
//                       DEPOSIT USDT
// =============================================================

export async function depositUSDT(
  usdtTokenAddress,
  amount
) {
  requireWallet();

  const vault = await getVaultContract();

  const token = getTokenReadContract(
    usdtTokenAddress
  );

  const decimals = await token.decimals();

  const parsedAmount = ethers.parseUnits(
    amount.toString(),
    decimals
  );

  const wallet = await getCurrentWallet();

  const allowance = await token.allowance(
    wallet,
    EAROVAULT_ADDRESS
  );

  // Automatically approve if necessary
  if (allowance < parsedAmount) {
    const signer = await getSigner();

    const tokenWithSigner = new ethers.Contract(
      usdtTokenAddress,
      ERC20_ABI,
      signer
    );

    const approveTx = await tokenWithSigner.approve(
      EAROVAULT_ADDRESS,
      parsedAmount
    );

    await approveTx.wait();
  }

  const tx = await vault.depositUSDT(
    parsedAmount
  );

  return await tx.wait();
}


// =============================================================
//                      WITHDRAW EARO
// =============================================================

export async function withdrawEARO(
  amount
) {
  requireWallet();

  const vault = await getVaultContract();

  const wallet = await getCurrentWallet();

  if (!wallet) {
    throw new Error("Wallet not connected");
  }

  const tokenAddress = await vault.earoToken();

  const token = getTokenReadContract(
    tokenAddress
  );

  const decimals = await token.decimals();

  const parsedAmount = ethers.parseUnits(
    amount.toString(),
    decimals
  );

  const tx = await vault.withdrawEARO(
    parsedAmount
  );

  return await tx.wait();
}


// =============================================================
//                      WITHDRAW USDT
// =============================================================

export async function withdrawUSDT(
  amount
) {
  requireWallet();

  const vault = await getVaultContract();

  const wallet = await getCurrentWallet();

  if (!wallet) {
    throw new Error("Wallet not connected");
  }

  const tokenAddress = await vault.usdtToken();

  const token = getTokenReadContract(
    tokenAddress
  );

  const decimals = await token.decimals();

  const parsedAmount = ethers.parseUnits(
    amount.toString(),
    decimals
  );

  const tx = await vault.withdrawUSDT(
    parsedAmount
  );

  return await tx.wait();
}


// =============================================================
//                  GET USER VAULT BALANCES
// =============================================================

export async function getUserVaultBalances() {
  const wallet = await getCurrentWallet();

  if (!wallet) {
    return {
      earo: "0",
      usdt: "0"
    };
  }

  const vault = getVaultReadContract();

  const [earoBalance, usdtBalance] =
    await vault.getUserBalances(wallet);

  const earoTokenAddress =
    await vault.earoToken();

  const usdtTokenAddress =
    await vault.usdtToken();

  const earoToken =
    getTokenReadContract(earoTokenAddress);

  const usdtToken =
    getTokenReadContract(usdtTokenAddress);

  const earoDecimals =
    await earoToken.decimals();

  const usdtDecimals =
    await usdtToken.decimals();

  return {
    earo: ethers.formatUnits(
      earoBalance,
      earoDecimals
    ),

    usdt: ethers.formatUnits(
      usdtBalance,
      usdtDecimals
    )
  };
}


// =============================================================
//                  GET TOTAL VAULT BALANCES
// =============================================================

export async function getTotalVaultBalances() {
  const vault = getVaultReadContract();

  const [
    earoBalance,
    usdtBalance
  ] = await vault.getVaultBalances();

  const earoTokenAddress =
    await vault.earoToken();

  const usdtTokenAddress =
    await vault.usdtToken();

  const earoToken =
    getTokenReadContract(earoTokenAddress);

  const usdtToken =
    getTokenReadContract(usdtTokenAddress);

  const earoDecimals =
    await earoToken.decimals();

  const usdtDecimals =
    await usdtToken.decimals();

  return {
    earo: ethers.formatUnits(
      earoBalance,
      earoDecimals
    ),

    usdt: ethers.formatUnits(
      usdtBalance,
      usdtDecimals
    )
  };
}


// =============================================================
//                   GET VAULT STATISTICS
// =============================================================

export async function getVaultStats() {
  const vault = getVaultReadContract();

  const [
    totalEARO,
    totalUSDT
  ] = await Promise.all([
    vault.totalEARODeposited(),
    vault.totalUSDTDeposited()
  ]);

  const earoTokenAddress =
    await vault.earoToken();

  const usdtTokenAddress =
    await vault.usdtToken();

  const earoToken =
    getTokenReadContract(earoTokenAddress);

  const usdtToken =
    getTokenReadContract(usdtTokenAddress);

  const earoDecimals =
    await earoToken.decimals();

  const usdtDecimals =
    await usdtToken.decimals();

  return {
    totalEARO: ethers.formatUnits(
      totalEARO,
      earoDecimals
    ),

    totalUSDT: ethers.formatUnits(
      totalUSDT,
      usdtDecimals
    )
  };
}






// =============================================================
//                    TRANSACTION HISTORY
// =============================================================

// -------------------------------------------------------------
// TOKEN SYMBOL
// -------------------------------------------------------------

function getTokenSymbolFromAddress(address) {

  if (!address) {
    return "UNKNOWN";
  }

  const normalized = address.toLowerCase();

  if (
    normalized === EARO_ADDRESS.toLowerCase()
  ) {
    return "EARO";
  }

  if (
    normalized === USDT_ADDRESS.toLowerCase()
  ) {
    return "USDT";
  }

  if (
    normalized === ethers.ZeroAddress.toLowerCase()
  ) {
    return "ETH";
  }

  return shortenAddress(address);
}


// -------------------------------------------------------------
// BLOCK DATE
// -------------------------------------------------------------

async function getBlockDate(blockNumber) {

  const provider = getProvider();

  const block = await provider.getBlock(
    blockNumber
  );

  if (!block) {
    return new Date();
  }

  return new Date(
    Number(block.timestamp) * 1000
  );
}


// -------------------------------------------------------------
// TOKEN DECIMALS FOR HISTORY
// -------------------------------------------------------------

async function getHistoryTokenDecimals(
  tokenAddress
) {

  if (!tokenAddress) {
    return 18;
  }

  // ETH
  if (
    tokenAddress.toLowerCase() ===
    ethers.ZeroAddress.toLowerCase()
  ) {
    return 18;
  }

  const token =
    getTokenReadContract(
      tokenAddress
    );

  return await token.decimals();
}


// =============================================================
//                    SWAP HISTORY
// =============================================================

export async function getSwapHistory() {

  const wallet =
    await getCurrentWallet();

  if (!wallet) {
    return [];
  }

  // IMPORTANT:
  // This is the SWAP / DEX contract
  const swapContract =
    getSwapContract(false);

  const filter =
    swapContract.filters.Swap(
      wallet
    );

  const events =
    await swapContract.queryFilter(
      filter
    );

  const history =
    await Promise.all(

      events.map(
        async (event) => {

          const args =
            event.args;

          const tokenIn =
            args.tokenIn;

          const tokenOut =
            args.tokenOut;

          const amountIn =
            args.amountIn;

          const amountOut =
            args.amountOut;


          const tokenInSymbol =
            getTokenSymbolFromAddress(
              tokenIn
            );

          const tokenOutSymbol =
            getTokenSymbolFromAddress(
              tokenOut
            );


          const tokenInDecimals =
            await getHistoryTokenDecimals(
              tokenIn
            );

          const tokenOutDecimals =
            await getHistoryTokenDecimals(
              tokenOut
            );


          const amountInFormatted =
            ethers.formatUnits(
              amountIn,
              tokenInDecimals
            );

          const amountOutFormatted =
            ethers.formatUnits(
              amountOut,
              tokenOutDecimals
            );


          const date =
            await getBlockDate(
              event.blockNumber
            );


          return {

            id:
              event.transactionHash +
              "-swap",

            type:
              "Swap",

            category:
              "swap",

            description:
              `${tokenInSymbol} → ${tokenOutSymbol}`,

            tokenIn:
              tokenInSymbol,

            tokenOut:
              tokenOutSymbol,

            amountIn:
              amountInFormatted,

            amountOut:
              amountOutFormatted,

            date:

              date,

            timestamp:
              date.getTime(),

            blockNumber:
              event.blockNumber,

            transactionHash:
              event.transactionHash,

            status:
              "Success"
          };
        }
      )
    );


  return history;
}


// =============================================================
//                 EARO / USDT LIQUIDITY HISTORY
// =============================================================

export async function getLiquidityHistory() {

  const wallet =
    await getCurrentWallet();

  if (!wallet) {
    return [];
  }

  // SWAP / DEX contract
  const swapContract =
    getSwapContract(false);

  const history = [];


  // -----------------------------------------------------------
  // LIQUIDITY ADDED
  // -----------------------------------------------------------

  const addedFilter =
    swapContract.filters.LiquidityAdded(
      wallet
    );

  const addedEvents =
    await swapContract.queryFilter(
      addedFilter
    );


  for (
    const event of addedEvents
  ) {

    const args =
      event.args;

    const earoAmount =
      ethers.formatUnits(
        args.earoAmount,
        18
      );

    const usdtAmount =
      ethers.formatUnits(
        args.usdtAmount,
        6
      );

    const liquidityMinted =
      args.liquidityMinted.toString();

    const date =
      await getBlockDate(
        event.blockNumber
      );


    history.push({

      id:
        event.transactionHash +
        "-liquidity-added",

      type:
        "Liquidity Added",

      category:
        "liquidity",

      description:
        "EARO / USDT",

      amount:
        `${earoAmount} EARO + ${usdtAmount} USDT`,

      details:
        `Liquidity minted: ${liquidityMinted}`,

      date:

        date,

      timestamp:
        date.getTime(),

      blockNumber:
        event.blockNumber,

      transactionHash:
        event.transactionHash,

      status:
        "Success"
    });
  }


  // -----------------------------------------------------------
  // LIQUIDITY REMOVED
  // -----------------------------------------------------------

  const removedFilter =
    swapContract.filters.LiquidityRemoved(
      wallet
    );

  const removedEvents =
    await swapContract.queryFilter(
      removedFilter
    );


  for (
    const event of removedEvents
  ) {

    const args =
      event.args;

    const earoAmount =
      ethers.formatUnits(
        args.earoAmount,
        18
      );

    const usdtAmount =
      ethers.formatUnits(
        args.usdtAmount,
        6
      );

    const liquidityBurned =
      args.liquidityBurned.toString();

    const date =
      await getBlockDate(
        event.blockNumber
      );


    history.push({

      id:
        event.transactionHash +
        "-liquidity-removed",

      type:
        "Liquidity Removed",

      category:
        "liquidity",

      description:
        "EARO / USDT",

      amount:
        `${earoAmount} EARO + ${usdtAmount} USDT`,

      details:
        `Liquidity burned: ${liquidityBurned}`,

      date:

        date,

      timestamp:
        date.getTime(),

      blockNumber:
        event.blockNumber,

      transactionHash:
        event.transactionHash,

      status:
        "Success"
    });
  }


  return history;
}


// =============================================================
//                 EARO / ETH LIQUIDITY HISTORY
// =============================================================

export async function getETHLiquidityHistory() {

  const wallet =
    await getCurrentWallet();

  if (!wallet) {
    return [];
  }

  // SWAP / DEX contract
  const swapContract =
    getSwapContract(false);

  const history = [];


  // -----------------------------------------------------------
  // ETH LIQUIDITY ADDED
  // -----------------------------------------------------------

  const addedFilter =
    swapContract.filters.ETHLiquidityAdded(
      wallet
    );

  const addedEvents =
    await swapContract.queryFilter(
      addedFilter
    );


  for (
    const event of addedEvents
  ) {

    const args =
      event.args;

    const earoAmount =
      ethers.formatUnits(
        args.earoAmount,
        18
      );

    const ethAmount =
      ethers.formatEther(
        args.ethAmount
      );

    const liquidityMinted =
      args.liquidityMinted.toString();

    const date =
      await getBlockDate(
        event.blockNumber
      );


    history.push({

      id:
        event.transactionHash +
        "-eth-liquidity-added",

      type:
        "Liquidity Added",

      category:
        "liquidity",

      description:
        "EARO / ETH",

      amount:
        `${earoAmount} EARO + ${ethAmount} ETH`,

      details:
        `Liquidity minted: ${liquidityMinted}`,

      date:

        date,

      timestamp:
        date.getTime(),

      blockNumber:
        event.blockNumber,

      transactionHash:
        event.transactionHash,

      status:
        "Success"
    });
  }


  // -----------------------------------------------------------
  // ETH LIQUIDITY REMOVED
  // -----------------------------------------------------------

  const removedFilter =
    swapContract.filters.ETHLiquidityRemoved(
      wallet
    );

  const removedEvents =
    await swapContract.queryFilter(
      removedFilter
    );


  for (
    const event of removedEvents
  ) {

    const args =
      event.args;

    const earoAmount =
      ethers.formatUnits(
        args.earoAmount,
        18
      );

    const ethAmount =
      ethers.formatEther(
        args.ethAmount
      );

    const liquidityBurned =
      args.liquidityBurned.toString();

    const date =
      await getBlockDate(
        event.blockNumber
      );


    history.push({

      id:
        event.transactionHash +
        "-eth-liquidity-removed",

      type:
        "Liquidity Removed",

      category:
        "liquidity",

      description:
        "EARO / ETH",

      amount:
        `${earoAmount} EARO + ${ethAmount} ETH`,

      details:
        `Liquidity burned: ${liquidityBurned}`,

      date:

        date,

      timestamp:
        date.getTime(),

      blockNumber:
        event.blockNumber,

      transactionHash:
        event.transactionHash,

      status:
        "Success"
    });
  }


  return history;
}


// =============================================================
//                COMPLETE TRANSACTION HISTORY
// =============================================================

export async function getTransactionHistory() {

  const wallet =
    await getCurrentWallet();

  if (!wallet) {
    return [];
  }


  const [
    swaps,
    usdtLiquidity,
    ethLiquidity
  ] = await Promise.all([

    getSwapHistory(),

    getLiquidityHistory(),

    getETHLiquidityHistory()

  ]);


  const history = [

    ...swaps,

    ...usdtLiquidity,

    ...ethLiquidity

  ];


  history.sort(
    (a, b) =>
      b.timestamp -
      a.timestamp
  );


  return history;
}





