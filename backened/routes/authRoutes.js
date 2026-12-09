
const express = require("express");
const router = express.Router();

const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");

const User = require("../models/user");

// Middleware
const authmiddleware = require("../middleware/authmiddleware");
const adminmiddleware = require("../middleware/adminmiddleware");

// ======================================
// TEST AUTH ROUTE
// ======================================
router.get("/test", (req, res) => {
    res.status(200).json({
        message: "Auth route working"
    });
});

// ======================================
// REGISTER
// ======================================
router.post("/register", async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // Validate
        if (!name || !email || !password) {
            return res.status(400).json({
                message: "Name, email and password are required"
            });
        }

        // Check existing user
        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(400).json({
                message: "User already exists"
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Always create normal user
        const newUser = await User.create({
            name,
            email,
            password: hashedPassword,
            role: "user"
        });

        return res.status(201).json({
            message: "Registration successful",
            user: {
                id: newUser._id,
                name: newUser.name,
                email: newUser.email,
                role: newUser.role
            }
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "registration failed",
            error: error.message
        });
    }
});

// ======================================
// NORMAL USER LOGIN
// ======================================
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validate
        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        // Find user
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        // Compare password
        const match = await bcrypt.compare(
            password,
            user.password
        );

        if (!match) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        // Create JWT
        const token = jwt.sign(
            {
                id: user._id,
                role: user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1d"
            }
        );

        // Save token in cookie
        res.cookie("token", token, {
            httpOnly: true,
            secure: false,
            sameSite: "lax"
        });

        return res.status(200).json({
            message: "Login successful",
            token: token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "login failed",
            error: error.message
        });
    }
});

// ======================================
// ADMIN LOGIN
// ======================================
router.post("/admin/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validate
        if (!email ||!password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        // Find user
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        // Check admin role
        if (user.role !== "admin") {
            return res.status(403).json({
                message: "Admin access required"
            });
        }

        // Compare password
        const match = await bcrypt.compare(
            password,
            user.password
        );

        if (!match) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        // Create JWT
        const token = jwt.sign(
            {
                id: user._id,
                role: user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1d"
            }
        );

        // Save token in cookie
        res.cookie("token", token, {
            httpOnly: true,
            secure: false,
            sameSite: "lax"
        });

        return res.status(200).json({
            message: "Admin login successful",
            token: token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "admin login failed",
            error: error.message
        });
    }
});

// ======================================
// ADMIN CHECK
// ======================================
router.get(
    "/admin/check",
    authmiddleware,
    adminmiddleware,
    async (req, res) => {
        try {
            const user = await User.findById(req.user.id)
                .select("-password");

            if (!user) {
                return res.status(404).json({
                    message: "Admin not found"
                });
            }

            return res.status(200).json({
                message: "Admin authenticated",
                user: user
            });

        } catch (error) {
            console.error(error);

            return res.status(500).json({
                message: "Server error",
                error: error.message
            });
        }
    }
);
const logout =(req,res) =>{
    res.clearCookies ("token",{
    httpOnly:true,
    secure:process.env.NODE_ENV === "production",
samesite:"lax",
    });

    return res.json({
        success:true,
        message:"logout successfully",
    });
};

module.exports = router;
