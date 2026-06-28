// controllers/authController.js
// These functions handle signing up and logging in.

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Small helper to create a login token for a user.
function createToken(user) {
  // The token stores the user id and role. It expires in 7 days.
  return jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
}

// Register a new user (customer or farmer).
async function register(req, res) {
  try {
    const { name, email, password, role, phone } = req.body;

    // 1. Check the required fields are present
    if (!name || !email || !password) {
      return res.status(400).json({ message: "Please fill all required fields" });
    }

    // 2. Check if a user with this email already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Email is already registered" });
    }

    // 3. Hash (scramble) the password so we never store it as plain text
    const hashedPassword = await bcrypt.hash(password, 10);

    // 4. Create and save the new user
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: role || "customer",
      phone,
    });

    // 5. Send back a token and basic user info (never send the password)
    res.status(201).json({
      token: createToken(user),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        isApproved: user.isApproved,
        farmName: user.farmName,
        farmAddress: user.farmAddress,
        aadhaarNumber: user.aadhaarNumber,
        panNumber: user.panNumber,
        bankAccount: user.bankAccount,
        walletBalance: user.walletBalance,
        profileImage: user.profileImage,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Something went wrong" });
  }
}

// Log in an existing user.
async function login(req, res) {
  try {
    const { email, password } = req.body;

    // 1. Check the fields are present
    if (!email || !password) {
      return res.status(400).json({ message: "Please enter email and password" });
    }

    // 2. Find the user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    // Check if temporary password has expired (5-minute limit)
    if (user.isTempPassword && user.tempPasswordExpires) {
      if (new Date() > new Date(user.tempPasswordExpires)) {
        return res.status(400).json({ message: "The temporary password has expired. Please request a new one." });
      }
    }

    // 3. Compare the given password with the stored hashed password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    // 4. Send back a token and basic user info
    res.json({
      token: createToken(user),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        isApproved: user.isApproved,
        farmName: user.farmName,
        farmAddress: user.farmAddress,
        aadhaarNumber: user.aadhaarNumber,
        panNumber: user.panNumber,
        bankAccount: user.bankAccount,
        walletBalance: user.walletBalance,
        profileImage: user.profileImage,
        mustChangePassword: user.isTempPassword || false,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Something went wrong" });
  }
}

// Log out the user.
// Note: We use JWT, which is "stateless" - the server does not store sessions.
// So logging out simply means the FRONTEND should delete the saved token.
// This route just sends back a confirmation message.
async function logout(req, res) {
  res.json({ message: "Logged out successfully. Please remove the token on the client." });
}

// Get the logged-in user's profile.
// "protect" middleware already found the user and put it on req.user.
async function getMe(req, res) {
  res.json({
    id: req.user._id,
    name: req.user.name,
    email: req.user.email,
    role: req.user.role,
    phone: req.user.phone,
    isApproved: req.user.isApproved,
    farmName: req.user.farmName,
    farmAddress: req.user.farmAddress,
    aadhaarNumber: req.user.aadhaarNumber,
    panNumber: req.user.panNumber,
    bankAccount: req.user.bankAccount,
    walletBalance: req.user.walletBalance,
    profileImage: req.user.profileImage,
    mustChangePassword: req.user.isTempPassword || false,
  });
}

// Change the logged-in user's password.
async function changePassword(req, res) {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: "Please enter both passwords" });
    }

    // We need the full user (with password) to check the current password
    const user = await User.findById(req.user._id);

    // Check the current password is correct
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Current password is wrong" });
    }

    // Hash and save the new password
    user.password = await bcrypt.hash(newPassword, 10);
    // Clear temporary password credentials on reset
    user.isTempPassword = false;
    user.tempPasswordExpires = undefined;
    
    await user.save();

    res.json({ message: "Password changed successfully" });
  } catch (error) {
    res.status(500).json({ message: "Something went wrong" });
  }
}

// Get all users (Admin only)
async function getAllUsers(req, res) {
  try {
    const users = await User.find({}).select("-password");
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch users" });
  }
}

// Verify/approve or reject a farmer (Admin only)
async function verifyFarmer(req, res) {
  try {
    const { id } = req.params;
    const { isApproved } = req.body; // true or false

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (user.role !== "farmer") {
      return res.status(400).json({ message: "User is not a farmer" });
    }

    user.isApproved = isApproved;
    await user.save();

    res.json({ message: `Farmer approval status updated to ${isApproved}`, user });
  } catch (error) {
    res.status(500).json({ message: "Failed to update farmer status" });
  }
}

