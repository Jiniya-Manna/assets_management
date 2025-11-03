//
import express from "express";
import { PrismaClient } from "@prisma/client";

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.get("/", (req, res) => {
  res.send("Hello World! and Port");
});

// Start the server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log("Database Connected!");
});

app.post("/assets/add", async (req, res) => {
  const { name, description, type, serial_no, device_assignment_id, assignee } =
    req.body;

  try {
    const newAsset = await prisma.asset.create({
      data: {
        name,
        description,
        type,
        serial_no,
        device_assignment_id,
        assignee,
      },
    });
    res.status(201).json(newAsset);
  } catch (error) {
    res.status(500).json({ error: "Failed to create asset" });
  }
});

// Get all employees
app.get("/assets/list", async (req, res) => {
    try {
        const employees = await prisma.asset.findMany();
        res.json(employees);
      } catch (error) {
        res.status(500).json({ error: "Error fetching assets" });
      }
});

// Get a single employee by ID
app.get("/assets/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const asset = await prisma.asset.findUnique({
      where: { id },
    });

    if (!asset) {
      return res.status(404).json({ error: "Asset not found" });
    }

    res.json(asset);
  } catch (error) {
    res.status(500).json({ error: "Failed to retrieve asset" });
  }
});

// Update an employee
app.put("/assets/:id", async (req, res) => {
  const { id } = req.params;
  const { name, description, type, serial_no, device_assignment_id, assignee } =
    req.body;

  try {
    const updatedAsset = await prisma.asset.update({
      where: { id },
      data: {
        name,
        description,
        type,
        serial_no,
        device_assignment_id,
        assignee,
      },
    });

    res.json({ message: "Asset updated successfully", updatedAsset });
  } catch (error) {
    res.status(500).json({ error: "Failed to update asset" });
  }
});

// Soft delete an employee (set deleted_at)
app.delete("/assets/:id", async (req, res) => {
  const { id } = req.params;

  try {
    await prisma.asset.delete({
      where: { id },
    });
    res.status(200).json({ message: "Asset deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete asset' });
  }
});
