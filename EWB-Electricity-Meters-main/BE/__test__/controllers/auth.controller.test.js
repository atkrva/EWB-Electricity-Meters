import mongoose from "mongoose";
import User from "../../api/models/user.model.js";
import { jest } from "@jest/globals";
import {
  signup,
  signin,
  forgotpwd,
  signout,
} from "../../api/controllers/auth.controller.js";
import bcryptjs from "bcryptjs";
import dotenv from "dotenv";
import nodemailer from "nodemailer";

dotenv.config();
jest.mock("nodemailer");

describe("Auth Controller", () => {
  let req, res, next;

  // Connect to mongoDB before test
  beforeAll(async () => {
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
  });

  beforeEach(async () => {
    await User.deleteMany({}); // Ensure no duplicates across tests
  });

  beforeEach(() => {
    req = { body: {} };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
      cookie: jest.fn().mockReturnThis(),
      clearCookie: jest.fn(),
    };
    next = jest.fn();
    jest.clearAllMocks();

    // bcryptjs.hashSync = jest.fn();
    bcryptjs.hashSync = jest.fn().mockReturnValue("hashedPassword");
    bcryptjs.compareSync = jest
      .fn()
      .mockImplementation((plainTextPassword, hashedPassword) => {
        return (
          plainTextPassword === "password123" &&
          hashedPassword === "hashedPassword"
        );
      });
  });

  // Disconnect from mongoDB after test
  afterAll(async () => {
    await mongoose.connection.close();
  });

  describe("signup", () => {
    // T101
    it("T101 Test user registration with valid data", async () => {
      // Delete user with email "test@example.com" before register (prevent duplication)
      await User.deleteMany({}); // This will remove all users to ensure no duplicates

      bcryptjs.hashSync = jest.fn().mockReturnValue("hashedPassword");

      req.body = {
        fname: "John",
        lname: "Doe",
        email: "test@test.com",
        password: "password123",
      };

      // Test signup function
      await signup(req, res, next);

      // Check if the response was correct
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({
        message: "User created successfully!",
        user: expect.any(Object),
      });

      // Check if user is saved to the database
      const savedUser = await User.findOne({ email: "test@test.com" });

      expect(savedUser).not.toBeNull();
      expect(savedUser.email).toBe("test@test.com");
      expect(savedUser.password).toBe("hashedPassword");
    });

    // T102
    it("T102 Test user registration with existing email", async () => {
      bcryptjs.hashSync = jest.fn().mockReturnValue("hashedPassword");

      req.body = {
        fname: "John",
        lname: "Doe",
        email: "test@test.com", // existing email
        password: "password123",
      };

      // Simulate existing user
      await new User(req.body).save();

      await signup(req, res, next);

      expect(next).toHaveBeenCalledWith(
        expect.objectContaining({
          statusCode: 400,
          message: expect.any(String),
        })
      );
    });

    // T103
    it("T103 Test user registration with invalid data (e.g., missing fields)", async () => {
      req.body = {
        fname: "John", // missing email and password
      };

      await signup(req, res, next);

      expect(next).toHaveBeenCalledWith(
        expect.objectContaining({
          statusCode: 400,
          message: expect.any(String),
        })
      );
    });
  });

  describe("signin", () => {
    // T104
    it("T104 Test user login with valid credentials", async () => {
      const hashedPassword = bcryptjs.hashSync("password123", 10);

      const user = new User({
        fname: "John",
        lname: "Doe",
        email: "test@test.com",
        password: hashedPassword, // Save hashed password
      });
      await user.save();

      req.body = {
        email: "test@test.com",
        password: "password123", // Plain-text password for login
      };

      bcryptjs.compareSync = jest.fn().mockReturnValue(true); // Simulate password match

      await signin(req, res, next);

      expect(res.status).toHaveBeenCalledWith(200); // Ensure status 200 is returned
      expect(res.cookie).toHaveBeenCalledWith(
        "access_token",
        expect.any(String), // Ensure JWT token is set in the cookies
        { httpOnly: true } // Ensure the cookie is httpOnly
      );
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          fname: "John",
          lname: "Doe",
          email: "test@test.com",
        })
      );
    });

    // T105
    it("T105 Test user login with invalid credentials", async () => {
      req.body = {
        email: "wrongemail@test.com",
        password: "password123",
      };

      await signin(req, res, next);

      expect(next).toHaveBeenCalledWith(
        expect.objectContaining({
          statusCode: 404,
          message: "User not found!",
        })
      );
    });
  });

  describe("forgotpwd", () => {
    let testUser;

    beforeEach(async () => {
      bcryptjs.hashSync = jest.fn().mockReturnValue("hashedPassword");

      // Create a test user before each test
      testUser = new User({
        fname: "Test",
        lname: "User",
        email: "test@example.com",
        password: bcryptjs.hashSync("originalPassword", 10),
      });
      await testUser.save();

      // Mock nodemailer for all tests
      const mockTransporter = {
        sendMail: jest.fn().mockImplementation((mailOptions, callback) => {
          callback(null, { response: "Email sent" });
        }),
      };
      jest
        .spyOn(nodemailer, "createTransport")
        .mockReturnValue(mockTransporter);
    });

    afterEach(async () => {
      // Remove the test user after each test
      await User.findByIdAndDelete(testUser._id);
      jest.restoreAllMocks();
    });

    // T112
    it("T112 Test password reset request with valid email", async () => {
      req.body = { email: "test@example.com" };

      await forgotpwd(req, res, next);

      expect(nodemailer.createTransport().sendMail).toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          mssg: "Email sent: ",
          info: "Email sent",
        })
      );

      // Verify that the user's password has been updated
      const updatedUser = await User.findOne({ email: "test@example.com" });
      expect(
        bcryptjs.compareSync("originalPassword", updatedUser.password)
      ).toBe(false);
    });

    // T113
    it("T113 Test password reset request with invalid email", async () => {
      req.body = { email: "nonexistent@example.com" };

      await forgotpwd(req, res, next);

      expect(next).toHaveBeenCalledWith(
        expect.objectContaining({
          statusCode: 404,
          message: "User not found!",
        })
      );
    });

    // T114
    it("T114 Test password reset with valid email (includes password change)", async () => {
      req.body = { email: "test@example.com" };

      await forgotpwd(req, res, next);

      expect(nodemailer.createTransport().sendMail).toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          mssg: "Email sent: ",
          info: "Email sent",
        })
      );

      // Verify that the user's password has been updated
      const updatedUser = await User.findOne({ email: "test@example.com" });
      expect(
        bcryptjs.compareSync("originalPassword", updatedUser.password)
      ).toBe(false);
    });

    // T115
    it("T115 Test password reset with invalid email", async () => {
      req.body = { email: "nonexistent@example.com" };

      await forgotpwd(req, res, next);

      expect(next).toHaveBeenCalledWith(
        expect.objectContaining({
          statusCode: 404,
          message: "User not found!",
        })
      );
      expect(nodemailer.createTransport().sendMail).not.toHaveBeenCalled();
    });
  });

  describe("signout", () => {
    // T116
    it("T116 Test user signout", async () => {
      await signout(req, res, next);

      expect(res.clearCookie).toHaveBeenCalledWith("access-token");
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith("User has been signed out");
    });
  });
});
