import mongoose from "mongoose";
import { jest } from "@jest/globals";
import * as adminController from "../../api/controllers/admin.controller.js";
import Appliance from "../../api/models/appliance.model.js";
import dotenv from "dotenv";

dotenv.config();

describe("Admin Controller", () => {
  let req, res, next;

  // Connect to mongoDB before test
  beforeAll(async () => {
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
  });

  beforeEach(async () => {
    await Appliance.deleteMany({}); // Ensure no duplicates across tests
    
    req = {
      body: {},
      user: { isAdmin: true },
      params: {},
    };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    next = jest.fn();
    jest.clearAllMocks();
  });

  // Disconnect from mongoDB after test
  afterAll(async () => {
    await mongoose.connection.close();
  });

  describe("addAppliances", () => {
    // T209
    it("T209 should successfully add multiple appliances", async () => {
      req.body = {
        appliances: [
          { name: "Refrigerator", powerConsumption: 150 },
          { name: "Microwave", powerConsumption: 1000 },
        ],
      };

      await adminController.addAppliances(req, res, next);

      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({
        message: "All appliances added successfully!",
      });

      // Verify appliances were saved to database
      const savedAppliances = await Appliance.find({});
      expect(savedAppliances).toHaveLength(2);
      expect(savedAppliances[0].name).toBe("Refrigerator");
      expect(savedAppliances[1].name).toBe("Microwave");
    });

    // T210
    it("T210 should handle missing appliance data", async () => {
      req.body = {};

      await adminController.addAppliances(req, res, next);

      expect(next).toHaveBeenCalledWith(
        expect.objectContaining({
          statusCode: 400,
          message: "Invalid input, no appliances were provided!",
        })
      );
    });

    // T211
    it("T211 should handle incomplete appliance data", async () => {
      req.body = {
        appliances: [
          { name: "Refrigerator" }, // missing powerConsumption
        ],
      };

      await adminController.addAppliances(req, res, next);

      expect(next).toHaveBeenCalledWith(
        expect.objectContaining({
          statusCode: 400,
          message: "Provided appliance has no name or power consumption!",
        })
      );
    });

    // T212
    it("T212 should handle duplicate appliance names", async () => {
      // First create an appliance
      await new Appliance({ name: "Refrigerator", powerConsumption: 150 }).save();

      req.body = {
        appliances: [
          { name: "Refrigerator", powerConsumption: 200 }, // Duplicate name
          { name: "Microwave", powerConsumption: 1000 },
        ],
      };

      await adminController.addAppliances(req, res, next);

      expect(res.status).toHaveBeenCalledWith(207);
      expect(res.json).toHaveBeenCalledWith({
        message: "Failed to save some appliances",
        Failed: expect.arrayContaining([
          expect.stringContaining("Failed saving new app, appliance with name already exists: Refrigerator"),
        ]),
      });
    });

    // T213
    it("T213 should reject request if user is not admin", async () => {
      req.user.isAdmin = false;
      req.body = {
        appliances: [
          { name: "Refrigerator", powerConsumption: 150 },
        ],
      };

      await adminController.addAppliances(req, res, next);

      expect(next).toHaveBeenCalledWith(
        expect.objectContaining({
          statusCode: 403,
          message: "You do not have permissions for this request!",
        })
      );
    });
  });

  describe("deleteAppliance", () => {
    let testAppliance;

    beforeEach(async () => {
      testAppliance = await new Appliance({
        name: "TestAppliance",
        powerConsumption: 100,
      }).save();
    });

    // T214
    it("T214 should successfully delete an appliance", async () => {
      req.params.id = testAppliance._id.toString();

      await adminController.deleteAppliance(req, res, next);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        mssg: "Appliance deleted",
        app: expect.objectContaining({
          name: "TestAppliance",
          powerConsumption: 100,
        }),
      });

      // Verify appliance was deleted from database
      const deletedAppliance = await Appliance.findById(testAppliance._id);
      expect(deletedAppliance).toBeNull();
    });

    // T215
    it("T215 should handle missing authentication", async () => {
      req.user = undefined;
      req.params.id = testAppliance._id.toString();

      await adminController.deleteAppliance(req, res, next);

      expect(next).toHaveBeenCalledWith(
        expect.objectContaining({
          statusCode: 403,
          message: "You must be signed in for this request!",
        })
      );
    });

    // T216
    it("T216 should handle non-admin user", async () => {
      req.user.isAdmin = false;
      req.params.id = testAppliance._id.toString();

      await adminController.deleteAppliance(req, res, next);

      expect(next).toHaveBeenCalledWith(
        expect.objectContaining({
          statusCode: 403,
          message: "You do not have permissions for this request!",
        })
      );
    });

    // T217
    it("T217 should handle missing appliance ID", async () => {
      req.params.id = undefined;

      await adminController.deleteAppliance(req, res, next);

      expect(next).toHaveBeenCalledWith(
        expect.objectContaining({
          statusCode: 400,
          message: "Invalid input, no id of appliance was provided!",
        })
      );
    });

    // T218
    it("T218 should handle invalid ID format", async () => {
      req.params.id = "invalid-id-format";

      await adminController.deleteAppliance(req, res, next);

      expect(next).toHaveBeenCalledWith(
        expect.objectContaining({
          statusCode: 400,
          message: "User ID has incorrect format (CastError)",
        })
      );
    });

    // T219
    it("T219 should handle non-existent appliance ID", async () => {
      req.params.id = new mongoose.Types.ObjectId().toString();

      await adminController.deleteAppliance(req, res, next);

      expect(next).toHaveBeenCalledWith(
        expect.objectContaining({
          statusCode: 404,
          message: expect.stringContaining("No appliance found with id:"),
        })
      );
    });
  });

  describe("editAppliance", () => {
    let testAppliance;

    beforeEach(async () => {
      testAppliance = await new Appliance({
        name: "TestAppliance",
        powerConsumption: 100,
      }).save();
    });

    // T220
    it("T220 should successfully update an appliance", async () => {
      req.params.id = testAppliance._id.toString();
      req.body = {
        name: "UpdatedAppliance",
        powerConsumption: 200,
      };

      await adminController.editAppliance(req, res, next);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        mssg: "Appliance updated: ",
        app: expect.objectContaining({
          name: "UpdatedAppliance",
          powerConsumption: 200,
        }),
      });

      // Verify appliance was updated in database
      const updatedAppliance = await Appliance.findById(testAppliance._id);
      expect(updatedAppliance.name).toBe("UpdatedAppliance");
      expect(updatedAppliance.powerConsumption).toBe(200);
    });

    // T221
    it("T221 should handle missing authentication", async () => {
      req.user = undefined;
      req.params.id = testAppliance._id.toString();

      await adminController.editAppliance(req, res, next);

      expect(next).toHaveBeenCalledWith(
        expect.objectContaining({
          statusCode: 403,
          message: "You must be signed in for this request!",
        })
      );
    });

    // T222
    it("T222 should handle non-admin user", async () => {
      req.user.isAdmin = false;
      req.params.id = testAppliance._id.toString();

      await adminController.editAppliance(req, res, next);

      expect(next).toHaveBeenCalledWith(
        expect.objectContaining({
          statusCode: 403,
          message: "You do not have permissions for this request!",
        })
      );
    });

    // T223
    it("T223 should handle missing appliance ID", async () => {
      req.params.id = undefined;

      await adminController.editAppliance(req, res, next);

      expect(next).toHaveBeenCalledWith(
        expect.objectContaining({
          statusCode: 400,
          message: "Invalid input, no id of appliance was provided!",
        })
      );
    });

    // T224
    it("T224 should handle invalid ID format", async () => {
      req.params.id = "invalid-id-format";

      await adminController.editAppliance(req, res, next);

      expect(next).toHaveBeenCalledWith(
        expect.objectContaining({
          statusCode: 400,
          message: "User ID has incorrect format (CastError)",
        })
      );
    });

    // T225
    it("T225 should handle duplicate name during update", async () => {
      // Create another appliance with the name we'll try to update to
      await new Appliance({
        name: "ExistingAppliance",
        powerConsumption: 300,
      }).save();

      req.params.id = testAppliance._id.toString();
      req.body = {
        name: "ExistingAppliance",
        powerConsumption: 200,
      };

      await adminController.editAppliance(req, res, next);

      expect(next).toHaveBeenCalledWith(
        expect.objectContaining({
          statusCode: 400,
          message: expect.stringContaining("Failed saving new app, appliance with name already exists:"),
        })
      );
    });

    // T226
    it("T226 should handle non-existent appliance ID", async () => {
      req.params.id = new mongoose.Types.ObjectId().toString();
      req.body = {
        name: "UpdatedAppliance",
        powerConsumption: 200,
      };

      await adminController.editAppliance(req, res, next);

      expect(next).toHaveBeenCalledWith(
        expect.objectContaining({
          statusCode: 404,
          message: expect.stringContaining("No appliance found with id:"),
        })
      );
    });
  });
});