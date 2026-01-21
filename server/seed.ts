import { storage } from "./storage";
import { db } from "./db";
import { blueprints, fields, contracts, contractFieldValues } from "@shared/schema";

async function seed() {
  // Check if data exists
  const existingBlueprints = await storage.getBlueprints();
  if (existingBlueprints.length > 0) {
    console.log("Database already seeded");
    return;
  }

  console.log("Seeding database...");

  // Create Standard NDA Blueprint
  const nda = await storage.createBlueprint({
    name: "Standard Non-Disclosure Agreement",
    fields: [
      {
        type: "text",
        label: "Counterparty Name",
        positionX: 0,
        positionY: 0,
      },
      {
        type: "date",
        label: "Effective Date",
        positionX: 0,
        positionY: 1,
      },
      {
        type: "checkbox",
        label: "Include Non-Compete Clause",
        positionX: 1,
        positionY: 1,
      },
      {
        type: "signature",
        label: "Counterparty Signature",
        positionX: 0,
        positionY: 2,
      },
    ],
  });

  // Create Employment Contract Blueprint
  const employment = await storage.createBlueprint({
    name: "Employment Contract",
    fields: [
      {
        type: "text",
        label: "Employee Name",
        positionX: 0,
        positionY: 0,
      },
      {
        type: "text",
        label: "Job Title",
        positionX: 1,
        positionY: 0,
      },
      {
        type: "date",
        label: "Start Date",
        positionX: 0,
        positionY: 1,
      },
      {
        type: "text",
        label: "Annual Salary",
        positionX: 1,
        positionY: 1,
      },
      {
        type: "signature",
        label: "HR Signature",
        positionX: 0,
        positionY: 2,
      },
      {
        type: "signature",
        label: "Employee Signature",
        positionX: 1,
        positionY: 2,
      },
    ],
  });

  // Create sample contracts
  await storage.createContract({
    name: "NDA with Acme Corp",
    blueprintId: nda.id,
    fieldValues: [
      { fieldId: nda.fields[0].id, value: "Acme Corp" },
      { fieldId: nda.fields[1].id, value: "2023-10-27" },
    ]
  });

  await storage.createContract({
    name: "Software Engineer Offer - John Doe",
    blueprintId: employment.id,
    fieldValues: [
      { fieldId: employment.fields[0].id, value: "John Doe" },
      { fieldId: employment.fields[1].id, value: "Senior Engineer" },
    ]
  });

  console.log("Seeding complete!");
}

seed().catch(console.error);
