const Withdrawal = require("../models/Withdrawal");
const User = require("../models/User");

// 1. Farmer requests a wallet withdrawal
async function requestWithdrawal(req, res) {
  try {
    const { amount } = req.body;
    const amountNum = Number(amount);

    if (!amountNum || amountNum <= 0) {
      return res.status(400).json({ message: "Please provide a valid withdrawal amount" });
    }

    const farmer = await User.findById(req.user._id);
    if (!farmer) {
      return res.status(404).json({ message: "User not found" });
    }

    if (farmer.walletBalance < amountNum) {
      return res.status(400).json({ message: "Insufficient wallet balance" });
    }

    // Deduct from farmer wallet balance immediately
    farmer.walletBalance = farmer.walletBalance - amountNum;
    await farmer.save();

    // Create the withdrawal request
    const withdrawal = await Withdrawal.create({
      farmer: farmer._id,
      amount: amountNum,
      bankDetails: farmer.bankAccount || "No bank details updated in profile",
      status: req.user.role === "admin" ? "approved" : "pending",
    });

    res.status(201).json({
      message: req.user.role === "admin"
        ? "Earnings withdrawn and settled instantly!"
        : "Withdrawal request submitted successfully!",
      withdrawal,
      walletBalance: farmer.walletBalance,
    });
  } catch (error) {
    console.error("Withdrawal request error:", error);
    res.status(500).json({ message: "Something went wrong during withdrawal processing" });
  }
}

// 2. Farmer views their own withdrawal history
async function getMyWithdrawals(req, res) {
  try {
    const withdrawals = await Withdrawal.find({ farmer: req.user._id }).sort({ createdAt: -1 });
    res.json(withdrawals);
  } catch (error) {
    console.error("Get my withdrawals error:", error);
    res.status(500).json({ message: "Failed to load withdrawal history" });
  }
}

// 3. Admin views all withdrawal requests
async function getAllWithdrawals(req, res) {
  try {
    const withdrawals = await Withdrawal.find({})
      .populate("farmer", "name email phone bankAccount")
      .sort({ createdAt: -1 });
    res.json(withdrawals);
  } catch (error) {
    console.error("Get all withdrawals error:", error);
    res.status(500).json({ message: "Failed to load withdrawals list" });
  }
}

// 4. Admin approves or rejects a withdrawal request
async function processWithdrawal(req, res) {
  try {
    const { id } = req.params;
    const { status } = req.body; // approved or rejected

    if (!["approved", "rejected"].includes(status)) {
      return res.status(400).json({ message: "Invalid status update. Must be 'approved' or 'rejected'" });
    }

    const withdrawal = await Withdrawal.findById(id);
    if (!withdrawal) {
      return res.status(404).json({ message: "Withdrawal request not found" });
    }

    if (withdrawal.status !== "pending") {
      return res.status(400).json({ message: "Withdrawal request has already been processed" });
    }

    withdrawal.status = status;
    await withdrawal.save();

    // If rejected, refund the cash back into the farmer's wallet
    if (status === "rejected") {
      const farmer = await User.findById(withdrawal.farmer);
      if (farmer) {
        farmer.walletBalance = (farmer.walletBalance || 0) + withdrawal.amount;
        await farmer.save();
      }
    }

    res.json({
      message: `Withdrawal request successfully ${status}!`,
      withdrawal,
    });
  } catch (error) {
    console.error("Process withdrawal error:", error);
    res.status(500).json({ message: "Failed to process withdrawal request" });
  }
}

module.exports = {
  requestWithdrawal,
  getMyWithdrawals,
  getAllWithdrawals,
  processWithdrawal,
};
