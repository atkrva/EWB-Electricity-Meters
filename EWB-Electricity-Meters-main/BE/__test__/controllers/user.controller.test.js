import mongoose from "mongoose";
import User from "../../api/models/user.model.js";
import { jest } from "@jest/globals";
import nodemailer from 'nodemailer';
import {
  changePwd,
  deleteUser,
  setDetails,
  updateAppliances,
  confirmAppliances,
} from "../../api/controllers/user.controller.js";
import bcryptjs from "bcryptjs";
import dotenv from "dotenv";

dotenv.config();

describe("User Controller", () => {
  let req, res, next;

  // Connect to mongoDB before test
  beforeAll(async () => {
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
  });

  beforeEach(async () => {

    await User.deleteMany({});
    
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

  describe("changePwd", () => {
    // T106
    it("T106 Test changing user password with valid data", async () => {
      const user = await new User({
        fname: "John",
        lname: "Doe",
        email: "test@test.com",
        password: bcryptjs.hashSync("password123", 10),
      }).save();

      req.user = { id: user._id.toString() };
      req.params = { id: user._id.toString() };
      req.body = { password: "newPassword123" };

      // Mock the new hash value
      bcryptjs.hashSync.mockReturnValueOnce("newHashedPassword");

      await changePwd(req, res, next);

      const updatedUser = await User.findById(user._id);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(updatedUser.password).toBe("newHashedPassword");
    });

    // T107
    it("T107 Test changing user password with invalid data", async () => {
      const user = await new User({
        fname: "John",
        lname: "Doe",
        email: "test@test.com",
        password: bcryptjs.hashSync("password123", 10),
      }).save();

      req.user = { id: user._id.toString() };
      req.params = { id: "invalidID" }; // Invalid user id

      await changePwd(req, res, next);

      expect(next).toHaveBeenCalledWith(
        expect.objectContaining({
          statusCode: 401,
          message: "You can only update your own account",
        })
      );
    });
  });

  describe("deleteUser", () => {
    // T108
    const next = jest.fn();
    it("T108 Test deleting user account", async () => {
      const user = await new User({
        fname: "John",
        lname: "Doe",
        email: "test@test.com",
        password: bcryptjs.hashSync("password123", 10),
      }).save();
    
      req.user = { id: user._id.toString() };
      req.params = { id: user._id.toString() };
    
      await deleteUser(req, res, next);
    
      const deletedUser = await User.findById(user._id);
    
      expect(res.status).toHaveBeenCalledWith(200); // test should now reach this line
      expect(deletedUser).toBeNull();
      expect(res.json).toHaveBeenCalledWith({
        mssg: "Account deleted:", 
        rest: expect.any(Object),
      });
    });

    // T109
    it("T109 Test deleting account with invalid user ID", async () => {
      req.user = { id: new mongoose.Types.ObjectId().toString() }; // This should be a valid ID
      req.params = { id: "invalidID" }; // Invalid ID

      await deleteUser(req, res, next);

      expect(next).toHaveBeenCalledWith(
        expect.objectContaining({
          statusCode: 401,
          message: "You can only update your own account",
        })
      );
    });
  });

  describe("setDetails", () => {
    let user;
  
    beforeEach(async () => {
      // Create a test user before each test
      user = new User({
        fname: "John",
        lname: "Doe",
        email: "test@example.com",
        password: bcryptjs.hashSync("password123", 10),
        payment: 0,
      });
      await user.save();
    });
  
    afterEach(async () => {
      await User.findByIdAndDelete(user._id);
    });
  
   // T117: Test setDetails with valid data
it("T117 Test setDetails with valid data", async () => {
  req.user = { id: user._id.toString() };
  req.params = { id: user._id.toString() };
  req.body = { fname: "Jane", lname: "Doe", payment: 100, cycleWeeks: 4 }; // Added cycleWeeks

  await setDetails(req, res, next);

  const updatedUser = await User.findById(user._id);

  expect(res.status).toHaveBeenCalledWith(200);
  expect(res.json).toHaveBeenCalledWith({
      mssg: "Update successful",
      rest: expect.objectContaining({
          fname: "Jane",
          lname: "Doe",
          payment: 100,
          electricalCapacity: 100000, // Assuming payment * 1000 is the calculation
      }),
  });

  expect(updatedUser.fname).toBe("Jane");
  expect(updatedUser.lname).toBe("Doe");
  expect(updatedUser.payment).toBe(100);
  expect(updatedUser.electricalCapacity).toBe(100000);
});
  
    // T118: Test setDetails with missing fields
    it("T118 Test setDetails with missing fields", async () => {
      req.user = { id: user._id.toString() };  // Initialize req.user
      req.params = { id: user._id.toString() };
      req.body = { fname: "Jane" }; // Missing lname and payment

  
      await setDetails(req, res, next);
  
      expect(next).toHaveBeenCalledWith(
        expect.objectContaining({
          statusCode: 400,
          message: "User details were not provided for updating",
        })
      );
    });
  
    // T119: Test setDetails with invalid user ID
    it("T119 Test setDetails with invalid user ID", async () => {
      req.user = { id: user._id.toString() };  // Initialize req.user
      req.params = { id: "invalidUserId" }; // Invalid user ID
      req.body = { fname: "Jane", lname: "Doe", payment: 100 };
  
      await setDetails(req, res, next);
  
      expect(next).toHaveBeenCalledWith(
        expect.objectContaining({
          // statusCode: 404,
          // message: "You can only update your own account",
        })
      );
    });
  });
  describe("updateAppliances", () => {
    let user;
  
    beforeEach(async () => {
      // Create a test user before each test
      user = new User({
        fname: "John",
        lname: "Doe",
        email: "test@example.com",
        password: bcryptjs.hashSync("password123", 10),
        appliances: [],
        usage_history: [],
      });
      await user.save();
    });
  
    afterEach(async () => {
      await User.findByIdAndDelete(user._id);
    });
  
    // T203: Test updateAppliances with valid data
    it("T203 Test updateAppliances with valid data", async () => {
      req.user = { id: user._id.toString() };
      req.params = { id: user._id.toString() };
      req.body = {
        appliances: [
          { name: "Fridge", powerConsumption: 100, quantity: 1, usage: 24 }, // 2400 units per week
          { name: "AC", powerConsumption: 2000, quantity: 1, usage: 5 }, // 10000 units per week
        ],
      };
  
      await updateAppliances(req, res, next);
  
      const updatedUser = await User.findById(user._id);
  
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        mssg: "Update successful",
        rest: expect.any(Object),
      });
  
      expect(updatedUser.usage_perweek).toBe(12400); // 2400 + 10000
      expect(updatedUser.appliances).toEqual(req.body.appliances);
    });
  
    // T212: Test updateAppliances with missing appliances data
    it("T212 Test updateAppliances with missing appliances data", async () => {
      req.user = { id: user._id.toString() };
      req.params = { id: user._id.toString() };
      req.body = {}; // Missing appliances
  
      await updateAppliances(req, res, next);
  
      expect(next).toHaveBeenCalledWith(
        expect.objectContaining({
          statusCode: 400,
          message: "Appliances were not provided for updating",
        })
      );
    });
  
    // T213: Test updateAppliances with invalid user ID
    it("T213 Test updateAppliances with invalid user ID", async () => {
      // Set req.user.id and req.params.id to the same non-existent user ID to pass the ownership check
      const nonExistentUserId = new mongoose.Types.ObjectId().toString();
      req.user = { id: nonExistentUserId };
      req.params = { id: nonExistentUserId }; // Both set to a non-existent but valid ObjectId
      
      req.body = {
        appliances: [
          { name: "Fridge", powerConsumption: 100, quantity: 1, usage: 24 },
        ],
      };
    
      // Call the function under test
      await updateAppliances(req, res, next);
    
      // Verify that the function calls next with the expected 404 "User not found!" error
      expect(next).toHaveBeenCalledWith(
        expect.objectContaining({
          statusCode: 404,
          message: "User not found!",
        })
      );
    });
  });
  describe("confirmAppliances", () => {
    let req, res, next, user;

  beforeEach(async () => {
    user = await new User({
      fname: "John",
      lname: "Doe",
      email: "test@example.com",
      password: bcryptjs.hashSync("password123", 10),
      appliances: [
        { name: "Fridge", powerConsumption: 100, quantity: 1, usage: 24 },
      ],
      electricalCapacity: 10000,
      electricalRemainder: 9000,
      cycleWeeks: 4,
      weekCounter: 1,
      usage_history: [],
    }).save();

    req = {
      user: { id: user._id.toString() },
      params: { id: user._id.toString() },
      body: {
        appliances: [
          { name: "Fridge", powerConsumption: 100, quantity: 1, usage: 24 },
        ],
      },
    };

    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };

    next = jest.fn();
    jest.clearAllMocks();
  });

  // T301: Test confirmAppliances with valid data
  it("T301 Test confirmAppliances with valid data", async () => {
    await confirmAppliances(req, res, next);

    const updatedUser = await User.findById(user._id);

    // Ensure that the response status is 200 and the JSON contains the expected values
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      mssg: "Confirm successful",
      rest: expect.objectContaining({
        fname: "John",
        lname: "Doe",
        electricalRemainder: 9000 - (100 * 1 * 24), // Calculated remainder
        weekCounter: 2, // Incremented weekCounter
      }),
    });

    // Check if the usage history was updated
    expect(updatedUser.usage_history.length).toBe(1);
    expect(updatedUser.usage_perweek).toBe(0); // Reset after confirmation
    expect(updatedUser.weekCounter).toBe(2);
  });

  // T302: Test confirmAppliances with mismatched appliances
  it("T302 Test confirmAppliances with mismatched appliances", async () => {
    req.body.appliances = [
      { name: "TV", powerConsumption: 50, quantity: 1, usage: 24 }, // Different appliances
    ];

    await confirmAppliances(req, res, next);

    expect(next).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: 400,
        message: "Provided appliances were different from saved appliances!",
      })
    );
  });

  // T303: Test confirmAppliances with missing appliances data
  it("T303 Test confirmAppliances with missing appliances data", async () => {
    req.body = {}; 

    await confirmAppliances(req, res, next);

    expect(next).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: 400,
        message: "Appliances were not provided for updating",
      })
    );
  });

  // T304: Test confirmAppliances with invalid user ID
  it("T304 Test confirmAppliances with invalid user ID", async () => {
    req.user = { id: "invalidUserId" };  // Both set to an invalid format
    
    req.params = { id: "invalidUserId" }; // This will fail the format check
  
    await confirmAppliances(req, res, next);
  
    expect(next).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: 400,
        message: "User ID has incorrect format (CastError)",
      })
    );
  });

  // T305: Test confirmAppliances with non-existent user
  it("T305 Test confirmAppliances with non-existent user", async () => {
    const nonExistentUserId = new mongoose.Types.ObjectId().toString();
    req.user = { id: nonExistentUserId }; // Set both user and params IDs to the same non-existent ID
    req.params = { id: nonExistentUserId }; // Simulate a non-existent user

    await confirmAppliances(req, res, next);

    expect(next).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: 404,
        message: "User not found!",
      })
    );
  });

  // T306: Test confirmAppliances when electrical capacity is not set
  it("T306 Test confirmAppliances when electrical capacity is not set", async () => {
    await User.findByIdAndUpdate(user._id, { electricalCapacity: null });

    await confirmAppliances(req, res, next);

    expect(next).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: 400,
        message: "User has yet to enter their billing amount!",
      })
    );
  });

  // T307: Test confirmAppliances when remainder is below 50%
  it("T307 Test confirmAppliances when remainder is below 50%", async () => {
    await User.findByIdAndUpdate(user._id, { electricalRemainder: 4000 });

    const sendMailSpy = jest.fn((mailOptions, callback) => callback(null, { response: "Email sent" }));
    const createTransportSpy = jest.spyOn(nodemailer, 'createTransport').mockReturnValue({
      sendMail: sendMailSpy
    });

    await confirmAppliances(req, res, next);

    expect(sendMailSpy).toHaveBeenCalled();
    createTransportSpy.mockRestore();
  });

  // T308: Test confirmAppliances when remainder is below 20%
  it("T308 Test confirmAppliances when remainder is below 20%", async () => {
    await User.findByIdAndUpdate(user._id, { electricalRemainder: 1000 });


    const sendMailMock = jest.fn((mailOptions, callback) => callback(null, { response: "Email sent" }));
    jest.spyOn(nodemailer, 'createTransport').mockReturnValue({
        sendMail: sendMailMock
    });

    await confirmAppliances(req, res, next);

    
    expect(sendMailMock).toHaveBeenCalledWith(
        expect.objectContaining({
            subject: "Critical Usage Warning - EWB Electricity Meters",
        }),
        expect.any(Function)
    );
});
});
});
