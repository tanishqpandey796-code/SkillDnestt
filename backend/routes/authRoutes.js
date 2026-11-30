const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const User = require("../models/User");
const {
    normalizeEmail,
    isValidEmail,
    isValidPhone
} = require("../utils/validation");

const router = express.Router();

// =========================
// REGISTER
// =========================
router.post("/register", async (req, res) => {
    try {
        const { name, phone, email, password, role } = req.body;

        // Required fields check
        if (!name || !phone || !email || !password) {
            return res.status(400).json({
                message: "Name, phone, email and password are required"
            });
        }

        const trimmedName = typeof name === "string" ? name.trim() : "";
        const trimmedPhone = typeof phone === "string" ? phone.trim() : "";
        const normalizedEmail = normalizeEmail(email);

        if (!trimmedName) {
            return res.status(400).json({
                message: "Please enter a valid name"
            });
        }

        if (!isValidPhone(trimmedPhone)) {
            return res.status(400).json({
                message: "Please enter a valid 10-digit phone number"
            });
        }

        if (!isValidEmail(normalizedEmail)) {
            return res.status(400).json({
                message: "Please enter a valid email address"
            });
        }

        // Check existing phone
        const existingPhone = await User.findOne({ phone: trimmedPhone });

        if (existingPhone) {
            return res.status(400).json({
                message: "Phone number already registered"
            });
        }

        // Check existing email
        const existingEmail = await User.findOne({
            email: normalizedEmail
        });

        if (existingEmail) {
            return res.status(400).json({
                message: "Email already registered"
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create user
        const user = await User.create({
            name: trimmedName,
            phone: trimmedPhone,
            email: normalizedEmail,
            password: hashedPassword,
            role: role || "Customer"
        });

        res.status(201).json({
            message: "Registration successful",
            user: {
                id: user._id,
                name: user.name,
                phone: user.phone,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error("Register Error:", error);

        res.status(500).json({
            message: "Server error during registration"
        });
    }
});


// =========================
// LOGIN
// =========================
router.post("/login", async (req, res) => {
    try {
        const { phone, email, identifier, password } = req.body;

        if (typeof password !== "string" || !password.trim()) {
            return res.status(400).json({
                message: "Email/Phone and password are required"
            });
        }

        let query;

        if (typeof email === "string" && email.trim()) {
            const normalizedEmail = normalizeEmail(email);
            if (!isValidEmail(normalizedEmail)) {
                return res.status(400).json({
                    message: "Please enter a valid email address"
                });
            }
            query = { email: normalizedEmail };
        } else if (typeof phone === "string" && phone.trim()) {
            const trimmedPhone = phone.trim();
            if (!isValidPhone(trimmedPhone)) {
                return res.status(400).json({
                    message: "Please enter a valid 10-digit phone number"
                });
            }
            query = { phone: trimmedPhone };
        } else if (typeof identifier === "string" && identifier.trim()) {
            const trimmedId = identifier.trim();
            if (isValidEmail(trimmedId)) {
                query = { email: normalizeEmail(trimmedId) };
            } else if (isValidPhone(trimmedId)) {
                query = { phone: trimmedId };
            } else {
                return res.status(400).json({
                    message: "Please enter a valid email address or 10-digit phone number"
                });
            }
        } else {
            return res.status(400).json({
                message: "Email/Phone and password are required"
            });
        }

        // Find user using the validated field
        const user = await User.findOne(query);

        if (!user) {
            return res.status(401).json({
                message: "Invalid phone/email or password"
            });
        }

        // Check password
        const isPasswordCorrect = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordCorrect) {
            return res.status(401).json({
                message: "Invalid phone/email or password"
            });
        }

        // Create JWT token
        const token = jwt.sign(
            {
                id: user._id,
                role: user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "7d"
            }
        );

        res.status(200).json({
            message: "Login successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                phone: user.phone,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error("Login Error:", error);

        res.status(500).json({
            message: "Server error during login"
        });
    }
});

module.exports = router;