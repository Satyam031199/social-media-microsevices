import logger from "../utils/logger.js";
import {
  validateUserLogin,
  validateUserRegistration,
} from "../utils/validation.js";
import User from "../models/User.model.js";
import generateTokens from "../utils/generateTokens.js";
import RefreshToken from "../models/RefreshToken.model.js";

export const registerUser = async (req, res) => {
  try {
    const { error } = validateUserRegistration(req.body);
    if (error) {
      logger.warn("Validation error during user registration: ", {
        error: error.details[0].message,
      });
      return res
        .status(400)
        .json({ success: false, message: error.details[0].message });
    }
    const { username, email, password } = req.body;
    const user = await User.findOne({ $or: [{ email }, { username }] });
    if (user) {
      logger.warn("Attempt to register with existing email or username: ", {
        email,
        username,
      });
      return res
        .status(409)
        .json({ success: false, message: "Email or username already in use." });
    }
    const newUser = new User({ username, email, password });
    await newUser.save();
    logger.info("New user registered", { userId: newUser._id.toString() });
    const { accessToken, refreshToken } = await generateTokens(newUser);
    return res.status(201).json({
      success: true,
      message: "User registered successfully.",
      accessToken,
      refreshToken,
    });
  } catch (error) {
    logger.error("Error registering user:", error);
    res.status(500).json({ success: false, message: "Internal Server error" });
  }
};

export const loginUser = async (req, res) => {
  try {
    const { error } = validateUserLogin(req.body);
    if (error) {
      logger.warn("Validation error during user login: ", {
        error: error.details[0].message,
      });
      return res
        .status(400)
        .json({ success: false, message: error.details[0].message });
    }
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      logger.warn("Attempt to login with non-existing email: ", { email });
      return res
        .status(401)
        .json({ success: false, message: "Invalid email or password." });
    }
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      logger.warn("Invalid password attempt for email: ", { email });
      return res
        .status(401)
        .json({ success: false, message: "Invalid credentials." });
    }
    const { accessToken, refreshToken } = await generateTokens(user);
    logger.info("User logged in", { userId: user._id.toString() });
    return res.status(200).json({
      success: true,
      message: "User logged in successfully.",
      accessToken,
      refreshToken,
      userId: user._id,
    });
  } catch (error) {
    logger.error("Error logging in user:", error);
    res.status(500).json({ success: false, message: "Internal Server error" });
  }
};

export const refreshTokenUser = async (req, res) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      logger.warn("No refresh token provided");
      return res
        .status(400)
        .json({ success: false, message: "Refresh token is required." });
    }
    const storedToken = await RefreshToken.findOne({ token: refreshToken });
    if (!storedToken || storedToken.expiresAt < new Date()) {
      logger.warn("Invalid or expired refresh token attempt");
      return res
        .status(401)
        .json({ success: false, message: "Invalid or expired refresh token." });
    }
    const user = await User.findById(storedToken.user);
    if (!user) {
      logger.warn("User not found for the provided refresh token");
      return res
        .status(404)
        .json({ success: false, message: "User not found." });
    }
    const { accessToken: newAccessToken, refreshToken: newRefreshToken } = await generateTokens(user);
    await RefreshToken.deleteOne({_id: storedToken._id });
    await RefreshToken.create({ user: user._id, token: newRefreshToken });
    return res.status(200).json({
      success: true,
      message: "Token refreshed successfully.",
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
    });
  } catch (error) {
    logger.error("Error refreshing token:", error);
    res.status(500).json({ success: false, message: "Internal Server error" });
  }
}

export const logoutUser = async (req, res) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      logger.warn("No refresh token provided");
      return res
        .status(400)
        .json({ success: false, message: "Refresh token is required." });
    }
    const storedToken = await RefreshToken.findOne({ token: refreshToken });
    if (!storedToken) {
      logger.warn("Invalid refresh token attempt");
      return res
        .status(401)
        .json({ success: false, message: "Invalid refresh token." });
    }
    await RefreshToken.deleteOne({ _id: storedToken._id });
    logger.info("User logged out", { userId: storedToken.user });
    return res.status(200).json({
      success: true,
      message: "User logged out successfully.",
    });
  } catch (error) {
    logger.error("Error logging out user:", error);
    res.status(500).json({ success: false, message: "Internal Server error" });
  }
};
