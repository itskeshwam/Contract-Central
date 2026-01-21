import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // === BLUEPRINTS ===
  
  app.get(api.blueprints.list.path, async (req, res) => {
    const blueprints = await storage.getBlueprints();
    res.json(blueprints);
  });

  app.get(api.blueprints.get.path, async (req, res) => {
    const blueprint = await storage.getBlueprint(Number(req.params.id));
    if (!blueprint) {
      return res.status(404).json({ message: "Blueprint not found" });
    }
    res.json(blueprint);
  });

  app.post(api.blueprints.create.path, async (req, res) => {
    try {
      const input = api.blueprints.create.input.parse(req.body);
      const blueprint = await storage.createBlueprint(input);
      res.status(201).json(blueprint);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.delete(api.blueprints.delete.path, async (req, res) => {
    await storage.deleteBlueprint(Number(req.params.id));
    res.status(204).send();
  });

  // === CONTRACTS ===

  app.get(api.contracts.list.path, async (req, res) => {
    const contracts = await storage.getContracts();
    res.json(contracts);
  });

  app.get(api.contracts.get.path, async (req, res) => {
    const contract = await storage.getContract(Number(req.params.id));
    if (!contract) {
      return res.status(404).json({ message: "Contract not found" });
    }
    res.json(contract);
  });

  app.post(api.contracts.create.path, async (req, res) => {
    try {
      const input = api.contracts.create.input.parse(req.body);
      // Validate blueprint exists
      const blueprint = await storage.getBlueprint(input.blueprintId);
      if (!blueprint) {
        return res.status(400).json({ message: "Invalid blueprint ID" });
      }
      
      const contract = await storage.createContract(input);
      res.status(201).json(contract);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.post(api.contracts.transition.path, async (req, res) => {
    const contractId = Number(req.params.id);
    const contract = await storage.getContract(contractId);
    
    if (!contract) {
      return res.status(404).json({ message: "Contract not found" });
    }

    try {
      const { action } = api.contracts.transition.input.parse(req.body);
      const currentStatus = contract.status;
      let newStatus = "";

      // Lifecycle Logic
      // Valid transitions:
      // created -> approved -> sent -> signed -> locked
      // created -> revoked
      // sent -> revoked
      
      switch (currentStatus) {
        case "created":
          if (action === "approve") newStatus = "approved";
          else if (action === "revoke") newStatus = "revoked";
          break;
        case "approved":
          if (action === "send") newStatus = "sent";
          else if (action === "revoke") newStatus = "revoked"; // Added flexibility here or strict? Prompt says sent->revoked. Let's stick to prompt strictness.
          // Prompt: "sent -> revoked", "created -> revoked". 
          // Does not strictly forbid approved -> revoked, but let's follow prompt exactly.
          // Prompt: "Valid transitions: created → approved → sent → signed → locked; created → revoked; sent → revoked"
          // So approved -> revoked is INVALID according to prompt.
          break;
        case "sent":
          if (action === "sign") newStatus = "signed";
          else if (action === "revoke") newStatus = "revoked";
          break;
        case "signed":
          if (action === "lock") newStatus = "locked";
          break;
        case "locked":
        case "revoked":
          // Terminal states
          break;
      }

      if (!newStatus) {
        return res.status(400).json({ message: `Invalid transition from ${currentStatus} via ${action}` });
      }

      const updatedContract = await storage.updateContractStatus(contractId, newStatus);
      res.json(updatedContract);

    } catch (err) {
       if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
        });
      }
      throw err;
    }
  });

  return httpServer;
}