// Update profile details (farm name, bank account, documents)
async function updateProfile(req, res) {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const { name, phone, farmName, farmAddress, aadhaarNumber, panNumber, bankAccount, profileImage } = req.body;

    if (name) user.name = name;
    if (phone) user.phone = phone;
    if (farmName !== undefined) user.farmName = farmName;
    if (farmAddress !== undefined) user.farmAddress = farmAddress;
    if (aadhaarNumber !== undefined) user.aadhaarNumber = aadhaarNumber;
    if (panNumber !== undefined) user.panNumber = panNumber;
    if (bankAccount !== undefined) user.bankAccount = bankAccount;
    if (profileImage !== undefined) user.profileImage = profileImage;

    await user.save();
    res.json({
      message: "Profile updated successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        farmName: user.farmName,
        farmAddress: user.farmAddress,
        aadhaarNumber: user.aadhaarNumber,
        panNumber: user.panNumber,
        bankAccount: user.bankAccount,
        walletBalance: user.walletBalance,
        profileImage: user.profileImage,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to update profile" });
  }
}

// Add money to wallet
async function walletTopUp(req, res) {
  try {
    const { amount } = req.body;
    if (!amount || amount <= 0) {
      return res.status(400).json({ message: "Invalid top-up amount" });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    user.walletBalance = (user.walletBalance || 0) + Number(amount);
    await user.save();

    res.json({
      message: "Wallet topped up successfully",
      walletBalance: user.walletBalance,
    });
  } catch (error) {
    res.status(500).json({ message: "Wallet top-up failed" });
  }
}

// Send 5-minute temporary password via email
async function forgotPassword(req, res) {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ message: "Please enter your email address" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "No account is registered with this email" });
    }

    // Generate random 6-character code
    const tempPass = Math.random().toString(36).substring(2, 8).toUpperCase();
    const hashedPassword = await bcrypt.hash(tempPass, 10);

    // Set temp details
    user.password = hashedPassword;
    user.isTempPassword = true;
    user.tempPasswordExpires = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes limit

    await user.save();

    // Mail configurations using process.env secrets
    const nodemailer = require("nodemailer");
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USERNAME,
        pass: process.env.EMAIL_PASSWORD,
      },
    });

    const mailOptions = {
      from: `"AgriConnect Security" <${process.env.EMAIL_FROM}>`,
      to: user.email,
      subject: "AgriConnect Temporary Reset Password",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 25px; border: 1px solid #e2e8f0; border-radius: 20px; box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1);">
          <h2 style="color: #059669; text-align: center; margin-bottom: 5px;">AgriConnect</h2>
          <p style="text-align: center; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; color: #94a3b8; font-weight: bold; margin-top: 0;">Direct Farm Marketplace</p>
          <hr style="border: none; border-top: 1px solid #e2e8f0;" />
          <p>Hello <strong>${user.name}</strong>,</p>
          <p>We received a request to recover your login credentials. Use the temporary secure password below to access your account:</p>
          <div style="text-align: center; margin: 25px 0;">
            <span style="font-size: 26px; font-weight: bold; font-family: monospace; background-color: #f0fdf4; border: 1px dashed #10b981; padding: 12px 24px; border-radius: 12px; color: #047857; letter-spacing: 3px; display: inline-block;">
              ${tempPass}
            </span>
          </div>
          <p style="color: #dc2626; font-weight: bold; margin-bottom: 5px;">⚠️ SECURITY ALERT & EXPIRE LIMIT:</p>
          <ul style="margin-top: 5px; padding-left: 20px;">
            <li style="color: #dc2626; font-weight: bold;">This password expires in exactly <strong>5 minutes</strong>.</li>
            <li>After logging in, you <strong>MUST</strong> navigate to your settings and change this password immediately for security.</li>
          </ul>
          <hr style="border: none; border-top: 1px solid #e2e8f0; margin-top: 25px;" />
          <p style="font-size: 10px; color: #94a3b8; text-align: center; line-height: 1.5;">If you did not request a password reset, please secure your email account credentials immediately.</p>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
    res.json({ message: "A temporary 5-minute password has been dispatched to your email address." });
  } catch (error) {
    console.error("Forgot password error:", error);
    res.status(500).json({ message: "Failed to dispatch reset email. Please contact support." });
  }
}

module.exports = {
  register,
  login,
  logout,
  getMe,
  changePassword,
  getAllUsers,
  verifyFarmer,
  updateProfile,
  walletTopUp,
  forgotPassword,
};
