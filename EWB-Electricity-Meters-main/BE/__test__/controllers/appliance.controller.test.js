// BE/__test__/controllers/appliance.controller.test.js
import { jest } from "@jest/globals";
import mongoose from "mongoose";
import {
  // simple_setup,
  get_appliances,
} from "../../api/controllers/appliance.controller";
import Appliance from "../../api/models/appliance.model";
import dotenv from "dotenv";

dotenv.config();

describe("Appliance Controller", () => {
  let req, res, next;

  // Connect to MongoDB before all tests
  beforeAll(async () => {
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
  });

  // Disconnect from MongoDB after all tests
  afterAll(async () => {
    await mongoose.connection.close();
  });

  beforeEach(async () => {
    await Appliance.deleteMany({}); // Clear the appliances collection before each test
    req = { body: {} };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    next = jest.fn();
  });

  // describe("simple_setup", () => {
  //   it("T204 Create a new appliance successfully", async () => {
  //     req.body = { name: "Fridge", powerConsumption: 100 };

  //     await simple_setup(req, res, next);

  //     expect(res.status).toHaveBeenCalledWith(201);
  //     expect(res.json).toHaveBeenCalledWith(
  //       expect.objectContaining({
  //         message: "Appliance created successfully!",
  //         app: expect.any(Object),
  //       })
  //     );

  //     // Check if appliance is saved to the database
  //     const savedAppliance = await Appliance.findOne({ name: "Fridge" });
  //     expect(savedAppliance).not.toBeNull();
  //     expect(savedAppliance.powerConsumption).toBe(100);
  //   });

  //   it("T205 Handle missing required fields", async () => {
  //     req.body = { name: "Fridge" }; // Missing powerConsum

  //     await simple_setup(req, res, next);

  //     expect(next).toHaveBeenCalledWith(expect.any(Error));

  //     const error = next.mock.calls[0][0];
  //     expect(error.message).toBe(
  //       "Invalid input, required fields were not provided!"
  //     );

  //     console.log("Error details:");
  //     console.log("Message:", error.message);
  //     console.log("Stack:", error.stack);
  //   });

  //   it("T206 Handle duplicate appliance creation", async () => {
  //     const applianceData = { name: "Fridge", powerConsumption: 100 };

  //     const mockSave = jest.spyOn(Appliance.prototype, "save");
  //     mockSave
  //       .mockImplementationOnce(() => Promise.resolve())
  //       .mockImplementationOnce(() =>
  //         Promise.reject({ name: "MongoServerError", code: 11000 })
  //       );
  //     req.body = applianceData;
  //     await simple_setup(req, res, next);
  //     expect(res.status).toHaveBeenCalledWith(201);

  //     res.status.mockClear();
  //     res.json.mockClear();
  //     next.mockClear();

  //     await simple_setup(req, res, next);

  //     expect(next).toHaveBeenCalled();
  //     const error = next.mock.calls[0][0];

  //     console.log("Full error object:", error);

  //     expect(error.status || error.statusCode).toBe(400);
  //     expect(error.message).toBe(
  //       "Invalid input, somehow this appliance already exists"
  //     );

  //     mockSave.mockRestore();
  //   });
  // });

  describe("get_appliances", () => {
    it("T201 Fetch appliances successfully", async () => {
      // Add some test appliances to the database
      await Appliance.create([
        { name: "Fridge", powerConsumption: 100 },
        { name: "TV", powerConsumption: 50 },
      ]);

      await get_appliances(req, res, next);

      expect(res.status).toHaveBeenCalledWith(201); // Note: This is 201 as per the original implementation
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          message: "Appliance fetched successfully!",
          apps: expect.arrayContaining([
            expect.objectContaining({ name: "Fridge", powerConsumption: 100 }),
            expect.objectContaining({ name: "TV", powerConsumption: 50 }),
          ]),
        })
      );
    });

    it("T202 Handle database errors", async () => {
      jest
        .spyOn(Appliance, "find")
        .mockRejectedValueOnce(new Error("Database error"));

      await get_appliances(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.any(Error));
      expect(next.mock.calls[0][0].message).toBe("Database error");
    });
  });
});
