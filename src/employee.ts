//
import express from "express";
import { PrismaClient } from "@prisma/client";
import { z } from 'zod';
import { Request, Response } from 'express';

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

// Define Zod Schemas
const createUserSchema = z.object({
  name: z.string()
  .min(5, 'Name must be at least 5 characters long')
  .max(80, 'Maximum 80 characters allowed'),
  email: z.string().email('Invalid email address'),
});

const updateUserSchema = z.object({
  name: z.string().min(1, 'Name is required').max(80, 'Maximum 80 characters allowed').optional(),
  email: z.string().email('Invalid email address').optional(),
});

// Create a new employee
app.post("/employees/add", async (req, res) => {
  const { name, email, phone, team, status } = req.body;
  const result = createUserSchema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({ errors: result.error.errors });
  }

  try {
    const newEmployee = await prisma.employee.create({
      data: {
        name,
        email,
        phone,
        team,
        status,
      },
    });
    res.status(201).json(newEmployee);
  } catch (error) {
    res.status(400).json({ error: "Could not create employee. " + error });
  }
});

// Get all employees
app.get("/employees/list", async (req, res) => {
    try {
      const employees = await prisma.employee.findMany();
      res.json(employees);
    } catch (error) {
      res.status(500).json({ error: "Error fetching employees" });
    }
  });
  

// Get a single employee by ID
app.get("/employees/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const employee = await prisma.employee.findUnique({
      where: { id },
    });
    if (!employee || employee.deleted_at) {
      return res.status(404).json({ error: "Employee not found" });
    }
    res.json(employee);
  } catch (error) {
    res.status(400).json({ error: "Could not retrieve employee." });
  }
});

// Update an employee
app.put("/employees/:id", async (req, res) => {
  const { id } = req.params;
  const result = updateUserSchema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({ errors: result.error.errors });
  }

  const { name, email, phone, team, status } = req.body;

  try {
    const updatedEmployee = await prisma.employee.update({
      where: { id },
      data: {
        name,
        email,
        phone,
        team,
        status,
      },
    });
    res.json(updatedEmployee);
    res.status(200).json({ message: "Employee updated successfully" });
  } catch (error) {
    res.status(400).json({ error: "Could not update employee. " + error });
  }
});

// Soft delete an employee (set deleted_at)
app.delete("/employees/:id", async (req, res) => {
  const { id } = req.params;

  try {
    await prisma.employee.delete({
      where: { id },
    });
    res.status(200).json({ message: "Employee deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete user' });
  }
});

// Search employee
// Search and list employees by name and email
app.get("/employees/list", async (req: Request, res: Response) => {
  const { name, email } = req.query;

  try {
    const employees = await prisma.employee.findMany({
      where: {
        ...(name
          ? {
              name: {
                contains: String(name), // Use the variable name instead of the string "name"
                mode: "insensitive", // Case-insensitive search
              },
            }
          : {}),
        ...(email
          ? {
              email: {
                contains: String(email),
                mode: "insensitive", // Case-insensitive search
              },
            }
          : {}),
      },
    });

    res.json(employees);
  } catch (error) {
    console.error("Error fetching employees:", error);
    res.status(500).json({ error: "Error fetching employees" });
  }
});











  





