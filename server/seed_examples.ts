import { storage } from "./storage";

async function seed() {
  // Check if data exists
  const existingBlueprints = await storage.getBlueprints();
  if (existingBlueprints.length > 2) { // Already has the initial 2 from the previous seed
    console.log("Database already has enough examples");
    return;
  }

  console.log("Adding more examples to database...");

  // 1. Service Level Agreement (SLA)
  const sla = await storage.createBlueprint({
    name: "Service Level Agreement (SLA)",
    fields: [
      {
        type: "text",
        label: "Service Provider",
        positionX: 0,
        positionY: 0,
      },
      {
        type: "text",
        label: "Client Name",
        positionX: 1,
        positionY: 0,
      },
      {
        type: "text",
        label: "Uptime Guarantee (%)",
        positionX: 0,
        positionY: 1,
      },
      {
        type: "date",
        label: "Review Date",
        positionX: 1,
        positionY: 1,
      },
      {
        type: "checkbox",
        label: "24/7 Support Included",
        positionX: 0,
        positionY: 2,
      },
      {
        type: "signature",
        label: "Authorized Representative",
        positionX: 1,
        positionY: 2,
      },
    ],
  });

  // 2. Real Estate Lease Agreement
  const lease = await storage.createBlueprint({
    name: "Residential Lease Agreement",
    fields: [
      {
        type: "text",
        label: "Property Address",
        positionX: 0,
        positionY: 0,
      },
      {
        type: "text",
        label: "Landlord Name",
        positionX: 0,
        positionY: 1,
      },
      {
        type: "text",
        label: "Tenant Name",
        positionX: 1,
        positionY: 1,
      },
      {
        type: "text",
        label: "Monthly Rent ($)",
        positionX: 0,
        positionY: 2,
      },
      {
        type: "date",
        label: "Lease Start Date",
        positionX: 1,
        positionY: 2,
      },
      {
        type: "signature",
        label: "Tenant Signature",
        positionX: 1,
        positionY: 3,
      },
    ],
  });

  // Create sample contracts for these new blueprints
  await storage.createContract({
    name: "SLA - Cloud Hosting Services",
    blueprintId: sla.id,
    fieldValues: [
      { fieldId: sla.fields[0].id, value: "CloudStack Inc" },
      { fieldId: sla.fields[1].id, value: "Global Tech Solutions" },
      { fieldId: sla.fields[2].id, value: "99.99" },
    ]
  });

  const leaseContract = await storage.createContract({
    name: "Apartment 4B - Lease",
    blueprintId: lease.id,
    fieldValues: [
      { fieldId: lease.fields[0].id, value: "123 Maple Avenue, Springfield" },
      { fieldId: lease.fields[1].id, value: "Sarah Jenkins" },
      { fieldId: lease.fields[2].id, value: "Mark Thompson" },
      { fieldId: lease.fields[3].id, value: "1200" },
    ]
  });

  // Transition the lease contract to a further state
  await storage.updateContractStatus(leaseContract.id, "approved");

  console.log("Additional examples seeded successfully!");
}

seed().catch(console.error);
